import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, ChevronDown, Download, FileText, Mail, MessageCircle } from 'lucide-react';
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
const SCHEDA = 'flex flex-col rounded-2xl border border-chef-olive/20 bg-[#F8F6F0] p-6 scroll-mt-28';
const H2 = 'text-3xl font-playfair font-bold text-chef-olive mb-3';
const H3 = 'text-xl font-playfair font-bold text-chef-charcoal mb-3';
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
    className="group/foglio block self-start overflow-hidden rounded-lg border border-chef-olive/20"
  >
    <img src={`/scarica/anteprime/${immagine}.jpg`} alt={alt} loading="lazy" width={760} height={593} className="h-auto w-full" />
    <span className="flex items-center gap-2 border-t border-chef-olive/20 bg-[#F8F6F0] px-4 py-2 text-sm font-semibold text-chef-olive group-hover/foglio:underline">
      <FileText className="h-4 w-4" /> {testo}
    </span>
  </a>
);

type Voce = {
  id: string;
  titolo: string;
  breve: string;
  domanda: string;
  come: string;
  ricevi?: string[];
  serve?: string;
  fuori?: string;
  avviso?: string;
  nota: string;
  esempio?: { file: string; immagine?: string; alt?: string; testo?: string };
  coda?: string;
};

// Chiusa mostra titolo e una riga; aperta mostra tutto, con le avvertenze sempre sopra i pulsanti.
const Riga = ({ id, titolo, breve, domanda, come, ricevi, serve, fuori, avviso, nota, esempio, coda }: Voce) => (
  <details id={id} open={window.location.hash === `#${id}`} className="group scroll-mt-28 border-b border-chef-olive/20">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
      <span>
        <span className="block font-playfair text-xl font-bold text-chef-charcoal">{titolo}</span>
        <span className="mt-1 block text-chef-charcoal/80">{breve}</span>
      </span>
      <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-chef-olive transition-transform group-open:rotate-180" />
    </summary>
    <div className={`pb-8 ${esempio?.immagine ? 'grid gap-8 md:grid-cols-[3fr_2fr]' : 'max-w-3xl'}`}>
      <div>
        <p className="mb-3 font-semibold text-chef-olive">{domanda}</p>
        <p className="mb-4 text-chef-charcoal/80">{come}</p>
        {ricevi && (
          <>
            <p className={ETICHETTA}>Che cosa ricevi</p>
            <ul className="mb-4 list-disc space-y-1 pl-6 text-chef-charcoal/80">
              {ricevi.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </>
        )}
        {serve && <p className="mb-4 text-chef-charcoal/80"><span className={ETICHETTA}>Che cosa ti serve. </span>{serve}</p>}
        {fuori && <p className="mb-4 text-chef-charcoal/80"><span className={ETICHETTA}>Non comprende: </span>{fuori}</p>}
        {avviso && <p className="mb-4 text-chef-charcoal/80">{avviso}</p>}
        {esempio && !esempio.immagine && (
          <a href={`/scarica/${esempio.file}`} target="_blank" rel="noopener noreferrer" className="mb-4 inline-flex items-center gap-2 font-semibold text-chef-olive underline underline-offset-2">
            <FileText className="h-4 w-4" /> Guarda l'esempio inventato (PDF)
          </a>
        )}
        <p className="mb-4 text-sm text-chef-charcoal/70">{nota}</p>
        <Contatti servizio={titolo} />
        <p className="mt-3 text-sm text-chef-charcoal/70">
          Uso nome, recapito e messaggio solo per risponderti. Se scegli WhatsApp, il messaggio passa anche da Meta.{' '}
          <Link to="/privacy" className="underline underline-offset-2">Privacy e cookie</Link>.
        </p>
        {coda && <p className="mt-3 text-sm text-chef-charcoal/70">{coda}</p>}
      </div>
      {esempio?.immagine && (
        <Anteprima file={esempio.file} immagine={esempio.immagine} alt={esempio.alt ?? ''} testo={esempio.testo ?? "Guarda l'esempio inventato (PDF)"} />
      )}
    </div>
  </details>
);

const Elenco = ({ titolo, voci }: { titolo: string; voci: Voce[] }) => (
  <div>
    <h3 className="border-b border-chef-olive/40 pb-2 font-semibold text-chef-olive">{titolo}</h3>
    {voci.map((v) => <Riga key={v.id} {...v} />)}
  </div>
);

const A_DISTANZA: Voce[] = [
  {
    id: 'un-ora',
    titolo: "Un'ora sul tuo problema",
    breve: 'Una videochiamata di 60 minuti su un tema solo. Ti restano gli appunti.',
    domanda: 'Il menu è cresciuto e non sai che cosa togliere? Le preparazioni finiscono sempre a ridosso del servizio?',
    come: "Una videochiamata di 60 minuti su un tema solo, scelto da te. Nel check-up gratuito si sceglie da dove partire; qui si lavora su quel tema per un'ora e ti restano gli appunti.",
    ricevi: [
      'Gli appunti con tre cose da provare, in ordine.',
      'Per ognuna: chi la fa, quando, come capisci che è fatta.',
      'Che cosa non si è potuto vedere da lontano.',
    ],
    serve: 'Due righe sul tema. I numeri che lo riguardano, se li hai, tienili vicino: va bene anche poco.',
    fuori: 'HACCP, questioni legali, fiscali e contratti di lavoro. Si parte da ciò che racconti: non è un giudizio su una cucina che non ho visto.',
    nota: 'Nel primo messaggio bastano due righe sul tema: non mandare ricette, fatture, incassi o dati di persone.',
    esempio: {
      file: 'esempio-un-ora-sul-tuo-problema.pdf',
      immagine: 'un-ora',
      alt: "Prima pagina degli appunti di esempio: «Il menu è troppo lungo: che cosa togliere?», con tre cose da provare",
    },
  },
  {
    id: 'prezzi',
    titolo: 'I prezzi sono saliti',
    breve: 'Quali piatti risentono di più degli aumenti, in ordine e con i numeri.',
    domanda: 'Le fatture sono salite? Sai quali piatti ne risentono di più?',
    come: 'Mi mandi il menu e i dieci ingredienti che compri di più, con il prezzo di prima e quello di adesso. Il calcolatore gratuito rifà il conto di un piatto; qui metto a confronto prima e adesso su tutto il menu, fino a 30 piatti.',
    ricevi: [
      'I dieci ingredienti, prima e adesso.',
      'I piatti in ordine: quanti euro in più costa oggi una porzione, contando quei dieci ingredienti.',
      'Per i tre o quattro piatti più colpiti, le strade possibili con i numeri accanto: scegli tu.',
      'I conti riga per riga, da rifare con la calcolatrice.',
    ],
    serve: 'Il menu con i prezzi, i dieci ingredienti con i due prezzi e quanto ne metti in ogni piatto. Non servono le ricette intere: di una dose puoi scrivere anche «con 1 kg faccio 5 piatti». Servono le dosi di almeno tre piatti. Per preparare tutto conta circa 40 minuti: è una stima.',
    fuori: 'il costo completo di ogni piatto, il menu nuovo, consigli sul prezzo di vendita, chiamate o visite, allergeni e igiene.',
    nota: 'Nel primo messaggio bastano il tipo di locale e quanti piatti ha il menu: non mandare ancora fatture, ricette, incassi o dati di persone. Prima di cominciare ti scrivo che cosa mandare e come, con l\'informativa sulla privacy.',
    esempio: {
      file: 'esempio-i-prezzi-sono-saliti.pdf',
      immagine: 'prezzi',
      alt: 'Pagina dell\'esempio «I piatti più colpiti, in ordine»: i piatti del menu con gli euro in più a porzione',
    },
  },
  {
    id: 'menu-nuovo',
    titolo: 'Il menu nuovo, prima di stamparlo',
    breve: 'I conti dei piatti nuovi e le prove da fare in cucina.',
    domanda: 'I piatti nuovi li hai provati anche tutti insieme, in un servizio pieno?',
    come: 'Mi mandi la bozza prima della stampa. Faccio i conti dei piatti nuovi e guardo, sulla carta, come si distribuiscono tra le postazioni. Lavoro a distanza: la tua cucina non la vedo.',
    ricevi: [
      'Il costo di una porzione dei piatti nuovi, fino a sei: accanto a ogni numero c\'è scritto se è tuo o stimato.',
      'Il menu postazione per postazione e le preparazioni in comune.',
      'I punti in cui il servizio può fermarsi, scritti come domande.',
      'Le prove da fare in cucina prima della stampa, in ordine.',
    ],
    serve: 'La bozza del menu, fino a 16 piatti in tutto, con quelli nuovi segnati; per ognuno gli ingredienti con le quantità, non il procedimento, e i prezzi a cui compri. Un foglio sulla tua cucina nel servizio pieno. E la data della stampa: tra la consegna e la stampa servono alcuni giorni per le prove. Per preparare tutto conta circa un\'ora e mezza: è una stima.',
    fuori: 'il menu scritto o impaginato, consigli sul prezzo di vendita, allergeni e igiene. Per guardare la cucina al lavoro c\'è «Mezza giornata in cucina».',
    nota: 'Nel primo messaggio bastano il tipo di locale, quanti piatti nuovi sono e quando vuoi stampare: non mandare ancora ricette, fatture o dati di persone. Prima di cominciare ti scrivo che cosa mandare e come, con l\'informativa sulla privacy.',
    esempio: {
      file: 'esempio-il-menu-nuovo.pdf',
      immagine: 'menu-nuovo',
      alt: 'Prima pagina dell\'esempio «Il vostro menu nuovo, prima della stampa»: prezzo in carta, costo di una porzione, food cost e margine dei piatti nuovi',
    },
  },
  {
    id: 'primi-giorni',
    titolo: 'I primi giorni in cucina',
    breve: 'Diciotto fogli da compilare con le tue regole, per chi arriva in brigata.',
    domanda: 'Lunedì arriva una persona nuova: chi le spiega come si lavora da te?',
    come: 'Si stampano in A4 e si compilano con le regole della casa, anche a stagione iniziata. Il file è in PDF e in Word, da modificare.',
    ricevi: [
      'Prima che arrivi: che cosa preparare e chi la segue.',
      'Il primo giorno, ora per ora, e la prima settimana.',
      'Le regole della casa: trenta da cui partire, da cambiare con le tue.',
      'Sei tessere per chi insegna e i fogli del primo mese, reparto per reparto.',
      "Un foglio in versione semplice, con l'inglese accanto, per chi capisce poco l'italiano.",
    ],
    avviso: 'È un modello di lavoro da adattare: non è la formazione obbligatoria su sicurezza e igiene, non rilascia attestati e non sostituisce il piano di autocontrollo del locale. Pensato per locali e professionisti.',
    nota: 'Scrivere non ti impegna: prima ricevi per iscritto chi vende, prezzo e condizioni, e decidi dopo averli letti. Nel primo messaggio bastano il tipo di locale e la città: niente nomi o notizie sulle persone.',
    esempio: {
      file: 'assaggio-i-primi-giorni-in-cucina.pdf',
      immagine: 'primi-giorni',
      alt: 'Foglio «Il primo giorno, ora per ora» del file I primi giorni in cucina',
      testo: 'Guarda tre fogli (PDF)',
    },
    coda: 'I tre fogli di esempio si possono leggere e stampare per il proprio locale; non si possono vendere, ripubblicare o presentare come propri. Non sono una consulenza.',
  },
];

const NOTA_LOCALE = 'Nel primo messaggio bastano il tipo di locale e la città: non mandare ricette, fatture, incassi o dati di persone.';

const NEL_LOCALE: Voce[] = [
  {
    id: 'mezza-giornata',
    titolo: 'Mezza giornata in cucina',
    breve: 'Vengo durante un servizio vero e ti lascio le priorità, in ordine.',
    domanda: 'Dove si ferma il lavoro durante il servizio?',
    come: 'Circa quattro ore: guardo, cronometro le comande, peso i piatti. Ti lascio un foglio con ciò che funziona già, al massimo cinque priorità in ordine e il costo di cinque piatti. Si guarda il lavoro, non le persone. Igiene e allergeni restano nel piano di autocontrollo.',
    nota: NOTA_LOCALE,
    esempio: { file: 'esempio-mezza-giornata-in-cucina.pdf' },
  },
  {
    id: 'menu',
    titolo: 'Menu e food cost',
    breve: 'I piatti uno per uno: quanto costano, quanto resta, quanto si vendono.',
    domanda: 'Quali piatti tenere, quali rivedere, quali provare a togliere?',
    come: 'Si lavora su un massimo di otto piatti, scelti insieme. Quanto si vendono lo dicono le vendite di cassa, se le hai. Per ognuno ricevi il conto e una proposta da discutere.',
    nota: NOTA_LOCALE,
    esempio: { file: 'esempio-menu-e-food-cost.pdf' },
  },
  {
    id: 'manuale',
    titolo: 'Il manuale della tua cucina',
    breve: 'Come si lavora da te, scritto con le parole della tua brigata.',
    domanda: 'Quando non ci sei, la cucina lavora allo stesso modo?',
    come: 'Come si prepara la linea, come esce una comanda, come si chiude: una pagina per volta, per un reparto. Fino a tre visite e otto procedure. Non è il piano di autocontrollo.',
    nota: NOTA_LOCALE,
    esempio: { file: 'esempio-manuale-di-reparto.pdf' },
  },
  {
    id: 'brigata',
    titolo: 'Due ore con la brigata',
    breve: 'La brigata scrive le schede delle postazioni e le prova.',
    domanda: 'Ognuno prepara la postazione a modo suo?',
    come: "Due ore in cucina, in un momento tranquillo, fino a otto persone: la brigata scrive la scheda della propria postazione, oppure il passaggio di consegne, e la fa provare a chi non l'ha scritta. Restano i fogli, al loro posto. Non è formazione obbligatoria e non rilascia attestati.",
    nota: NOTA_LOCALE,
  },
];

const Strumenti = () => {
  useEffect(() => {
    document.title = 'Strumenti per la cucina | SOS Cucina';
    const scelta = document.getElementById(window.location.hash.slice(1));
    if (scelta) scelta.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-10">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-4">Strumenti per la cucina</h1>
          <p className="text-lg text-chef-charcoal/80 leading-relaxed">
            Quattro strumenti gratis da usare da solo. E i lavori che facciamo insieme, quando serve una mano.
          </p>
        </div>

        <section aria-labelledby="gratis" className="mb-16">
          <h2 id="gratis" className={`${H2} mb-6`}>Gratis, da usare subito</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div id="fogli" className={SCHEDA}>
              <h3 className={H3}>Fogli per la cucina</h3>
              <p className="text-chef-charcoal/80 mb-5 flex-1">Tre fogli da stampare: scheda del piatto, passaggio di consegne, la mia postazione.</p>
              <a href={FOGLI_PDF} download="Fogli per la cucina - SOS Cucina.pdf" className={PULSANTE}>
                <Download className="h-4 w-4" /> Scarica i fogli (PDF)
              </a>
              <details className="mt-3 text-sm text-chef-charcoal/70">
                <summary className="cursor-pointer underline underline-offset-2">Versione Word e condizioni d'uso</summary>
                <p className="mt-2">
                  <a href={FOGLI_WORD} download="Fogli per la cucina - SOS Cucina.docx" className="font-semibold text-chef-olive underline underline-offset-2">
                    Scarica la versione Word, da modificare
                  </a>
                </p>
                <p className="mt-2">
                  Puoi stamparli e adattarli nella tua attività; non puoi venderli, ripubblicarli o presentarli come tuoi. Non sono una
                  consulenza. Temperature, tempi e conservazione si prendono dal piano del locale; gli allergeni si leggono dalle etichette
                  degli ingredienti. Controlli e uso restano sotto la responsabilità di chi lo gestisce.
                </p>
              </details>
            </div>
            <div className={SCHEDA}>
              <h3 className={H3}>Calcolatore food cost</h3>
              <p className="text-chef-charcoal/80 mb-5 flex-1">Quanto costa un piatto e quanto ti resta, tolta la spesa.</p>
              <Link to="/calcolatore-food-cost" className={PULSANTE}>Apri il calcolatore <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className={SCHEDA}>
              <h3 className={H3}>App food cost</h3>
              <p className="text-chef-charcoal/80 mb-5 flex-1">Per tutto il menu: ingredienti, ricette, food cost e margine di ogni piatto.</p>
              <Link to="/app-food-cost" className={PULSANTE}>Guarda l'app <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className={SCHEDA}>
              <h3 className={H3}>Quanto è in ordine la tua cucina?</h3>
              <p className="text-chef-charcoal/80 mb-5 flex-1">Dodici domande per capire da dove partire.</p>
              <Link to="/test-cucina" className={PULSANTE}>Fai il test <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <p className="mt-4 text-sm text-chef-charcoal/70">
            Senza registrazione e senza lasciare l'email. I fogli sono un modello di lavoro: non sostituiscono il piano di autocontrollo del locale.
          </p>
        </section>

        <section aria-labelledby="insieme" className="mb-16">
          <h2 id="insieme" className={H2}>Quando serve una mano</h2>
          <p className="text-chef-charcoal/80 mb-8 max-w-3xl">
            Apri quello che ti interessa. Prima di cominciare ricevi per iscritto tempi, prezzo e condizioni, e decidi dopo averli letti.
          </p>
          <div className="space-y-10">
            <Elenco titolo="A distanza" voci={A_DISTANZA} />
            <Elenco titolo="Nel tuo locale" voci={NEL_LOCALE} />
          </div>
          <div className="mt-10 flex flex-col gap-4 rounded-2xl bg-[#F8F6F0] p-6 md:flex-row md:items-center md:justify-between">
            <p className="text-chef-charcoal/80">
              <strong className="text-chef-charcoal">Non sai quale scegliere?</strong> Comincia dal check-up gratuito: 15 minuti con me, online o
              al telefono.
            </p>
            <Link to="/prenota" className={`${PULSANTE} shrink-0`}>
              <CalendarCheck className="h-4 w-4" /> Scegli l'orario
            </Link>
          </div>
        </section>

        <section aria-labelledby="chi">
          <div className="flex items-start gap-5">
            <img src="/guilanno.jpg" alt="Giuliano Iusco" loading="lazy" width={160} height={160} className="h-20 w-20 shrink-0 rounded-full object-cover" />
            <div className="max-w-3xl">
              <h2 id="chi" className="text-xl font-playfair font-bold text-chef-charcoal mb-1">Chi c'è dietro</h2>
              <p className="text-chef-charcoal/80">
                Giuliano Iusco, chef e consulente, Bari. In cucina dal 2014. Questi lavori li faccio io, di persona, e ai messaggi rispondo io.{' '}
                <Link to="/" className="text-chef-olive underline underline-offset-2">Chi sono e che cosa ho fatto</Link>.
              </p>
            </div>
          </div>
          <p className="mt-8 max-w-3xl text-sm text-chef-charcoal/70">
            Se i pulsanti non aprono nulla, scrivi a {siteInfo.email}. Come tratto i messaggi è scritto nella pagina{' '}
            <Link to="/privacy" className="underline underline-offset-2">Privacy e cookie</Link>. Negli esempi inventati locali, piatti e numeri non esistono.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Strumenti;
