import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Copy, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';

type Unita = 'g' | 'ml' | 'pz';

type Riga = {
  id: number;
  nome: string;
  quantita: string;
  unita: Unita;
  prezzo: string;
  resa: string;
};

const etichettaPrezzo: Record<Unita, string> = {
  g: '€ al kg',
  ml: '€ al litro',
  pz: '€ al pezzo',
};

// Accetta sia la virgola sia il punto: «2,40» e «2.40» valgono uguale.
const num = (s: string) => {
  const n = parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

const euro = (n: number) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(Number.isFinite(n) ? n : 0);

const perc = (n: number) => `${new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format(n)}%`;

let prossimoId = 1;
const nuovaRiga = (r: Partial<Riga> = {}): Riga => ({
  id: prossimoId++,
  nome: '',
  quantita: '',
  unita: 'g',
  prezzo: '',
  resa: '100',
  ...r,
});

const costoRiga = (r: Riga) => {
  const q = num(r.quantita);
  const p = num(r.prezzo);
  const resa = Math.min(Math.max(num(r.resa) || 100, 1), 100);
  const base = r.unita === 'pz' ? q * p : (q / 1000) * p;
  return base * (100 / resa);
};

const esempio = () => [
  nuovaRiga({ nome: 'Spaghetti', quantita: '100', unita: 'g', prezzo: '2,40', resa: '100' }),
  nuovaRiga({ nome: 'Vongole', quantita: '250', unita: 'g', prezzo: '11', resa: '100' }),
  nuovaRiga({ nome: 'Olio extravergine', quantita: '20', unita: 'ml', prezzo: '9', resa: '100' }),
  nuovaRiga({ nome: 'Aglio', quantita: '5', unita: 'g', prezzo: '6', resa: '85' }),
  nuovaRiga({ nome: 'Prezzemolo', quantita: '5', unita: 'g', prezzo: '8', resa: '60' }),
  nuovaRiga({ nome: 'Pomodorini', quantita: '60', unita: 'g', prezzo: '3,50', resa: '95' }),
];

const campo =
  'w-full rounded-lg border border-chef-olive/25 bg-white px-3 py-2 text-chef-charcoal focus:outline-none focus:ring-2 focus:ring-chef-olive/40';

const Calcolatore = () => {
  const [piatto, setPiatto] = useState('');
  const [porzioni, setPorzioni] = useState('1');
  const [righe, setRighe] = useState<Riga[]>(() => [nuovaRiga(), nuovaRiga(), nuovaRiga()]);
  const [varie, setVarie] = useState('5');
  const [prezzoMenu, setPrezzoMenu] = useState('');
  const [iva, setIva] = useState('10');
  const [obiettivo, setObiettivo] = useState('30');
  const [copiato, setCopiato] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Calcolatore food cost gratuito per ristoranti | SOS Cucina';
    const meta = document.querySelector('meta[name="description"]');
    const prima = meta?.getAttribute('content') ?? '';
    meta?.setAttribute(
      'content',
      'Calcola gratis il food cost di un piatto: costo della porzione, percentuale sul prezzo di vendita, margine e prezzo in menu per il food cost che scegli. Con resa e scarti, IVA inclusa.',
    );
    return () => meta?.setAttribute('content', prima);
  }, []);

  const r = useMemo(() => {
    const ingredienti = righe.reduce((s, x) => s + costoRiga(x), 0);
    const totaleRicetta = ingredienti * (1 + num(varie) / 100);
    const nPorzioni = Math.max(num(porzioni), 1);
    const costoPorzione = totaleRicetta / nPorzioni;
    const aliquota = num(iva) / 100;
    const prezzoNetto = num(prezzoMenu) / (1 + aliquota);
    const foodCost = prezzoNetto > 0 ? (costoPorzione / prezzoNetto) * 100 : 0;
    const margine = prezzoNetto - costoPorzione;
    const target = num(obiettivo) / 100;
    const consigliatoGrezzo = target > 0 ? (costoPorzione / target) * (1 + aliquota) : 0;
    const consigliato = Math.ceil(consigliatoGrezzo * 2) / 2; // arrotondato ai 50 centesimi sopra
    return { ingredienti, totaleRicetta, costoPorzione, prezzoNetto, foodCost, margine, consigliato };
  }, [righe, varie, porzioni, iva, prezzoMenu, obiettivo]);

  const aggiorna = (id: number, campoR: keyof Riga, valore: string) =>
    setRighe((rs) => rs.map((x) => (x.id === id ? { ...x, [campoR]: valore } : x)));

  const haPrezzo = num(prezzoMenu) > 0;
  const haCosto = r.costoPorzione > 0;
  const colore =
    !haPrezzo || !haCosto
      ? 'text-chef-charcoal'
      : r.foodCost <= num(obiettivo)
        ? 'text-green-700'
        : r.foodCost <= num(obiettivo) + 5
          ? 'text-amber-700'
          : 'text-red-700';

  const riepilogo = () =>
    [
      `Food cost${piatto ? ` · ${piatto}` : ''}`,
      ...righe
        .filter((x) => x.nome || num(x.quantita) > 0)
        .map((x) => `- ${x.nome || 'ingrediente'}: ${x.quantita} ${x.unita} → ${euro(costoRiga(x))}`),
      `Varie (sale, olio, spezie): ${varie}%`,
      `Porzioni: ${Math.max(num(porzioni), 1)}`,
      `Costo per porzione: ${euro(r.costoPorzione)}`,
      haPrezzo ? `Prezzo in menu: ${euro(num(prezzoMenu))} (IVA ${iva}%)` : '',
      haPrezzo ? `Food cost: ${perc(r.foodCost)} · Margine lordo: ${euro(r.margine)}` : '',
      `Prezzo in menu per un food cost del ${obiettivo}%: ${euro(r.consigliato)}`,
      'Calcolato con soscucina.it/calcolatore-food-cost',
    ]
      .filter(Boolean)
      .join('\n');

  const copia = async () => {
    try {
      await navigator.clipboard.writeText(riepilogo());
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
            Calcolatore food cost
          </h1>
          <p className="text-lg md:text-xl text-chef-charcoal/80 leading-relaxed">
            Quanto ti costa davvero un piatto, e a quanto venderlo. Inserisci gli ingredienti con il prezzo d'acquisto e la resa:
            il calcolo si fa qui sul tuo telefono o computer, gratis e senza registrazione.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
          <section className="rounded-3xl border border-chef-olive/20 p-5 md:p-7 bg-white">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px] mb-6">
              <label className="block">
                <span className="block text-sm font-semibold text-chef-charcoal mb-1">Nome del piatto</span>
                <input className={campo} value={piatto} onChange={(e) => setPiatto(e.target.value)} placeholder="Es. spaghetti alle vongole" />
              </label>
              <label className="block">
                <span className="block text-sm font-semibold text-chef-charcoal mb-1">Porzioni della ricetta</span>
                <input className={campo} inputMode="decimal" value={porzioni} onChange={(e) => setPorzioni(e.target.value)} />
              </label>
            </div>

            <div className="flex items-center justify-between mb-3">
              <h2 className="font-playfair text-2xl font-bold text-chef-charcoal">Ingredienti</h2>
              <button
                type="button"
                className="text-sm text-chef-olive underline underline-offset-4"
                onClick={() => {
                  setPiatto('Spaghetti alle vongole (esempio)');
                  setPorzioni('1');
                  setRighe(esempio());
                  setPrezzoMenu('16');
                }}
              >
                Carica un esempio
              </button>
            </div>

            <ul className="space-y-4">
              {righe.map((x, i) => (
                <li key={x.id} className="rounded-2xl bg-chef-cream/50 border border-chef-olive/10 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <input
                      className={campo}
                      aria-label={`Ingrediente ${i + 1}`}
                      value={x.nome}
                      onChange={(e) => aggiorna(x.id, 'nome', e.target.value)}
                      placeholder={`Ingrediente ${i + 1}`}
                    />
                    <button
                      type="button"
                      aria-label={`Togli l'ingrediente ${i + 1}`}
                      className="shrink-0 rounded-lg p-2 text-chef-charcoal/70 hover:text-red-700"
                      onClick={() => setRighe((rs) => (rs.length > 1 ? rs.filter((y) => y.id !== x.id) : [nuovaRiga()]))}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <label className="block">
                      <span className="block text-xs text-chef-charcoal/70 mb-1">Quantità usata</span>
                      <input className={campo} inputMode="decimal" value={x.quantita} onChange={(e) => aggiorna(x.id, 'quantita', e.target.value)} placeholder="0" />
                    </label>
                    <label className="block">
                      <span className="block text-xs text-chef-charcoal/70 mb-1">Unità</span>
                      <select className={campo} value={x.unita} onChange={(e) => aggiorna(x.id, 'unita', e.target.value)}>
                        <option value="g">grammi</option>
                        <option value="ml">millilitri</option>
                        <option value="pz">pezzi</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-xs text-chef-charcoal/70 mb-1">Prezzo ({etichettaPrezzo[x.unita]})</span>
                      <input className={campo} inputMode="decimal" value={x.prezzo} onChange={(e) => aggiorna(x.id, 'prezzo', e.target.value)} placeholder="0,00" />
                    </label>
                    <label className="block">
                      <span className="block text-xs text-chef-charcoal/70 mb-1">Resa % (dopo la pulizia)</span>
                      <input className={campo} inputMode="decimal" value={x.resa} onChange={(e) => aggiorna(x.id, 'resa', e.target.value)} />
                    </label>
                  </div>
                  <div className="mt-2 text-right text-sm text-chef-charcoal/80">Costo: <strong>{euro(costoRiga(x))}</strong></div>
                </li>
              ))}
            </ul>

            <Button type="button" variant="outline" className="mt-4 border-chef-olive/40 bg-white text-chef-charcoal hover:bg-chef-cream" onClick={() => setRighe((rs) => [...rs, nuovaRiga()])}>
              <Plus className="h-4 w-4 mr-2" /> Aggiungi ingrediente
            </Button>

            <div className="grid gap-4 sm:grid-cols-2 mt-8">
              <label className="block">
                <span className="block text-sm font-semibold text-chef-charcoal mb-1">Varie: sale, olio di cottura, spezie (%)</span>
                <input className={campo} inputMode="decimal" value={varie} onChange={(e) => setVarie(e.target.value)} />
                <span className="block text-xs text-chef-charcoal/70 mt-1">Quello che non pesi: di solito tra il 3 e il 7%.</span>
              </label>
              <label className="block">
                <span className="block text-sm font-semibold text-chef-charcoal mb-1">Prezzo in menu (IVA inclusa, €)</span>
                <input className={campo} inputMode="decimal" value={prezzoMenu} onChange={(e) => setPrezzoMenu(e.target.value)} placeholder="Es. 16" />
              </label>
              <label className="block">
                <span className="block text-sm font-semibold text-chef-charcoal mb-1">IVA (%)</span>
                <input className={campo} inputMode="decimal" value={iva} onChange={(e) => setIva(e.target.value)} />
                <span className="block text-xs text-chef-charcoal/70 mt-1">Per la somministrazione di cibi e bevande è di solito il 10%.</span>
              </label>
              <label className="block">
                <span className="block text-sm font-semibold text-chef-charcoal mb-1">Food cost che vuoi ottenere (%)</span>
                <input className={campo} inputMode="decimal" value={obiettivo} onChange={(e) => setObiettivo(e.target.value)} />
                <span className="block text-xs text-chef-charcoal/70 mt-1">Dipende dal locale e dal piatto: scegli il tuo riferimento.</span>
              </label>
            </div>
          </section>

          <aside id="risultato" className="lg:sticky lg:top-28 space-y-5 scroll-mt-24">
            <section className="rounded-3xl border border-chef-olive/20 shadow-lg overflow-hidden" aria-live="polite">
              <div className="bg-chef-olive text-white px-6 py-4 flex items-center gap-3">
                <Calculator className="h-6 w-6 shrink-0" />
                <div className="font-playfair text-2xl font-bold">Il risultato</div>
              </div>
              <dl className="bg-white px-6 py-5 space-y-4">
                <div>
                  <dt className="text-sm text-chef-charcoal/70">Costo per porzione</dt>
                  <dd className="text-3xl font-bold text-chef-charcoal">{euro(r.costoPorzione)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-chef-charcoal/70">Food cost sul prezzo senza IVA</dt>
                  <dd className={`text-3xl font-bold ${colore}`}>{haPrezzo && haCosto ? perc(r.foodCost) : '—'}</dd>
                </div>
                <div>
                  <dt className="text-sm text-chef-charcoal/70">Margine lordo per porzione</dt>
                  <dd className="text-xl font-semibold text-chef-charcoal">{haPrezzo ? euro(r.margine) : '—'}</dd>
                </div>
                <div className="border-t border-chef-olive/15 pt-4">
                  <dt className="text-sm text-chef-charcoal/70">Prezzo in menu per un food cost del {obiettivo || 0}%</dt>
                  <dd className="text-xl font-semibold text-chef-charcoal">{haCosto ? euro(r.consigliato) : '—'}</dd>
                  <dd className="text-xs text-chef-charcoal/70 mt-1">IVA inclusa, arrotondato ai 50 centesimi.</dd>
                </div>
              </dl>
              <div className="bg-white px-6 pb-6 flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="border-chef-olive/40 bg-white text-chef-charcoal hover:bg-chef-cream" size="sm" onClick={copia}>
                  <Copy className="h-4 w-4 mr-2" /> {copiato ? 'Copiato' : 'Copia il riepilogo'}
                </Button>
                <Button type="button" variant="outline" className="border-chef-olive/40 bg-white text-chef-charcoal hover:bg-chef-cream" size="sm" onClick={() => window.print()}>
                  <Printer className="h-4 w-4 mr-2" /> Stampa
                </Button>
                <Button
                  type="button"
                  variant="ghost" className="text-chef-charcoal hover:bg-chef-cream"
                  size="sm"
                  onClick={() => {
                    setPiatto('');
                    setPorzioni('1');
                    setRighe([nuovaRiga(), nuovaRiga(), nuovaRiga()]);
                    setVarie('5');
                    setPrezzoMenu('');
                    setIva('10');
                    setObiettivo('30');
                  }}
                >
                  <RotateCcw className="h-4 w-4 mr-2" /> Ricomincia
                </Button>
              </div>
            </section>

            <section className="rounded-3xl bg-chef-cream/60 border border-chef-olive/15 p-6">
              <h2 className="font-playfair text-xl font-bold text-chef-charcoal mb-2">E il resto del menu?</h2>
              <p className="text-chef-charcoal/80 mb-4">
                Per tenere insieme tutti i piatti, con scarti e prezzi che cambiano, c'è l'
                <Link to="/app-food-cost" className="text-chef-olive underline underline-offset-2">app food cost</Link>. Se vuoi guardare i conti
                con me, il check-up di 15 minuti è gratuito.
              </p>
              <Button asChild className="bg-chef-olive hover:bg-chef-olive/90 text-white">
                <Link to="/prenota">Prenota il check-up gratuito</Link>
              </Button>
            </section>
          </aside>
        </div>

        <section className="max-w-3xl mt-14 text-chef-charcoal/85 leading-relaxed space-y-4">
          <h2 className="font-playfair text-2xl font-bold text-chef-charcoal">Come si legge</h2>
          <p>
            <strong>Resa:</strong> la parte che resta dopo la pulizia. Se compri 1 kg di prezzemolo e ne usi 600 g di foglie, la resa è 60%:
            il calcolatore aumenta il costo in proporzione, perché lo scarto lo hai pagato.
          </p>
          <p>
            <strong>Food cost:</strong> il costo della porzione diviso per il prezzo di vendita senza IVA. È la parte dell'incasso che se ne va
            in materia prima: il resto deve pagare personale, affitto, utenze e lasciare un guadagno.
          </p>
          <p>
            I dati che inserisci restano nel tuo browser: non li salviamo e non li riceviamo.
          </p>
          <p>
            Vuoi capire dove intervenire oltre ai costi?{' '}
            <Link to="/test-cucina" className="text-chef-olive underline underline-offset-4">
              Fai il test «Quanto è in ordine la tua cucina?»
            </Link>
            : dodici domande, tre minuti.
          </p>
        </section>
      </main>
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-chef-olive text-white px-4 py-3 flex items-center justify-between gap-3 print:hidden">
        <div className="text-sm leading-tight">
          <div>Porzione: <strong>{euro(r.costoPorzione)}</strong></div>
          <div>Food cost: <strong>{haPrezzo && haCosto ? perc(r.foodCost) : '—'}</strong></div>
        </div>
        <a href="#risultato" className="rounded-lg bg-white text-chef-olive font-semibold text-sm px-3 py-2">Vedi il risultato</a>
      </div>
      <div className="h-16 lg:hidden" aria-hidden="true" />
      <Footer />
    </div>
  );
};

export default Calcolatore;
