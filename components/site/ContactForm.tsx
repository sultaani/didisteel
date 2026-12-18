'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { submitContactAction, type ContactState } from '@/app/(site)/contact/actions';

const field = 'w-full rounded-md border border-navy/20 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-navy focus:ring-2 focus:ring-navy/20 transition';

export default function ContactForm({ dark = false }: { dark?: boolean }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContactAction, {});
  const [ts, setTs] = useState(''); const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => setTs(String(Date.now())), []);
  useEffect(() => { if (state.ok) formRef.current?.reset(); }, [state.ok]);
  const fe = state.fieldErrors || {};
  const Err = ({ k }: { k: string }) => (fe[k] ? <p className="mt-1 text-xs text-brand-red font-medium" role="alert">{fe[k]}</p> : null);
  if (state.ok) {
    return (
      <div className="rounded-xl bg-white border border-green-200 p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto text-green-600" size={48} />
        <h3 className="mt-3 font-display text-2xl text-navy uppercase">Message sent</h3>
        <p className="mt-2 text-ink/70 text-sm">Thank you. We have received your enquiry and will get back to you shortly. For a faster reply, message us on WhatsApp.</p>
      </div>
    );
  }
  return (
    <form ref={formRef} action={action} className={`rounded-xl p-5 sm:p-7 ${dark ? 'bg-white shadow-2xl' : 'bg-white border border-navy/10 shadow-sm'}`} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="cf-name" className="block text-xs font-semibold uppercase tracking-wide text-navy mb-1">Full name *</label><input id="cf-name" name="name" required autoComplete="name" className={field} /><Err k="name" /></div>
        <div><label htmlFor="cf-phone" className="block text-xs font-semibold uppercase tracking-wide text-navy mb-1">Phone number *</label><input id="cf-phone" name="phone" type="tel" required autoComplete="tel" className={field} /><Err k="phone" /></div>
        <div><label htmlFor="cf-email" className="block text-xs font-semibold uppercase tracking-wide text-navy mb-1">Email (optional)</label><input id="cf-email" name="email" type="email" autoComplete="email" className={field} /><Err k="email" /></div>
        <div><label htmlFor="cf-subject" className="block text-xs font-semibold uppercase tracking-wide text-navy mb-1">Subject *</label><input id="cf-subject" name="subject" required className={field} /><Err k="subject" /></div>
      </div>
      <div className="mt-4"><label htmlFor="cf-message" className="block text-xs font-semibold uppercase tracking-wide text-navy mb-1">Message *</label><textarea id="cf-message" name="message" rows={5} required className={field} /><Err k="message" /></div>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <input type="hidden" name="ts" value={ts} />
      {state.error && <p className="mt-4 text-sm text-brand-red font-medium" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-red mt-5 w-full sm:w-auto disabled:opacity-70">{pending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} {pending ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
