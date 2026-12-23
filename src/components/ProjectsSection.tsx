
import { MapPin, Calendar, ChefHat, GraduationCap, UtensilsCrossed } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const projects = [
  {
    title: "Walden Laboratorio Urbano",
    place: "Bari",
    period: "Consulenza conclusa",
    status: "Sistema adottato e in uso",
    description:
      "Locale con vincoli tecnici, senza fuochi tradizionali. Ho analizzato le possibilità operative, ideato il menù e progettato un sistema produttivo basato sulla cottura a bassa temperatura (CBT), con manuale operativo, flussi di lavoro e formazione del personale.",
    tags: ["Menu engineering", "Sistema CBT", "Manuale operativo", "Flussi di lavoro", "Formazione"],
  },
  {
    title: "Camping Baia la Tufara",
    place: "Vieste",
    period: "Stagione 2024",
    status: "Incarico concluso",
    description:
      "Chef di cucina per l'intera stagione: progettazione di tre menù (circa 60 piatti), gestione della brigata e del servizio, formazione del personale, controllo dei costi e rapporti con i fornitori.",
    tags: ["3 menù, circa 60 piatti", "Brigata", "Controllo costi", "Fornitori"],
  },
  {
    title: "Villaggio La Giara",
    place: "Vieste",
    period: "Stagione estiva 2027",
    status: "Preparazione in corso",
    description:
      "Incarico di chef di cucina già accettato per la stagione 2027. Sto lavorando alla preparazione: sviluppo dei menù, ricettari, file per il controllo dei costi e ricerca del personale.",
    tags: ["Sviluppo menù", "Ricettari", "Controllo costi", "Ricerca personale"],
  },
  {
    title: "Apulian Catering",
    place: "San Vito dei Normanni",
    period: "Dal 2025",
    status: "Chef per eventi",
    description:
      "Ideazione dei menù per gli eventi, calcolo del food cost, supervisione della proposta gastronomica e conduzione del servizio.",
    tags: ["Eventi", "Menù", "Food cost", "Servizio"],
  },
];

const teaching = [
  {
    icon: <GraduationCap className="h-6 w-6" />,
    title: "Docenza di ristorazione",
    place: "Obbiettivamente Formazione e Programma Sviluppo, Bari",
    description:
      "Lezioni di tecniche di ristorazione, materiali didattici, gestione dell'aula e coordinamento dei docenti nei percorsi di formazione professionale.",
  },
  {
    icon: <UtensilsCrossed className="h-6 w-6" />,
    title: "Cooking class",
    place: "Loliv Tour Operator, Bari",
    description:
      "Progettazione dei menù delle esperienze, gestione del budget e degli approvvigionamenti, conduzione delle classi di cucina.",
  },
];

export const ProjectsSection = () => {
  return (
    <section id="projects" className="py-20 bg-chef-charcoal">
      <div className="container-max section-padding">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-white mb-6">
            Progetti ed esperienze
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Alcuni dei lavori in cui ho progettato menù, organizzato cucine e formato squadre.
          </p>
        </div>

        <div className="space-y-8">
          {projects.map((p) => (
            <Card key={p.title} className="bg-white/10 backdrop-blur-md border-white/20">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-3">
                  <h3 className="text-2xl md:text-3xl font-playfair font-bold text-white">{p.title}</h3>
                  <span className="text-xs bg-chef-terracotta text-white px-3 py-1 rounded-full">{p.status}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-chef-olive-chiaro mb-4">
                  <span className="flex items-center gap-2"><MapPin className="h-4 w-4" />{p.place}</span>
                  <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />{p.period}</span>
                </div>
                <p className="text-gray-200 text-lg leading-relaxed mb-4">{p.description}</p>
                <div className="flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="text-sm text-white/90 border border-white/30 rounded-full px-3 py-1">{t}</span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="text-2xl md:text-3xl font-playfair font-bold text-white mb-6 flex items-center gap-3">
            <ChefHat className="h-7 w-7 text-chef-olive-chiaro" /> Formazione e cooking class
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {teaching.map((t) => (
              <Card key={t.title} className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-chef-olive-chiaro mt-1">{t.icon}</div>
                    <div>
                      <h4 className="text-xl font-semibold text-white mb-1">{t.title}</h4>
                      <p className="text-chef-olive-chiaro text-sm mb-2">{t.place}</p>
                      <p className="text-gray-300 leading-relaxed">{t.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
