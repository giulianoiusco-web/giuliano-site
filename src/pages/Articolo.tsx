import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { TestoArticolo } from '@/components/TestoArticolo';
import { articoli } from '@/content/articoli';
import { siteInfo } from '@/lib/siteInfo';
import NotFound from './NotFound';

const Articolo = () => {
  const { slug } = useParams();
  const articolo = articoli.find((a) => a.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!articolo) return;
    document.title = `${articolo.titolo} | SosCucina`;
    const meta = document.querySelector('meta[name="description"]');
    const prima = meta?.getAttribute('content') ?? '';
    meta?.setAttribute('content', articolo.descrizione);
    return () => meta?.setAttribute('content', prima);
  }, [articolo]);

  if (!articolo) return <NotFound />;

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <article className="max-w-2xl mx-auto">
          <Link to="/articoli" className="inline-flex items-center gap-2 text-chef-olive mb-8">
            <ArrowLeft className="h-4 w-4" /> Tutti gli articoli
          </Link>
          <div className="text-sm text-chef-charcoal/60 mb-3">{articolo.data} · Giuliano Iusco</div>
          <h1 className="text-3xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-8 leading-tight">
            {articolo.titolo}
          </h1>
          <div className="space-y-5 text-lg text-chef-charcoal/85 leading-relaxed">
            {articolo.blocchi.map((b, i) => {
              if (b.t === 'h2')
                return (
                  <h2 key={i} className="text-2xl font-playfair font-bold text-chef-olive pt-4">
                    {b.x}
                  </h2>
                );
              if (b.t === 'ol')
                return (
                  <ol key={i} className="list-decimal pl-6 space-y-2">
                    {b.items.map((it) => (
                      <li key={it}>
                        <TestoArticolo testo={it} />
                      </li>
                    ))}
                  </ol>
                );
              if (b.t === 'cta')
                return (
                  <div key={i} className="pt-4">
                    <Button asChild size="lg" className="bg-chef-olive hover:bg-chef-olive/90 text-white">
                      <a href={siteInfo.booking} target="_blank" rel="noopener noreferrer">
                        Prenota il check-up gratuito di 15 minuti
                      </a>
                    </Button>
                  </div>
                );
              return (
                <p key={i}>
                  <TestoArticolo testo={b.x} />
                </p>
              );
            })}
          </div>
          <div className="mt-12 pt-6 border-t border-chef-olive/20 text-chef-charcoal/70">
            Giuliano Iusco · SOS Cucina · Bari
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default Articolo;
