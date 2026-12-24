import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Minus,
  Phone,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  AiConciergeEmblem,
  AiFlightThinkingLoader,
  AiHeaderWatermark,
  AiWelcomeIllustration,
  WhatsAppIcon,
} from '../TravelSvgArt';
import { useStore } from '../../context/StoreContext';
import {
  AssistantMetaPayload,
  AssistantPageContext,
  ChatLanguagePref,
  ChatMessage,
  ChatTurnInput,
  detectTextDirection,
} from '../../assistant/types';
import {
  buildPublishedKnowledgePayload,
  resolveAssistantSettings,
  resolveDynamicStarters,
} from '../../assistant/knowledgePayload';
import {
  MAX_CHAT_HISTORY_CHARS,
  MAX_CHAT_HISTORY_TURNS,
  MAX_CHAT_MESSAGE_CHARS,
} from '../../config/appConfig';
import { AssistantCardsBlock } from './AssistantCards';

const MAX_INPUT_CHARS = MAX_CHAT_MESSAGE_CHARS;
const HISTORY_STORAGE_KEY = 'azmeel_ai_history_v1';
const MAX_SAVED_MESSAGES = 20;

function loadSavedMessages(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is ChatMessage =>
          Boolean(m) &&
          typeof m === 'object' &&
          typeof (m as ChatMessage).id === 'string' &&
          ((m as ChatMessage).role === 'user' || (m as ChatMessage).role === 'assistant') &&
          typeof (m as ChatMessage).text === 'string'
      )
      .slice(-MAX_SAVED_MESSAGES)
      .map((m) => ({ ...m, streaming: false }));
  } catch {
    return [];
  }
}

function buildWhatsAppSummaryUrl(whatsappNumber: string, recentMessages: ChatMessage[], pageLabel?: string): string | null {
  const digits = whatsappNumber.replace(/[^\d]/g, '');
  if (digits.length < 8) return null;
  const userQueries = recentMessages
    .filter((m) => m.role === 'user' && m.text.trim())
    .slice(-3)
    .map((m) => `• ${m.text.trim().slice(0, 120)}`);
  const lines = [
    'Hello Azmeel Travels! I chatted with Azmeel AI and would like advisor assistance.',
    pageLabel ? `Viewing: ${pageLabel}` : '',
    userQueries.length > 0 ? `My questions:\n${userQueries.join('\n')}` : '',
  ].filter(Boolean);
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n\n'))}`;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function nowLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function renderMessageText(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 break-words">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" aria-hidden="true" />;
        }
        const isHeading = /^#{1,3}\s+/.test(line);
        const isBullet = /^[-*•]\s+/.test(line);
        const numberedMatch = line.match(/^(\d+)\.\s+(.*)$/);
        const cleanLine = isHeading
          ? line.replace(/^#{1,3}\s+/, '')
          : isBullet
          ? line.replace(/^[-*•]\s+/, '')
          : numberedMatch
          ? numberedMatch[2]
          : line;
        // Render simple **bold** spans safely without HTML injection
        const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g);
        const rendered = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={pIdx} className="font-bold text-[#0E2247]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={pIdx}>{part}</React.Fragment>;
        });

        if (isHeading) {
          return (
            <h4 key={idx} className="text-[13px] font-extrabold text-[#0E2247] pt-1">
              {rendered}
            </h4>
          );
        }
        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#F58A27] shrink-0" aria-hidden="true" />
              <span className="flex-1">{rendered}</span>
            </div>
          );
        }
        if (numberedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0E7490] mt-0.5 shrink-0">
                {numberedMatch[1]}.
              </span>
              <span className="flex-1">{rendered}</span>
            </div>
          );
        }
        return <p key={idx}>{rendered}</p>;
      })}
    </div>
  );
}

export function TravelAssistantWidget() {
  const { publicState, nav, navigate, openContact } = useStore();
  const assistantSettings = useMemo(() => resolveAssistantSettings(publicState), [publicState]);
  const starters = useMemo(
    () => resolveDynamicStarters(publicState, assistantSettings),
    [publicState, assistantSettings]
  );

  const pageContext = useMemo<AssistantPageContext>(() => {
    if (nav.screen === 'package-detail' && nav.param) {
      const pkg = publicState.packages.find((p) => p.slug === nav.param || p.id === nav.param);
      if (pkg) return { screen: nav.screen, param: nav.param, label: `Package: ${pkg.title}` };
    }
    if (nav.screen === 'destination' && nav.param) {
      const dst = publicState.destinations.find((d) => d.slug === nav.param || d.id === nav.param);
      if (dst) return { screen: nav.screen, param: nav.param, label: `Destination: ${dst.name}` };
    }
    if (nav.screen === 'service' && nav.param) {
      const svc = publicState.services.find((s) => s.slug === nav.param || s.id === nav.param);
      if (svc) return { screen: nav.screen, param: nav.param, label: `Service: ${svc.name}` };
    }
    const labels: Record<string, string> = {
      home: 'Home Page',
      packages: 'Holiday Packages',
      customized: 'Customized Holidays',
      destinations: 'Destination Discovery',
    };
    return { screen: nav.screen, param: nav.param, label: labels[nav.screen] };
  }, [nav.screen, nav.param, publicState.packages, publicState.destinations, publicState.services]);

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [langPref, setLangPref] = useState<ChatLanguagePref>(() => {
    if (typeof document !== 'undefined' && document.documentElement.lang === 'ar') return 'ar';
    return assistantSettings.preferredLanguage;
  });

  useEffect(() => {
    const onLangChange = (e: Event) => {
      const next = (e as CustomEvent<{ lang?: string }>).detail?.lang;
      if (next === 'ar') setLangPref('ar');
      else if (next === 'en') setLangPref(assistantSettings.preferredLanguage);
    };
    window.addEventListener('azmeel-lang-change', onLangChange);
    return () => window.removeEventListener('azmeel-lang-change', onLangChange);
  }, [assistantSettings.preferredLanguage]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSavedMessages());
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);

  // Persist completed messages in localStorage so travelers can resume across reloads
  useEffect(() => {
    try {
      const toSave = messages.filter((m) => !m.streaming && !m.error).slice(-MAX_SAVED_MESSAGES);
      if (toSave.length > 0) {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(toSave));
      } else {
        window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setLangPref(assistantSettings.preferredLanguage);
  }, [assistantSettings.preferredLanguage]);

  // Cancel active stream cleanly if widget unmounts or is disabled
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!assistantSettings.enabled) {
      abortRef.current?.abort();
      setOpen(false);
      setStreaming(false);
    }
  }, [assistantSettings.enabled]);

  // Close drawer with Escape key
  useEffect(() => {
    if (!open || minimized) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, minimized]);

  // Auto-scroll to latest streamed chunk
  useEffect(() => {
    if (!open || minimized) return;
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open, minimized, streaming]);

  // Focus input when opened
  useEffect(() => {
    if (open && !minimized) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [open, minimized]);

  const handleNavigate = useCallback(
    (screen: Parameters<typeof navigate>[0], param?: string) => {
      navigate(screen, param);
      if (window.innerWidth < 640) {
        setOpen(false);
      }
    },
    [navigate]
  );

  const handleContact = useCallback(
    (subject: string) => {
      openContact(subject);
    },
    [openContact]
  );

  const clearConversation = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
    setMessages([]);
    setInput('');
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleCopyReply = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  }, []);

  const handleWhatsAppSummary = useCallback(() => {
    const waUrl = buildWhatsAppSummaryUrl(publicState.settings.whatsapp, messages, pageContext.label);
    if (waUrl) {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } else {
      openContact('Azmeel AI — WhatsApp Support');
    }
  }, [publicState.settings.whatsapp, messages, pageContext.label, openContact]);

  const sendMessage = useCallback(
    async (rawText: string, options?: { isRetry?: boolean; replaceAssistantId?: string }) => {
      const text = rawText.trim();
      if (!text || streaming) return;
      if (text.length > MAX_INPUT_CHARS) return;

      const userDir: 'ltr' | 'rtl' =
        langPref === 'ar' ? 'rtl' : langPref === 'en' ? 'ltr' : detectTextDirection(text);
      const assistantId = options?.replaceAssistantId || makeId('ast');

      // Build history prior to this turn (only completed turns with text)
      const historySource = options?.isRetry
        ? messages.filter((m) => m.id !== options.replaceAssistantId)
        : messages;
      const history: ChatTurnInput[] = historySource
        .filter((m) => !m.error && !m.streaming && m.text.trim().length > 0)
        .slice(-MAX_CHAT_HISTORY_TURNS)
        .map((m) => ({ role: m.role, text: m.text.slice(0, MAX_CHAT_HISTORY_CHARS) }));

      if (options?.isRetry && options.replaceAssistantId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === options.replaceAssistantId
              ? {
                  ...m,
                  text: '',
                  dir: userDir,
                  streaming: true,
                  error: undefined,
                  meta: undefined,
                  timestamp: nowLabel(),
                }
              : m
          )
        );
      } else {
        const userMsg: ChatMessage = {
          id: makeId('usr'),
          role: 'user',
          text,
          dir: userDir,
          timestamp: nowLabel(),
        };
        const placeholderMsg: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          text: '',
          dir: userDir,
          streaming: true,
          retryPrompt: text,
          timestamp: nowLabel(),
        };
        setMessages((prev) => [...prev, userMsg, placeholderMsg]);
        setInput('');
      }

      setStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const knowledge = buildPublishedKnowledgePayload(publicState, assistantSettings);
        const response = await fetch('/api/assistant/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({
            message: text,
            history,
            languagePref: langPref,
            knowledge,
            pageContext,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          let errMsg = 'The travel assistant is temporarily unavailable. Please try again.';
          try {
            const payload = (await response.json()) as { error?: string };
            if (payload?.error) errMsg = payload.error;
          } catch {
            // Keep safe fallback message
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    streaming: false,
                    error: errMsg,
                    retryPrompt: text,
                  }
                : m
            )
          );
          return;
        }

        if (!response.body) {
          throw new Error('Streaming response body is unavailable.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let streamError = '';

        const processBlock = (block: string) => {
          const lines = block.split('\n');
          let eventType = 'message';
          const dataLines: string[] = [];

          for (const rawLine of lines) {
            const line = rawLine.replace(/\r$/, '');
            if (line.startsWith('event:')) {
              eventType = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trimStart());
            }
          }

          if (dataLines.length === 0) return;
          const rawData = dataLines.join('\n');

          let parsed: Record<string, unknown> | null = null;
          try {
            parsed = JSON.parse(rawData) as Record<string, unknown>;
          } catch {
            return;
          }

          if (eventType === 'delta' && typeof parsed.text === 'string') {
            accumulated += parsed.text;
            const nextDir: 'ltr' | 'rtl' =
              langPref === 'ar'
                ? 'rtl'
                : langPref === 'en'
                  ? 'ltr'
                  : detectTextDirection(accumulated);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, text: accumulated, dir: nextDir, streaming: true }
                  : m
              )
            );
          } else if (eventType === 'meta') {
            const meta = parsed as unknown as AssistantMetaPayload;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, meta } : m))
            );
          } else if (eventType === 'error' && typeof parsed.error === 'string') {
            streamError = parsed.error;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      streaming: false,
                      error: streamError,
                      retryPrompt: text,
                    }
                  : m
              )
            );
          } else if (eventType === 'done') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, streaming: false } : m
              )
            );
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let sepIdx = buffer.indexOf('\n\n');
          while (sepIdx !== -1) {
            const block = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);
            if (block.trim()) {
              processBlock(block);
            }
            sepIdx = buffer.indexOf('\n\n');
          }
        }

        if (buffer.trim()) {
          processBlock(buffer);
        }

        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== assistantId) return m;
            if (!m.text.trim() && !m.error) {
              return {
                ...m,
                streaming: false,
                error:
                  'No reply was received from the travel assistant. Please retry or contact our travel desk.',
                retryPrompt: text,
              };
            }
            return { ...m, streaming: false };
          })
        );
      } catch (err) {
        if (controller.signal.aborted) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId && m.streaming ? { ...m, streaming: false } : m
            )
          );
          return;
        }
        const message =
          err instanceof Error && err.message
            ? 'Unable to reach the travel assistant right now. Please check your connection and try again.'
            : 'Unable to reach the travel assistant right now.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, streaming: false, error: message, retryPrompt: text }
              : m
          )
        );
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setStreaming(false);
      }
    },
    [assistantSettings, langPref, messages, pageContext, publicState, streaming]
  );

  if (!assistantSettings.enabled) {
    return null;
  }

  const uiIsRtl = langPref === 'ar';
  const welcomeDir = detectTextDirection(assistantSettings.welcomeMessage);

  return (
    <>
      {/* Floating bottom-right launcher + whimsical greeting nudge */}
      {(!open || minimized) && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-40 flex flex-col items-end gap-2">
          {!nudgeDismissed && !minimized && messages.length === 0 && (
            <div className="ai-nudge-float hidden sm:flex items-center gap-2 pl-3.5 pr-2 py-2 rounded-2xl rounded-br-sm bg-white border border-[#CBD5E1] shadow-lg text-xs font-semibold text-[#0E2247]">
              <span>
                {uiIsRtl ? 'أين وجهتك القادمة؟ خطط معي' : 'Where to next? Plan with me!'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNudgeDismissed(true);
                }}
                aria-label="Dismiss greeting"
                className="p-0.5 rounded-full text-[#64748B] hover:text-[#0E2247] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setMinimized(false);
              setNudgeDismissed(true);
            }}
            aria-label={`Open ${assistantSettings.displayName}`}
            className="group inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-[#0E2247] hover:bg-[#1A438B] text-white shadow-xl border border-white/15 transition-all cursor-pointer animate-assistant-pop"
          >
            <span className="relative flex items-center justify-center w-9 h-9 rounded-full shrink-0">
              <span className="ai-launcher-halo absolute inset-0 rounded-full border-2 border-[#F58A27]/70" aria-hidden="true" />
              <AiConciergeEmblem className="w-9 h-9 relative z-10 shadow-xs transition-transform duration-300 group-hover:scale-105" />
            </span>
            <span className="text-sm font-bold tracking-tight whitespace-nowrap">
              {assistantSettings.displayName}
            </span>
            {messages.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#4ADE80]" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {/* Expandable conversation window */}
      {open && !minimized && (
        <section
          role="dialog"
          aria-label={`${assistantSettings.displayName} Travel Assistant`}
          className="fixed inset-0 sm:inset-auto sm:bottom-5 sm:right-5 z-50 sm:w-[404px] sm:h-[620px] sm:max-h-[calc(100vh-40px)] flex flex-col bg-white sm:rounded-2xl shadow-2xl border-0 sm:border sm:border-[#CBD5E1] overflow-hidden animate-assistant-pop"
        >
          {/* Branded Header */}
          <header className="relative overflow-hidden bg-[#0E2247] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
            <AiHeaderWatermark className="absolute inset-0 w-full h-full" />
            <div className="relative z-10 flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ring-1 ring-white/20">
                <AiConciergeEmblem className="w-10 h-10" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold leading-tight truncate">
                  {assistantSettings.displayName}
                </h2>
                <p className="text-[11px] text-white/75 truncate">
                  {uiIsRtl ? 'مستشار السفر الرقمي' : 'Digital Travel Consultant'}
                </p>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-1 shrink-0">
              {/* Auto / EN / AR Language Switch */}
              <div
                role="group"
                aria-label="Conversation language"
                className="inline-flex items-center bg-white/10 rounded-lg p-0.5 mr-1"
              >
                {(['auto', 'en', 'ar'] as ChatLanguagePref[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLangPref(opt)}
                    className={`px-1.5 py-1 rounded text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                      langPref === opt
                        ? 'bg-[#F58A27] text-white'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {opt === 'auto' ? 'Auto' : opt === 'en' ? 'EN' : 'AR'}
                  </button>
                ))}
              </div>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clearConversation}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setMinimized(true)}
                title="Minimize"
                aria-label="Minimize assistant"
                className="hidden sm:inline-flex p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                aria-label="Close assistant"
                className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Scrollable Message Stream */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto bg-[#F4F6FA] px-4 py-4 space-y-4"
          >
            {/* Welcome Card & Dynamic Conversation Starters */}
            <div className="space-y-3">
              <div
                dir={welcomeDir}
                className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm text-[13px] leading-relaxed text-[#1E293B]"
              >
                <AiWelcomeIllustration />
                <div className="p-3.5 space-y-2">
                  {pageContext.label && nav.screen !== 'home' && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EBF1FA] text-[#1A438B] text-[10px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27]" aria-hidden="true" />
                      <span className="truncate max-w-[260px]">{pageContext.label}</span>
                    </div>
                  )}
                  <p>{assistantSettings.welcomeMessage}</p>
                </div>
              </div>

              {messages.length === 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-1">
                    {uiIsRtl ? 'اقتراحات للبدء' : 'Suggested questions'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {starters.map((starter) => (
                      <button
                        key={starter}
                        type="button"
                        onClick={() => sendMessage(starter)}
                        className="text-left px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#1A438B] hover:bg-[#EBF1FA] text-xs font-semibold text-[#0E2247] transition-colors cursor-pointer shadow-xs"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Active Session Conversation History */}
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isRtl = msg.dir === 'rtl';

              if (isUser) {
                return (
                  <div key={msg.id} className="ai-msg-enter flex flex-col items-end">
                    <div
                      dir={msg.dir}
                      className={`max-w-[85%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 bg-[#1A438B] text-white text-[13px] leading-relaxed shadow-xs ${
                        isRtl ? 'text-right' : 'text-left'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-[#64748B] mt-1 px-1">{msg.timestamp}</span>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="ai-msg-enter flex flex-col items-start max-w-[95%]">
                  <div
                    dir={msg.dir}
                    className={`w-full rounded-2xl rounded-tl-sm px-3.5 py-3 bg-white border border-[#E2E8F0] text-[#1E293B] text-[13px] leading-relaxed shadow-xs ${
                      isRtl ? 'text-right' : 'text-left'
                    }`}
                  >
                    {msg.streaming && !msg.text && !msg.error ? (
                      <div className="flex items-center gap-2.5 py-1 text-xs font-medium text-[#475569]" aria-label="Charting your reply">
                        <AiFlightThinkingLoader className="w-20 h-6 shrink-0" />
                        <span>{isRtl ? 'جاري تجهيز اقتراحاتك...' : 'Charting your trip...'}</span>
                      </div>
                    ) : null}

                    {msg.text && (
                      <div>
                        {renderMessageText(msg.text)}
                        {msg.streaming && (
                          <span
                            className="inline-block w-1.5 h-3.5 bg-[#F58A27] ml-1 align-middle animate-pulse"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    )}

                    {msg.error && (
                      <div
                        className={`${
                          msg.text ? 'mt-3 pt-2.5 border-t border-[#FECACA]' : ''
                        } space-y-2`}
                      >
                        <div className="flex items-start gap-2 text-xs text-[#B91C1C]">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{msg.error}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.retryPrompt && (
                            <button
                              type="button"
                              onClick={() =>
                                sendMessage(msg.retryPrompt!, {
                                  isRetry: true,
                                  replaceAssistantId: msg.id,
                                })
                              }
                              disabled={streaming}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0E2247] hover:bg-[#1A438B] text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" aria-hidden="true" />
                              <span>{isRtl ? 'إعادة المحاولة' : 'Retry'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleContact('Azmeel AI — WhatsApp Support')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-bold cursor-pointer"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>{isRtl ? 'واتساب' : 'WhatsApp'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleContact('Azmeel AI — Phone Consultation')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#0E2247] hover:bg-[#F8FAFC] text-[11px] font-bold cursor-pointer"
                          >
                            <Phone className="w-3 h-3" aria-hidden="true" />
                            <span>{isRtl ? 'اتصال' : 'Call Desk'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Validated Package / Destination / Service / Action Cards below reply */}
                  {!msg.streaming && msg.meta && (
                    <div className="w-full">
                      <AssistantCardsBlock
                        meta={msg.meta}
                        onNavigate={handleNavigate}
                        onContact={handleContact}
                        isRtl={isRtl}
                      />
                    </div>
                  )}

                  {/* Dynamic Follow-Up Chips */}
                  {!msg.streaming && msg.meta?.followUps && msg.meta.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.meta.followUps.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => sendMessage(chip)}
                          disabled={streaming}
                          className="px-2.5 py-1.5 rounded-full bg-white border border-[#1A438B]/25 hover:border-[#F58A27] hover:bg-[#FFF4EB] text-[11px] font-semibold text-[#1A438B] hover:text-[#B45309] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2.5 mt-1 px-1 text-[10px] text-[#64748B]">
                    <span>{msg.timestamp}</span>
                    {!msg.streaming && msg.text && !msg.error && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopyReply(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 hover:text-[#0E2247] transition-colors cursor-pointer"
                          aria-label="Copy reply"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-[#15803D]" aria-hidden="true" />
                              <span className="text-[#15803D] font-semibold">
                                {isRtl ? 'تم النسخ' : 'Copied'}
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>{isRtl ? 'نسخ' : 'Copy'}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleWhatsAppSummary}
                          className="inline-flex items-center gap-1 text-[#15803D] hover:text-[#166534] font-semibold transition-colors cursor-pointer"
                        >
                          <WhatsAppIcon className="w-3 h-3" />
                          <span>{isRtl ? 'إرسال ملخص واتساب' : 'Send summary'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input Composer */}
          <footer className="bg-white border-t border-[#CBD5E1] px-3 py-2.5 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-end gap-2"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={MAX_INPUT_CHARS}
                dir={langPref === 'ar' ? 'rtl' : langPref === 'en' ? 'ltr' : detectTextDirection(input)}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder={
                  uiIsRtl
                    ? 'اسأل عن الباقات أو الوجهات أو التأشيرات...'
                    : 'Ask about packages, itineraries, visas...'
                }
                className="flex-1 resize-none max-h-24 px-3 py-2 rounded-xl bg-[#F4F6FA] border border-[#CBD5E1] focus:border-[#1A438B] focus:bg-white text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors"
              />
              <button
                type="submit"
                disabled={streaming || input.trim().length === 0}
                aria-label="Send message"
                className="h-9 w-9 rounded-xl bg-[#F58A27] hover:bg-[#E07616] disabled:bg-[#CBD5E1] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
            <div className="flex items-center justify-between gap-2 mt-1.5 px-1 text-[10px] text-[#64748B]">
              <span>
                {uiIsRtl
                  ? 'المعلومات مستندة إلى باقات أزميل المنشورة فقط'
                  : 'Guidance based on published Azmeel packages only.'}
              </span>
              {input.length > MAX_INPUT_CHARS * 0.75 && (
                <span className="font-mono tabular-nums">
                  {input.length}/{MAX_INPUT_CHARS}
                </span>
              )}
            </div>
          </footer>
        </section>
      )}
    </>
  );
}
