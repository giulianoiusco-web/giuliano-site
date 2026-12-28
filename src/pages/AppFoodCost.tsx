import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Check, X } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { siteInfo } from '@/lib/siteInfo';
import { PIATTI_GRATIS, VENDITA } from '@/lib/venditaApp';

const APP = '/app/food-cost/';
const PULSANTE =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-chef-olive px-6 py-3 font-semibold text-white transition-colors hover:bg-chef-olive/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-chef-olive focus-visible:ring-offset-2';
const H2 = 'text-2xl md:text-3xl font-playfair font-bold text-chef-charcoal';
const LINK = 'text-chef-olive underline underline-offset-2';

const SCHERMATE = [
  { file: 'menu.webp', testo: 'Il menu', alt: 'Schermata dell\'app: menu di esempio con food cost medio, margine medio e quanti piatti sono entro la soglia scelta.' },
  { file: 'piatto.webp', testo: 'Il piatto', alt: 'Schermata dell\'app: un piatto di esempio con costo a porzione, food cost, margine e prezzo in menu.' },
  { file: 'vendite.webp', testo: 'Le vendite', alt: 'Schermata dell\'app: food cost pesato sulle porzioni vendute, con i dati di esempio.' },
];

const FA = [
  'Calcola il costo a porzione, con scarti, prep base ed extra (sale, un filo d’olio).',
  'Dal prezzo in menu toglie l\'IVA e ricava food cost e margine.',
  'Aggiorni un prezzo e tutti i piatti si ricalcolano.',
  'Calcola il food cost tenendo conto di quante porzioni vendi.',
  'Legge listini e ricette da Excel, Word e CSV.',
  'Stampa la scheda del piatto, con i costi o per la cucina.',
];
const NON_FA = [
  'Non si collega alla cassa e non legge le fatture da sola.',
  'Non si aggiorna da sola tra telefono e computer: i dati si portano con una copia.',
  'Non verifica gli allergeni: mostra quelli che scrivi tu dalle etichette.',
  'Le schede sono a uso interno: non sono l\'informazione sugli allergeni per il cliente e non sostituiscono il piano di autocontrollo.',
  'Non è una consulenza e non promette risparmi.',
];

const domande = [
  {
    d: 'Dove finiscono i miei dati?',
    r: 'Restano sul tuo dispositivo: non li riceviamo e non possiamo recuperarli. Per questo l\'app ti propone una copia di sicurezza già dopo il primo piatto. Tienila fuori dal telefono.',
  },
  {
    d: 'Come la installo?',
    r: 'Si apre dal browser, senza negozi di app. Su Android e computer l\'app propone «Installa» quando il browser lo permette. Su iPhone, in Safari, tocca «Condividi» e poi «Aggiungi alla schermata Home»: fallo prima di scrivere i tuoi dati.',
  },
  {
    d: 'Funziona senza rete?',
    r: 'Sì, dopo la prima apertura con la connessione, se il browser lo permette. In «Dati» l\'app ti dice se è pronta.',
  },
  {
    d: 'Quanto ci vuole per cominciare?',
    r: 'Dipende da quanto sono pronte le ricette. Conviene partire dai cinque piatti che vendi di più, con le fatture e la bilancia davanti. C\'è anche un menu di esempio, tutto inventato, per vedere come si leggono i conti.',
  },
];

const AppFoodCost = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'App food cost per ristoranti | SOS Cucina';
    const meta = document.querySelector('meta[name="description"]');
    const prima = meta?.getAttribute('content') ?? '';
    meta?.setAttribute(
      'content',
      'App food cost per ristoranti e bar: costo a porzione, food cost e margine di ogni piatto, con scarti e prep base. Si usa dal telefono, senza registrazione. I dati restano sul tuo dispositivo.',
    );
    return () => meta?.setAttribute('content', prima);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-10">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-4">App food cost</h1>
          <p className="text-lg text-chef-charcoal/80 leading-relaxed mb-6">
            Quanto ti costa ogni piatto, quanto ti resta e che cosa cambia quando un fornitore alza i prezzi.
          </p>
          <a href={APP} className={PULSANTE}>
            Apri l'app <ArrowRight className="h-4 w-4" />
          </a>
          <p className="mt-3 text-sm text-chef-charcoal/70">
            {VENDITA ? `Gratis fino a ${PIATTI_GRATIS} piatti, senza registrazione.` : 'Gratis, senza registrazione.'} Si apre nel browser, su telefono e
            computer.
          </p>
        </div>

        <div className="mb-16 max-w-4xl">
          <ul className="flex gap-4 overflow-x-auto pb-2 sm:gap-8" tabIndex={0} aria-label="Tre schermate dell'app">
          {SCHERMATE.map((s) => (
            <li key={s.file} className="w-60 shrink-0 sm:w-auto sm:flex-1">
              <figure>
                <img
                  src={`/media/app-food-cost/${s.file}`}
                  alt={s.alt}
                  width={375}
                  height={700}
                  className="mx-auto w-full max-w-[280px] rounded-2xl border border-chef-olive/20"
                />
                <figcaption className="mt-2 text-center text-sm text-chef-charcoal/70">{s.testo}</figcaption>
              </figure>
            </li>
          ))}
          </ul>
          <p className="mt-3 text-sm text-chef-charcoal/70">Piatti, prezzi e vendite delle schermate sono inventati.</p>
        </div>

        <section className="mb-16 grid max-w-4xl gap-10 md:grid-cols-2">
          <div>
            <h2 className={`${H2} mb-4`}>Che cosa fa</h2>
            <ul className="space-y-3">
              {FA.map((t) => (
                <li key={t} className="flex gap-3 text-chef-charcoal/80">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-chef-olive" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={`${H2} mb-4`}>Che cosa non fa</h2>
            <ul className="space-y-3">
              {NON_FA.map((t) => (
                <li key={t} className="flex gap-3 text-chef-charcoal/80">
                  <X className="mt-1 h-4 w-4 shrink-0 text-chef-charcoal/60" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="prezzo" className="mb-16 max-w-4xl">
          <h2 className={`${H2} mb-4`}>Quanto costa</h2>
          {VENDITA ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-chef-olive/20 p-6">
                <h3 className="font-playfair text-xl font-bold text-chef-charcoal">Gratis</h3>
                <p className="mt-2 text-chef-charcoal/80">
                  Fino a {PIATTI_GRATIS} piatti, con tutte le funzioni. Ingredienti, prep base e menu senza limite.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-chef-olive p-6">
                <h3 className="font-playfair text-xl font-bold text-chef-charcoal">Senza limiti: {VENDITA.prezzo}, una volta sola</h3>
                <ul className="my-4 space-y-2 text-chef-charcoal/80">
                  <li>IVA compresa, nessun abbonamento. Vale per un locale, anche su più dispositivi.</li>
                  <li>Il codice di sblocco arriva per email, di norma entro un giorno lavorativo; da giugno a settembre entro 3.</li>
                  <li>Aggiornamenti compresi per 12 mesi; poi l'app continua a funzionare.</li>
                  <li>Rimborso entro 14 giorni, senza spiegazioni.</li>
                  <li>I dati stanno solo sul tuo dispositivo: la copia la fai tu.</li>
                  <li>Gli allergeni li scrivi tu: l'app non li verifica.</li>
                </ul>
                <a href={VENDITA.link} className={PULSANTE}>
                  Compra il codice
                </a>
                <p className="mt-3 text-sm text-chef-charcoal/70">
                  Prima di comprare leggi le{' '}
                  <Link to="/condizioni-app-food-cost" className={LINK}>
                    condizioni
                  </Link>{' '}
                  e la{' '}
                  <Link to="/privacy" className={LINK}>
                    privacy
                  </Link>
                  .
                </p>
              </div>
            </div>
          ) : (
            <p className="max-w-3xl text-chef-charcoal/80">
              Oggi è gratuita, senza limiti. Se in futuro ci sarà una versione a pagamento, non dovrai pagare per aprire, modificare, stampare o
              copiare i piatti che hai già scritto.
            </p>
          )}
        </section>

        <section className="mb-16 max-w-3xl">
          <h2 className={`${H2} mb-4`}>Domande</h2>
          <div className="divide-y divide-chef-olive/15 border-y border-chef-olive/15">
            {domande.map((q) => (
              <details key={q.d} className="py-4">
                <summary className="cursor-pointer font-semibold text-chef-charcoal">{q.d}</summary>
                <p className="mt-2 text-chef-charcoal/80">{q.r}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-sm text-chef-charcoal/70">
            Un errore o un dubbio? Scrivi a{' '}
            <a href={`mailto:${siteInfo.email}`} className={LINK}>
              {siteInfo.email}
            </a>
            . Se devi fare il conto di un piatto solo, basta il{' '}
            <Link to="/calcolatore-food-cost" className={LINK}>
              calcolatore
            </Link>
            .
          </p>
        </section>

        <div className="flex max-w-4xl flex-col gap-4 rounded-2xl bg-[#F8F6F0] p-6 md:flex-row md:items-center md:justify-between">
          <p className="text-chef-charcoal/80">
            <strong className="text-chef-charcoal">Preferisci guardare i conti insieme?</strong> Il check-up di 15 minuti con Giuliano è gratuito, in video o
            al telefono.
          </p>
          <Link to="/prenota" className={`${PULSANTE} shrink-0`}>
            <CalendarCheck className="h-4 w-4" /> Scegli l'orario
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AppFoodCost;
