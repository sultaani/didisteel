'use client';
import { useState } from 'react';
import { optimize } from '@/lib/img';

export default function ProductGallery({ images, name }: { images: { id: number; url: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="aspect-[4/3] rounded-lg bg-gradient-to-br from-navy-800 to-navy-600" aria-hidden />;
  const cur = images[Math.min(i, images.length - 1)];
  return (
    <div>
      <div className="relative overflow-hidden rounded-lg bg-white border border-navy/10 shadow-lg group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={cur.url} src={optimize(cur.url, 1200)} alt={cur.alt || name} className="w-full aspect-[4/3] object-cover animate-fade-up group-hover:scale-105 transition-transform duration-700" fetchPriority="high" />
        <span className="absolute bottom-0 left-0 h-1.5 w-1/3 bg-brand-red" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 sm:grid-cols-5 gap-2">
          {images.map((im, k) => (
            <li key={im.url}><button type="button" onClick={() => setI(k)} aria-label={`Show image ${k + 1}`} aria-current={k === i} className={`block w-full aspect-square overflow-hidden rounded-md border-2 transition ${k === i ? 'border-brand-red' : 'border-transparent opacity-70 hover:opacity-100'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={optimize(im.url, 200)} alt="" loading="lazy" className="h-full w-full object-cover" /></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
