import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ClipboardCheck, Copy, Mail, MessageCircle, RotateCcw } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { siteInfo } from '@/lib/siteInfo';

type Area = 'conti' | 'menu' | 'organizzazione' | 'preparazioni' | 'servizio' | 'personale';

type Domanda = { area: Area; testo: string; risposte: [string, string, string] };

// Ogni risposta vale 2, 1 o 0 punti, nell'ordine in cui è scritta.
const domande: Domanda[] = [
  {
    area: 'conti',
    testo: 'Conosci il food cost dei cinque piatti che vendi di più?',
    risposte: ['Sì, calcolato negli ultimi sei mesi', 'Più o meno, a occhio', 'No'],
  },
  {
    area: 'conti',
    testo: 'Se un fornitore alza i prezzi, rivedi il costo dei piatti?',
    risposte: ['Sì, a ogni nuovo listino o fattura', 'Quando me ne accorgo', 'Raramente o mai'],
  },
  {
    area: 'menu',
    testo: 'I piatti del menu hanno una scheda tecnica con grammature e procedimento?',
    risposte: ['Tutti', 'Solo alcuni', 'Nessuno'],
  },
  {
    area: 'menu',
    testo: 'Sai quali piatti vendono poco ma chiedono molto lavoro o molta merce?',
    risposte: ['Sì, li controllo ogni stagione', 'Ho un\'idea', 'No'],
  },
  {
    area: 'organizzazione',
    testo: 'A inizio turno ognuno sa cosa deve fare senza doverlo chiedere?',
    risposte: ['Sì, c\'è un piano di lavoro', 'Dipende dai giorni', 'No, si decide sul momento'],
  },
  {
    area: 'organizzazione',
    testo: 'La mise en place è completa prima dell\'inizio del servizio?',
    risposte: ['Sì, pronta e controllata prima di aprire', 'Di solito sì, ma qualcosa si finisce in servizio', 'Spesso si finisce durante il servizio'],
  },
  {
    area: 'preparazioni',
    testo: 'Tutte le preparazioni in frigo e in congelatore hanno un\'etichetta con contenuto e data?',
    risposte: ['Sì, sempre', 'Non sempre', 'Raramente o mai'],
  },
  {
    area: 'preparazioni',
    testo: 'Come decidi cosa ordinare ai fornitori?',
    risposte: ['Guardo le scorte, con quantità minime per i prodotti principali', 'Guardo cosa manca, a occhio', 'Ordino per abitudine o quando finisce'],
  },
  {
    area: 'servizio',
    testo: 'Lo stesso piatto esce uguale anche quando lo prepara un cuoco diverso?',
    risposte: ['Sì, c\'è una scheda o una foto di riferimento', 'Quasi sempre, ma varia con chi cucina', 'Dipende da chi c\'è'],
  },
  {
    area: 'servizio',
    testo: 'Nei momenti di punta i tempi di uscita dei piatti restano sotto controllo?',
    risposte: ['Sì', 'A volte si perde il ritmo', 'Spesso ci sono attese e lamentele'],
  },
  {
    area: 'personale',
    testo: 'Quando arriva una persona nuova, segue un percorso di inserimento scritto?',
    risposte: ['Sì', 'Qualcuno le spiega a voce', 'Impara guardando gli altri'],
  },
  {
    area: 'personale',
    testo: 'Per ogni piatto sai dire quali allergeni contiene, e chi lavora con te sa dove trovarlo?',
    risposte: ['Sì, c\'è un elenco aggiornato e tutti, anche in sala, lo sanno usare', 'Lo so io o pochi, non è scritto ovunque', 'Non c\'è un elenco: si chiede al momento'],
  },
];

const aree: Record<Area, { nome: string; consiglio: string; link?: { to: string; testo: string } }> = {
  conti: {
    nome: 'Conti e numeri',
    consiglio: 'Parti dai cinque piatti più venduti: calcola quanto costano davvero e confronta il risultato con il prezzo in menu.',
    link: { to: '/calcolatore-food-cost', testo: 'Usa il calcolatore food cost' },
  },
  menu: {
    nome: 'Menu',
    consiglio: 'Scrivi la scheda tecnica dei piatti principali, con grammature e passaggi: è la base per costi, costanza e formazione.',
  },
  organizzazione: {
    nome: 'Organizzazione del lavoro',
    consiglio: 'Un piano di lavoro scritto per turno e per postazione: a inizio servizio ognuno sa cosa fare e dove.',
  },
  preparazioni: {
    nome: 'Preparazioni e magazzino',
    consiglio: 'Etichette con contenuto e data e un inventario a cadenza fissa riducono sprechi e acquisti doppi.',
  },
  servizio: {
    nome: 'Servizio',
    consiglio: 'Una foto e una scheda di impiattamento per ogni piatto: chiunque sia in postazione sa com\'è fatto.',
  },
  personale: {
    nome: 'Personale e formazione',
    consiglio: 'Un percorso di inserimento scritto e le regole della cucina, igiene e allergeni compresi, sempre a portata di mano aiutano chi arriva a lavorare con più sicurezza. Non sostituiscono la formazione obbligatoria.',
  },
};

const ordineAree: Area[] = ['conti', 'menu', 'organizzazione', 'preparazioni', 'servizio', 'personale'];

const stato = (punti: number) =>
  punti >= 4
    ? { testo: 'In ordine', classe: 'bg-green-100 text-green-800' }
    : punti >= 2
      ? { testo: 'Da sistemare', classe: 'bg-amber-100 text-amber-800' }
      : { testo: 'Da qui si parte', classe: 'bg-red-100 text-red-800' };

const TestCucina = () => {
  const [risposte, setRisposte] = useState<(number | null)[]>(() => domande.map(() => null));
  const [passo, setPasso] = useState(0);
  const [finito, setFinito] = useState(false);
  const [copiato, setCopiato] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Quanto è in ordine la tua cucina? Test gratuito | SOS Cucina';
    const meta = document.querySelector('meta[name="description"]');
    const prima = meta?.getAttribute('content') ?? '';
    meta?.setAttribute(
      'content',
      'Test gratuito per ristoranti: 12 domande su conti, menu, organizzazione, preparazioni, servizio e personale. Scopri da dove partire per mettere ordine in cucina.',
    );
    return () => meta?.setAttribute('content', prima);
  }, []);

  const risultato = useMemo(() => {
    const perArea = ordineAree.map((a) => {
      const punti = domande.reduce((s, d, i) => (d.area === a && risposte[i] !== null ? s + (2 - (risposte[i] as number)) : s), 0);
      return { area: a, punti };
    });
    const totale = perArea.reduce((s, x) => s + x.punti, 0);
    const priorita = [...perArea].filter((x) => x.punti < 4).sort((x, y) => x.punti - y.punti).slice(0, 2);
    return { perArea, totale, priorita };
  }, [risposte]);

  const giudizio =
    risultato.totale >= 20
      ? `L'organizzazione della tua cucina ha una base solida. Resta da curare qualche dettaglio.${
          risultato.perArea.some((x) => x.punti <= 1) ? ' Un\'area resta indietro: parti da lì.' : ''
        }`
      : risultato.totale >= 13
        ? 'Buona base, con alcuni punti da sistemare. Da lì conviene partire.'
        : 'C\'è da mettere ordine in più punti. Non serve fare tutto insieme: si parte da una o due aree.';

  const d = domande[passo];
  const scelta = risposte[passo];

  const scegli = (v: number) => setRisposte((rs) => rs.map((x, i) => (i === passo ? v : x)));

  const avanti = () => {
    if (scelta === null) return;
    if (passo < domande.length - 1) setPasso(passo + 1);
    else {
      setFinito(true);
      window.scrollTo(0, 0);
    }
  };

  const ricomincia = () => {
    setRisposte(domande.map(() => null));
    setPasso(0);
    setFinito(false);
  };

  const testoRisultato = () =>
    [
      `Quanto è in ordine la mia cucina: ${risultato.totale} su 24`,
      ...risultato.perArea.map((x) => `- ${aree[x.area].nome}: ${stato(x.punti).testo} (${x.punti}/4)`),
      'Test gratuito su soscucina.it/test-cucina',
    ].join('\n');

  const messaggio = () =>
    `Ciao Giuliano, ho fatto il test della cucina sul sito. Il mio locale è: \n\n${testoRisultato()}`;

  const copia = async () => {
    try {
      await navigator.clipboard.writeText(testoRisultato());
      setCopiato(true);
      setTimeout(() => setCopiato(false), 2500);
    } catch {
      setCopiato(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-8">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-5">
            Quanto è in ordine la tua cucina?
          </h1>
          <p className="text-lg md:text-xl text-chef-charcoal/80 leading-relaxed">
            Dodici domande, tre minuti. Alla fine vedi area per area dove la tua cucina lavora già bene e da dove conviene partire.
            Gratis e senza registrazione: le risposte restano nel tuo browser.
          </p>
        </div>

        {!finito ? (
          <section className="max-w-2xl rounded-3xl border border-chef-olive/20 p-5 md:p-8 bg-white">
            <div className="flex items-center justify-between text-sm text-chef-charcoal/70 mb-2">
              <span>
                Domanda {passo + 1} di {domande.length}
              </span>
              <span>{aree[d.area].nome}</span>
            </div>
            <div className="h-2 rounded-full bg-chef-cream mb-6" aria-hidden="true">
              <div className="h-2 rounded-full bg-chef-olive" style={{ width: `${((passo + 1) / domande.length) * 100}%` }} />
            </div>

            <fieldset>
              <legend className="font-playfair text-2xl md:text-3xl font-bold text-chef-charcoal mb-5">{d.testo}</legend>
              <div className="space-y-3">
                {d.risposte.map((r, i) => (
                  <label
                    key={r}
                    className={`flex items-center gap-3 rounded-2xl border p-4 cursor-pointer ${
                      scelta === i ? 'border-chef-olive bg-chef-cream/70' : 'border-chef-olive/20 hover:bg-chef-cream/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`domanda-${passo}`}
                      className="h-5 w-5 accent-[#8B9A46]"
                      checked={scelta === i}
                      onChange={() => scegli(i)}
                    />
                    <span className="text-chef-charcoal text-lg">{r}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex items-center justify-between mt-8">
              <Button
                type="button"
                variant="ghost"
                className="text-chef-charcoal hover:bg-chef-cream"
                onClick={() => setPasso(Math.max(passo - 1, 0))}
                disabled={passo === 0}
              >
                <ArrowLeft className="h-4 w-4 mr-2" /> Indietro
              </Button>
              <Button type="button" className="bg-chef-olive hover:bg-chef-olive/90 text-white" onClick={avanti}>
                {passo < domande.length - 1 ? 'Avanti' : 'Vedi il risultato'} <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
            <p className="text-sm text-chef-terracotta mt-3 min-h-[1.25rem]" aria-live="polite">
              {scelta === null ? 'Scegli una risposta per andare avanti.' : ''}
            </p>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
            <section className="rounded-3xl border border-chef-olive/20 overflow-hidden" aria-live="polite">
              <div className="bg-chef-olive text-white px-6 py-5 flex items-center gap-3">
                <ClipboardCheck className="h-6 w-6 shrink-0" />
                <div>
                  <div className="font-playfair text-2xl font-bold">Il tuo risultato: {risultato.totale} su 24</div>
                  <div className="text-white/90">{giudizio}</div>
                </div>
              </div>
              <ul className="bg-white divide-y divide-chef-olive/10">
                {risultato.perArea.map((x) => {
                  const s = stato(x.punti);
                  return (
                    <li key={x.area} className="px-6 py-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-chef-charcoal">{aree[x.area].nome}</div>
                        <div className="text-sm text-chef-charcoal/60">{x.punti} su 4</div>
                      </div>
                      <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ${s.classe}`}>{s.testo}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="bg-white px-6 pt-2 text-sm text-chef-charcoal/70">
                È un'indicazione sull'organizzazione, non una verifica di conformità. Per HACCP, allergeni e formazione fanno fede il tuo
                piano di autocontrollo e il tuo consulente HACCP.
              </p>
              <div className="bg-white px-6 pb-6 pt-3 flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" className="border-chef-olive/40 bg-white text-chef-charcoal hover:bg-chef-cream" onClick={copia}>
                  <Copy className="h-4 w-4 mr-2" /> {copiato ? 'Copiato' : 'Copia il risultato'}
                </Button>
                <Button type="button" variant="ghost" size="sm" className="text-chef-charcoal hover:bg-chef-cream" onClick={ricomincia}>
                  <RotateCcw className="h-4 w-4 mr-2" /> Rifai il test
                </Button>
              </div>
            </section>

            <aside className="space-y-5">
              {risultato.priorita.length > 0 ? (
                <section className="rounded-3xl bg-chef-cream/60 border border-chef-olive/15 p-6">
                  <h2 className="font-playfair text-xl font-bold text-chef-charcoal mb-3">Da dove partire</h2>
                  <ol className="space-y-4">
                    {risultato.priorita.map((x, i) => (
                      <li key={x.area}>
                        <div className="font-semibold text-chef-charcoal">
                          {i + 1}. {aree[x.area].nome}
                        </div>
                        <p className="text-chef-charcoal/80">{aree[x.area].consiglio}</p>
                        {aree[x.area].link ? (
                          <Link to={aree[x.area].link!.to} className="text-chef-olive underline underline-offset-4">
                            {aree[x.area].link!.testo}
                          </Link>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}
              <section className="rounded-3xl border border-chef-olive/20 p-6">
                <h2 className="font-playfair text-xl font-bold text-chef-charcoal mb-2">Vuoi un parere sul tuo risultato?</h2>
                <p className="text-chef-charcoal/80 mb-4">
                  Mandamelo con un messaggio già pronto: aggiungi il nome del tuo locale e ti rispondo io. Parte solo se lo invii tu.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild className="bg-chef-olive hover:bg-chef-olive/90 text-white">
                    <a
                      href={`${siteInfo.whatsapp}?text=${encodeURIComponent(messaggio())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" /> Su WhatsApp
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="border-chef-olive/40 bg-white text-chef-charcoal hover:bg-chef-cream">
                    <a
                      href={`mailto:${siteInfo.emailPrivacy}?subject=${encodeURIComponent('Il mio test della cucina')}&body=${encodeURIComponent(messaggio())}`}
                    >
                      <Mail className="h-4 w-4 mr-2" /> Per email
                    </a>
                  </Button>
                </div>
              </section>
              <section className="rounded-3xl border border-chef-olive/20 p-6">
                <h2 className="font-playfair text-xl font-bold text-chef-charcoal mb-2">Ne parliamo insieme?</h2>
                <p className="text-chef-charcoal/80 mb-4">
                  In un check-up gratuito di 15 minuti guardiamo il tuo risultato e scegliamo il primo passo concreto per la tua cucina.
                </p>
                <Button asChild className="bg-chef-olive hover:bg-chef-olive/90 text-white">
                  <Link to="/prenota">Prenota il check-up gratuito</Link>
                </Button>
              </section>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TestCucina;
