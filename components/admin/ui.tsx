import type { ReactNode } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import SubmitButton from './SubmitButton';
export { SubmitButton };

export const inputCls = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div><h1 className="text-2xl font-bold text-navy">{title}</h1>{subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}</div>
      {action}
    </div>
  );
}
export function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`bg-white rounded-xl border border-gray-200 p-4 sm:p-5 mb-5 ${className}`}>
      {title && <h2 className="font-semibold text-navy mb-4 pb-2 border-b">{title}</h2>}
      {children}
    </section>
  );
}
export function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="block mb-4">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      {children}
      {help && <span className="block text-xs text-gray-500 mt-1">{help}</span>}
    </label>
  );
}
type P = { name: string; label: string; defaultValue?: string | number | null; help?: string; required?: boolean; placeholder?: string; type?: string; maxLength?: number };
export function TextInput({ name, label, defaultValue, help, required, placeholder, type = 'text', maxLength }: P) {
  return <Field label={label} help={help}><input name={name} type={type} defaultValue={defaultValue ?? ''} required={required} placeholder={placeholder} maxLength={maxLength} className={inputCls} /></Field>;
}
export function TextArea({ name, label, defaultValue, help, rows = 4, required, maxLength }: P & { rows?: number }) {
  return <Field label={label} help={help}><textarea name={name} rows={rows} defaultValue={defaultValue ?? ''} required={required} maxLength={maxLength} className={inputCls} /></Field>;
}
export function Check({ name, label, defaultChecked, help }: { name: string; label: string; defaultChecked?: boolean; help?: string }) {
  return (
    <label className="flex items-start gap-2 mb-3 cursor-pointer">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 h-4 w-4 accent-[#101F59]" />
      <span><span className="text-sm font-medium text-gray-700">{label}</span>{help && <span className="block text-xs text-gray-500">{help}</span>}</span>
    </label>
  );
}
export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (error) return <div className="mb-5 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-sm"><AlertTriangle size={18} className="shrink-0 mt-0.5" />{error}</div>;
  if (saved) return <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 text-green-800 px-4 py-3 text-sm"><CheckCircle2 size={18} />{saved === '1' ? 'Saved successfully.' : saved}</div>;
  return null;
}
