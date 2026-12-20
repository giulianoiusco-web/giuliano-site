import { useEffect, useState } from 'react';
import { CalendarCheck, CalendarDays, MailCheck, MessageCircle, Phone, Utensils } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { siteInfo } from '@/lib/siteInfo';

const passi = [
  {
    icona: CalendarDays,
    titolo: 'Scegli giorno e ora',
    testo: 'Lunedì mattina o mercoledì pomeriggio, nel calendario qui sotto.',
  },
  {
    icona: MailCheck,
    titolo: 'Ricevi la conferma',
    testo: 'Arriva per email, con il link per la videochiamata su Google Meet.',
  },
  {
    icona: Utensils,
    titolo: 'Parliamo 15 minuti',
    testo: 'In videochiamata o, se preferisci, al telefono: mi racconti la tua cucina e capiamo insieme da dove partire.',
  },
];

const Prenota = () => {
  const [calendarioAperto, setCalendarioAperto] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Prenota il check-up gratuito | SOS Cucina';
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="container-max section-padding pt-28 md:pt-36 pb-20">
        <div className="max-w-3xl mb-10">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-chef-charcoal mb-5">
            Prenota il check-up gratuito
          </h1>
          <p className="text-lg md:text-xl text-chef-charcoal/80 leading-relaxed">
            Quindici minuti al telefono o in videochiamata, gratis e senza impegno, per capire dove la tua cucina può lavorare con più ordine:
            conti, menu, organizzazione, preparazioni o servizio.
          </p>
        </div>

        <ol className="grid gap-4 md:grid-cols-3 mb-10">
          {passi.map((p, i) => (
            <li key={p.titolo} className="rounded-2xl bg-chef-cream/60 border border-chef-olive/15 p-5">
              <div className="flex items-center gap-3 mb-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-chef-olive text-white font-semibold">
                  {i + 1}
                </span>
                <p.icona className="h-5 w-5 text-chef-olive" />
              </div>
              <div className="font-semibold text-chef-charcoal text-lg">{p.titolo}</div>
              <div className="text-chef-charcoal/75">{p.testo}</div>
            </li>
          ))}
        </ol>

        <section className="rounded-3xl border border-chef-olive/20 shadow-lg overflow-hidden mb-10">
          <div className="bg-chef-olive text-white px-6 py-5 flex items-center gap-3">
            <CalendarCheck className="h-6 w-6 shrink-0" />
            <div>
              <div className="font-playfair text-2xl font-bold">I giorni liberi</div>
              <div className="text-white/85 text-sm">Lunedì 10-11 · Mercoledì 15-16</div>
            </div>
          </div>

          {calendarioAperto ? (
            <iframe
              src={siteInfo.bookingEmbed}
              title="Calendario per prenotare il check-up gratuito"
              className="w-full bg-white"
              style={{ border: 0, height: 760 }}
            />
          ) : (
            <div className="bg-white px-6 py-10 text-center">
              <Button
                size="lg"
                onClick={() => setCalendarioAperto(true)}
                className="bg-chef-olive hover:bg-chef-olive/90 text-white text-lg px-8 py-6"
              >
                Mostra i giorni liberi
              </Button>
              <p className="mt-5 text-sm text-chef-charcoal/60 max-w-xl mx-auto">
                Il calendario è di Google Calendar: si carica solo quando lo apri e da quel momento valgono le condizioni
                e l'informativa privacy di Google. Se preferisci, puoi{' '}
                <a href={siteInfo.booking} target="_blank" rel="noopener noreferrer" className="underline text-chef-olive">
                  aprirlo in una nuova scheda
                </a>
                .
              </p>
            </div>
          )}
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-chef-olive/15 p-6">
            <h2 className="font-playfair text-2xl font-bold text-chef-charcoal mb-3">Per arrivare pronti</h2>
            <ul className="list-disc pl-5 space-y-1 text-chef-charcoal/80">
              <li>il menu di oggi, anche in foto;</li>
              <li>quanti coperti fate in un servizio normale;</li>
              <li>la cosa che oggi ti preoccupa di più in cucina.</li>
            </ul>
            <p className="mt-4 text-chef-charcoal/80">
              Preferisci una telefonata normale? Dopo la prenotazione mandami il tuo numero su WhatsApp: ti chiamo io
              all'ora scelta.
            </p>
          </div>
          <div className="rounded-2xl border border-chef-olive/15 p-6">
            <h2 className="font-playfair text-2xl font-bold text-chef-charcoal mb-3">Preferisci scrivere?</h2>
            <p className="text-chef-charcoal/80 mb-4">Nessun problema: mandami un messaggio e ti rispondo io.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={siteInfo.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-chef-olive text-chef-olive font-semibold px-5 py-3 hover:bg-chef-olive hover:text-white transition-colors"
              >
                <MessageCircle className="h-5 w-5" /> WhatsApp
              </a>
              <a
                href={siteInfo.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-chef-olive text-chef-olive font-semibold px-5 py-3 hover:bg-chef-olive hover:text-white transition-colors"
              >
                <Phone className="h-5 w-5" /> Chiamami
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Prenota;
