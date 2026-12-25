import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileText, Mail } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { siteInfo } from '@/lib/siteInfo';

// In questa pagina va solo ciò che si può avere oggi: niente «in arrivo».
const FOGLI_PDF = '/scarica/fogli-per-la-cucina.pdf';
const FOGLI_WORD = '/scarica/fogli-per-la-cucina.docx';

const PULSANTE =
  'inline-flex items-center justify-center gap-2 rounded-md bg-chef-olive px-5 py-3 font-semibold text-white hover:bg-chef-olive/90 transition-colors';
const SCHEDA = 'flex flex-col rounded-2xl border border-chef-olive/20 p-6';
const PULSANTE_CHIARO =
  'inline-flex items-center justify-center gap-2 rounded-md border border-chef-olive px-5 py-3 font-semibold text-chef-olive hover:bg-chef-olive/10 transition-colors';
const H3 = 'text-2xl font-playfair font-bold text-chef-charcoal mb-3';

const scrivi = (oggetto: string) => `mailto:${siteInfo.email}?subject=${encodeURIComponent(oggetto)}`;

const Scheda = ({ titolo, testo, azione }: { titolo: string; testo: string; azione: ReactNode }) => (
  <div className={SCHEDA}>
    <h3 className={H3}>{titolo}</h3>
    <p className="text-chef-charcoal/80 mb-5 flex-1">{testo}</p>
    <div>{azione}</div>
  </div>
);

// Esempi inventati, dichiarati tali su ogni foglio: fanno vedere che cosa si riceve.
const Esempio = ({ file, testo }: { file: string; testo: string }) => (
  <a href={`/scarica/${file}`} target="_blank" rel="noopener noreferrer" className={PULSANTE_CHIARO}>
    <FileText className="h-4 w-4" /> {testo}
  </a>
);

const Servizio = ({ titolo, testo, punti, azioni, nota }: { titolo: string; testo: string; punti: string[]; azioni: ReactNode; nota?: ReactNode }) => (
  <div className={SCHEDA}>
    <h3 className={H3}>{titolo}</h3>
    <p className="text-chef-charcoal/80 mb-4">{testo}</p>
    <ul className="list-disc pl-6 space-y-1 text-chef-charcoal/80 mb-5 flex-1">
      {punti.map((p) => <li key={p}>{p}</li>)}
    </ul>
    <div className="flex flex-wrap gap-3">{azioni}</div>
    {nota && <p className="text-sm text-chef-charcoal/70 mt-3">{nota}</p>}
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
            <div className="flex flex-wrap gap-3">
              <a href={FOGLI_PDF} download="Fogli per la cucina - SOS Cucina.pdf" className={PULSANTE}>
                <Download className="h-4 w-4" /> Scarica i fogli (PDF)
              </a>
              <a href={FOGLI_WORD} download="Fogli per la cucina - SOS Cucina.docx" className={PULSANTE_CHIARO}>
                <Download className="h-4 w-4" /> Versione Word, da modificare
              </a>
            </div>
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

        <section aria-labelledby="distanza" className="mb-16">
          <h2 id="distanza" className="text-3xl font-playfair font-bold text-chef-olive mb-3">Insieme, a distanza</h2>
          <p className="text-chef-charcoal/80 mb-6 max-w-3xl">
            Per attività di ristorazione. Mi scrivi, ti rispondo con tempi, prezzo e condizioni: decidi dopo averli letti.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <Servizio
              titolo="Tre piatti in conto"
              testo="Scegli tre piatti del tuo menu. Con le tue ricette, i tuoi prezzi d'acquisto e i prezzi in carta preparo tre schede con il costo a porzione, il food cost e il margine sugli ingredienti."
              punti={[
                "Ricevi anche le domande che nascono dai conti, l'elenco delle stime usate e come fare le pesate.",
                'Prima si controlla che i dati bastino. Se non bastano, non paghi.',
                'Non comprende la revisione del menu, consigli sul prezzo di vendita, allergeni e igiene.',
              ]}
              azioni={<><a href={scrivi('Tre piatti in conto')} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi per i tre piatti</a><Esempio file="esempio-tre-piatti-in-conto.pdf" testo="Guarda un esempio" /></>}
              nota="Nel primo messaggio bastano i nomi dei tre piatti e che tipo di locale hai: non mandare ancora ricette, fatture o dati di persone."
            />
            <Servizio
              titolo="Un'ora sul tuo problema"
              testo="Una videochiamata di 60 minuti su un tema solo, scelto da te. Il menu è cresciuto e non sai che cosa togliere? Le preparazioni finiscono sempre a ridosso del servizio?"
              punti={[
                'Dopo ricevi gli appunti con tre cose da provare, in ordine: chi, quando, come capisci che è fatta.',
                'Si parte da ciò che racconti: non è un giudizio su una cucina che non ho visto.',
                'Non riguarda HACCP, questioni legali, fiscali o contratti di lavoro.',
              ]}
              azioni={<><a href={scrivi("Un'ora sul tuo problema")} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi il tema</a><Esempio file="esempio-un-ora-sul-tuo-problema.pdf" testo="Guarda un esempio" /></>}
              nota="Bastano due righe sul tema, senza nomi di dipendenti o clienti."
            />
          </div>
        </section>

        <section aria-labelledby="locale" className="mb-4">
          <h2 id="locale" className="text-3xl font-playfair font-bold text-chef-olive mb-3">Insieme, nel tuo locale</h2>
          <p className="text-chef-charcoal/80 mb-6 max-w-3xl">
            Si comincia guardando come si lavora da te, poi si sceglie che cosa fare. Anche qui tempi, prezzo e condizioni arrivano per iscritto, prima di decidere.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <Servizio
              titolo="Mezza giornata in cucina"
              testo="Vengo a vedere un servizio vero. Dove si ferma il lavoro? Quanto costano davvero cinque dei tuoi piatti?"
              punti={[
                'Ricevi un rapporto con al massimo cinque priorità, in ordine.',
                'Il costo di cinque piatti, con i conti riga per riga.',
                'Ogni priorità dice che cosa ho visto e che cosa puoi provare da solo.',
                "Si guarda il lavoro, non le persone: niente foto o video della brigata.",
              ]}
              azioni={<><a href={scrivi('Mezza giornata in cucina')} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi</a><Esempio file="esempio-mezza-giornata-in-cucina.pdf" testo="Guarda un esempio" /></>}
            />
            <Servizio
              titolo="Menu e food cost"
              testo="I piatti del menu che scegliamo insieme, uno per uno: quanto costano e quanto margine lasciano. Con le vendite di cassa, anche quanto si vendono."
              punti={[
                'Schede dei piatti con ingredienti, scarti e costo a porzione.',
                'Una proposta per ogni piatto da discutere insieme: tenere, rivedere, provare a togliere.',
                'Che cosa ricontrollare dopo un mese.',
              ]}
              azioni={<><a href={scrivi('Menu e food cost')} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi</a><Esempio file="esempio-menu-e-food-cost.pdf" testo="Guarda un esempio" /></>}
            />
            <Servizio
              titolo="Il manuale della tua cucina"
              testo="Come si prepara la linea, come esce una comanda, come si chiude: scritto con le parole della tua brigata, una pagina per volta."
              punti={[
                'Si parte da quello che la brigata fa già, non da un modello uguale per tutti.',
                'Ogni foglio dice chi, quando, come si fa e che cosa fare se va storto.',
                'Non è il piano di autocontrollo: per igiene, temperature e allergeni vale quello del locale.',
              ]}
              azioni={<><a href={scrivi('Il manuale della mia cucina')} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi</a><Esempio file="esempio-manuale-di-reparto.pdf" testo="Guarda un esempio" /></>}
            />
            <Servizio
              titolo="Due ore con la brigata"
              testo="Un incontro pratico, nella tua cucina, su un tema solo: la postazione e la mise en place, oppure il passaggio di consegne."
              punti={[
                'Si lavora sui banchi e sulle consegne vere della tua cucina.',
                'Restano i fogli da usare il giorno dopo.',
                'Non è formazione obbligatoria e non rilascia attestati.',
              ]}
              azioni={<a href={scrivi('Due ore con la brigata')} className={PULSANTE}><Mail className="h-4 w-4" /> Scrivimi</a>}
            />
          </div>
          <p className="text-chef-charcoal/80 mt-8 max-w-3xl">
            Non sai da dove cominciare? Parti dal <Link to="/prenota" className="text-chef-olive underline underline-offset-2">check-up gratuito</Link>. Se il
            programma di posta non si apre, scrivi a <strong>{siteInfo.email}</strong>. Come tratto i messaggi è scritto nella pagina{' '}
            <Link to="/privacy" className="text-chef-olive underline underline-offset-2">Privacy e cookie</Link>.
          </p>
          <p className="text-sm text-chef-charcoal/70 mt-3 max-w-3xl">
            Gli esempi sono inventati: locali, piatti e numeri non esistono. Servono a far vedere come sono fatti i documenti che si ricevono.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Strumenti;
