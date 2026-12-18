'use client';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Images, Loader2, Trash2, Upload } from 'lucide-react';
import MediaPickerModal from './MediaPickerModal';
import { uploadMany, type MediaItem } from './upload-client';

type Pick = { id: number; url: string };

/** Single image: upload from device (works with a phone camera/gallery) or choose from the media library. */
export function ImageField({ name, label, value, help }: { name: string; label: string; value?: Pick | null; help?: string }) {
  const [cur, setCur] = useState<Pick | null>(value ?? null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  async function onFile(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setErr('');
    await uploadMany([files[0]], (_i, s) => { if (s.done) setCur({ id: s.done.id, url: s.done.url }); if (s.error) setErr(s.error); });
    setBusy(false); if (ref.current) ref.current.value = '';
  }
  return (
    <div>
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      <input type="hidden" name={name} value={cur?.id ?? ''} />
      <div className="flex items-start gap-3">
        <div className="w-28 h-28 shrink-0 rounded-lg border bg-gray-100 overflow-hidden flex items-center justify-center text-gray-400">
          {cur ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={cur.url} alt="" className="w-full h-full object-cover" /> : <ImagePlus size={28} />}
        </div>
        <div className="flex flex-col gap-2">
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files)} />
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex items-center gap-2 bg-navy text-white px-3 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Upload image
          </button>
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 border px-3 py-2 rounded-lg text-sm"><Images size={15} /> Choose from library</button>
          {cur && <button type="button" onClick={() => setCur(null)} className="inline-flex items-center gap-2 text-red-600 text-sm"><Trash2 size={14} /> Remove</button>}
        </div>
      </div>
      {help && <p className="text-xs text-gray-500 mt-1">{help}</p>}
      {err && <p className="text-xs text-red-600 mt-1">{err}</p>}
      <MediaPickerModal open={open} onClose={() => setOpen(false)} onSelect={(m) => setCur({ id: m[0].id, url: m[0].url })} />
    </div>
  );
}

/** Multiple images (product gallery, hero slides). Submits repeated hidden inputs in order. */
export function MultiImageField({ name, label, value, help }: { name: string; label: string; value?: Pick[]; help?: string }) {
  const [list, setList] = useState<Pick[]>(value ?? []);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const add = (items: (MediaItem | Pick)[]) => setList((l) => { const ids = new Set(l.map((x) => x.id)); return [...l, ...items.filter((i) => !ids.has(i.id)).map((i) => ({ id: i.id, url: i.url }))]; });
  const move = (i: number, d: number) => setList((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n; });

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setErr(''); const done: MediaItem[] = [];
    await uploadMany(Array.from(files), (_i, s) => { if (s.done) done.push(s.done); if (s.error) setErr(s.error); });
    add(done); setBusy(false); if (ref.current) ref.current.value = '';
  }
  return (
    <div>
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      {list.map((x) => <input key={x.id} type="hidden" name={name} value={x.id} />)}
      <div className="flex flex-wrap gap-2 mb-2">
        {list.map((x, i) => (
          <div key={x.id} className="relative w-24 h-24 rounded-lg overflow-hidden border bg-gray-100 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 text-white">
              <button type="button" onClick={() => move(i, -1)} className="p-1" aria-label="Move left"><ArrowLeft size={14} /></button>
              <button type="button" onClick={() => setList((l) => l.filter((y) => y.id !== x.id))} className="p-1" aria-label="Remove"><Trash2 size={14} /></button>
              <button type="button" onClick={() => move(i, 1)} className="p-1" aria-label="Move right"><ArrowRight size={14} /></button>
            </div>
            {i === 0 && <span className="absolute top-1 left-1 bg-brand-red text-white text-[10px] px-1.5 rounded">First</span>}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={ref} type="file" multiple accept="image/*" className="hidden" onChange={(e) => onFiles(e.target.files)} />
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex items-center gap-2 bg-navy text-white px-3 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Upload images
        </button>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 border px-3 py-2 rounded-lg text-sm"><Images size={15} /> Choose from library</button>
      </div>
      {help && <p className="text-xs text-gray-500 mt-1">{help}</p>}
      {err && <p className="text-xs text-red-600 mt-1">{err}</p>}
      <MediaPickerModal open={open} onClose={() => setOpen(false)} multiple onSelect={add} />
    </div>
  );
}
