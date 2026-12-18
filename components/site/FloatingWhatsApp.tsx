import { MessageCircle } from 'lucide-react';
export default function FloatingWhatsApp({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="fixed z-40 bottom-5 right-5 h-14 w-14 rounded-full bg-[#25D366] text-white grid place-items-center shadow-xl shadow-black/30 hover:scale-110 transition-transform">
      <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30" aria-hidden />
      <MessageCircle size={28} className="relative" />
    </a>
  );
}
