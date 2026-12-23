import { useMemo, useState } from 'react';
import { Download, Search, Trash2, Save, Inbox, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { InquiryRecord, InquiryStatus } from '../../types';

const STATUS_OPTIONS: InquiryStatus[] = ['New', 'Contacted', 'Quoted', 'Closed'];

const STATUS_STYLE: Record<InquiryStatus, string> = {
  New: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]',
  Contacted: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  Quoted: 'bg-[#E0F2FE] text-[#0E7490] border-[#BAE6FD]',
  Closed: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
};

function sanitizeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  // Neutralize formula injection in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function InquiriesManagerPanel() {
  const { state, updateInquiry, deleteInquiry, notify } = useStore();
  const [statusFilter, setStatusFilter] = useState<'All' | InquiryStatus>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const out: Record<'All' | InquiryStatus, number> = { All: state.inquiries.length, New: 0, Contacted: 0, Quoted: 0, Closed: 0 };
    for (const inq of state.inquiries) {
      const st = inq.status || 'New';
      out[st] = (out[st] || 0) + 1;
    }
    return out;
  }, [state.inquiries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.inquiries.filter((inq) => {
      const st = inq.status || 'New';
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.id.toLowerCase().includes(q) ||
        inq.fullName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q) ||
        inq.subject.toLowerCase().includes(q) ||
        inq.notes.toLowerCase().includes(q)
      );
    });
  }, [state.inquiries, statusFilter, query]);

  const selected: InquiryRecord | null = state.inquiries.find((i) => i.id === selectedId) || null;

  const openInquiry = (inq: InquiryRecord) => {
    setSelectedId(inq.id);
    setNoteDraft(inq.internalNote || '');
    setConfirmDeleteId(null);
  };

  const handleStatusChange = async (inq: InquiryRecord, nextStatus: InquiryStatus) => {
    try {
      await updateInquiry(inq.id, { status: nextStatus });
      notify(`${inq.id} marked as ${nextStatus}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update inquiry status.', 'warning');
    }
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    setSavingNote(true);
    try {
      await updateInquiry(selected.id, { internalNote: noteDraft });
      notify('Internal advisor note saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save note.', 'warning');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteInquiry(id);
      if (selectedId === id) setSelectedId(null);
      setConfirmDeleteId(null);
      notify('Inquiry deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete inquiry.', 'warning');
    }
  };

  const exportCsv = () => {
    const header = ['ID', 'Status', 'Type', 'Subject', 'Full Name', 'Email', 'Phone', 'Travelers', 'Travel Date', 'Notes', 'Internal Note', 'Created At'];
    const rows = filtered.map((i) => [
      i.id,
      i.status || 'New',
      i.type,
      i.subject,
      i.fullName,
      i.email,
      i.phone,
      i.travelers,
      i.travelDate || 'Flexible',
      i.notes,
      i.internalNote || '',
      i.createdAt,
    ]);
    const csv = [header, ...rows].map((row) => row.map(sanitizeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `azmeel-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify(`Exported ${filtered.length} inquiry record(s) to CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Status Summary Filter Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {(['All', ...STATUS_OPTIONS] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
              statusFilter === st
                ? 'bg-[#EBF1FA] border-[#1A438B] text-[#0E2247]'
                : 'bg-white border-[#CBD5E1] hover:border-[#1A438B]/50 text-[#334155]'
            }`}
          >
            <div className="text-[11px] font-semibold">{st}</div>
            <div className="text-xl font-extrabold font-mono tabular-nums mt-0.5">{counts[st]}</div>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, phone, ID, or subject..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg"
          />
        </div>
        <button
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] disabled:opacity-45 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV ({filtered.length})
        </button>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Inbox className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-bold text-[#0F172A]">No matching inquiries</div>
              <p className="text-xs text-[#64748B]">
                Customer requests submitted from package, custom holiday, or quick callback forms persist here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">ID / Date</th>
                    <th className="px-4 py-3">Traveler</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {filtered.map((inq) => {
                    const st = inq.status || 'New';
                    const isSelected = selectedId === inq.id;
                    return (
                      <tr
                        key={inq.id}
                        onClick={() => openInquiry(inq)}
                        className={`cursor-pointer transition-colors ${isSelected ? 'bg-[#EBF1FA]/60' : 'hover:bg-[#F8FAFC]'}`}
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-mono font-bold text-[#1A438B]">{inq.id}</div>
                          <div className="text-[11px] font-mono text-[#64748B]">{inq.createdAt}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#0F172A]">{inq.fullName}</div>
                          <div className="text-[11px] text-[#64748B]">{inq.email || inq.phone}</div>
                        </td>
                        <td className="px-4 py-3 max-w-[240px]">
                          <div className="font-medium text-[#334155] truncate">{inq.subject}</div>
                          <div className="text-[11px] text-[#64748B] capitalize">
                            {inq.type} · {inq.travelers} pax · {inq.travelDate || 'Flexible'}
                          </div>
                        </td>
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={st}
                            onChange={(e) => void handleStatusChange(inq, e.target.value as InquiryStatus)}
                            className={`px-2 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${STATUS_STYLE[st]}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          {confirmDeleteId === inq.id ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                onClick={() => void handleDelete(inq.id)}
                                className="px-2 py-1 rounded bg-[#B91C1C] text-white text-[10px] font-bold cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-1 text-[10px] font-semibold text-[#64748B] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(inq.id)}
                              className="p-1.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                              aria-label={`Delete ${inq.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail / Advisor Notes Drawer Card */}
        <div className="xl:col-span-4 bg-white rounded-xl border border-[#CBD5E1] p-5 space-y-4">
          {selected ? (
            <>
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <div className="font-mono text-xs font-bold text-[#1A438B]">{selected.id}</div>
                  <h3 className="text-base font-extrabold text-[#0E2247]">{selected.fullName}</h3>
                  <div className="text-xs text-[#64748B]">{selected.subject}</div>
                </div>
                <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${STATUS_STYLE[selected.status || 'New']}`}>
                  {selected.status || 'New'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[#64748B]">Email</div>
                  <div className="font-medium text-[#0F172A] break-all">{selected.email || '—'}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Phone</div>
                  <div className="font-mono font-medium text-[#0F172A]">{selected.phone || '—'}</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Travelers</div>
                  <div className="font-medium text-[#0F172A]">{selected.travelers} pax</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Preferred Date</div>
                  <div className="font-mono font-medium text-[#0F172A]">{selected.travelDate || 'Flexible'}</div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                <div className="font-bold text-[#334155] mb-1">Traveler Message</div>
                <p className="text-[#475569] leading-relaxed whitespace-pre-wrap">{selected.notes || 'No message provided.'}</p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#334155]">Internal Advisor Notes</label>
                <textarea
                  rows={4}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Log follow-up calls, quoted SAR amounts, hotel availability notes..."
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
                <button
                  onClick={() => void handleSaveNote()}
                  disabled={savingNote}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] disabled:opacity-50 cursor-pointer"
                >
                  {savingNote ? <CheckCircle2 className="w-3.5 h-3.5 animate-pulse" /> : <Save className="w-3.5 h-3.5" />}
                  {savingNote ? 'Saving...' : 'Save Advisor Note'}
                </button>
              </div>
            </>
          ) : (
            <div className="py-10 text-center text-xs text-[#64748B]">
              Select any inquiry row to inspect full details and log internal advisor follow-up notes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
