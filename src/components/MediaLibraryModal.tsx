import { useEffect, useRef, useState } from 'react';
import { X, Check, Search, Upload, Link2, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SmartImage } from './SmartImage';
import { MediaAsset } from '../types';

interface MediaLibraryModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string, alt: string) => void;
  currentUrl?: string;
}

export function MediaLibraryModal({ open, onClose, onSelect, currentUrl }: MediaLibraryModalProps) {
  const { state, addMediaAsset, uploadMediaFile, notify } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [tab, setTab] = useState<'browse' | 'add'>('browse');
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<MediaAsset['category']>('Banners');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const categories = ['All', 'Packages', 'Destinations', 'Banners', 'Services'];
  const filtered = state.media.filter((m) => {
    const matchCat = category === 'All' || m.category === category;
    const matchQ = m.title.toLowerCase().includes(query.toLowerCase()) || m.alt.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  const handleAddByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newUrl.trim();
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/')) {
      notify('Please enter a valid http(s) or local /images/ path.', 'warning');
      return;
    }
    const asset: MediaAsset = {
      id: `med-${Date.now()}`,
      title: newTitle.trim() || 'Added Travel Image',
      url: trimmed,
      category: newCat,
      dimensions: trimmed.startsWith('/') ? 'Local Asset' : 'External',
      alt: newTitle.trim() || 'Travel photograph',
      uploadedAt: new Date().toISOString().slice(0, 10),
      source: 'external',
    };
    addMediaAsset(asset);
    onSelect(asset.url, asset.alt);
    notify('Image added to library and selected.');
    setNewUrl('');
    setNewTitle('');
    setTab('browse');
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMediaFile(file, { title: newTitle, category: newCat });
      onSelect(asset.url, asset.alt);
      notify(`Saved "${asset.title}" to browser storage (IndexedDB).`);
      setNewTitle('');
      setTab('browse');
      onClose();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'warning');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Media Library"
    >
      <div
        className="bg-white rounded-xl border border-[#CBD5E1] shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Media Library</h2>
            <p className="text-xs text-[#64748B]">Select a photo, paste an image URL, or upload a compressed local image.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab(tab === 'browse' ? 'add' : 'browse')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EBF1FA] text-[#1A438B] hover:bg-[#DCE7F7] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {tab === 'browse' ? 'Add / Upload' : 'Back to Library'}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
              aria-label="Close media library"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {tab === 'add' ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Title / Alt Text</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Summer Alps Banner"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Category</label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as MediaAsset['category'])}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                >
                  <option value="Banners">Banners</option>
                  <option value="Packages">Packages</option>
                  <option value="Destinations">Destinations</option>
                  <option value="Services">Services</option>
                </select>
              </div>
            </div>

            <div className="p-5 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center space-y-3">
              <Upload className="w-7 h-7 text-[#1A438B] mx-auto" />
              <div>
                <div className="text-sm font-bold text-[#0F172A]">Upload Image to Local Browser Storage</div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Automatically compressed (max 1280px JPEG) and stored as a binary blob in IndexedDB for this browser.
                  Export a workspace backup to move uploads between browsers.
                </p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] disabled:opacity-50 rounded-lg cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Compressing...' : 'Choose Image File'}
              </button>
            </div>

            <form onSubmit={handleAddByUrl} className="p-5 rounded-xl border border-[#CBD5E1] bg-white space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Link2 className="w-4 h-4 text-[#0E7490]" />
                Or Paste an Image URL
              </div>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://images.example.com/photo.jpg"
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-[#0E7490] hover:bg-[#0c6077] rounded-lg cursor-pointer"
              >
                Add URL & Select
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search images..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div className="flex items-center gap-1 bg-[#E2E8F0]/70 p-1 rounded-lg overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      category === cat ? 'bg-white text-[#1A438B] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((item) => {
                const selected = currentUrl === item.url;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelect(item.url, item.alt);
                      onClose();
                    }}
                    className={`group text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                      selected ? 'border-[#1A438B] ring-2 ring-[#1A438B]/20' : 'border-[#CBD5E1] hover:border-[#1A438B]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-[#E2E8F0] overflow-hidden">
                      <SmartImage src={item.url} alt={item.alt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
                      {selected && (
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#1A438B] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 bg-white">
                      <p className="text-xs font-semibold text-[#0F172A] truncate">{item.title}</p>
                      <p className="text-[11px] text-[#64748B] font-mono tabular-nums mt-0.5">
                        {item.category} · {item.dimensions}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
