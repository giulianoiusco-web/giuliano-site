// Articoli del sito. Testi approvati da Giuliano il 20/12/2026 (04_marketing/contenuti/bozze_20261220/versione_lettura_v0.2.md).
export type Blocco =
  | { t: "p"; x: string }
  | { t: "h2"; x: string }
  | { t: "ol"; items: string[] }
  | { t: "cta" };

export type Articolo = {
  slug: string;
  titolo: string;
  descrizione: string;
  data: string;
  blocchi: Blocco[];
};

export const articoli: Articolo[] = [
  {
    "slug": "quanto-costa-davvero-un-piatto",
    "titolo": "Quanto costa davvero un piatto? Sei domande prima di toccare il menu",
    "descrizione": "Sei domande semplici per capire se il menu e i costi di una cucina parlano la stessa lingua.",
    "data": "dicembre 2026",
    "blocchi": [
      {
        "t": "p",
        "x": "Quando un menu «non rende», la prima reazione è cambiare i piatti. Spesso è presto. Prima conviene capire che cosa si sa, davvero, di ogni piatto che esce dalla cucina."
      },
      {
        "t": "p",
        "x": "Una cucina funziona quando ogni reparto lavora con ordine e criterio. Il menu è uno di questi reparti, e anche lui ha bisogno di ordine: sapere che cosa c'è dentro, quanto costa e come viene preparato."
      },
      {
        "t": "p",
        "x": "Ecco sei domande da farsi con calma. Non sono un esame: sono un modo per guardare il menu da un'altra parte."
      },
      {
        "t": "h2",
        "x": "1. Ogni piatto ha una scheda tecnica?"
      },
      {
        "t": "p",
        "x": "Una scheda dice ingredienti, quantità, procedimento e resa. Se la ricetta esiste solo nella testa di chi la prepara, due persone possono fare lo stesso piatto in due modi. Per il cliente è lo stesso nome nel menu; per i conti sono due piatti diversi."
      },
      {
        "t": "h2",
        "x": "2. La scheda è aggiornata?"
      },
      {
        "t": "p",
        "x": "I prezzi dei fornitori cambiano, i formati cambiano, a volte cambia l'ingrediente. Una scheda scritta due anni fa racconta un costo di due anni fa. Quando è stata rivista l'ultima volta?"
      },
      {
        "t": "h2",
        "x": "3. Si conosce il costo del piatto o lo si immagina?"
      },
      {
        "t": "p",
        "x": "Tra «mi pare che costi poco» e «so quanto costa» c'è una differenza di metodo, non di intelligenza. Il costo di un piatto si calcola dalle quantità reali, tenendo conto di scarti e rese. Si può fare con un semplice foglio di calcolo: l'importante è farlo piatto per piatto."
      },
      {
        "t": "h2",
        "x": "4. Il prezzo in carta ha un criterio?"
      },
      {
        "t": "p",
        "x": "Il prezzo può seguire il costo, il mercato, la zona, il tipo di clientela. Tutte scelte legittime, se sono scelte. La domanda è: dietro al prezzo di ogni piatto c'è un ragionamento che si può spiegare alla brigata?"
      },
      {
        "t": "h2",
        "x": "5. Quali piatti si vendono, e quali fanno lavorare di più?"
      },
      {
        "t": "p",
        "x": "Un piatto molto richiesto ma lungo da preparare pesa sul servizio. Un piatto che si vende poco ma occupa spazio e merce pesa sul magazzino. Il menu non è solo un elenco di cose buone: è anche un equilibrio tra vendite, tempi e fatica. Questo si chiama menu engineering, e parte da una domanda molto concreta: che cosa succede davvero in carta?"
      },
      {
        "t": "h2",
        "x": "6. Il menu è fatto per questa cucina?"
      },
      {
        "t": "p",
        "x": "Un menu può essere bellissimo e non adatto alle attrezzature, agli spazi, al numero di persone in brigata. Un menu «su misura» tiene conto di quello che la cucina ha oggi, non di quello che avrebbe in un altro locale."
      },
      {
        "t": "h2",
        "x": "Perché partire dalle domande"
      },
      {
        "t": "p",
        "x": "Le risposte stanno quasi sempre dentro il locale: nelle schede, nelle fatture, nei fogli di chi ordina, nelle abitudini di chi cucina. Non serve cambiare tutto. Serve guardare con criterio, e poi cambiare solo dove serve, rispettando quello che già funziona."
      },
      {
        "t": "p",
        "x": "Nel mio lavoro, con menu e costi, procedo così:"
      },
      {
        "t": "ol",
        "items": [
          "ascolto e osservo il lavoro di tutti i giorni",
          "individuo dove nascono le difficoltà",
          "porto una soluzione su misura per quella cucina",
          "la applico insieme alla brigata, sul campo"
        ]
      },
      {
        "t": "p",
        "x": "Non si tratta di promettere un risultato: ogni locale parte da una situazione diversa. Si tratta di avere, alla fine, un menu che la brigata capisce e sa preparare, e conti che il titolare può leggere."
      },
      {
        "t": "h2",
        "x": "Un primo passo piccolo"
      },
      {
        "t": "p",
        "x": "Se una o due di queste domande ti hanno fatto esitare, il check-up gratuito è fatto per questo: quindici minuti al telefono o in videochiamata, senza impegno, per capire da dove conviene partire."
      },
      {
        "t": "cta"
      }
    ]
  },
  {
    "slug": "sapere-della-cucina",
    "titolo": "Se il sapere della cucina sta nella testa di uno solo",
    "descrizione": "Che cosa succede quando le procedure di una cucina non sono scritte, e come si costruisce un lavoro che regge anche senza chi lo conosce meglio.",
    "data": "dicembre 2026",
    "blocchi": [
      {
        "t": "p",
        "x": "In molte cucine c'è una persona che «sa tutto». Sa dove sta ogni cosa, come si fa quella salsa, in che ordine si lancia il servizio del sabato sera. Funziona, finché c'è. Poi arriva una settimana di malattia, una stagione nuova, un cambio di brigata, e ci si accorge che quel sapere non era della cucina: era di una persona."
      },
      {
        "t": "p",
        "x": "Non è una colpa di nessuno. È la strada più naturale: si impara facendo, si trasmette a voce, si va avanti. Ma una cucina in armonia è una cucina in cui ognuno sa cosa fare, come farlo e perché. E questo, a un certo punto, va reso visibile."
      },
      {
        "t": "p",
        "x": "Ecco alcune domande da porsi."
      },
      {
        "t": "h2",
        "x": "Il servizio scorre, anche nei momenti di punta?"
      },
      {
        "t": "p",
        "x": "Postazioni, tempi, ordini e uscite dei piatti dipendono l'uno dall'altro. Chi prepara che cosa, e dove? Dove si ferma il lavoro quando i tavoli arrivano insieme? A volte basta spostare una postazione, cambiare l'ordine delle preparazioni, chiarire chi passa l'informazione a chi. Questo è il lavoro sui flussi: osservare il movimento reale prima di cambiarlo."
      },
      {
        "t": "h2",
        "x": "Le procedure sono scritte, o si tramandano a voce?"
      },
      {
        "t": "p",
        "x": "Una procedura scritta bene è breve, usa le parole della cucina e sta nel posto dove serve. Non è un volume da archiviare: è una pagina che chi arriva può leggere il primo giorno. Ci sono aperture, chiusure, preparazioni, pulizie, ordini. Quali sono scritte, oggi?"
      },
      {
        "t": "h2",
        "x": "Chi inizia sa cosa fare dal primo giorno?"
      },
      {
        "t": "p",
        "x": "Il primo giorno di un nuovo collega dice molto su una cucina. C'è un percorso, o si impara «guardando»? Una persona nuova che riceve indicazioni chiare lavora prima con più sicurezza, e il resto della brigata perde meno tempo a ripetere."
      },
      {
        "t": "h2",
        "x": "La formazione ha un ritmo?"
      },
      {
        "t": "p",
        "x": "Formare la brigata non è una giornata in aula una volta ogni tanto. Le cose si dimenticano; i modi di lavorare, con il tempo, si allontanano da quelli concordati. Un richiamo breve e regolare, con parole semplici, tiene allineati i gesti. Quale ritmo è realistico per questa cucina, in questa stagione?"
      },
      {
        "t": "h2",
        "x": "Il titolare sa chi sa fare cosa?"
      },
      {
        "t": "p",
        "x": "Quali postazioni può coprire ogni persona? Chi può sostituire chi? Non per controllare, ma per sapere dove la cucina è più fragile. Una mappa semplice delle competenze aiuta a decidere chi formare per primo."
      },
      {
        "t": "h2",
        "x": "Come si lavora, in pratica"
      },
      {
        "t": "p",
        "x": "Non parto da un manuale già pronto da applicare a tutti. Parto dalla cucina così com'è:"
      },
      {
        "t": "ol",
        "items": [
          "**ascolto e osservo** il lavoro di tutti i giorni, in turno, con la brigata",
          "**individuo** dove il lavoro si inceppa e dove il sapere resta in poche mani",
          "**costruisco** procedure e flussi su misura, con le parole di chi li userà",
          "**li applico insieme alla brigata**, sul campo, perché diventino il modo di lavorare di tutti"
        ]
      },
      {
        "t": "p",
        "x": "Semplifico, riorganizzo, riequilibro: solo dove serve, rispettando quello che già funziona."
      },
      {
        "t": "p",
        "x": "Un esempio: in un locale di Bari senza fuochi tradizionali, la consulenza ha riguardato menu, sistema di cottura, manuale operativo, flussi di lavoro e formazione del personale. La consulenza è conclusa e il sistema è stato adottato dal locale."
      },
      {
        "t": "h2",
        "x": "Dove cominciare"
      },
      {
        "t": "p",
        "x": "Non serve scrivere tutto in una volta. Spesso si comincia da una cosa sola: la preparazione che crea più dubbi, il turno più difficile della settimana, il primo giorno di chi arriva."
      },
      {
        "t": "p",
        "x": "Se vuoi capire da dove conviene partire nella tua cucina, il check-up gratuito dura quindici minuti, al telefono o in videochiamata, senza impegno. Non è un audit e non sostituisce consulenze su temi di legge o sicurezza alimentare: serve a orientarsi."
      },
      {
        "t": "cta"
      }
    ]
  }
];
