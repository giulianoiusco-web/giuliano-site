import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { siteInfo } from '@/lib/siteInfo';
import { PIATTI_GRATIS, type Vendita } from '@/lib/venditaApp';

// Testo da 06_legale/condizioni_app_food_cost_v0.1.md (parte A), versione con Paddle come rivenditore.
// La pagina esiste solo quando VENDITA è riempita (vedi App.tsx).
const CondizioniApp = ({ v }: { v: Vendita }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Condizioni dell\'app food cost | SOS Cucina';
  }, []);

  const parti: [string, string][] = [
    ['Chi siamo', `L'app food cost è di SOS Cucina: ${v.venditore}, ${siteInfo.email}.`],
    [
      'Chi vende',
      'Vende Paddle, come rivenditore: incassa, applica le imposte ed emette la ricevuta. Per pagamento e rimborso valgono anche i suoi termini. In ogni caso restano i diritti che la legge ti riconosce.',
    ],
    [
      'Che cosa fa l\'app',
      'Calcola costo dei piatti, food cost, margine e prezzi a partire dai dati che scrivi tu. È un\'app web installabile, da soscucina.it/app/food-cost/. Serve un browser aggiornato: provala gratis sul tuo dispositivo prima di comprare. Non ha cloud, sincronizzazione tra dispositivi, accessi per più persone o collegamento alla cassa.',
    ],
    [
      'Versione gratuita e sblocco',
      `Fino a ${PIATTI_GRATIS} piatti è gratis; ingredienti, prep base e menu non hanno limite. Per andare oltre serve un codice di sblocco, inviato per email, di norma entro un giorno lavorativo (da giugno a settembre entro 3), e controllato sul tuo dispositivo, anche senza rete. Esportare, copiare i dati e usare quanto hai già scritto resta sempre possibile.`,
    ],
    ['Prezzo', `${v.prezzo} una volta sola, IVA compresa. Nessun abbonamento e nessun rinnovo.`],
    [
      'Licenza',
      'Vale per un solo locale, anche su più dispositivi di quel locale. Non scade. Non puoi rivendere, pubblicare o dare ad altre attività app o codice, né usarli per vendere un servizio a terzi. App, testi e grafica restano di SOS Cucina. Ricette, prezzi e dati restano tuoi.',
    ],
    [
      'Aggiornamenti',
      'Correzioni e nuove versioni dell\'app sono comprese per 12 mesi dall\'acquisto. Poi l\'app continua a funzionare. Restano gli aggiornamenti che la legge impone.',
    ],
    [
      'Rimborso entro 14 giorni',
      `Entro 14 giorni dall'acquisto puoi chiedere il rimborso dell'intero prezzo, senza spiegare il motivo, dal link nella ricevuta o scrivendo a ${siteInfo.email}. Vale per tutti, anche per chi compra per la propria attività. Con il rimborso la licenza termina e non usi più il codice. I tuoi dati restano a te.`,
    ],
    [
      'Se compri da consumatore',
      'Sei consumatore se compri per scopi estranei alla tua attività. La legge dà 14 giorni di recesso; per un contenuto digitale consegnato subito, con il tuo consenso, questo diritto si perde. Il rimborso di 14 giorni descritto sopra resta. Hai anche la garanzia legale di conformità: rispondiamo dei difetti presenti alla consegna che si manifestano entro 2 anni (Codice del consumo, artt. 135-octies e seguenti). Scrivici per chiedere di sistemare il problema o, nei casi previsti, una riduzione del prezzo o la fine del contratto.',
    ],
    [
      'Se compri per il locale',
      'Chi compra per la propria attività è di norma un professionista: le tutele del Codice del consumo non si applicano, valgono queste condizioni e il codice civile.',
    ],
    [
      'I tuoi dati e la copia',
      'I dati restano sul tuo dispositivo: non li riceviamo e non possiamo recuperarli. La copia in un file è compito tuo: falla spesso e tienila fuori dal dispositivo. Se perdi o rompi il dispositivo, o cancelli i dati del browser, ciò che non hai copiato è perso.',
    ],
    [
      'Allergeni',
      'Gli allergeni li scrivi tu. L\'app non li verifica. «Da compilare» non vuol dire «assente». Controlla sempre etichette e schede dei fornitori.',
    ],
    [
      'Limiti',
      'L\'app aiuta a fare i conti. Non è una consulenza, non è il piano di autocontrollo né una certificazione. Non promette risparmi o guadagni. Controlla dati e risultati prima di decidere prezzi e acquisti. Nessuna di queste condizioni limita la responsabilità per dolo o colpa grave, per danni alle persone o i diritti che la legge non permette di limitare.',
    ],
    ['Assistenza', `Solo per email, a ${siteInfo.email}. Rispondiamo di norma entro 3 giorni lavorativi; d'estate può servire più tempo.`],
    ['Legge', 'Si applica la legge italiana. Per i consumatori restano il foro e le tutele previste dalla legge.'],
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-playfair font-bold text-chef-charcoal mb-2">Condizioni dell'app food cost</h1>
          <p className="mb-8 text-sm text-chef-charcoal/70">In vigore dal {v.dal}.</p>
          {parti.map(([t, x]) => (
            <section key={t} className="mb-6">
              <h2 className="mb-1 font-playfair text-xl font-bold text-chef-charcoal">{t}</h2>
              <p className="text-chef-charcoal/80">{x}</p>
            </section>
          ))}
          <p className="text-chef-charcoal/80">
            <Link to="/app-food-cost" className="text-chef-olive underline underline-offset-2">
              Torna all'app food cost
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CondizioniApp;
