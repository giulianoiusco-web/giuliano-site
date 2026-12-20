
import { useEffect } from 'react';
import { GraduationCap } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';

type Course = { title: string; org?: string; date?: string };

const groups: { title: string; items: Course[] }[] = [
  {
    title: "Management e risorse umane",
    items: [
      { title: "Master online in Management della Ristorazione (Food & Beverage Manager)", org: "Italian Food Academy", date: "10/2024 – 04/2025" },
      { title: "Master online in Management", org: "Genius Academy", date: "2023" },
      { title: "Gestione delle risorse umane nella ristorazione", org: "Convivier", date: "12/2025" },
      { title: "Politiche di retribuzione e welfare aziendale", org: "24ORE Business School", date: "11/2025" },
    ],
  },
  {
    title: "Sicurezza alimentare",
    items: [
      { title: "Certificazione HACCP di terzo livello", org: "Aisilia", date: "10/2024" },
    ],
  },
  {
    title: "Tecniche di cucina",
    items: [
      { title: "Percorso CBT (cottura a bassa temperatura e sottovuoto): Master in cucina sottovuoto, Masterclass CBT, CBT Food Safety, CBT Experience", org: "CBT Lab, chef Marco Pirotta", date: "2024" },
      { title: "Master di cucina vegetale", org: "Funny Veg Academy", date: "01/2025 – 03/2025" },
      { title: "Corso di cucina italiana professionale", org: "Niko Romito Academy", date: "10/2018 – 10/2019" },
      { title: "Commercial Cookery III", org: "Brisbane Business & Hospitality Training, Australia", date: "03/2017" },
      { title: "Corso professionale chef di primo livello", org: "Italian Chef Academy", date: "01/2014 – 05/2014" },
      { title: "Mixology, Bartender Base, Coffee Culture", org: "BarProject" },
    ],
  },
  {
    title: "Sostenibilità e riduzione dello spreco",
    items: [
      { title: "Circular Business Models for Sustainable Urban Food Systems", org: "EIT Food", date: "12/2025" },
      { title: "From Waste to Value: How to Tackle Food Waste", org: "EIT Food", date: "11/2025" },
      { title: "Life Climate Smart Chef, corso online", org: "Life Climate Smart Chef", date: "09/2025" },
      { title: "Spreco alimentare: strumenti e strategie", org: "ConfConsumatori APS", date: "09/2025" },
    ],
  },
  {
    title: "Comunicazione e didattica",
    items: [
      { title: "Comunicazione efficace in classe", org: "Sapere Più", date: "01/2026" },
      { title: "Certificato di comunicazione efficace", org: "Unid", date: "01/2026" },
      { title: "PNL Base", org: "IKOS Ageform, Bari" },
    ],
  },
];

const Formazione = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Formazione e certificazioni | SOS Cucina";
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-6">
            Formazione e certificazioni
          </h1>
          <p className="text-lg text-chef-charcoal/80 leading-relaxed">
            Corsi, master e attestati che hanno costruito il mio metodo di lavoro, dalla tecnica di cucina al management della ristorazione.
            Gli attestati originali sono disponibili su richiesta.
          </p>
        </div>

        <div className="space-y-12">
          {groups.map((g) => (
            <section key={g.title}>
              <h2 className="text-2xl font-playfair font-bold text-chef-olive mb-5 flex items-center gap-3">
                <GraduationCap className="h-6 w-6" /> {g.title}
              </h2>
              <ul className="space-y-4">
                {g.items.map((c) => (
                  <li key={c.title} className="border-l-4 border-chef-olive/40 pl-4">
                    <div className="font-semibold text-chef-charcoal">{c.title}</div>
                    {(c.org || c.date) && (
                      <div className="text-chef-charcoal/70 text-sm">
                        {[c.org, c.date].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section>
            <h2 className="text-2xl font-playfair font-bold text-chef-olive mb-5 flex items-center gap-3">
              <GraduationCap className="h-6 w-6" /> Lingue
            </h2>
            <p className="text-chef-charcoal/80">Italiano madrelingua · Inglese C1 · Spagnolo intermedio</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Formazione;

