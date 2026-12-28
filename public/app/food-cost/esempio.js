/* Food cost SOS Cucina · menu di esempio e file di esempio (nessuna interfaccia). Usato da app.js e da prove.html.
   Tutto inventato: nomi, dosi, prezzi, porzioni vendute. Gli allergeni restano «da compilare»: l'app non li precompila mai.
   Una sola regola: è di esempio ciò che ha «(esempio)» in fondo al nome. Si vede ovunque (elenchi, stampe, file)
   e chi vuole tenere una voce come sua toglie la parola dal nome. */
(function (g) {
'use strict';
const SUF = ' (esempio)';
const nomeEs = n => /\(esempio\)\s*$/i.test(String(n || ''));
const es = x => !!x && nomeEs(x.nome);
const senzaEs = n => String(n || '').replace(/\s*\(esempio\)\s*$/i, '');
const uguale = (a, b) => String(a || '').trim().toLocaleLowerCase('it') === String(b || '').trim().toLocaleLowerCase('it');

// c = a confezione (prezzo, pezzi, contenuto, unità) · u = prezzo diretto al kg, litro o pezzo. Sempre senza IVA
const c = (prezzo, pezzi, cont, un) => ({ modo: 'conf', prezzo, un, pezzi, cont }), u = (prezzo, un) => ({ modo: 'unit', prezzo, un });
const ORT = 'Ortofrutta', LAT = 'Latticini e uova', PAS = 'Pasta, riso e farine', DOL = 'Dolci e pasticceria';
// chiave: [nome, tipologia, famiglia, acquisto, scarto %, peso di 1 litro in kg, peso di 1 pezzo in g]
const ING = {
  pel: ['Pomodori pelati', 'Conserve e scatolame', 'g', c(29, 6, 2.5, 'kg'), 0],
  acc: ['Acciughe sott\'olio', 'Conserve e scatolame', 'g', c(13.5, 1, 700, 'g'), 0],
  cip: ['Cipolla', ORT, 'g', c(12, 1, 10, 'kg'), 10],
  agl: ['Aglio', ORT, 'g', u(6, 'kg'), 15],
  pat: ['Patate', ORT, 'g', c(9, 1, 10, 'kg'), 20],
  pom: ['Pomodorini', ORT, 'g', u(3.5, 'kg'), 5],
  mel: ['Melanzane', ORT, 'g', u(2.2, 'kg'), 15],
  cim: ['Cime di rapa', ORT, 'g', u(2.8, 'kg'), 50],
  cic: ['Cicorie', ORT, 'g', u(3.5, 'kg'), 25],
  ruc: ['Rucola', ORT, 'g', c(4, 1, 500, 'g'), 10],
  bas: ['Basilico', 'Spezie ed erbe', 'g', c(1.6, 1, 100, 'g'), 40],
  oli: ['Olio extravergine', 'Oli, aceti e condimenti', 'ml', c(45, 1, 5, 'l'), 0, .92],
  spa: ['Spaghetti', PAS, 'g', c(7.5, 1, 5, 'kg'), 0],
  pen: ['Penne', PAS, 'g', c(7, 1, 5, 'kg'), 0],
  ore: ['Orecchiette fresche', PAS, 'g', u(3.4, 'kg'), 0],
  far: ['Farina 00', PAS, 'g', c(21.25, 1, 25, 'kg'), 0],
  fav: ['Fave secche', PAS, 'g', u(3.4, 'kg'), 0],
  pan: ['Pane casereccio', 'Pane e prodotti da forno', 'g', u(3.8, 'kg'), 0],
  lat: ['Latte', LAT, 'ml', c(13.2, 12, 1, 'l'), 0, 1.03],
  bur: ['Burro', LAT, 'g', u(9, 'kg'), 0],
  for: ['Formaggio stagionato', LAT, 'g', u(18, 'kg'), 5],
  moz: ['Mozzarella', LAT, 'g', u(9.5, 'kg'), 0],
  mas: ['Mascarpone', LAT, 'g', c(4.6, 1, 500, 'g'), 0],
  uov: ['Uova', LAT, 'pz', c(7.8, 30, 1, 'pz'), 0, null, 55],
  man: ['Controfiletto di manzo', 'Carne', 'g', u(22, 'kg'), 20],
  mac: ['Macinato di manzo', 'Carne', 'g', u(11.5, 'kg'), 0],
  von: ['Vongole', 'Pesce', 'g', u(12, 'kg'), 0],
  bra: ['Branzino intero', 'Pesce', 'g', u(10.5, 'kg'), 55],
  zuc: ['Zucchero', DOL, 'g', u(1.15, 'kg'), 0],
  sav: ['Savoiardi', DOL, 'g', u(6.8, 'kg'), 0],
  caf: ['Caffè macinato', 'Bevande', 'g', u(17, 'kg'), 0]
};
// prep base: resa · piatti: porzioni, prezzo in menu IVA inclusa, porzioni vendute in una settimana inventata
const RIC = {
  salsa: { n: 'Salsa di pomodoro', resa: [1.9, 'kg'], r: ['pel 2 kg', 'cip 200 g', 'oli 100 ml', 'bas 20 g'], p: 'Soffriggere la cipolla nell\'olio, unire i pelati, cuocere e pesare a fine cottura. Basilico alla fine.' },
  besc: { n: 'Besciamella', resa: [1.1, 'kg'], r: ['lat 1 l', 'bur 80 g', 'far 80 g'], p: 'Fondere il burro, unire la farina, versare il latte mescolando. Pesare a fine cottura.' },
  bru: { n: 'Bruschette al pomodoro', porz: 4, prezzo: 5, v: 30, r: ['pan 400 g', 'pom 600 g', 'oli 60 ml', 'bas 12 g'] },
  fave: { n: 'Fave e cicorie', porz: 4, prezzo: 8, v: 22, r: ['fav 400 g', 'cic 800 g', 'oli 80 ml'] },
  spag: { n: 'Spaghetti alle vongole', porz: 4, prezzo: 14, v: 48, r: ['spa 400 g', 'von 1.2 kg', 'pom 200 g', 'agl 12 g', 'oli 80 ml'], p: 'Aprire le vongole con olio e aglio, filtrare il fondo, unire i pomodorini. Mantecare la pasta nel fondo.' },
  orec: { n: 'Orecchiette con cime di rapa', porz: 4, prezzo: 11, v: 40, r: ['ore 520 g', 'cim 1 kg', 'acc 60 g', 'agl 12 g', 'oli 80 ml'] },
  forno: { n: 'Pasta al forno', porz: 8, prezzo: 10, v: 26, r: ['pen 800 g', 'mac 500 g', '@salsa 1 kg', '@besc 600 g', 'moz 500 g', 'for 120 g'] },
  parm: { n: 'Parmigiana di melanzane', porz: 6, prezzo: 10, v: 24, r: ['mel 1.5 kg', '@salsa 700 g', 'moz 500 g', 'for 120 g', 'oli 200 ml', 'bas 10 g'] },
  tagl: { n: 'Tagliata con rucola e patate', porz: 4, prezzo: 19, v: 35, r: ['man 800 g', 'ruc 100 g', 'for 80 g', 'pat 800 g', 'oli 40 ml'] },
  bran: { n: 'Branzino al forno con patate', porz: 4, prezzo: 18, v: 18, r: ['bra 800 g', 'pat 800 g', 'pom 200 g', 'oli 60 ml'] },
  pata: { n: 'Patate al forno', porz: 4, prezzo: 4, v: 38, r: ['pat 1 kg', 'oli 50 ml'] },
  tira: { n: 'Tiramisù', porz: 8, prezzo: 5, v: 44, r: ['mas 500 g', 'uov 5 pz', 'zuc 120 g', 'sav 300 g', 'caf 50 g'] }
};
const NOMEMENU = 'Menu di prova' + SUF, NOMEFORN = 'Fornitore' + SUF;
const EXTRA = 5, IVA = 10; // scritti nei piatti: i conti dell'esempio non cambiano con le impostazioni di chi lo prova

// aggiunge l'esempio a S senza toccare quello che c'è; una voce di esempio già presente non si duplica
function carica(S, nid, oggi) {
  const n = { ing: 0, ric: 0, menu: 0 }, idI = {}, idR = {}, cerca = (L, nome) => L.find(x => uguale(x.nome, nome));
  let f = cerca(S.forn, NOMEFORN); if (!f) S.forn.push(f = { id: nid(), nome: NOMEFORN, nota: 'Inventato: sparisce con «Togli l\'esempio».' });
  for (const k in ING) {
    const [nome, cat, fam, acq, scarto, dens, pesoPz] = ING[k]; let i = cerca(S.ing, nome + SUF);
    if (!i) { S.ing.push(i = { id: nid(), nome: nome + SUF, cat, fam, scarto, dens: dens || null, pesoPz: pesoPz || null, acq: Object.assign({}, acq), data: oggi, forn: f.id, all: { stato: 'nc' }, storico: [{ data: oggi, fam, acq: Object.assign({}, acq), forn: NOMEFORN }] }); n.ing++; }
    idI[k] = i.id;
  }
  for (const k in RIC) {
    const x = RIC[k], sub = !!x.resa; let r = cerca(S.ric, x.n + SUF);
    if (!r) {
      const righe = x.r.map(t => { const [a, q, un] = t.split(' '), prep = a[0] === '@'; return { id: nid(), tipo: prep ? 'ric' : 'ing', ref: prep ? idR[a.slice(1)] : idI[a], q: +q, un }; });
      S.ric.push(r = { id: nid(), nome: x.n + SUF, tipo: sub ? 'sub' : 'piatto', porzioni: sub ? null : x.porz, resa: sub ? { q: x.resa[0], un: x.resa[1] } : null, varie: sub ? 0 : EXTRA, iva: IVA, prezzo: sub ? null : x.prezzo, vendute: sub ? null : x.v, pesoCotto: null, dens: null, proc: x.p || '', righe, creata: oggi });
      n.ric++;
    }
    idR[k] = r.id;
  }
  if (!cerca(S.menu, NOMEMENU)) { S.menu.push({ id: nid(), nome: NOMEMENU, piatti: Object.keys(RIC).filter(k => !RIC[k].resa).map(k => idR[k]) }); n.menu++; }
  return n;
}
// toglie da S tutte le voci di esempio. Se una ricetta vera ne usa una, quella (e ciò che contiene) resta: toglierla romperebbe la ricetta
function togli(S) {
  const RI = new Map(S.ric.map(r => [r.id, r])), tieni = new Set();
  const giu = r => { for (const x of r.righe || []) { if (tieni.has(x.ref)) continue; tieni.add(x.ref); if (x.tipo === 'ric' && RI.has(x.ref)) giu(RI.get(x.ref)); } };
  for (const r of S.ric) if (!es(r)) giu(r);
  const via = x => es(x) && !tieni.has(x.id), conta = L => L.filter(via).length, n = { ing: conta(S.ing), ric: conta(S.ric), menu: S.menu.filter(es).length };
  S.ing = S.ing.filter(i => !via(i)); S.ric = S.ric.filter(r => !via(r)); S.menu = S.menu.filter(m => !es(m));
  const ci = new Set(S.ric.map(r => r.id)); for (const m of S.menu) if (m.piatti.some(id => RI.has(id) && !ci.has(id))) m.piatti = m.piatti.filter(id => !RI.has(id) || ci.has(id));
  S.forn = S.forn.filter(f => !es(f) || S.ing.some(i => i.forn === f.id));
  n.rimaste = S.ing.filter(es).concat(S.ric.filter(es)).map(x => x.nome);
  return n;
}

/* ---------- file di esempio: le stesse voci, scritte come le legge l'importazione ---------- */
const nv = n => String(n).replace('.', ',');
function listino() {
  const R = [['Ingrediente', 'Tipologia', 'Prezzo senza IVA', 'Unità', 'Formato', 'Scarto %', 'Fornitore']];
  for (const k of ['pan', 'pom', 'oli', 'bas', 'mas', 'uov', 'zuc', 'sav', 'caf']) { const [n, cat, , a, sc] = ING[k]; R.push([n + SUF, cat, nv(a.prezzo), a.modo === 'unit' ? a.un : '', a.modo === 'unit' ? '' : a.un === 'pz' ? a.pezzi + ' pz' : (a.pezzi > 1 ? a.pezzi + 'x' : '') + nv(a.cont) + ' ' + a.un, nv(sc), NOMEFORN]); }
  return R;
}
function ricette() {
  const R = [['Ricetta', 'Porzioni', 'Prezzo in menu IVA inclusa', 'Ingrediente', 'Quantità pulita', 'Unità']];
  for (const k of ['bru', 'tira']) RIC[k].r.forEach((t, j) => { const [a, q, un] = t.split(' '), x = RIC[k]; R.push([j ? '' : x.n + SUF, j ? '' : nv(x.porz), j ? '' : nv(x.prezzo), ING[a][0] + SUF, nv(q), un]); });
  return R;
}
const testo = (R, sep) => R.map(r => r.map(v => v.includes(sep) || v.includes('"') ? '"' + v.replace(/"/g, '""') + '"' : v).join(sep)).join('\r\n');
g.FCES = { es, nomeEs, senzaEs, carica, togli, listino, ricette, csv: R => testo(R, ';'), tab: R => testo(R, '\t'), NOMEMENU, SUF, ING, RIC };
})(typeof window !== 'undefined' ? window : globalThis);
