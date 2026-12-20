import { useEffect, useState, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';

type Photo = { src: string; thumb: string };

const mk = (n: number): Photo => {
  const id = String(n).padStart(2, '0');
  return { src: `/media/piatto-${id}.jpg`, thumb: `/media/piatto-${id}-thumb.jpg` };
};
const wk = (n: number): Photo => {
  const id = String(n).padStart(2, '0');
  return { src: `/media/walden-${id}.jpg`, thumb: `/media/walden-${id}.jpg` };
};

// Ordine di visualizzazione: piatti e impiattamenti, alternando le foto di Walden.
const photos: Photo[] = [
  mk(1), mk(2), mk(3), wk(1),
  mk(4), mk(5), wk(2), mk(6),
  mk(7), wk(3), mk(8), mk(9),
  wk(4), mk(10), mk(11), mk(12),
];

const Media = () => {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Media | SOS Cucina";
  }, []);

  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => {
    setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length));
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close, move]);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-10">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-6">
            Media
          </h1>
          <p className="text-lg text-chef-charcoal/80 leading-relaxed">
            Piatti e impiattamenti dal mio lavoro in cucina. Tocca una foto per ingrandirla.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {photos.map((p, i) => (
            <button
              key={p.src}
              onClick={() => setOpen(i)}
              className="block overflow-hidden rounded-xl bg-gray-100 aspect-square focus:outline-none focus:ring-2 focus:ring-chef-olive"
              aria-label={`Ingrandisci foto ${i + 1}`}
            >
              <img
                src={p.thumb}
                alt={`Piatto, foto ${i + 1}`}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </button>
          ))}
        </div>
      </main>

      {open !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={close}
            className="absolute top-4 right-4 text-white p-2"
            aria-label="Chiudi"
          >
            <X className="h-8 w-8" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); move(-1); }}
            className="absolute left-2 md:left-6 text-white p-2"
            aria-label="Foto precedente"
          >
            <ChevronLeft className="h-10 w-10" />
          </button>
          <img
            src={photos[open].src}
            alt={`Piatto, foto ${open + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
          />
          <button
            onClick={(e) => { e.stopPropagation(); move(1); }}
            className="absolute right-2 md:right-6 text-white p-2"
            aria-label="Foto successiva"
          >
            <ChevronRight className="h-10 w-10" />
          </button>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Media;
