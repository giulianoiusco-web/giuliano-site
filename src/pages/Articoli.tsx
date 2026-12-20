import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { articoli } from '@/content/articoli';

const Articoli = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Articoli | SOS Cucina';
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-6">Articoli</h1>
          <p className="text-lg text-chef-charcoal/80 leading-relaxed">
            Domande e appunti di lavoro su menu, costi, organizzazione e formazione della brigata.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {articoli.map((a) => (
            <Link
              key={a.slug}
              to={`/articoli/${a.slug}`}
              className="block rounded-2xl border border-chef-olive/20 p-6 hover:border-chef-olive hover:shadow-md transition-all"
            >
              <div className="text-sm text-chef-charcoal/60 mb-2">{a.data}</div>
              <h2 className="text-2xl font-playfair font-bold text-chef-charcoal mb-3">{a.titolo}</h2>
              <p className="text-chef-charcoal/80 mb-4">{a.descrizione}</p>
              <span className="inline-flex items-center gap-2 text-chef-olive font-semibold">
                Leggi <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Articoli;
