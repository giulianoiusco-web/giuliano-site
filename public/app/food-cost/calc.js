/* Food cost SOS Cucina · motore di calcolo (nessuna interfaccia).
   Usato da app.js e da prove.html. Regole: specifica_v0.2.md, sezioni 3, 5, 6.
   Precisione piena: si arrotonda solo a schermo. I costi non si salvano mai: si ricalcolano. */
(function (g) {
'use strict';
const INB = { kg: 1000, g: 1, l: 1000, cl: 10, ml: 1, pz: 1 };          // quante unità base in 1 unità
const FAMU = { kg: 'g', g: 'g', l: 'ml', cl: 'ml', ml: 'ml', pz: 'pz' }; // famiglia dell'unità
const UNITA = { g: ['g', 'kg'], ml: ['ml', 'cl', 'l'], pz: ['pz'] };
const MAX_LIVELLI = 3;

// I 14 allergeni (Allegato II Reg. UE 1169/2011). Glutine e frutta a guscio chiedono il tipo.
const ALLERGENI = [
  { c: 'glutine', n: 'Cereali contenenti glutine', tipi: ['grano', 'segale', 'orzo', 'avena', 'farro', 'grano khorasan', 'ibrido (es. triticale)']  },
  { c: 'crostacei', n: 'Crostacei' },
  { c: 'uova', n: 'Uova' },
  { c: 'pesce', n: 'Pesce' },
  { c: 'arachidi', n: 'Arachidi' },
  { c: 'soia', n: 'Soia' },
  { c: 'latte', n: 'Latte (incluso lattosio)' },
  { c: 'guscio', n: 'Frutta a guscio', tipi: ['mandorle', 'nocciole', 'noci', 'noci di acagiù (anacardi)', 'noci pecan', 'noci del Brasile', 'pistacchi', 'noci macadamia'] },
  { c: 'sedano', n: 'Sedano' },
  { c: 'senape', n: 'Senape' },
  { c: 'sesamo', n: 'Semi di sesamo' },
  { c: 'solfiti', n: 'Anidride solforosa e solfiti (oltre 10 mg/kg o 10 mg/l)' },
  { c: 'lupini', n: 'Lupini' },
  { c: 'molluschi', n: 'Molluschi' }
];
const AVVISO_ALLERGENI = 'Elenco calcolato dai dati inseriti da te: è corretto solo se ogni ingrediente è stato compilato leggendo l\'etichetta e la scheda tecnica del prodotto che usi davvero. «Da compilare» significa che il dato manca, non che l\'allergene sia assente. Non comprende contaminazioni crociate in lavorazione né tracce. Non attesta conformità, non sostituisce il tuo piano di autocontrollo né la formazione obbligatoria. Prima di dare un\'informazione al cliente, controlla l\'etichetta del prodotto in uso.';

// prezzo per unità base (1 g, 1 ml, 1 pz), IVA esclusa
function unitario(a) {
  return a.modo === 'unit' ? a.prezzo / INB[a.un] : a.prezzo / (a.pezzi * a.cont * INB[a.un]);
}
// primo errore che impedisce di usare l'ingrediente in un calcolo, oppure null
function erroreIngrediente(i) {
  const a = i.acq || {};
  if (!(a.prezzo > 0) || !INB[a.un]) return 'prezzo mancante';
  if (a.modo !== 'unit' && (!(a.pezzi > 0) || !(a.cont > 0))) return 'confezione incompleta';
  const s = i.scarto || 0;
  if (!(s >= 0 && s <= 99)) return 'scarto fuori da 0–99';
  const u = unitario(a);
  if (!(u > 0) || !isFinite(u)) return 'prezzo non valido';
  return null;
}
// porta una quantità nella famiglia di arrivo (g, ml, pz). null = non si può convertire.
// dens = grammi per millilitro; pesoPz = grammi per pezzo
function converti(q, un, fam, dens, pesoPz) {
  const f = FAMU[un];
  if (!f || !(q > 0)) return null;
  const b = q * INB[un];
  if (f === fam) return b;
  const d = dens > 0, p = pesoPz > 0;
  if (f === 'g' && fam === 'ml') return d ? b / dens : null;
  if (f === 'ml' && fam === 'g') return d ? b * dens : null;
  if (f === 'pz' && fam === 'g') return p ? b * pesoPz : null;
  if (f === 'g' && fam === 'pz') return p ? b / pesoPz : null;
  if (f === 'pz' && fam === 'ml') return p && d ? b * pesoPz / dens : null;
  if (f === 'ml' && fam === 'pz') return p && d ? b * dens / pesoPz : null;
  return null;
}
const NOMEFAM = { g: 'peso', ml: 'volume', pz: 'pezzi' };
function perche(un, fam, cosa) { // spiega una conversione impossibile
  const f = FAMU[un];
  if ((f === 'g' && fam === 'ml') || (f === 'ml' && fam === 'g')) return 'manca il peso di 1 litro ' + cosa;
  if ((f === 'pz' && fam === 'g') || (f === 'g' && fam === 'pz')) return 'manca il peso di 1 pezzo ' + cosa;
  return 'unità non compatibili (' + NOMEFAM[f] + ' e ' + NOMEFAM[fam] + ')';
}

/* Calcola tutto lo stato. Restituisce funzioni che lavorano con una memoria interna:
   ricetta(id) -> costi; allergeni(id) -> unione su tutti i livelli; usi(idIngrediente) -> ricette toccate */
function motore(S) {
  const ING = new Map((S.ing || []).map(i => [i.id, i]));
  const RIC = new Map((S.ric || []).map(r => [r.id, r]));
  const imp = Object.assign({ target: 30, toll: 5, iva: 10, varie: 5 }, S.imp || {});
  const memo = new Map(), inCorso = new Set();

  function ricetta(id) {
    if (memo.has(id)) return memo.get(id);
    const r = RIC.get(id);
    if (!r) return null;
    if (inCorso.has(id)) return { ciclo: true, ok: false };
    inCorso.add(id);
    const o = { id, tipo: r.tipo, ok: true, ciclo: false, errori: [], righe: [], totale: 0, livelli: 0,
      fam: null, resaBase: null, costoUnita: null, costoPorzione: null, netto: null, fc: null, margine: null, colore: null };
    for (const x of r.righe || []) {
      const riga = { id: x.id, nome: '', costo: null, base: null, lordo: null, famBase: null, err: null };
      if (!(x.q > 0)) riga.err = 'quantità mancante';
      if (x.tipo === 'ing') {
        const i = ING.get(x.ref);
        if (!i) riga.err = 'ingrediente eliminato';
        else {
          riga.nome = i.nome; riga.famBase = i.fam;
          const e = erroreIngrediente(i);
          if (e) {
            riga.err = e; // il prezzo manca, ma dosi e scarto no: la quantità da comprare si può dire lo stesso
            const s = i.fam === 'pz' ? 0 : i.scarto || 0, b = converti(x.q, x.un, i.fam, i.dens, i.pesoPz);
            if (b != null && s >= 0 && s <= 99) { riga.base = b; riga.lordo = b * 100 / (100 - s); }
          }
          else if (!riga.err) {
            const b = converti(x.q, x.un, i.fam, i.dens, i.pesoPz);
            if (b == null) riga.err = perche(x.un, i.fam, 'nell\'ingrediente');
            else {
              const resa = 100 - (i.fam === 'pz' ? 0 : i.scarto || 0); // a pezzi lo scarto non si conta: 2 limoni usati sono 2 limoni comprati
              riga.base = b; riga.lordo = b * 100 / resa; riga.costo = b * unitario(i.acq) * 100 / resa;
            }
          }
        }
      } else {
        const s = RIC.get(x.ref);
        if (!s) riga.err = 'prep base eliminata';
        else {
          riga.nome = s.nome;
          const c = ricetta(x.ref);
          if (c.ciclo) { riga.err = 'ciclo: questa ricetta contiene se stessa'; o.ciclo = true; }
          else {
            o.livelli = Math.max(o.livelli, c.livelli + 1);
            riga.famBase = c.fam;
            if (!c.ok) riga.err = 'prep base incompleta';
            else if (!riga.err) {
              const b = converti(x.q, x.un, c.fam, s.dens, null);
              if (b == null) riga.err = perche(x.un, c.fam, 'nella prep base');
              else { riga.base = b; riga.lordo = b; riga.costo = b * c.costoUnita; }
            }
          }
        }
      }
      if (riga.err) o.ok = false; else o.totale += riga.costo;
      o.righe.push(riga);
    }
    if (!(r.righe || []).length) { o.ok = false; o.errori.push('mancano gli ingredienti'); }
    if (o.righe.some(x => x.err)) o.errori.push('ingredienti da sistemare: ' + o.righe.filter(x => x.err).length);
    if (r.rivedi && r.rivedi.costo) { o.ok = false; o.errori.push('righe del file da controllare'); }
    if (o.livelli > MAX_LIVELLI) { o.ok = false; o.errori.push('troppi livelli di prep base (massimo ' + MAX_LIVELLI + ')'); }
    if (o.ciclo) { o.ok = false; o.errori.push('ciclo tra prep base'); }
    if (r.tipo === 'sub') {
      const q = r.resa && r.resa.q, un = r.resa && r.resa.un;
      if (!(q > 0) || !INB[un]) { o.ok = false; o.errori.push('resa totale mancante'); o.fam = FAMU[un] || 'g'; }
      else { o.fam = FAMU[un]; o.resaBase = q * INB[un]; if (o.ok) o.costoUnita = o.totale / o.resaBase; }
    } else {
      if (!(r.porzioni > 0)) { o.ok = false; o.errori.push('porzioni mancanti'); }
      const varie = r.varie != null && r.varie >= 0 ? r.varie : imp.varie;
      if (o.ok) {
        o.costoPorzione = o.totale * (1 + varie / 100) / r.porzioni;
        if (r.prezzo > 0) {
          const iva = r.iva != null && r.iva >= 0 ? r.iva : imp.iva;
          o.netto = r.prezzo / (1 + iva / 100);
          o.fc = o.costoPorzione / o.netto * 100;
          o.margine = o.netto - o.costoPorzione;
          o.colore = colore(o.fc, imp);
        }
      }
    }
    if (!o.ok) o.totale = null;
    inCorso.delete(id);
    memo.set(id, o);
    return o;
  }

  // Unione degli allergeni su tutti i livelli. Mai «senza allergeni» se manca un dato.
  function allergeni(id) {
    const out = { vuota: true, rotta: false, presenti: new Map(), mancanti: new Set(), nessuno: new Set(), vecchi: new Set(), senzaRighe: new Set(), daRivedere: new Set(), completa: false };
    const visti = new Set();
    (function giu(rid) {
      if (visti.has(rid)) return;
      visti.add(rid);
      const r = RIC.get(rid);
      if (!r) { out.rotta = true; return; }
      if (r.rivedi && r.rivedi.all) out.daRivedere.add(r.nome); // ricetta diversa in un'altra copia, o righe del file non lette
      if (rid !== id && !(r.righe || []).length) out.senzaRighe.add(r.nome); // prep base vuota: non si sa cosa contiene
      for (const x of r.righe || []) {
        if (x.tipo === 'ing') {
          const i = ING.get(x.ref);
          if (!i) { out.rotta = true; continue; }
          out.vuota = false;
          const a = i.all || { stato: 'nc' };
          if (a.stato === 'si' && (a.lista || []).length) {
            for (const c of a.lista) {
              if (!out.presenti.has(c)) out.presenti.set(c, { tipi: new Set(), da: new Set() });
              const p = out.presenti.get(c);
              p.da.add(i.nome);
              for (const t of (a.tipi && a.tipi[c]) || []) p.tipi.add(t);
            }
          } else if (a.stato === 'nessuno') out.nessuno.add(i.nome);
          else out.mancanti.add(i.nome);
          if (a.stato !== 'nc' && a.stato !== undefined && vecchia(a.data)) out.vecchi.add(i.nome);
        } else giu(x.ref);
      }
    })(id);
    out.completa = !out.vuota && !out.rotta && out.mancanti.size === 0 && out.senzaRighe.size === 0 && out.daRivedere.size === 0;
    return out;
  }
  // ricette (anche attraverso le prep base) che usano un ingrediente o una prep base
  function usi(tipo, ref) {
    const trovate = new Set();
    let cambia = true;
    while (cambia) {
      cambia = false;
      for (const r of RIC.values()) {
        if (trovate.has(r.id)) continue;
        if ((r.righe || []).some(x => (x.tipo === tipo && x.ref === ref) || (x.tipo === 'ric' && trovate.has(x.ref)))) { trovate.add(r.id); cambia = true; }
      }
    }
    return [...trovate].map(id => RIC.get(id));
  }
  // la prep base «sub» contiene (a qualsiasi livello) la ricetta «id»? Serve a bloccare i cicli.
  function contiene(sub, id) {
    const visti = new Set();
    return (function giu(rid) {
      if (rid === id) return true;
      if (visti.has(rid)) return false;
      visti.add(rid);
      const r = RIC.get(rid);
      return !!r && (r.righe || []).some(x => x.tipo === 'ric' && giu(x.ref));
    })(sub);
  }
  // quanti livelli di prep base ha sotto di sé
  function livelli(id) { const c = ricetta(id); return c && !c.ciclo ? c.livelli : 0; }
  // quanti livelli ha sopra di sé (la catena più lunga di ricette che la contengono)
  function sopra(id, visti) {
    visti = visti || new Set();
    if (visti.has(id)) return 0;
    visti.add(id);
    let m = 0;
    for (const r of RIC.values()) if ((r.righe || []).some(x => x.tipo === 'ric' && x.ref === id)) m = Math.max(m, 1 + sopra(r.id, new Set(visti)));
    return m;
  }
  return { ricetta, allergeni, usi, contiene, livelli, sopra, imp };
}
// dato allergeni più vecchio di 12 mesi
function vecchia(data) {
  if (!/^\d{4}-\d\d-\d\d$/.test(data || '')) return false;
  const d = new Date(data + 'T00:00:00'), lim = new Date();
  lim.setFullYear(lim.getFullYear() - 1);
  return d < lim;
}
// testo breve degli allergeni di una ricetta, uguale a schermo, in stampa e nel CSV
// perché l'elenco degli allergeni non è completo (testo breve), oppure '' se lo è o se non c'è nessun dato
function motivoAllergeni(a) {
  if (a.completa || (a.vuota && !a.rotta && !a.senzaRighe.size)) return '';
  const p = [], n = a.mancanti.size;
  if (n) p.push(n + (n === 1 ? ' ingrediente da compilare' : ' ingredienti da compilare') + ' (' + [...a.mancanti].join(', ') + ')');
  if (a.senzaRighe.size) p.push((a.senzaRighe.size === 1 ? 'prep base senza ingredienti' : 'prep base senza ingredienti') + ' (' + [...a.senzaRighe].join(', ') + ')');
  if (a.daRivedere && a.daRivedere.size) p.push('ingredienti della ricetta da controllare (' + [...a.daRivedere].join(', ') + ')');
  if (a.rotta) p.push('un ingrediente rimanda a un dato eliminato');
  return p.join('; ');
}
function testoAllergeni(a) {
  // quando mancano dei dati la scritta viene prima di tutto e in maiuscolo: «nessuno finora» letto in fretta sembrava «nessuno»
  if (a.vuota && !a.rotta && !a.senzaRighe.size) return 'ALLERGENI NON COMPILATI: la ricetta non ha ingredienti';
  const parti = [];
  for (const d of ALLERGENI) if (a.presenti.has(d.c)) {
    const t = [...a.presenti.get(d.c).tipi];
    parti.push(d.n + (t.length ? ' (' + t.join(', ') + ')' : ''));
  }
  let s = a.completa ? (parti.length ? parti.join('; ') : 'nessuno dei 14 dichiarato negli ingredienti')
    : (parti.length ? 'ELENCO INCOMPLETO: ' + motivoAllergeni(a) + ' · trovati finora: ' + parti.join('; ') : 'ALLERGENI NON COMPILATI · ELENCO INCOMPLETO: ' + motivoAllergeni(a));
  if (a.vecchi.size) s += ' · verifica più vecchia di 12 mesi: ' + [...a.vecchi].join(', ');
  return s;
}
// colore del pallino: si confronta il food cost arrotondato a 2 decimali, lo stesso numero che si legge a schermo
function colore(fc, imp) { const f = Math.round(fc * 100) / 100; return f <= imp.target ? 'verde' : f <= imp.target + imp.toll ? 'giallo' : 'rosso'; }
// riepilogo di un gruppo di piatti (un menu, oppure tutti): medie semplici e quanti piatti stanno in ogni fascia.
// C è l'elenco dei risultati di motore().ricetta(); i piatti senza food cost (incompleti o senza prezzo) non entrano nelle medie
function riepilogo(C, imp) {
  const s = { n: C.length, conPrezzo: 0, medio: null, margine: null, colore: '', verdi: 0, gialli: 0, rossi: 0, senza: 0 };
  let fc = 0, mar = 0;
  for (const c of C) {
    if (!c || c.fc == null || c.margine == null) { s.senza++; continue; }
    s.conPrezzo++; fc += c.fc; mar += c.margine;
    s[{ verde: 'verdi', giallo: 'gialli', rosso: 'rossi' }[colore(c.fc, imp)]]++;
  }
  if (s.conPrezzo) { s.medio = fc / s.conPrezzo; s.margine = mar / s.conPrezzo; s.colore = colore(s.medio, imp); }
  return s;
}

// vendite: V[k] = porzioni vendute del piatto k nel periodo scelto (null = non scritte).
// Food cost sulle vendite = costo di tutto ciò che è stato venduto / incasso senza IVA: è la media pesata, quella che conta.
// pop e alto servono al confronto tra piatti: vende molto = almeno il 70% della quota media; margine alto = almeno il margine medio a porzione venduta
const MIN_CONFRONTO = 4; // sotto i 4 piatti con le vendite il confronto tra piatti non si mostra: con due o tre numeri direbbe poco
function vendite(C, V, imp) {
  const s = { n: 0, porzioni: 0, incasso: 0, costo: 0, margine: 0, fc: null, colore: '', margineMedio: null, soglia: null, senza: 0, fuori: 0, righe: [] };
  C.forEach((c, k) => {
    const v = V[k] == null || V[k] === '' ? null : +V[k], scritto = v != null && v >= 0 && isFinite(v), ok = !!c && c.fc != null && c.margine != null;
    if (!ok) { if (scritto && v > 0) s.fuori++; s.righe.push(null); return; }
    if (!scritto) { s.senza++; s.righe.push(null); return; }
    s.n++; s.porzioni += v; s.incasso += c.netto * v; s.costo += c.costoPorzione * v; s.margine += c.margine * v;
    s.righe.push({ v, margine: c.margine * v, quota: null, pop: null, alto: null });
  });
  if (s.porzioni > 0) {
    s.fc = s.costo / s.incasso * 100; s.colore = colore(s.fc, imp); s.margineMedio = s.margine / s.porzioni; s.soglia = .7 / s.n * s.porzioni;
    s.righe.forEach((r, k) => { if (!r) return; r.quota = r.v / s.porzioni; if (s.n >= MIN_CONFRONTO) { r.pop = r.v >= s.soglia - 1e-9; r.alto = C[k].margine >= s.margineMedio - 1e-9; } });
  }
  return s;
}
// prezzo in menu (IVA inclusa) che dà il food cost voluto: è un conto, non un consiglio
function prezzoPer(costoPorzione, fc, iva) {
  if (!(costoPorzione > 0) || !(fc > 0) || !(fc <= 100)) return null;
  const netto = costoPorzione / (fc / 100);
  return { netto, prezzo: netto * (1 + (iva >= 0 ? iva : 0) / 100) };
}
// il conto della scheda stampata, passaggio per passaggio, come nel foglio «Scheda del piatto» del sito. c = risultato di motore().ricetta()
function contoScheda(r, c, imp) {
  if (!c || !c.ok || r.tipo === 'sub') return null;
  const varie = r.varie != null && r.varie >= 0 ? r.varie : imp.varie, iva = r.iva != null && r.iva >= 0 ? r.iva : imp.iva, extra = c.totale * varie / 100;
  return { ingredienti: c.totale, varie, extra, totale: c.totale + extra, porzioni: r.porzioni, costo: c.costoPorzione, prezzo: r.prezzo > 0 ? r.prezzo : null, iva, netto: c.netto, resta: c.margine, fc: c.fc };
}
// prezzo di acquisto scritto più di «giorni» fa
function prezzoVecchio(data, giorni, oggi) {
  if (!/^\d{4}-\d\d-\d\d$/.test(data || '') || !/^\d{4}-\d\d-\d\d$/.test(oggi || '')) return false;
  return Math.round((new Date(oggi + 'T00:00:00Z') - new Date(data + 'T00:00:00Z')) / 864e5) > giorni; // in UTC: il cambio dell'ora non sposta il conto dei giorni
}

g.FC = { INB, FAMU, UNITA, MAX_LIVELLI, ALLERGENI, AVVISO_ALLERGENI, unitario, erroreIngrediente, converti, motore, vecchia, testoAllergeni, motivoAllergeni, colore, riepilogo, vendite, prezzoPer, prezzoVecchio, contoScheda, MIN_CONFRONTO };
})(typeof window !== 'undefined' ? window : globalThis);
