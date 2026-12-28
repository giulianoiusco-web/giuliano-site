// Vendita dell'app food cost. Finché è null la pagina dice che l'app è gratuita e le condizioni di vendita non sono raggiungibili.
// Si riempie solo quando Giuliano ha confermato prezzo, dati del venditore e pagina di pagamento; insieme si accende ATTIVA in public/app/food-cost/codici.js.
export type Vendita = {
  prezzo: string; // «39 €»
  link: string; // pagina di pagamento
  venditore: string; // nome e cognome, indirizzo, partita IVA, telefono
  dal: string; // data delle condizioni, «10 gennaio 2027»
};
export const VENDITA: Vendita | null = null;
export const PIATTI_GRATIS = 5;
