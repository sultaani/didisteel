import Image from 'next/image';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { loginAction } from '../actions';
import { Flash, SubmitButton, inputCls } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin sign in', robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect('/admin');
  const { error } = await searchParams;
  return (
    <main className="min-h-screen grid place-items-center bg-navy px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,#D92525,transparent_40%),radial-gradient(circle_at_80%_80%,#1B2E7A,transparent_45%)]" />
      <div className="relative w-full max-w-sm bg-cream rounded-2xl shadow-2xl p-7">
        <div className="flex flex-col items-center mb-6">
          <Image src="/brand/logo-mark.png" alt="Di Di Steel" width={150} height={65} priority />
          <h1 className="font-display text-2xl text-navy mt-3 tracking-wide">ADMIN SIGN IN</h1>
          <p className="text-sm text-gray-600">Manage your website content</p>
        </div>
        <Flash error={error} />
        <form action={loginAction} className="space-y-4">
          <label className="block"><span className="text-sm font-medium">Email</span><input name="email" type="email" required autoComplete="username" className={inputCls} /></label>
          <label className="block"><span className="text-sm font-medium">Password</span><input name="password" type="password" required autoComplete="current-password" className={inputCls} /></label>
          <div className="pt-1"><SubmitButton>Sign in</SubmitButton></div>
        </form>
      </div>
    </main>
  );
}
