import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Download, FileText, Mail, MessageCircle } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { siteInfo } from '@/lib/siteInfo';

// In questa pagina va solo ciò che si può avere oggi: niente «in arrivo» e nessun prezzo finché non lo decide Giuliano.
const FOGLI_PDF = '/scarica/fogli-per-la-cucina.pdf';
const FOGLI_WORD = '/scarica/fogli-per-la-cucina.docx';

const PULSANTE =
  'inline-flex items-center justify-center gap-2 rounded-md bg-chef-olive px-5 py-3 font-semibold text-white hover:bg-chef-olive/90 transition-colors';
const PULSANTE_CHIARO =
  'inline-flex items-center justify-center gap-2 rounded-md border border-chef-olive px-5 py-3 font-semibold text-chef-olive hover:bg-chef-olive/10 transition-colors';
const SCHEDA = 'flex flex-col rounded-2xl border border-chef-olive/20 p-6 scroll-mt-28';
const H2 = 'text-3xl font-playfair font-bold text-chef-olive mb-3';
const H3 = 'text-2xl font-playfair font-bold text-chef-charcoal mb-3';
const ETICHETTA = 'font-semibold text-chef-charcoal';

// Il messaggio parte già con le tre cose che servono per rispondere: meno giri, meno dati inutili.
const messaggio = (servizio: string) =>
  `Buongiorno Giuliano, scrivo per «${servizio}».\nLocale e città: \nChe cosa mi serve: `;
const viaEmail = (servizio: string) =>
  `mailto:${siteInfo.email}?subject=${encodeURIComponent(servizio)}&body=${encodeURIComponent(messaggio(servizio))}`;
const viaWhatsApp = (servizio: string) => `${siteInfo.whatsapp}?text=${encodeURIComponent(messaggio(servizio))}`;

const Contatti = ({ servizio }: { servizio: string }) => (
  <div className="flex flex-wrap gap-3">
    <a href={viaWhatsApp(servizio)} target="_blank" rel="noopener noreferrer" className={PULSANTE}>
      <MessageCircle className="h-4 w-4" /> Scrivimi su WhatsApp
    </a>
    <a href={viaEmail(servizio)} className={PULSANTE_CHIARO}>
      <Mail className="h-4 w-4" /> Email
    </a>
  </div>
);

// Esempi inventati, dichiarati tali su ogni foglio: fanno vedere che cosa si riceve.
const Anteprima = ({ file, immagine, alt, testo }: { file: string; immagine: string; alt: string; testo: string }) => (
  <a
    href={`/scarica/${file}`}
    target="_blank"
    rel="noopener noreferrer"
    className="group mb-5 block overflow-hidden rounded-lg border border-chef-olive/20"
  >
    <img src={`/scarica/anteprime/${immagine}.jpg`} alt={alt} loading="lazy" width={760} height={593} className="h-auto w-full" />
    <span className="flex items-center gap-2 border-t border-chef-olive/20 bg-[#F8F6F0] px-4 py-2 text-sm font-semibold text-chef-olive group-hover:underline">
      <FileText className="h-4 w-4" /> {testo}
    </span>
  </a>
);

const Porta = ({ domanda, risposta, href, azione }: { domanda: string; risposta: string; href: string; azione: string }) => (
  <a href={href} className="flex flex-col rounded-2xl border border-chef-olive/30 bg-[#F8F6F0] p-5 hover:border-chef-olive transition-colors">
    <span className="font-playfair text-xl font-bold text-chef-charcoal mb-2">{domanda}</span>
    <span className="text-chef-charcoal/80 mb-3 flex-1">{risposta}</span>
    <span className="inline-flex items-center gap-2 font-semibold text-chef-olive">
      {azione} <ArrowRight className="h-4 w-4" />
    </span>
  </a>
);

const Scheda = ({ titolo, testo, azione }: { titolo: string; testo: string; azione: ReactNode }) => (
  <div className={SCHEDA}>
    <h3 className={H3}>{titolo}</h3>
    <p className="text-chef-charcoal/80 mb-5 flex-1">{testo}</p>
    <div>{azione}</div>
  </div>
);

type DatiServizio = {
  id: string;
  titolo: string;
  domanda: string;
  come: string;
  ricevi: string[];
  serve: string;
  fuori: string;
  nota?: string;
  esempio?: { file: string; immagine: string; alt: string };
};

const Servizio = ({ id, titolo, domanda, come, ricevi, serve, fuori, nota, esempio }: DatiServizio) => (
  <div id={id} className={SCHEDA}>
    <h3 className={H3}>{titolo}</h3>
    <p className="font-semibold text-chef-olive mb-3">{domanda}</p>
    <p className="text-chef-charcoal/80 mb-5">{come}</p>
    {esempio && <Anteprima {...esempio} testo="Guarda l'esempio inventato (PDF)" />}
    <p className={ETICHETTA}>Che cosa ricevi</p>
    <ul className="list-disc pl-6 space-y-1 text-chef-charcoal/80 mb-4">
      {ricevi.map((r) => <li key={r}>{r}</li>)}
    </ul>
    <p className="text-chef-charcoal/80 mb-5 flex-1">
      <span className={ETICHETTA}>Che cosa ti serve. </span>
      {serve}
    </p>
    <Contatti servizio={titolo} />
    {nota && <p className="text-sm text-chef-charcoal/70 mt-3">{nota}</p>}
    <p className="text-sm text-chef-charcoal/70 mt-2">Non comprende: {fuori}</p>
  </div>
);

const PRIMI: DatiServizio[] = [
  {
    id: 'un-ora',
    titolo: "Un'ora sul tuo problema",
    domanda: 'Il menu è cresciuto e non sai che cosa togliere? Le preparazioni finiscono sempre a ridosso del servizio?',
    come: "Una videochiamata di 60 minuti su un tema solo, scelto da te. Nel check-up gratuito si sceglie da dove partire; qui si lavora su quel tema per un'ora e ti restano gli appunti.",
    ricevi: [
      'Gli appunti con tre cose da provare, in ordine.',
      'Per ognuna: chi la fa, quando, come capisci che è fatta.',
      'Che cosa non si è potuto vedere da lontano.',
    ],
    serve: 'Due righe sul tema. I numeri che lo riguardano, se li hai, tienili vicino: va bene anche poco.',
    fuori: 'HACCP, questioni legali, fiscali e contratti di lavoro. Si parte da ciò che racconti: non è un giudizio su una cucina che non ho visto.',
    nota: 'Nel primo messaggio non servono nomi di dipendenti o di clienti.',
    esempio: {
      file: 'esempio-un-ora-sul-tuo-problema.pdf',
      immagine: 'un-ora',
      alt: "Prima pagina degli appunti di esempio: «Il menu è troppo lungo: che cosa togliere?», con tre cose da provare",
    },
  },
  {
    id: 'tre-piatti',
    titolo: 'Tre piatti in conto',
    domanda: 'Sai quanto ti resta su ogni piatto, tolta la spesa?',
    come: 'Scegli tre piatti del tuo menu. Il calcolatore gratuito fa il conto con i numeri che gli dai; qui i conti li faccio io, sulle tue ricette e sui tuoi prezzi di acquisto.',
    ricevi: [
      'Una pagina con il costo di una porzione, il food cost e quanto resta, piatto per piatto.',
      'Tre schede con i conti riga per riga, da rifare con la calcolatrice.',
      'Quali numeri sono stime e quale conviene pesare per primo.',
    ],
    serve: 'Le tre ricette con le quantità e i prezzi a cui compri. Non le hai scritte? Partiamo da lì. Che cosa mandare, e come, te lo scrivo prima di cominciare.',
    fuori: 'la revisione del menu, consigli sul prezzo di vendita, allergeni e igiene.',
    nota: 'Nel primo messaggio bastano i nomi dei tre piatti e che tipo di locale hai: non mandare ancora ricette, fatture o dati di persone.',
    esempio: {
      file: 'esempio-tre-piatti-in-conto.pdf',
      immagine: 'tre-piatti',
      alt: 'Prima pagina dell\'esempio «I vostri tre piatti, in breve»: prezzo in carta, costo di una porzione, food cost e margine',
    },
  },
  {
    id: 'mezza-giornata',
    titolo: 'Mezza giornata in cucina',
    domanda: 'Dove si ferma il lavoro durante il servizio? Quanto costano davvero cinque dei tuoi piatti?',
    come: 'Vengo io, durante un servizio vero: guardo, cronometro le comande, peso i piatti. Si guarda il lavoro, non le persone: niente foto o video della brigata.',
    ricevi: [
      'Un foglio con che cosa funziona già e al massimo cinque priorità, in ordine.',
      'Per ogni priorità: che cosa ho visto, che cosa puoi provare da solo, come ti accorgi che funziona.',
      'Il costo di cinque piatti, con i conti riga per riga.',
    ],
    serve: 'Un servizio normale, non quello più tranquillo, e il tempo di parlarne insieme prima e dopo.',
    fuori: 'igiene, temperature, conservazione e allergeni: per quelli vale il piano di autocontrollo del locale.',
    esempio: {
      file: 'esempio-mezza-giornata-in-cucina.pdf',
      immagine: 'mezza-giornata',
      alt: 'Pagina «In un foglio» del rapporto di esempio: che cosa funziona e le priorità in ordine',
    },
  },
];

const Dopo = ({ id, titolo, domanda, testo, esempio }: { id: string; titolo: string; domanda: string; testo: string; esempio?: string }) => (
  <div id={id} className={SCHEDA}>
    <h3 className="text-xl font-playfair font-bold text-chef-charcoal mb-2">{titolo}</h3>
    <p className="font-semibold text-chef-olive mb-2">{domanda}</p>
    <p className="text-chef-charcoal/80 mb-4 flex-1">{testo}</p>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-chef-olive">
      {esempio && (
        <a href={`/scarica/${esempio}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
          <FileText className="h-4 w-4" /> Guarda un esempio
        </a>
      )}
      <a href={viaWhatsApp(titolo)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
        <MessageCircle className="h-4 w-4" /> WhatsApp
      </a>
      <a href={viaEmail(titolo)} className="inline-flex items-center gap-1 underline underline-offset-2">
        <Mail className="h-4 w-4" /> Email
      </a>
    </div>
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
        <div className="max-w-3xl mb-8">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-6">Strumenti per la cucina</h1>
          <p className="text-lg text-chef-charcoal/80 leading-relaxed">
            Fogli e conti da usare da solo, gratis. E i lavori che facciamo insieme, quando serve una mano. Da quale domanda parti?
          </p>
        </div>

        <section aria-label="Da dove cominciare" className="mb-16">
          <div className="grid gap-4 md:grid-cols-3">
            <Porta
              domanda="Sai quanto ti resta su ogni piatto, tolta la spesa?"
              risposta="Scegli tre piatti: i conti li faccio io, sulle tue ricette."
              href="#tre-piatti"
              azione="Tre piatti in conto"
            />
            <Porta
              domanda="Tra un turno e l'altro le cose dette a voce si perdono?"
              risposta="Tre fogli da stampare stasera: piatto, consegne, postazione."
              href="#fogli"
              azione="Scarica i fogli, gratis"
            />
            <Porta
              domanda="Dove si ferma il lavoro durante il servizio?"
              risposta="Vengo a guardare un servizio vero e ti lascio le priorità, in ordine."
              href="#mezza-giornata"
              azione="Mezza giornata in cucina"
            />
          </div>
          <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-chef-olive/30 p-5 md:flex-row md:items-center md:justify-between">
            <p className="text-chef-charcoal/80">
              <strong className="text-chef-charcoal">Non sai qual è il tuo caso?</strong> Comincia dal check-up gratuito: 15 minuti con me,
              online o al telefono. Racconti come lavora la tua cucina e si sceglie una priorità.
            </p>
            <Link to="/prenota" className={`${PULSANTE} shrink-0`}>
              <CalendarCheck className="h-4 w-4" /> Scegli l'orario
            </Link>
          </div>
        </section>

        <section aria-labelledby="gratis" className="mb-16">
          <h2 id="gratis" className={`${H2} mb-6`}>Gratis, da usare subito</h2>

          <div id="fogli" className="rounded-2xl border border-chef-olive/20 bg-[#F8F6F0] p-6 md:p-8 mb-6 scroll-mt-28">
            <div className="grid gap-8 md:grid-cols-2 md:items-start">
              <div>
                <h3 className={H3}>Fogli per la cucina</h3>
                <p className="text-chef-charcoal/80 mb-4">
                  Tre fogli per scrivere ciò che in cucina si dice a voce. Si stampano in A4 e si compilano a mano, ognuno con un esempio
                  già compilato.
                </p>
                <ul className="list-disc pl-6 space-y-1 text-chef-charcoal/80 mb-6">
                  <li><strong>Scheda del piatto</strong>: ingredienti, scarti, costo di una porzione e quanto resta.</li>
                  <li><strong>Passaggio di consegne</strong>: che cosa è pronto, che cosa manca, che cosa si fa per primo.</li>
                  <li><strong>La mia postazione</strong>: che cosa serve prima del servizio, che cosa c'è, che cosa fare.</li>
                </ul>
                <div className="flex flex-wrap gap-3">
                  <a href={FOGLI_PDF} download="Fogli per la cucina - SOS Cucina.pdf" className={PULSANTE}>
                    <Download className="h-4 w-4" /> Scarica i fogli (PDF)
                  </a>
                  <a href={FOGLI_WORD} download="Fogli per la cucina - SOS Cucina.docx" className={PULSANTE_CHIARO}>
                    <Download className="h-4 w-4" /> Versione Word, da modificare
                  </a>
                </div>
                <p className="text-sm text-chef-charcoal/70 mt-3">
                  Senza registrazione e senza lasciare l'email. Sono un modello di lavoro: non sostituiscono il piano di autocontrollo del locale.
                </p>
                <details className="text-sm text-chef-charcoal/70 mt-2">
                  <summary className="cursor-pointer underline underline-offset-2">Condizioni d'uso: come puoi usarli</summary>
                  <p className="mt-2">
                    Puoi stamparli e adattarli nella tua attività; non puoi venderli, ripubblicarli o presentarli come tuoi. Non sono una
                    consulenza. Temperature, tempi e conservazione si prendono dal piano del locale; gli allergeni si leggono dalle etichette
                    degli ingredienti. Controlli e uso restano sotto la responsabilità di chi lo gestisce.
                  </p>
                </details>
              </div>
              <Anteprima
                file="fogli-per-la-cucina.pdf"
                immagine="fogli"
                alt="Scheda del piatto compilata per esempio: tagliata con rucola e patate, costo totale e quanto resta"
                testo="Apri i fogli (PDF)"
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Scheda
              titolo="Calcolatore food cost"
              testo="Inserisci ingredienti, scarti e prezzi: vedi il costo di un piatto, quanti euro di spesa ci sono ogni 100 incassati (il food cost) e quanto ti resta."
              azione={<Link to="/calcolatore-food-cost" className={PULSANTE}>Apri il calcolatore <ArrowRight className="h-4 w-4" /></Link>}
            />
            <Scheda
              titolo="Quanto è in ordine la tua cucina?"
              testo="Dodici domande su conti, menu, organizzazione, preparazioni, servizio e personale, per capire da dove partire."
              azione={<Link to="/test-cucina" className={PULSANTE}>Fai il test <ArrowRight className="h-4 w-4" /></Link>}
            />
          </div>
        </section>

        <section aria-labelledby="insieme" className="mb-16">
          <h2 id="insieme" className={H2}>Insieme: tre modi per cominciare</h2>
          <p className="text-chef-charcoal/80 mb-2 max-w-3xl">
            Per ristoranti, bar, hotel e strutture con cucina. Mi scrivi, ne parliamo, e prima di cominciare ricevi per iscritto tempi,
            prezzo e condizioni: decidi dopo averli letti.
          </p>
          <p className="text-sm text-chef-charcoal/70 mb-6 max-w-3xl">
            Uso nome, recapito e messaggio solo per risponderti. Se scegli WhatsApp, il messaggio passa anche da Meta.{' '}
            <Link to="/privacy" className="underline underline-offset-2">Privacy e cookie</Link>.
          </p>
          <div className="grid gap-6 lg:grid-cols-3">
            {PRIMI.map((s) => <Servizio key={s.id} {...s} />)}
          </div>
        </section>

        <section aria-labelledby="dopo" className="mb-16">
          <h2 id="dopo" className={H2}>Dopo, se serve</h2>
          <p className="text-chef-charcoal/80 mb-6 max-w-3xl">
            Lavori più lunghi, nel tuo locale. Si decidono dopo aver guardato insieme come si lavora da te.
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            <Dopo
              id="menu"
              titolo="Menu e food cost"
              domanda="Vuoi decidere su tutto il menu, non su tre piatti?"
              testo="I piatti che scegliamo, uno per uno: quanto costano, quanto resta e, con le vendite di cassa, quanto si vendono. Per ognuno una proposta da discutere: tenere, rivedere, provare a togliere."
              esempio="esempio-menu-e-food-cost.pdf"
            />
            <Dopo
              id="manuale"
              titolo="Il manuale della tua cucina"
              domanda="Quando non ci sei, la cucina lavora allo stesso modo?"
              testo="Come si prepara la linea, come esce una comanda, come si chiude: scritto con le parole della tua brigata, una pagina per volta, cominciando da un reparto. Non è il piano di autocontrollo."
              esempio="esempio-manuale-di-reparto.pdf"
            />
            <Dopo
              id="brigata"
              titolo="Due ore con la brigata"
              domanda="Ognuno prepara la postazione a modo suo?"
              testo="Due ore in cucina, in un momento tranquillo: la brigata scrive la scheda della propria postazione, oppure il passaggio di consegne, e la fa provare a chi non l'ha scritta. Restano i fogli, al loro posto. Non è formazione obbligatoria e non rilascia attestati."
            />
          </div>
        </section>

        <section aria-labelledby="chi" className="mb-4">
          <div className="flex flex-col gap-6 rounded-2xl border border-chef-olive/20 bg-[#F8F6F0] p-6 md:flex-row md:items-center md:p-8">
            <img
              src="/guilanno.jpg"
              alt="Giuliano Iusco"
              loading="lazy"
              width={160}
              height={160}
              className="h-32 w-32 shrink-0 rounded-full object-cover"
            />
            <div>
              <h2 id="chi" className="text-2xl font-playfair font-bold text-chef-charcoal mb-2">Chi c'è dietro</h2>
              <p className="text-chef-charcoal/80 mb-2">
                Giuliano Iusco, chef e consulente, Bari. In cucina dal 2014: ristoranti, resort e crociere, in Italia e all'estero. I lavori
                di questa pagina li faccio io, di persona, e ai messaggi rispondo io.
              </p>
              <p className="text-chef-charcoal/80">
                Due esempi di lavori conclusi: una consulenza per Walden Laboratorio Urbano, a Bari, e la stagione 2024 da chef di cucina al Camping Baia la
                Tufara, a Vieste, con tre menu e circa 60 piatti.{' '}
                <Link to="/" className="text-chef-olive underline underline-offset-2">Chi sono e che cosa ho fatto</Link>.
              </p>
            </div>
          </div>
          <p className="text-chef-charcoal/80 mt-8 max-w-3xl">
            Se i pulsanti non aprono nulla, scrivi a <strong>{siteInfo.email}</strong>. Come tratto i messaggi è scritto nella pagina{' '}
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
