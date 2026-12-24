import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { DestinationGuide } from '../types';
import { useResolvedMediaUrl } from '../repositories/mediaBlobStore';
import { WORDMARK_PATHS } from './flyazmeelWordmarkPaths';

gsap.registerPlugin(MotionPathPlugin);

// Exact Flyazmeel emblem paths extracted verbatim from public/azmeel-logo.svg (viewBox="17 113 778 185")
const LOGO_NAVY_HALF =
  'M215.3 126 Q218.4 125.1 219.3 126.5 L230.8 126.5 L231.3 126 L358.3 126 L359.3 126 L377.8 127 Q386.2 129.1 390.5 135.3 L393 140.3 L394.5 147.8 L394.5 262.8 Q393.1 263.6 394 266.8 L392 272.8 Q389.9 277.1 386.3 280 L381.8 282.5 L377.3 284 Q374.1 283.1 373.3 284.5 L286.8 284.5 L284.5 282.8 L285 277.8 L288 271.3 L291 260.3 L293 256 Q297.2 252.8 303.8 251.5 L307 249.3 Q308.3 247.8 308 244.8 L306.3 242 L299.5 240 L299 236.8 L304 223.3 L306 215.8 L309.3 211 L315.3 208 L319.8 207 L343.8 198 L351 192.8 L352 191.3 L355 184.8 L355 180.8 L354 177.3 L351 172 L344.3 168 L338.3 167.5 L330.3 169 L300.3 180 L294.8 180 L272 165.3 L272 163.3 L276 159.3 L276.5 156.8 Q275.9 153.9 273.8 152.5 L269.3 152 L262.3 155 L257.8 155 L253.8 154 L249.8 152 L238.3 144 L213.5 128.8 L213 127.3 L215.3 126 Z';
const LOGO_ORANGE_HALF =
  'M169.3 125.5 L198.3 125.5 L198.5 126.8 L195.5 130.8 L196 132 Q197.3 131.4 197 132.8 L201 136 L202.3 138 Q203.4 137.6 203 138.8 L205.5 140.8 Q205.1 141.9 206.3 141.5 L211 145.5 L212.8 148 Q213.9 147.6 213.5 148.8 L224.5 158.8 Q224.1 159.9 225.3 159.5 L243 176.3 Q242.6 177.4 243.8 177 L249 181.8 Q253.4 186.8 252.5 197.3 L249.8 199.5 L240.8 202 L225.3 208 L222.8 208 L220.8 207.5 L212.3 201 L199.3 193.5 L193.8 189 L191.3 188 L182.8 188 Q178.3 188.7 176 191.8 Q175.7 194.6 177 195.8 L200 225.3 L203.5 231.3 L204.5 236.8 L204.5 251.3 L205 251.8 L205.5 275.3 L207 279 L210.8 279 Q211.6 277.6 214.3 278 Q218.6 276.6 221 273.3 L223.5 267.8 L225 260.8 L232 239.3 L234 236 L239.3 234.5 L241.8 233 L247.8 231.5 L250.3 230 L262.3 226.5 L265 228 L269.5 236.8 L270 244.3 L269.5 244.8 L269.5 248.3 L267 262.8 L265.5 278.8 L264.5 282.3 L262.8 284.5 L260.8 285.5 L169.8 285.5 L165.3 284.5 L160.8 282.5 L155 277.3 L151.5 271.8 L150 265.8 L150 260.3 L152.3 257 L154.3 256 L180.3 256 L183 255 L184 253.3 L184 249.3 L182.3 247 L179.8 246 L71.8 246 L66.8 244.5 L64.5 242.3 Q63.3 240.5 64 236.8 L65.5 234 L71.3 232 L155.8 232 L158.8 231 L160 229.8 L161 227.3 L160.5 224.8 L158.3 222.5 L156.8 222 L132.3 222 L127.5 219.3 Q125.3 217.2 126 212.3 L129.3 208.5 L132.3 207.5 L157.8 207.5 L161 204.8 L161 200.8 L160 199 L157.8 198 L123.8 198 Q122.9 196.6 119.8 197.5 L115.5 194.3 L115 188.3 Q116.4 187.7 116 186 L119.8 184 Q122.1 184.6 122.8 183.5 L131.3 183.5 L131.8 184 L144.3 184 Q145 182.8 147.8 183.5 L150 181.3 Q150.8 175.7 147.8 174 L145.8 173.5 L86.3 173.5 Q85.6 174.6 83.3 174 L82.3 173.5 L81.3 174 L80.8 173.5 L72.3 173.5 L67.5 170.3 L66.5 166.8 L67 164.3 L70.3 160.5 L75.8 159.5 L172.3 159.5 L174.5 157.8 Q175.8 156 175 152.3 L173.8 150.5 L171.3 149.5 L154.8 149.5 L151 148 Q150 146.5 150.5 142.8 L153 136.3 L158.8 130 L164.8 126.5 L169.3 125.5 Z';
const LOGO_PILL_TOP =
  'M24.3 159.5 L53.8 159.5 L58.5 162.8 Q59.8 164.7 59 168.8 L56.8 172 L54.3 173.5 L24.3 173.5 L20 170.3 L19 167.3 L19 164.8 L22.8 160 L24.3 159.5 Z';
const LOGO_PILL_BOT =
  'M79.3 207.5 L107.8 207.5 L112 210.3 Q113.7 212.3 113 216.8 L109.8 221 L107.3 222 L80.3 222 L76.8 221 L74 218.3 Q72.7 216.8 73 213.8 L74.5 210 L77.3 208 L79.3 207.5 Z';

// Curved path starting far bottom-left and arriving at the exact emblem center (268, 205)
const FLIGHT_PATH_LOCAL =
  'M -340 480 C -210 430, -90 315, 70 250 C 165 212, 225 205, 268 205';

const ARABIC_WORDMARK_PATHS = WORDMARK_PATHS.filter((d) => {
  const m = d.match(/^M[\d.]+\s+([\d.]+)/);
  return m ? Number(m[1]) < 200 : false;
});
const ENGLISH_WORDMARK_PATHS = WORDMARK_PATHS.filter((d) => {
  const m = d.match(/^M[\d.]+\s+([\d.]+)/);
  return m ? Number(m[1]) >= 200 : true;
});

/**
 * Act 1: ~10.0s Museum-Grade Flyazmeel Launch Film Intro.
 * 1) Majestic ~2.75s flight-in of the EXACT Flyazmeel logo plane along a glowing contrail curve
 * 2) Real Orange & Navy badge halves assemble tightly around the plane + amber spark + speed pills
 * 3) Arabic "فلاي أزميل" blueprint outline traces slightly ahead of "Flyazmeel", then fills left-to-right over 2.2s
 * 4) Generous admiring hold with breathing float, double specular sheen & golden "Ready for Departure" stamp + compass burst at 100%
 * 5) Calm luxury crossfade + gentle lift straight onto the live homepage
 */
export function IntroCurtain({ preloadSrc }: { preloadSrc?: string }) {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [progress, setProgress] = useState(0);

  const { url: resolvedHeroSrc } = useResolvedMediaUrl(preloadSrc);
  const rootRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const meridiansRef = useRef<SVGSVGElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const trailGlowRef = useRef<SVGPathElement>(null);
  const flyingPlaneRef = useRef<SVGGElement>(null);
  const navyHalfRef = useRef<SVGGElement>(null);
  const orangeHalfRef = useRef<SVGGElement>(null);
  const pillsRef = useRef<SVGGElement>(null);
  const sparkRef = useRef<SVGCircleElement>(null);
  const fullLogoRef = useRef<HTMLImageElement>(null);
  const outlineGroupRef = useRef<SVGGElement>(null);
  const arabicOutlineRefs = useRef<(SVGPathElement | null)[]>([]);
  const englishOutlineRefs = useRef<(SVGPathElement | null)[]>([]);
  const radarSweepRef = useRef<SVGGElement>(null);
  const compassBurstRef = useRef<SVGCircleElement>(null);
  const departureStampRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLImageElement>(null);
  const scanEdgeRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const counterWrapRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const dismiss = useCallback(() => {
    tlRef.current?.kill();
    document.body.style.overflow = '';
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!resolvedHeroSrc) return;
    const img = new Image();
    img.src = resolvedHeroSrc;
  }, [resolvedHeroSrc]);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, dismiss]);

  // Master ~10.0s GSAP timeline choreography
  useEffect(() => {
    if (!visible) return;
    const root = rootRef.current;
    const trail = trailRef.current;
    const trailGlow = trailGlowRef.current;
    if (!root || !trail || !trailGlow) return;

    const progressObj = { val: 0 };
    const pathLen = trail.getTotalLength();

    const ctx = gsap.context(() => {
      if (meridiansRef.current) {
        gsap.to(meridiansRef.current, {
          rotate: 40,
          duration: 16,
          ease: 'none',
        });
      }
      if (radarSweepRef.current) {
        gsap.to(radarSweepRef.current, {
          rotate: 360,
          duration: 7,
          repeat: 1,
          ease: 'none',
          transformOrigin: '320px 320px',
        });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = '';
          setVisible(false);
        },
      });
      tlRef.current = tl;

      // Initial states
      gsap.set(bottomBarRef.current, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(meridiansRef.current, { opacity: 0, scale: 0.9 });
      gsap.set(glowRef.current, { opacity: 0, scale: 0.8 });
      gsap.set([trail, trailGlow], {
        strokeDasharray: pathLen,
        strokeDashoffset: pathLen,
        opacity: 1,
      });
      gsap.set(flyingPlaneRef.current, {
        opacity: 0,
        scale: 0.85,
        transformOrigin: 'center center',
      });
      gsap.set(orangeHalfRef.current, { x: -92, opacity: 0 });
      gsap.set(navyHalfRef.current, { x: 92, opacity: 0 });
      gsap.set(pillsRef.current, { x: -64, opacity: 0 });
      gsap.set(sparkRef.current, { opacity: 0, scale: 0.35, transformOrigin: 'center center' });
      gsap.set(compassBurstRef.current, { opacity: 0, scale: 0.65, transformOrigin: '320px 320px' });
      gsap.set(departureStampRef.current, { opacity: 0, y: 10, scale: 0.92 });
      gsap.set(fullLogoRef.current, { opacity: 0 });
      gsap.set(outlineGroupRef.current, { opacity: 1 });
      const arabicPaths = arabicOutlineRefs.current.filter((p): p is SVGPathElement => Boolean(p));
      const englishPaths = englishOutlineRefs.current.filter((p): p is SVGPathElement => Boolean(p));
      [...arabicPaths, ...englishPaths].forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(wordmarkRef.current, {
        clipPath: 'inset(0% 100% 0% 50.5%)',
        opacity: 1,
      });
      gsap.set(scanEdgeRef.current, { left: '50.5%', opacity: 0 });
      gsap.set(sheenRef.current, { xPercent: -135, opacity: 1 });
      gsap.set(ruleRef.current, { scaleX: 0, transformOrigin: 'center' });
      gsap.set(taglineRef.current, { opacity: 0, y: 14 });
      gsap.set(counterWrapRef.current, { opacity: 0, y: 18 });

      // Beat 1 (0.0s - 2.95s): Slower, majestic Flyazmeel plane flight-in (~2.75s) + oversized 00 -> 100 gauge begins
      tl.to(meridiansRef.current, { opacity: 1, scale: 1, duration: 1.4, ease: 'power3.out' }, 0)
        .to(glowRef.current, { opacity: 0.85, scale: 1, duration: 1.9, ease: 'power2.out' }, 0.15)
        .to(counterWrapRef.current, { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }, 0.15)
        .to(bottomBarRef.current, { scaleX: 1, duration: 8.65, ease: 'power1.inOut' }, 0)
        .to(
          progressObj,
          {
            val: 100,
            duration: 8.65,
            ease: 'power2.inOut',
            onUpdate: () => setProgress(Math.round(progressObj.val)),
          },
          0
        )
        .to(flyingPlaneRef.current, { opacity: 1, scale: 1, duration: 0.42, ease: 'power2.out' }, 0.18)
        .to(
          flyingPlaneRef.current,
          {
            motionPath: {
              path: trail,
              align: trail,
              alignOrigin: [0.5, 0.5],
              autoRotate: false,
            },
            duration: 2.75,
            ease: 'power3.inOut',
          },
          0.18
        )
        .to(
          [trail, trailGlow],
          {
            strokeDashoffset: 0,
            duration: 2.75,
            ease: 'power3.inOut',
          },
          0.18
        )

        // Beat 2 (2.82s - 3.92s): Real Orange & Navy badge halves assemble around the exact plane + amber spark + speed pills
        .to([trail, trailGlow], { opacity: 0, duration: 0.7, ease: 'power2.out' }, 2.95)
        .to(orangeHalfRef.current, { x: 0, opacity: 1, duration: 0.78, ease: 'power4.out' }, 2.86)
        .to(navyHalfRef.current, { x: 0, opacity: 1, duration: 0.78, ease: 'power4.out' }, 2.86)
        .to(sparkRef.current, { opacity: 0.9, scale: 2, duration: 0.68, ease: 'power3.out' }, 2.92)
        .to(sparkRef.current, { opacity: 0, scale: 2.8, duration: 0.45, ease: 'power2.in' }, 3.3)
        .to(pillsRef.current, { x: 0, opacity: 1, duration: 0.66, ease: 'power3.out' }, 3.24)
        .to(flyingPlaneRef.current, { opacity: 0, duration: 0.28, ease: 'power1.out' }, 3.16)
        .to(fullLogoRef.current, { opacity: 1, duration: 0.34, ease: 'power1.out' }, 3.58)

        // Beat 3 (3.45s - 6.75s): Arabic outline traces slightly ahead of English -> slow 2.2s L -> R solid fill + glowing scan edge
        .to(
          arabicPaths,
          {
            strokeDashoffset: 0,
            duration: 0.9,
            stagger: { amount: 0.36, from: 'start' },
            ease: 'power2.inOut',
          },
          3.45
        )
        .to(
          englishPaths,
          {
            strokeDashoffset: 0,
            duration: 0.92,
            stagger: { amount: 0.4, from: 'start' },
            ease: 'power2.inOut',
          },
          3.82
        )
        .to(scanEdgeRef.current, { opacity: 1, duration: 0.2, ease: 'power1.out' }, 4.52)
        .to(
          wordmarkRef.current,
          {
            clipPath: 'inset(0% 0% 0% 50.5%)',
            duration: 2.2,
            ease: 'power2.inOut',
          },
          4.55
        )
        .to(
          scanEdgeRef.current,
          {
            left: '100%',
            duration: 2.2,
            ease: 'power2.inOut',
          },
          4.55
        )
        .to(scanEdgeRef.current, { opacity: 0, duration: 0.32, ease: 'power2.out' }, 6.65)
        .to(outlineGroupRef.current, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 6.55)

        // Beat 4 (6.50s - 9.00s): Tagline, hold, breathing float, double sheen + grand 100% golden departure stamp & compass burst
        .to(ruleRef.current, { scaleX: 1, duration: 0.72, ease: 'power3.out' }, 6.45)
        .to(taglineRef.current, { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out' }, 6.6)
        .to(sheenRef.current, { xPercent: 235, duration: 0.98, ease: 'power2.inOut' }, 6.95)
        .to(lockupRef.current, { y: -7, duration: 1.05, ease: 'sine.inOut' }, 6.85)
        .to(lockupRef.current, { y: 0, duration: 1.05, ease: 'sine.inOut' }, 7.9)
        .set(sheenRef.current, { xPercent: -135, opacity: 0.62 }, 7.92)
        .to(sheenRef.current, { xPercent: 235, duration: 0.92, ease: 'power2.inOut' }, 7.94)
        .to(glowRef.current, { scale: 1.16, opacity: 1, duration: 1.1, ease: 'sine.inOut' }, 7.1)
        // Grand 100% moment: golden "Ready for Departure" stamp + crisp radial compass burst
        .to(
          compassBurstRef.current,
          { opacity: 0.65, scale: 1.38, duration: 0.72, ease: 'power3.out' },
          8.35
        )
        .to(
          compassBurstRef.current,
          { opacity: 0, scale: 1.68, duration: 0.48, ease: 'power2.in' },
          8.72
        )
        .to(
          departureStampRef.current,
          { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: 'back.out(1.4)' },
          8.3
        )

        // Beat 5 (9.02s - 10.00s): Calm luxury crossfade + gentle lift straight onto the live homepage
        .to(
          [lockupRef.current, counterWrapRef.current],
          {
            opacity: 0,
            y: -16,
            duration: 0.68,
            ease: 'power2.inOut',
          },
          9.02
        )
        .to(
          root,
          {
            opacity: 0,
            scale: 1.03,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          9.1
        );
    }, root);

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [visible]);

  if (!visible) return null;

  const isMilestone =
    (progress >= 24 && progress <= 26) ||
    (progress >= 49 && progress <= 51) ||
    (progress >= 74 && progress <= 76) ||
    progress >= 99;

  const statusText =
    progress < 28
      ? 'Cleared for takeoff'
      : progress < 44
        ? 'Assembling emblem'
        : progress < 68
          ? 'Filling Flyazmeel mark'
          : progress < 96
            ? 'Preparing departures'
            : 'Ready to explore';

  const filledTicks = Math.floor(progress / 10);
  const airportRoutes = ['ZRH · SWISS', 'LHR · LONDON', 'IST · ISTANBUL', 'DXB · DUBAI', 'GYD · BAKU', 'ULH · ALULA', 'CAI · CAIRO'];
  const activeRoute = airportRoutes[Math.min(airportRoutes.length - 1, Math.floor((progress / 100) * airportRoutes.length))];

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading Azmeel Travels"
      className="fixed inset-0 z-[95] bg-gradient-to-br from-[#FFFFFF] via-[#F4F6FA] to-[#EBF1FA] flex flex-col items-center justify-between p-6 sm:p-10 overflow-hidden will-change-transform"
    >
      {/* Subtle warm ambient amber glow breathing behind the logo lockup */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[620px] h-[250px] sm:h-[320px] rounded-full z-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245, 138, 39, 0.14) 0%, rgba(26, 67, 139, 0.06) 45%, rgba(255, 255, 255, 0) 72%)',
        }}
      />

      {/* Architectural globe meridian rings & compass ticks */}
      <svg
        ref={meridiansRef}
        viewBox="0 0 640 640"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] sm:w-[740px] sm:h-[740px] z-10"
      >
        <circle cx="320" cy="320" r="286" stroke="#1A438B" strokeOpacity="0.07" strokeWidth="1" />
        <circle
          cx="320"
          cy="320"
          r="230"
          stroke="#0E7490"
          strokeOpacity="0.09"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <ellipse cx="320" cy="320" rx="118" ry="286" stroke="#1A438B" strokeOpacity="0.055" strokeWidth="1" />
        <ellipse cx="320" cy="320" rx="286" ry="96" stroke="#1A438B" strokeOpacity="0.05" strokeWidth="1" />
        <path
          d="M320 18V46M320 594V622M18 320H46M594 320H622"
          stroke="#F58A27"
          strokeOpacity="0.32"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="320" cy="34" r="3" fill="#F58A27" fillOpacity="0.45" />
        {/* Crisp radial compass burst fired at 100% */}
        <circle
          ref={compassBurstRef}
          cx="320"
          cy="320"
          r="210"
          stroke="#F58A27"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          strokeDasharray="6 10"
        />
        {/* Gentle rotating compass/radar sweep arc */}
        <g ref={radarSweepRef}>
          <path
            d="M320 320L320 34A286 286 0 0 1 463 72Z"
            fill="url(#az-radar-sweep)"
          />
        </g>
        <defs>
          <radialGradient id="az-radar-sweep" cx="320" cy="320" r="286" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F58A27" stopOpacity="0" />
            <stop offset="65%" stopColor="#0E7490" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#F58A27" stopOpacity="0.1" />
          </radialGradient>
        </defs>
      </svg>

      {/* Soft drifting horizon atmosphere & subtle amber dust motes */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[11] overflow-hidden">
        <div
          className="ai-plane-glide absolute -left-24 top-[22%] w-64 h-24 rounded-full blur-3xl opacity-35"
          style={{ background: 'rgba(14, 116, 144, 0.14)' }}
        />
        <div
          className="ai-avatar-float absolute -right-16 bottom-[24%] w-72 h-28 rounded-full blur-3xl opacity-40"
          style={{ background: 'rgba(245, 138, 39, 0.14)' }}
        />
        <span className="ai-nudge-float absolute left-[18%] top-[28%] w-1.5 h-1.5 rounded-full bg-[#F58A27]/35" />
        <span
          className="ai-nudge-float absolute right-[22%] top-[34%] w-2 h-2 rounded-full bg-[#1A438B]/20"
          style={{ animationDelay: '0.8s' }}
        />
        <span
          className="ai-nudge-float absolute left-[28%] bottom-[30%] w-1.5 h-1.5 rounded-full bg-[#0E7490]/25"
          style={{ animationDelay: '1.5s' }}
        />
        <span
          className="ai-nudge-float absolute right-[16%] bottom-[38%] w-1 h-1 rounded-full bg-[#F58A27]/45"
          style={{ animationDelay: '2.1s' }}
        />
      </div>

      {/* Top row: Brand location label + Skip button */}
      <div className="relative z-30 w-full flex items-center justify-between">
        <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-[#475569]">
          DMM · Jubail · Khobar
        </span>
        <button
          type="button"
          onClick={dismiss}
          className="px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-[#0E2247] text-[#0E2247] hover:text-white border border-[#CBD5E1] text-[11px] font-bold tracking-wide transition-colors cursor-pointer"
        >
          Skip Intro →
        </button>
      </div>

      {/* Center stage: Exact Flyazmeel logo plane flies in, badge assembles, wordmark outline fills L -> R */}
      <div ref={lockupRef} className="relative z-20 flex flex-col items-center will-change-transform">
        <div className="relative w-[300px] sm:w-[480px] md:w-[580px] aspect-[778/185]">
          <svg
            viewBox="17 113 778 185"
            fill="none"
            className="absolute inset-0 w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="az-assembly-trail" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0E7490" stopOpacity="0.1" />
                <stop offset="55%" stopColor="#1A438B" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#F58A27" stopOpacity="0.95" />
              </linearGradient>
              <mask id="az-exact-plane-mask">
                <rect x="173" y="126" width="184" height="155" rx="8" fill="white" />
                <path d={LOGO_NAVY_HALF} fill="black" fillRule="evenodd" />
                <path d={LOGO_ORANGE_HALF} fill="black" fillRule="evenodd" />
              </mask>
            </defs>

            {/* Contrail curve sweeping from bottom-left into exact emblem center (268, 205) */}
            <path
              ref={trailGlowRef}
              d={FLIGHT_PATH_LOCAL}
              stroke="#F58A27"
              strokeOpacity="0.22"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              ref={trailRef}
              d={FLIGHT_PATH_LOCAL}
              stroke="url(#az-assembly-trail)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Amber dock-spark ring centered precisely on the emblem */}
            <circle
              ref={sparkRef}
              cx="268"
              cy="205"
              r="58"
              stroke="#F58A27"
              strokeWidth="2.5"
            />

            {/* Assembling badge halves: exact real Flyazmeel paths snapping around the plane */}
            <g ref={orangeHalfRef}>
              <path d={LOGO_ORANGE_HALF} fill="#F58A27" fillRule="evenodd" />
            </g>
            <g ref={navyHalfRef}>
              <path d={LOGO_NAVY_HALF} fill="#1A438B" fillRule="evenodd" />
            </g>
            <g ref={pillsRef}>
              <path d={LOGO_PILL_TOP} fill="#F58A27" fillRule="evenodd" />
              <path d={LOGO_PILL_BOT} fill="#F58A27" fillRule="evenodd" />
            </g>

            {/* Verbatim bilingual wordmark BLUEPRINT OUTLINE layer (Arabic traces ahead of English before L -> R fill) */}
            <g ref={outlineGroupRef}>
              {ARABIC_WORDMARK_PATHS.map((d, idx) => (
                <path
                  key={`ar-${idx}`}
                  ref={(el) => {
                    arabicOutlineRefs.current[idx] = el;
                  }}
                  d={d}
                  fill="none"
                  stroke="#1A438B"
                  strokeOpacity="0.65"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
              {ENGLISH_WORDMARK_PATHS.map((d, idx) => (
                <path
                  key={`en-${idx}`}
                  ref={(el) => {
                    englishOutlineRefs.current[idx] = el;
                  }}
                  d={d}
                  fill="none"
                  stroke="#1A438B"
                  strokeOpacity="0.62"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
            </g>

            {/* Exact Flyazmeel logo airplane silhouette flying in along the arc */}
            <g ref={flyingPlaneRef}>
              <rect
                x="173"
                y="126"
                width="184"
                height="155"
                fill="#1A438B"
                mask="url(#az-exact-plane-mask)"
              />
            </g>
          </svg>

          {/* Crisp finalized real Flyazmeel emblem (left half lock-in after assembly) */}
          <img
            ref={fullLogoRef}
            src="/azmeel-logo.svg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain select-none will-change-transform"
            style={{ clipPath: 'inset(0% 49.5% 0% 0%)' }}
          />

          {/* Real solid Navy + Orange Wordmark wiping smoothly LEFT -> RIGHT over the outline */}
          <img
            ref={wordmarkRef}
            src="/azmeel-logo.svg"
            alt="Flyazmeel — Azmeel Travels"
            className="absolute inset-0 w-full h-full object-contain select-none will-change-transform"
            style={{ clipPath: 'inset(0% 100% 0% 50.5%)' }}
          />

          {/* Glowing orange scan-edge bar escorting the left-to-right fill */}
          <div
            ref={scanEdgeRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-[4%] bottom-[4%] w-[2px] rounded-full bg-[#F58A27] shadow-[0_0_12px_3px_rgba(245,138,39,0.55)]"
            style={{ left: '50.5%' }}
          />

          {/* Specular light-sheen glint masked strictly to the actual logo strokes */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none overflow-hidden"
            style={{
              WebkitMaskImage: "url('/azmeel-logo.svg')",
              maskImage: "url('/azmeel-logo.svg')",
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          >
            <div
              ref={sheenRef}
              className="w-[38%] h-[200%] -top-[50%] relative bg-gradient-to-r from-transparent via-white/85 to-transparent -skew-x-[22deg]"
            />
          </div>
        </div>

        <div
          ref={ruleRef}
          aria-hidden="true"
          className="mt-6 h-[1.5px] w-44 sm:w-64 bg-gradient-to-r from-transparent via-[#F58A27] to-transparent"
        />
        <p
          ref={taglineRef}
          className="mt-3.5 font-serif-editorial italic text-lg sm:text-2xl text-[#0E2247]/85 tracking-wide text-center"
        >
          Curating journeys beyond the ordinary
        </p>
        {/* Grand 100% golden departure stamp */}
        <div
          ref={departureStampRef}
          className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFF4EB] via-[#FFFFFF] to-[#FFF4EB] border border-[#F58A27]/55 shadow-sm text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-[#B45309] font-bold"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27]" aria-hidden="true" />
          <span>Ready for Departure</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27]" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Cinematic Stage Counter: status + 10-tick flight-instrument gauge + outlined-to-filled 00 -> 100 */}
      <div
        ref={counterWrapRef}
        className="relative z-20 w-full flex items-end justify-between gap-6 pb-2"
      >
        <div className="space-y-2 pb-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/80 border border-[#CBD5E1]/80 text-[10px] font-mono tracking-[0.16em] text-[#0E2247] shadow-xs">
            <span className="text-[#64748B]">DMM</span>
            <span className="text-[#F58A27] font-bold">→</span>
            <span className="font-bold">{activeRoute}</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#1A438B]">
            <span
              className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                isMilestone ? 'bg-[#F58A27] scale-125' : 'bg-[#0E7490]'
              }`}
              aria-hidden="true"
            />
            <span>{statusText}</span>
          </div>
          {/* 10-tick segmented flight-instrument gauge */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, idx) => {
              const lit = idx < filledTicks;
              const activeEdge = idx === filledTicks && progress < 100;
              return (
                <span
                  key={idx}
                  className={`h-[6px] rounded-[2px] transition-[width,background-color] duration-200 ${
                    lit
                      ? 'w-5 bg-gradient-to-r from-[#1A438B] to-[#0E2247]'
                      : activeEdge
                        ? 'w-5 bg-[#F58A27]'
                        : 'w-3.5 bg-[#CBD5E1]/80'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Giant Outlined-to-Filled Stage Numeral (00 -> 100) */}
        <div
          className={`relative flex items-baseline gap-1 font-serif-editorial tabular-nums leading-none select-none transition-transform duration-200 ${
            isMilestone ? 'scale-[1.03]' : 'scale-100'
          }`}
        >
          <span className="relative inline-block">
            {/* Outlined base numeral */}
            <span
              aria-hidden="true"
              className="font-semibold tracking-[-0.04em] text-transparent"
              style={{
                fontSize: 'clamp(4.5rem, 12vw, 9.25rem)',
                WebkitTextStroke: '1.5px rgba(14, 34, 71, 0.28)',
              }}
            >
              {String(progress).padStart(2, '0')}
            </span>
            {/* Solid Navy fill rising bottom-to-top inside the exact numeral */}
            <span
              className="absolute inset-0 font-semibold tracking-[-0.04em] text-[#0E2247] transition-[clip-path] duration-75"
              style={{
                fontSize: 'clamp(4.5rem, 12vw, 9.25rem)',
                clipPath: `inset(${Math.max(0, 100 - progress)}% 0% 0% 0%)`,
              }}
            >
              {String(progress).padStart(2, '0')}
            </span>
          </span>
          <span
            className="italic font-semibold text-[#F58A27]"
            style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.9rem)' }}
          >
            %
          </span>
        </div>
      </div>

      {/* Edge-to-edge bold hairline progress bar across the very bottom */}
      <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-[4px] bg-[#CBD5E1]/60 z-30">
        <div
          ref={bottomBarRef}
          className="h-full w-full bg-gradient-to-r from-[#0E2247] via-[#1A438B] via-60% to-[#F58A27]"
        />
      </div>
    </div>
  );
}

/**
 * Act 2 & 4: Signature desktop magnetic cursor lens.
 * Activates only on pointer: fine devices and reacts to [data-cursor="..."] targets.
 */
export function CursorLens() {
  const pillRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = pillRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      const next = target?.getAttribute('data-cursor') || '';
      setLabel((prev) => (prev === next ? prev : next));
    };

    const onLeave = () => setLabel('');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[70] pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-[opacity,transform] duration-200 ${
        label ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
      }`}
    >
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0E2247]/92 backdrop-blur-md text-white text-[11px] font-bold tracking-wide shadow-xl border border-white/20 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27]" />
        {label}
      </span>
    </div>
  );
}

/**
 * Subtle magnetic cursor pull wrapper for flagship CTA buttons (pointer: fine only).
 */
export function MagneticWrap({
  children,
  className = '',
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: 'power3.out' });
  };

  const handleLeave = () => {
    const el = wrapRef.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-flex ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Seamless clickable editorial destination marquee pulling live published destinations.
 */
export function DestinationMarquee({
  destinations,
  onSelect,
}: {
  destinations: DestinationGuide[];
  onSelect: (slug: string) => void;
}) {
  if (destinations.length < 2) return null;
  const loop = [...destinations, ...destinations];

  return (
    <div
      aria-label="Featured destinations ribbon"
      className="marquee-wrap relative overflow-hidden border-y border-[#CBD5E1]/70 bg-white/80 backdrop-blur-xs py-3.5"
    >
      <div className="marquee-track items-center gap-8 pr-8">
        {loop.map((d, idx) => (
          <button
            key={`${d.id}-${idx}`}
            type="button"
            onClick={() => onSelect(d.slug)}
            data-cursor="Explore"
            className="group inline-flex items-center gap-3 text-[#0E2247] hover:text-[#1A438B] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span className="font-serif-editorial italic text-xl sm:text-2xl font-semibold tracking-wide group-hover:text-[#F58A27] transition-colors">
              {d.name}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#64748B]">
              {d.country}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27]/60 ml-2" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Minimal vertical hairline chapter navigator on wide desktop screens (xl+).
 */
export function ChapterRail({
  chapters,
}: {
  chapters: { id: string; label: string }[];
}) {
  const [activeId, setActiveId] = useState(chapters[0]?.id || '');

  useEffect(() => {
    if (chapters.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { threshold: [0.25, 0.5, 0.75], rootMargin: '-15% 0px -35% 0px' }
    );

    chapters.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [chapters]);

  if (chapters.length < 3) return null;

  return (
    <nav
      aria-label="Page chapters"
      className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5"
    >
      {chapters.map((ch, idx) => {
        const active = activeId === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() =>
              document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            aria-label={`Jump to ${ch.label}`}
            className="group flex items-center gap-2 cursor-pointer"
          >
            <span
              className={`text-[10px] font-mono tracking-wider transition-[opacity,transform] duration-200 ${
                active
                  ? 'opacity-100 translate-x-0 text-[#0E2247] font-bold bg-white/85 px-1.5 py-0.5 rounded shadow-xs border border-[#E2E8F0]'
                  : 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-[#475569]'
              }`}
            >
              {String(idx + 1).padStart(2, '0')} · {ch.label}
            </span>
            <span
              className={`block rounded-full transition-[width,background-color] duration-200 ${
                active
                  ? 'w-5 h-1.5 bg-[#F58A27]'
                  : 'w-2 h-1.5 bg-[#94A3B8]/70 group-hover:w-3.5 group-hover:bg-[#1A438B]'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
