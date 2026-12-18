'use client';
import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';

export default function SubmitButton({ children = 'Save changes', variant = 'primary', confirm }: { children?: React.ReactNode; variant?: 'primary' | 'danger' | 'ghost'; confirm?: string }) {
  const { pending } = useFormStatus();
  const cls = variant === 'danger' ? 'bg-brand-red text-white hover:bg-brand-red-dark' : variant === 'ghost' ? 'border border-gray-300 text-gray-700 hover:bg-gray-50' : 'bg-navy text-white hover:bg-navy-600';
  return (
    <button type="submit" disabled={pending} onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}
      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60 transition ${cls}`}>
      {pending && <Loader2 size={15} className="animate-spin" />}{children}
    </button>
  );
}
