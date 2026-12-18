'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, Search, Upload, X } from 'lucide-react';
import { uploadMany, type MediaItem } from './upload-client';

type Props = { open: boolean; onClose: () => void; onSelect: (items: MediaItem[]) => void; multiple?: boolean; kind?: 'image' | 'video' | 'any' };

export default function MediaPickerModal({ open, onClose, onSelect, multiple = false, kind = 'image' }: Props) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [page, setPage] = useState(1); const [pages, setPages] = useState(1);
  const [q, setQ] = useState(''); const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState<{ pct: number; error?: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [total, setTotal] = useState(0); const [err, setErr] = useState('');
  const reqId = useRef(0); const sentinel = useRef<HTMLDivElement>(null); const scroller = useRef<HTMLDivElement>(null);

  const load = useCallback(async (p: number, query: string, replace: boolean) => {
    const id = ++reqId.current; setLoading(true); setErr('');
    try {
      const r = await fetch(`/api/admin/media?page=${p}&limit=48${kind !== 'any' ? `&kind=${kind}` : ''}${query ? `&q=${encodeURIComponent(query)}` : ''}`);
      const j = await r.json().catch(() => ({}));
      if (id !== reqId.current) return;
      if (!r.ok) { setErr(j?.error || `Could not load files (error ${r.status}).`); return; }
      setItems((prev) => { const base = replace ? [] : prev; const seen = new Set(base.map((x) => x.id)); return [...base, ...j.items.filter((x: MediaItem) => !seen.has(x.id))]; });
      setPage(j.page); setPages(j.pages); setTotal(j.total);
    } catch { if (id === reqId.current) setErr('Network problem while loading files.'); }
    finally { if (id === reqId.current) setLoading(false); }
  }, [kind]);
  useEffect(() => {
    const el = sentinel.current; if (!el || !open) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !loading && !err && page < pages) load(page + 1, q, false); }, { root: scroller.current, rootMargin: '300px' });
    io.observe(el); return () => io.disconnect();
  }, [open, loading, err, page, pages, q, load, items.length]);

  useEffect(() => { if (open) { setSel([]); setUploading([]); setQ(''); load(1, '', true); } }, [open, load]);
  useEffect(() => { if (!open) return; const t = setTimeout(() => load(1, q, true), 250); return () => clearTimeout(t); }, [q]); // eslint-disable-line

  if (!open) return null;
  const toggle = (m: MediaItem) => setSel((s) => (multiple ? (s.find((x) => x.id === m.id) ? s.filter((x) => x.id !== m.id) : [...s, m]) : [m]));

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files); setUploading(list.map(() => ({ pct: 0 })));
    const done: MediaItem[] = [];
    await uploadMany(list, (i, s) => {
      setUploading((u) => u.map((x, j) => (j === i ? { pct: s.pct ?? x.pct, error: s.error } : x)));
      if (s.done) done.push(s.done);
    });
    if (done.length) { setItems((prev) => [...done.reverse(), ...prev]); setSel((s) => (multiple ? [...s, ...done] : [done[0]])); }
    if (fileRef.current) fileRef.current.value = '';
  }

  const accept = kind === 'video' ? 'video/*' : kind === 'any' ? 'image/*,video/*' : 'image/*';
  const busy = uploading.some((u) => u.pct < 100 && !u.error);
  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4" role="dialog" aria-modal="true">
      <div className="bg-white w-full sm:max-w-4xl h-[92vh] sm:h-[85vh] rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center gap-2 p-3 border-b">
          <h3 className="font-semibold text-navy flex-1">Media library</h3>
          <button type="button" onClick={onClose} className="p-2 rounded hover:bg-gray-100" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="flex flex-wrap items-center gap-2 p-3 border-b bg-gray-50">
          <div className="relative flex-1 min-w-[160px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by file name" className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm" />
          </div>
          <input ref={fileRef} type="file" multiple accept={accept} className="hidden" onChange={(e) => onFiles(e.target.files)} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="inline-flex items-center gap-2 bg-brand-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-red-dark disabled:opacity-60">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Upload from device
          </button>
        </div>
        {uploading.length > 0 && (
          <div className="px-3 py-2 text-xs border-b bg-white max-h-24 overflow-auto">
            {uploading.map((u, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="h-1.5 flex-1 bg-gray-200 rounded"><div className={`h-1.5 rounded ${u.error ? 'bg-red-500' : 'bg-navy'}`} style={{ width: `${u.error ? 100 : u.pct}%` }} /></div>
                <span className={u.error ? 'text-red-600' : 'text-gray-500'}>{u.error ? u.error : `${u.pct}%`}</span>
              </div>
            ))}
          </div>
        )}
        <div ref={scroller} className="flex-1 overflow-auto p-3">
          <p className="text-xs text-gray-500 mb-2">Showing {items.length} of {total} {kind === 'image' ? 'photo(s)' : kind === 'video' ? 'video(s)' : 'file(s)'}{kind === 'image' ? ' (videos are not shown here because this field needs a photo)' : ''}</p>
          {err && <p className="text-sm text-red-600 mb-2">{err}</p>}
          {items.length === 0 && !loading && <p className="text-center text-gray-500 py-16 text-sm">No media yet. Use “Upload from device”.</p>}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {items.map((m) => {
              const on = !!sel.find((x) => x.id === m.id);
              return (
                <button type="button" key={m.id} onClick={() => toggle(m)} className={`relative aspect-square rounded-lg overflow-hidden border-2 ${on ? 'border-brand-red' : 'border-transparent'} bg-gray-100`}>
                  {m.kind === 'video' ? <video src={m.url} className="w-full h-full object-cover" muted preload="metadata" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url} alt={m.alt} loading="lazy" className="w-full h-full object-cover" />}
                  {on && <span className="absolute top-1 right-1 bg-brand-red text-white rounded-full p-0.5"><Check size={14} /></span>}
                </button>
              );
            })}
          </div>
          {page < pages && <div ref={sentinel} className="text-center mt-4"><button type="button" onClick={() => load(page + 1, q, false)} className="text-sm text-navy underline">{loading ? 'Loading…' : err ? 'Retry' : 'Load more'}</button></div>}
        </div>
        <div className="p-3 border-t flex items-center justify-between gap-2">
          <span className="text-sm text-gray-500">{sel.length} selected</span>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border text-sm">Cancel</button>
            <button type="button" disabled={!sel.length || busy} onClick={() => { onSelect(sel); onClose(); }} className="px-4 py-2 rounded-lg bg-navy text-white text-sm font-semibold disabled:opacity-50">Use selected</button>
          </div>
        </div>
      </div>
    </div>
  );
}
