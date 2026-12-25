import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Mail } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { siteInfo } from '@/lib/siteInfo';

// In questa pagina va solo ciò che si può avere oggi: niente «in arrivo».
const FOGLI_PDF = '/scarica/fogli-per-la-cucina.pdf';

const PULSANTE =
  'inline-flex items-center justify-center gap-2 rounded-md bg-chef-olive px-5 py-3 font-semibold text-white hover:bg-chef-olive/90 transition-colors';
const SCHEDA = 'flex flex-col rounded-2xl border border-chef-olive/20 p-6';
const H3 = 'text-2xl font-playfair font-bold text-chef-charcoal mb-3';

const scrivi = (oggetto: string) => `mailto:${siteInfo.email}?subject=${encodeURIComponent(oggetto)}`;

const Scheda = ({ titolo, testo, azione }: { titolo: string; testo: string; azione: ReactNode }) => (
  <div className={SCHEDA}>
    <h3 className={H3}>{titolo}</h3>
    <p className="text-chef-charcoal/80 mb-5 flex-1">{testo}</p>
    <div>{azione}</div>
  </div>
);

const Strumenti = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Strumenti per la cucina | SOS Cucina';
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-6">Strumenti per la cucina</h1>
          <p className="text-lg text-chef-charcoal/80 leading-relaxed">
            Conti, consegne, preparazioni: il lavoro di tutti i giorni, messo in ordine. Alcuni strumenti li usi da solo, per altri
            lavoriamo insieme.
          </p>
        </div>

        <section aria-labelledby="gratis" className="mb-16">
          <h2 id="gratis" className="text-3xl font-playfair font-bold text-chef-olive mb-6">Gratis, da usare subito</h2>

          <div className="rounded-2xl border border-chef-olive/20 bg-[#F8F6F0] p-6 md:p-8 mb-6">
            <h3 className={H3}>Fogli per la cucina</h3>
            <p className="text-chef-charcoal/80 mb-4 max-w-3xl">
              Tre fogli per scrivere ciò che in cucina si dice a voce. Si stampano in A4 e si compilano a mano.
            </p>
            <ul className="list-disc pl-6 space-y-1 text-chef-charcoal/80 mb-6">
              <li><strong>Scheda del piatto</strong>: ingredienti, pesi, resa, costo e procedimento.</li>
              <li><strong>Passaggio di consegne</strong>: che cosa è pronto, che cosa manca, che cosa si fa per primo.</li>
              <li><strong>La mia postazione</strong>: che cosa deve esserci prima del servizio.</li>
            </ul>
            <a href={FOGLI_PDF} download="Fogli per la cucina - SOS Cucina.pdf" className={PULSANTE}>
              <Download className="h-4 w-4" /> Scarica i fogli (PDF)
            </a>
            <p className="text-sm text-chef-charcoal/70 mt-3">Senza registrazione e senza lasciare l'email.</p>
            <p className="text-sm text-chef-charcoal/70 mt-4 max-w-3xl">
              Puoi stamparli e adattarli nella tua attività; non puoi venderli, ripubblicarli o presentarli come tuoi. Sono un modello di
              lavoro: non sono una consulenza e non sostituiscono il piano di autocontrollo. Temperature, tempi e conservazione si prendono dal piano del
              locale; gli allergeni si leggono dalle etichette degli ingredienti. Controlli e uso restano sotto la responsabilità di chi lo gestisce.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Scheda
              titolo="Quanto è in ordine la tua cucina?"
              testo="Dodici domande su conti, menu, organizzazione, preparazioni, servizio e personale, per capire da dove partire."
              azione={<Link to="/test-cucina" className={PULSANTE}>Fai il test <ArrowRight className="h-4 w-4" /></Link>}
            />
            <Scheda
              titolo="Calcolatore food cost"
              testo="Inserisci ingredienti, scarti e prezzi: vedi il costo di un piatto, il food cost e il margine sugli ingredienti."
              azione={<Link to="/calcolatore-food-cost" className={PULSANTE}>Apri il calcolatore <ArrowRight className="h-4 w-4" /></Link>}
            />
            <Scheda
              titolo="Check-up di 15 minuti"
              testo="Una chiamata con Giuliano, online o al telefono: racconti il lavoro della tua cucina e si sceglie una priorità."
              azione={<Link to="/prenota" className={PULSANTE}>Scegli l'orario <ArrowRight className="h-4 w-4" /></Link>}
            />
          </div>
        </section>

        <section aria-labelledby="insieme" className="mb-4">
          <h2 id="insieme" className="text-3xl font-playfair font-bold text-chef-olive mb-3">Insieme, a distanza</h2>
          <p className="text-chef-charcoal/80 mb-6 max-w-3xl">
            Per attività di ristorazione. Mi scrivi, ti rispondo con tempi, prezzo e condizioni: decidi dopo averli letti.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <div className={SCHEDA}>
              <h3 className={H3}>Tre piatti in conto</h3>
              <p className="text-chef-charcoal/80 mb-4">
                Scegli tre piatti del tuo menu. Con le tue ricette, i tuoi prezzi d'acquisto e i prezzi in carta preparo tre schede con
                il costo a porzione, il food cost e il margine sugli ingredienti.
              </p>
              <ul className="list-disc pl-6 space-y-1 text-chef-charcoal/80 mb-4 flex-1">
                <li>Ricevi anche una pagina con le domande che nascono dai conti e l'elenco delle stime usate.</li>
                <li>Prima si controlla che i dati bastino. Se non bastano, non paghi.</li>
                <li>Non comprende la revisione del menu, consigli sul prezzo di vendita, allergeni e igiene.</li>
              </ul>
              <div>
                <a href={scrivi('Tre piatti in conto')} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi per i tre piatti</a>
              </div>
              <p className="text-sm text-chef-charcoal/70 mt-3">
                Nel primo messaggio bastano i nomi dei tre piatti e che tipo di locale hai: non mandare ancora ricette, fatture o dati di persone.
              </p>
            </div>
            <div className={SCHEDA}>
              <h3 className={H3}>Un'ora sul tuo problema</h3>
              <p className="text-chef-charcoal/80 mb-4">
                Una videochiamata di 60 minuti su un tema solo, scelto da te. Il menu è cresciuto e non sai che cosa togliere? Le preparazioni
                finiscono sempre a ridosso del servizio?
              </p>
              <ul className="list-disc pl-6 space-y-1 text-chef-charcoal/80 mb-4 flex-1">
                <li>Dopo ricevi una pagina di appunti con tre cose da provare, in ordine.</li>
                <li>Si parte da ciò che racconti: non è un giudizio su una cucina che non ho visto.</li>
                <li>Non riguarda HACCP, questioni legali, fiscali o di personale.</li>
              </ul>
              <div>
                <a href={scrivi("Un'ora sul tuo problema")} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi il tema</a>
              </div>
              <p className="text-sm text-chef-charcoal/70 mt-3">
                Bastano due righe sul tema, senza nomi di dipendenti o clienti. Non sai da dove cominciare? Parti dal{' '}
                <Link to="/prenota" className="text-chef-olive underline underline-offset-2">check-up gratuito</Link>.
              </p>
            </div>
          </div>
          <p className="text-chef-charcoal/80 mt-8">
            Se il programma di posta non si apre, scrivi a <strong>{siteInfo.email}</strong>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Strumenti;
