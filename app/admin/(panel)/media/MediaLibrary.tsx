'use client';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { Check, CheckSquare, CloudDownload, Eye, EyeOff, Loader2, Star, Trash2, UploadCloud, X } from 'lucide-react';
import { uploadMany, fmtSize, type MediaItem } from '@/components/admin/upload-client';
import { bulkMediaAction, deleteMediaAction, importCloudinaryAction, updateMediaAction } from './actions';

type Job = { name: string; pct: number; error?: string; done?: boolean };
const FILTERS = [['all', 'All'], ['image', 'Photos'], ['video', 'Videos'], ['featured', 'Featured'], ['hidden', 'Hidden from gallery']] as const;

export default function MediaLibrary({ initial, total, cloudinary }: { initial: MediaItem[]; total: number; cloudinary: boolean }) {
  const [items, setItems] = useState(initial); const [count, setCount] = useState(total);
  const [page, setPage] = useState(1); const [filter, setFilter] = useState<string>('all'); const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]); const [drag, setDrag] = useState(false);
  const [sel, setSel] = useState<MediaItem | null>(null);
  const [selectMode, setSelectMode] = useState(false); const [picked, setPicked] = useState<Set<number>>(new Set());
  const [msg, setMsg] = useState(''); const [pending, start] = useTransition();
  const [prefix, setPrefix] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const uploading = jobs.some((j) => !j.done && !j.error);

  const reqId = useRef(0); const sentinel = useRef<HTMLDivElement>(null); const [loadErr, setLoadErr] = useState('');
  const load = useCallback(async (p: number, f: string, replace: boolean) => {
    const id = ++reqId.current; setLoading(true); setLoadErr('');
    const qs = new URLSearchParams({ page: String(p), limit: '60' });
    if (f === 'image' || f === 'video') qs.set('kind', f); else if (f === 'featured' || f === 'hidden') qs.set('filter', f);
    try {
      const r = await fetch(`/api/admin/media?${qs}`); const j = await r.json().catch(() => ({}));
      if (id !== reqId.current) return; // a newer request replaced this one
      if (!r.ok) { setLoadErr(j?.error || `Could not load files (error ${r.status}). Try again.`); return; }
      setItems((prev) => { const base = replace ? [] : prev; const seen = new Set(base.map((x) => x.id)); return [...base, ...j.items.filter((x: MediaItem) => !seen.has(x.id))]; });
      setPage(j.page); setCount(j.total);
    } catch { if (id === reqId.current) setLoadErr('Network problem while loading files. Try again.'); }
    finally { if (id === reqId.current) setLoading(false); }
  }, []);
  // load the next page automatically when the bottom of the grid comes into view
  useEffect(() => {
    const el = sentinel.current; if (!el) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !loading && !loadErr && items.length < count) load(page + 1, filter, false); }, { rootMargin: '400px' });
    io.observe(el); return () => io.disconnect();
  }, [items.length, count, loading, loadErr, page, filter, load]);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } load(1, filter, true); }, [filter, load]);

  async function handle(list: File[]) {
    const files = list.filter((f) => /^(image|video)\//.test(f.type));
    if (!files.length) { setMsg('Please choose image or video files.'); return; }
    setMsg(''); setJobs(files.map((f) => ({ name: f.name, pct: 0 })));
    let ok = 0;
    await uploadMany(files, (i, s) => {
      setJobs((j) => j.map((x, k) => (k === i ? { ...x, pct: s.pct ?? x.pct, error: s.error, done: !!s.done } : x)));
      if (s.done) { ok++; setItems((it) => [s.done!, ...it]); setCount((c) => c + 1); }
    }, 3);
    setMsg(`${ok} of ${files.length} file(s) uploaded.`);
    if (ref.current) ref.current.value = '';
  }

  const patch = (m: MediaItem) => setItems((it) => it.map((x) => (x.id === m.id ? m : x)));
  function save() { if (!sel) return; start(async () => { await updateMediaAction(sel.id, sel.alt, sel.showInGallery, sel.featured); patch(sel); setMsg('Saved.'); }); }
  function del() {
    if (!sel || !confirm('Delete this file permanently? It will also be removed from Cloudinary.')) return;
    start(async () => { const r = await deleteMediaAction(sel.id); if (!r.ok) { setMsg(r.error || 'Could not delete.'); return; } setItems((it) => it.filter((x) => x.id !== sel.id)); setCount((c) => c - 1); setSel(null); setMsg('File deleted.'); });
  }
  function bulk(op: 'feature' | 'unfeature' | 'show' | 'hide' | 'delete') {
    if (op === 'delete' && !confirm(`Delete ${picked.size} file(s) permanently?`)) return;
    const ids = [...picked];
    start(async () => { const r = await bulkMediaAction(ids, op); setMsg(r.message); setPicked(new Set()); await load(1, filter, true); });
  }
  function doImport() { setMsg('Importing from Cloudinary…'); start(async () => { const r = await importCloudinaryAction(prefix); setMsg(r.message); if (r.ok) await load(1, filter, true); }); }

  const toggle = (id: number) => setPicked((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <div>
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); handle(Array.from(e.dataTransfer.files)); }}
        className={`rounded-xl border-2 border-dashed p-6 text-center transition ${drag ? 'border-brand-red bg-red-50' : 'border-navy/30 bg-white'}`}>
        <UploadCloud className="mx-auto text-navy" size={36} />
        <p className="mt-2 font-semibold text-navy">Upload photos and videos</p>
        <p className="text-sm text-gray-600">Drag files here, or select many at once. On a phone, tap the button and choose from your gallery or take a photo.</p>
        <input ref={ref} type="file" multiple accept="image/*,video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => e.target.files && handle(Array.from(e.target.files))} />
        <button type="button" onClick={() => ref.current?.click()} disabled={uploading} className="mt-3 inline-flex items-center gap-2 bg-brand-red text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-brand-red-dark disabled:opacity-60">
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />} Select files
        </button>
        <p className="text-xs text-gray-500 mt-2">Photos up to 10 MB are resized automatically; videos up to 100 MB. JPG, PNG, WebP, AVIF, MP4, WebM, MOV.</p>
      </div>

      {cloudinary && (
        <details className="mt-3 bg-white border rounded-xl">
          <summary className="cursor-pointer p-3 text-sm font-semibold text-navy flex items-center gap-2"><CloudDownload size={16} /> Already uploaded to Cloudinary? Bring those files in</summary>
          <div className="p-3 pt-0 text-sm text-gray-600">
            <p className="mb-2">This copies every photo and video in your Cloudinary account into this library (nothing is moved or duplicated, and files already here are skipped). Run it again any time you upload more directly on Cloudinary.</p>
            <div className="flex flex-wrap gap-2">
              <input value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="Folder name (optional, leave empty for everything)" className="flex-1 min-w-[200px] border rounded-lg px-3 py-2 text-sm" />
              <button type="button" onClick={doImport} disabled={pending} className="inline-flex items-center gap-2 bg-navy text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60">{pending ? <Loader2 size={15} className="animate-spin" /> : <CloudDownload size={15} />} Import from Cloudinary</button>
            </div>
          </div>
        </details>
      )}

      {jobs.length > 0 && (
        <div className="mt-3 bg-white border rounded-xl p-3 max-h-48 overflow-auto text-xs space-y-1.5">
          {jobs.map((j, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-40 truncate">{j.name}</span>
              <div className="flex-1 h-1.5 bg-gray-200 rounded"><div className={`h-1.5 rounded ${j.error ? 'bg-red-500' : j.done ? 'bg-green-500' : 'bg-navy'}`} style={{ width: `${j.error ? 100 : j.pct}%` }} /></div>
              <span className={j.error ? 'text-red-600 max-w-[45%]' : 'text-gray-500'}>{j.error ? j.error : j.done ? <Check size={14} className="text-green-600" /> : `${j.pct}%`}</span>
            </div>
          ))}
        </div>
      )}
      {msg && <p className="text-sm text-navy mt-3 font-medium">{msg}</p>}

      <div className="flex flex-wrap items-center gap-2 mt-5 mb-3">
        {FILTERS.map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${filter === k ? 'bg-navy text-white' : 'bg-white border text-gray-700'}`}>{l}</button>)}
        <button onClick={() => { setSelectMode(!selectMode); setPicked(new Set()); }} className={`ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border ${selectMode ? 'bg-brand-red text-white border-brand-red' : 'bg-white text-gray-700'}`}><CheckSquare size={14} /> {selectMode ? 'Done selecting' : 'Select multiple'}</button>
      </div>
      {selectMode && (
        <div className="sticky top-14 lg:top-2 z-20 mb-3 bg-navy text-white rounded-xl p-2.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold px-1">{picked.size} selected</span>
          <button onClick={() => setPicked(new Set(items.map((i) => i.id)))} className="px-2.5 py-1.5 rounded bg-white/15">Select all shown</button>
          <button disabled={!picked.size || pending} onClick={() => bulk('feature')} className="px-2.5 py-1.5 rounded bg-white/15 disabled:opacity-40">★ Feature on home</button>
          <button disabled={!picked.size || pending} onClick={() => bulk('unfeature')} className="px-2.5 py-1.5 rounded bg-white/15 disabled:opacity-40">Unfeature</button>
          <button disabled={!picked.size || pending} onClick={() => bulk('show')} className="px-2.5 py-1.5 rounded bg-white/15 disabled:opacity-40">Show in gallery</button>
          <button disabled={!picked.size || pending} onClick={() => bulk('hide')} className="px-2.5 py-1.5 rounded bg-white/15 disabled:opacity-40">Hide from gallery</button>
          <button disabled={!picked.size || pending} onClick={() => bulk('delete')} className="px-2.5 py-1.5 rounded bg-brand-red disabled:opacity-40">Delete</button>
        </div>
      )}
      <p className="text-sm text-gray-600 mb-2">Showing {items.length} of {count} file(s). Tap a file to edit it, hide it from the gallery, or feature it on the home page.</p>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
        {items.map((m) => (
          <button key={m.id} type="button" onClick={() => (selectMode ? toggle(m.id) : setSel({ ...m }))} className={`relative aspect-square rounded-lg overflow-hidden border-2 bg-gray-200 ${picked.has(m.id) || sel?.id === m.id ? 'border-brand-red' : 'border-transparent'}`}>
            {m.kind === 'video' ? <video src={m.url} className="w-full h-full object-cover" muted preload="metadata" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url.includes('/upload/') && m.url.includes('cloudinary') ? m.url.replace('/upload/', '/upload/f_auto,q_auto,w_300,c_limit/') : m.url} alt={m.alt} loading="lazy" className="w-full h-full object-cover" />}
            {m.featured && <span className="absolute top-1 right-1 bg-brand-red text-white rounded p-0.5"><Star size={12} fill="currentColor" /></span>}
            {!m.showInGallery && <span className="absolute top-1 left-1 bg-black/70 text-white rounded p-0.5"><EyeOff size={12} /></span>}
            {m.kind === 'video' && <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] px-1 rounded">VIDEO</span>}
            {selectMode && <span className={`absolute bottom-1 left-1 h-5 w-5 rounded border-2 grid place-items-center ${picked.has(m.id) ? 'bg-brand-red border-brand-red text-white' : 'bg-white/80 border-gray-400'}`}>{picked.has(m.id) && <Check size={12} />}</span>}
          </button>
        ))}
      </div>
      {loadErr && <p className="text-sm text-red-600 mt-3 text-center">{loadErr}</p>}
      {items.length < count && <div ref={sentinel} className="text-center mt-5"><button onClick={() => load(page + 1, filter, false)} disabled={loading} className="px-5 py-2 rounded-lg border bg-white text-sm text-navy font-medium">{loading ? 'Loading…' : loadErr ? 'Retry' : 'Load more'}</button></div>}

      {sel && (
        <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4" onClick={() => setSel(null)}>
          <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-4 max-h-[92vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3"><h3 className="font-semibold text-navy truncate">{sel.filename}</h3><button onClick={() => setSel(null)} aria-label="Close"><X size={20} /></button></div>
            <div className="rounded-lg overflow-hidden bg-gray-100 mb-3 max-h-64 flex justify-center">
              {sel.kind === 'video' ? <video src={sel.url} controls className="max-h-64" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={sel.url} alt={sel.alt} className="max-h-64 object-contain" />}
            </div>
            <p className="text-xs text-gray-500 mb-3">{fmtSize(sel.size)}{sel.width ? ` · ${sel.width}×${sel.height}` : ''}</p>
            <label className="block text-sm font-medium mb-1">Description (for accessibility and Google)</label>
            <input value={sel.alt} onChange={(e) => setSel({ ...sel, alt: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm mb-3" />
            <label className="flex items-center gap-2 text-sm mb-2"><input type="checkbox" checked={sel.showInGallery} onChange={(e) => setSel({ ...sel, showInGallery: e.target.checked, featured: e.target.checked ? sel.featured : false })} className="h-4 w-4 accent-[#101F59]" /> {sel.showInGallery ? <Eye size={15} /> : <EyeOff size={15} />} Show on the Gallery page</label>
            <label className="flex items-center gap-2 text-sm mb-4"><input type="checkbox" checked={sel.featured} disabled={!sel.showInGallery} onChange={(e) => setSel({ ...sel, featured: e.target.checked })} className="h-4 w-4 accent-[#D92525]" /> <Star size={15} /> Feature on the Home page</label>
            <div className="flex gap-2 justify-between">
              <button onClick={del} disabled={pending} className="inline-flex items-center gap-1 text-red-600 text-sm px-3 py-2 border border-red-200 rounded-lg"><Trash2 size={15} /> Delete</button>
              <button onClick={save} disabled={pending} className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-60">{pending ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
