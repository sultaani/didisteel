'use client';
import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { inputCls } from './ui';

export type ListField = { key: string; label: string; type?: 'text' | 'textarea' | 'icon'; options?: readonly string[] };

/** Edits an array of small objects (features, stats, core values…) and submits it as one JSON field. */
export default function ListEditor({ name, label, fields, value, addLabel = 'Add item', help }: { name: string; label: string; fields: ListField[]; value: Record<string, string>[]; addLabel?: string; help?: string }) {
  const [items, setItems] = useState<Record<string, string>[]>(value);
  const set = (i: number, k: string, v: string) => setItems((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const move = (i: number, d: number) => setItems((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n; });
  return (
    <div className="mb-4">
      <span className="block text-sm font-medium text-gray-700 mb-2">{label}</span>
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      <div className="space-y-3">
        {items.map((it, i) => (
          <div key={i} className="rounded-lg border bg-gray-50 p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                  <span className="text-xs text-gray-500">{f.label}</span>
                  {f.type === 'textarea' ? <textarea value={it[f.key] ?? ''} onChange={(e) => set(i, f.key, e.target.value)} rows={2} className={inputCls} />
                    : f.type === 'icon' ? <select value={it[f.key] ?? ''} onChange={(e) => set(i, f.key, e.target.value)} className={inputCls}>{f.options!.map((o) => <option key={o} value={o}>{o}</option>)}</select>
                    : <input value={it[f.key] ?? ''} onChange={(e) => set(i, f.key, e.target.value)} className={inputCls} />}
                </div>
              ))}
            </div>
            <div className="flex gap-1 mt-2 justify-end">
              <button type="button" onClick={() => move(i, -1)} className="p-1.5 rounded border bg-white" aria-label="Move up"><ArrowUp size={14} /></button>
              <button type="button" onClick={() => move(i, 1)} className="p-1.5 rounded border bg-white" aria-label="Move down"><ArrowDown size={14} /></button>
              <button type="button" onClick={() => setItems((l) => l.filter((_, j) => j !== i))} className="p-1.5 rounded border bg-white text-red-600" aria-label="Delete"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setItems((l) => [...l, Object.fromEntries(fields.map((f) => [f.key, f.type === 'icon' ? f.options![0] : '']))])} className="mt-2 inline-flex items-center gap-1 text-sm text-navy font-medium"><Plus size={15} /> {addLabel}</button>
      {help && <p className="text-xs text-gray-500 mt-1">{help}</p>}
    </div>
  );
}
