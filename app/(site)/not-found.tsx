import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="py-28 text-center container-x">
      <p className="font-display text-8xl font-bold text-brand-red">404</p>
      <h1 className="mt-2 font-display text-3xl uppercase text-navy">Page not found</h1>
      <p className="mt-3 text-ink/70">The page you are looking for does not exist or has been moved.</p>
      <div className="mt-6 flex justify-center gap-3"><Link href="/" className="btn btn-navy">Go home</Link><Link href="/products" className="btn btn-outline-navy">View products</Link></div>
    </section>
  );
}
