
import { useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { siteInfo } from '@/lib/siteInfo';

// Testo da sito/privacy_v0.4.md (parte B) con una correzione del 19/12/2026: la posta del dominio è su Aruba, non su Cloudflare.
// Solo i trattamenti attivi alla pubblicazione (niente moduli, newsletter, acquisti, statistiche).
// Pubblicazione autorizzata da Giuliano il 19/12/2026 (00_regia/decisioni.md).
const DATA_AGGIORNAMENTO = "25 dicembre 2026";

const rows: { situazione: string; dati: string; perche: string; base: string; durata: string }[] = [
  {
    situazione: "Visiti il sito",
    dati: "Dati tecnici di navigazione (indirizzo IP, data e ora, pagina richiesta), trattati dal fornitore del sito",
    perche: "Far funzionare il sito e proteggerlo",
    base: "Legittimo interesse (art. 6.1.f)",
    durata: "Per il tempo previsto dal fornitore per sicurezza e funzionamento",
  },
  {
    situazione: "Prenoti il check-up gratuito",
    dati: "Nome, email, eventuale telefono e quello che scrivi nella prenotazione",
    perche: "Fissare e fare la chiamata, prepararla e, se lo chiedi, farti una proposta",
    base: "Misure precontrattuali su tua richiesta (art. 6.1.b)",
    durata: "Fino a 12 mesi dalla chiamata se non nasce un incarico; se nasce, per la durata del rapporto",
  },
  {
    situazione: "Mi scrivi (email, WhatsApp, telefono)",
    dati: "Nome, recapito, contenuto del messaggio",
    perche: "Risponderti e, se lo chiedi, prepararti una proposta",
    base: "Misure precontrattuali su tua richiesta (art. 6.1.b)",
    durata: "Fino a 12 mesi dall'ultimo messaggio se non nasce un incarico",
  },
  {
    situazione: "Ti contatto per proporti i miei servizi (aziende e professionisti)",
    dati: "Nome del locale, recapito professionale pubblicato per contatti di lavoro, eventuale nome e ruolo",
    perche: "Proporti consulenza e formazione utili alla tua attività",
    base: "Legittimo interesse (art. 6.1.f, considerando 47)",
    durata: "Fino alla tua opposizione e comunque non oltre 12 mesi dalla prima email senza risposta",
  },
  {
    situazione: "Mi chiedi di non scriverti più",
    dati: "Locale o sito, email o dominio, data",
    perche: "Rispettare la tua richiesta e non ricontattarti",
    base: "Legittimo interesse a rispettare l'opposizione (art. 6.1.f)",
    durata: "Per il tempo necessario a non ricontattarti",
  },
  {
    situazione: "Diventi cliente",
    dati: "Dati del contratto e della fatturazione",
    perche: "Svolgere l'incarico e rispettare gli obblighi fiscali e contabili",
    base: "Contratto (art. 6.1.b) e obbligo di legge (art. 6.1.c)",
    durata: "Per la durata del rapporto; i documenti contabili per 10 anni",
  },
];

const H2 = "text-2xl font-playfair font-bold text-chef-olive pt-4";
const LINK = "text-chef-olive underline";

const Privacy = () => {
  const mail = siteInfo.emailPrivacy;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Privacy e cookie | SOS Cucina";
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl text-chef-charcoal/90 leading-relaxed space-y-6">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal">
            Informativa sul trattamento dei dati personali
          </h1>
          <p className="italic">(artt. 13 e 14 del Regolamento UE 2016/679, «GDPR»)</p>
          <p className="font-semibold">Ultimo aggiornamento: {DATA_AGGIORNAMENTO}</p>

          <h2 className={H2}>1. Titolare del trattamento</h2>
          <p>
            {siteInfo.owner}, titolare dell'attività SOS Cucina (soscucina.it){siteInfo.piva ? `, P.IVA ${siteInfo.piva}` : ''}.
            {siteInfo.sedeLegale ? ` Sede: ${siteInfo.sedeLegale}.` : ''}
          </p>
          <p>
            Per ogni questione sulla privacy: <a className={LINK} href={`mailto:${mail}`}><strong>{mail}</strong></a>
          </p>
          <p>
            Non ho nominato un responsabile della protezione dei dati (DPO): per questa attività, di piccole dimensioni e senza trattamenti
            su larga scala né di categorie particolari di dati, non è obbligatorio (art. 37 GDPR).
          </p>

          <h2 className={H2}>2. Quali dati tratto, perché, su quale base e per quanto tempo</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-chef-charcoal/20 border-collapse">
              <thead className="bg-chef-olive/10 text-left">
                <tr>
                  {["Situazione", "Dati", "Perché", "Base giuridica", "Per quanto tempo"].map((h) => (
                    <th key={h} className="p-3 border border-chef-charcoal/20 align-top">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.situazione}>
                    <td className="p-3 border border-chef-charcoal/20 align-top font-semibold">{r.situazione}</td>
                    <td className="p-3 border border-chef-charcoal/20 align-top">{r.dati}</td>
                    <td className="p-3 border border-chef-charcoal/20 align-top">{r.perche}</td>
                    <td className="p-3 border border-chef-charcoal/20 align-top">{r.base}</td>
                    <td className="p-3 border border-chef-charcoal/20 align-top">{r.durata}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            La prenotazione del check-up passa da <strong>Google Calendar</strong>: nella pagina «Prenota» il calendario di Google
            si carica solo se lo chiedi, oppure si apre con un link in una nuova scheda; in entrambi i casi vale l'informativa di Google. I dati che inserisci lì mi arrivano nel mio calendario.
          </p>
          <p>
            Il mio interesse, quando ti scrivo per primo, è sviluppare contatti commerciali pertinenti al tuo lavoro. La valutazione con cui ho
            bilanciato questo interesse con i tuoi diritti è disponibile su richiesta a {mail}.
          </p>
          <p>
            Non tratto categorie particolari di dati (art. 9). Non faccio profilazione né decisioni automatizzate. Nei campi liberi ti chiedo di
            non scrivere dati di salute né dati personali di altre persone.
          </p>

          <h2 className={H2}>3. Da dove arrivano i dati</h2>
          <p>
            Se ti contatto io, i dati vengono da fonti pubbliche: il sito ufficiale della tua attività o i recapiti che pubblichi per i contatti
            di lavoro. Uso recapiti generici o professionali pubblicati per contatti di lavoro. Non uso elenchi acquistati né indirizzi
            ricostruiti o indovinati. Il primo messaggio contiene già una breve informativa.
          </p>

          <h2 className={H2}>4. Devi darmi i tuoi dati?</h2>
          <p>
            Se mi scrivi o prenoti il check-up, i dati che indichi servono per risponderti e fissare la chiamata: senza, non posso farlo.
            Se sono io a contattarti, i dati non li fornisci tu: li ho presi da fonti pubbliche, come spiegato al punto 3.
          </p>

          <h2 className={H2}>5. A chi vanno i dati</h2>
          <p>
            Non vendo né cedo i tuoi dati. Li trattano per mio conto, come responsabili del trattamento, solo i fornitori tecnici che uso:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Cloudflare, Inc.</strong>: ospita il sito e lo protegge;</li>
            <li><strong>Aruba S.p.A.</strong> (Italia): gestisce la posta del dominio soscucina.it, compresa {mail}, e la inoltra alla mia casella Gmail;</li>
            <li><strong>Google</strong>: posta elettronica (Gmail) e calendario delle prenotazioni (Google Calendar).</li>
          </ul>
          <p>Per i clienti, anche il mio commercialista, per gli obblighi fiscali.</p>
          <p>
            <strong>WhatsApp e social.</strong> Se mi scrivi su WhatsApp, il messaggio passa dal servizio di WhatsApp (gruppo Meta), che lo
            tratta come titolare autonomo secondo la propria informativa e le proprie condizioni; lo stesso vale se mi scrivi su Instagram o
            LinkedIn. Io ricevo e uso il messaggio solo per risponderti.
          </p>
          <p>
            <strong>Trasferimenti fuori dallo Spazio economico europeo.</strong> Cloudflare e Google possono trattare dati negli Stati Uniti.
            Il trasferimento è protetto dalla decisione di adeguatezza della Commissione europea sul Data Privacy Framework per i fornitori che
            vi aderiscono e, in alternativa, dalle clausole contrattuali standard della Commissione europea: quelle di Cloudflare sono parte del
            suo{' '}
            <a className={LINK} href="https://www.cloudflare.com/cloudflare-customer-dpa/" target="_blank" rel="noopener noreferrer">
              accordo sul trattamento dei dati
            </a>
            . Puoi chiedermi copia delle garanzie scrivendo a {mail}.
          </p>

          <h2 className={H2}>6. I tuoi diritti</h2>
          <p>
            Puoi chiedere l'accesso ai tuoi dati (art. 15), la rettifica (16), la cancellazione (17), la limitazione (18) e la portabilità (20).
            Puoi <strong>opporti in ogni momento</strong> al trattamento basato sul legittimo interesse (art. 21). Se ti opponi ai miei messaggi
            commerciali, non ti scrivo più: per farlo basta rispondere «no grazie» o scrivere a {mail}. Conservo solo il minimo per non ricontattarti.
          </p>
          <p>
            Rispondo senza ritardo e comunque entro un mese. Puoi anche proporre reclamo al Garante per la protezione dei dati personali:{' '}
            <a className={LINK} href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">www.garanteprivacy.it</a>.
          </p>

          <h2 className={H2}>7. Cookie e memoria del dispositivo</h2>
          <p>
            Questo sito non usa cookie di profilazione né strumenti di analisi: per questo non trovi il banner dei cookie. Il calendario di
            Google per prenotare si carica solo se lo chiedi; da quel momento, o se apri il link, valgono l'informativa di Google e i suoi
            eventuali cookie.
          </p>
          <p>
            L'app food cost, in versione di prova, salva sul tuo dispositivo, nella memoria del browser, quello che inserisci e i file che
            servono per usarla senza rete. Serve solo a farla funzionare: quei dati non vengono inviati a me né ad altri e io non li vedo.
            Restano finché non li cancelli dall'app o dal browser; se li cancelli o cambi dispositivo senza una copia, non posso
            recuperarli. Aprire l'app comporta i normali dati tecnici di visita (punto 2). Se mi mandi una copia o una schermata, la tratto
            come un messaggio che mi scrivi.
          </p>

          <h2 className={H2}>8. Link ad altri siti</h2>
          <p>
            Il sito contiene semplici link a Instagram, LinkedIn, WhatsApp e alla pagina di prenotazione su Google Calendar
            (calendar.app.google). Nella pagina «Prenota» il calendario di Google compare dentro il sito, ma si carica solo
            se premi «Mostra i giorni liberi». Se apri questi servizi, valgono le loro informative.
          </p>

          <h2 className={H2}>9. Modifiche</h2>
          <p>Questa informativa può essere aggiornata: la data in alto indica l'ultima versione.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Privacy;
