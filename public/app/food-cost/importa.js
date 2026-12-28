/* Food cost SOS Cucina · lettura di file Excel (.xlsx), Word (.docx) e CSV, senza librerie esterne.
   Un file .xlsx o .docx è un archivio zip con dentro dei file XML: qui si apre l'archivio e si leggono le tabelle.
   Tutto avviene sul dispositivo: il file non viene mandato da nessuna parte.
   Qui non si tocca nessun dato dell'app: si legge il file e si propone come interpretarlo. Chi salva è app.js. */
(function (g) {
'use strict';
const { INB, FAMU } = g.FC;
const MAX_BYTE = 15 * 1024 * 1024, MAX_APERTO = 40 * 1024 * 1024, MAX_RIGHE = 3000, MAX_COL = 40;
const senza = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const tondo = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;

/* ---------- archivio zip ---------- */
async function apriZip(buf) {
  const d = new DataView(buf), u = new Uint8Array(buf), td = new TextDecoder(), F = {};
  let p = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (d.getUint32(i, true) === 0x06054b50) { p = i; break; }
  if (p < 0) throw new Error('formato');
  const n = d.getUint16(p + 10, true); let o = d.getUint32(p + 16, true);
  for (let k = 0; k < n && o + 46 <= buf.byteLength; k++) {
    if (d.getUint32(o, true) !== 0x02014b50) break;
    const nl = d.getUint16(o + 28, true), el = d.getUint16(o + 30, true), cl = d.getUint16(o + 32, true);
    F[td.decode(u.subarray(o + 46, o + 46 + nl))] = { met: d.getUint16(o + 10, true), cs: d.getUint32(o + 20, true), us: d.getUint32(o + 24, true), lo: d.getUint32(o + 42, true) };
    o += 46 + nl + el + cl;
  }
  return {
    ha: nome => !!F[nome],
    async leggi(nome) {
      const f = F[nome]; if (!f) return null;
      if (f.us > MAX_APERTO) throw new Error('grande');
      const ini = f.lo + 30 + d.getUint16(f.lo + 26, true) + d.getUint16(f.lo + 28, true), dati = u.subarray(ini, ini + f.cs);
      if (f.met === 0) return td.decode(dati);
      if (f.met !== 8) throw new Error('formato');
      return await new Response(new Blob([dati]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
  };
}
const xml = t => { const x = new DOMParser().parseFromString(t, 'application/xml'); if (x.getElementsByTagName('parsererror').length) throw new Error('formato'); return x; };
const tag = (e, n) => [...e.getElementsByTagNameNS('*', n)];
const attr = (e, n) => { for (const a of e.attributes) if (a.localName === n) return a.value; return null; };
// toglie le righe vuote in fondo e porta tutte le righe alla stessa lunghezza
function pulisci(R) {
  R = R.map(r => Array.from(r || [], v => v ?? '').slice(0, MAX_COL));
  while (R.length && R[R.length - 1].every(v => v === '')) R.pop();
  const n = Math.max(0, ...R.map(r => { let k = r.length; while (k && r[k - 1] === '') k--; return k; }));
  return R.map(r => Array.from({ length: n }, (_, j) => r[j] ?? ''));
}

/* ---------- Excel ---------- */
// Excel scrive date e percentuali come numeri: «3.5» diventato «3 maggio» nel file è 46145, e 100% è 1.
// Qui si legge, per ogni stile di cella, se è una data ('d') o una percentuale ('p'), per non prenderle per prezzi o quantità
async function stili(z) {
  const t = await z.leggi('xl/styles.xml'); if (!t) return [];
  const x = xml(t), F = {};
  for (const n of tag(x, 'numFmt')) F[attr(n, 'numFmtId')] = attr(n, 'formatCode') || '';
  const cx = tag(x, 'cellXfs')[0]; if (!cx) return [];
  return tag(cx, 'xf').map(xf => {
    const id = +attr(xf, 'numFmtId') || 0;
    if (F[id] != null) { const f = F[id].replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''); return /general/i.test(f) ? '' : /%/.test(f) ? 'p' : /[dmyhs]/i.test(f) ? 'd' : ''; }
    return id === 9 || id === 10 ? 'p' : (id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 47) || (id >= 50 && id <= 58) ? 'd' : '';
  });
}
const dataExcel = n => { if (n < 1) return 'ora'; const d = new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 864e5), p = v => String(v).padStart(2, '0'); return 'data ' + p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); };
async function xlsx(z) {
  const rels = {}, rx = await z.leggi('xl/_rels/workbook.xml.rels'), st = await z.leggi('xl/sharedStrings.xml'), ST = await stili(z);
  if (rx) for (const r of tag(xml(rx), 'Relationship')) rels[r.getAttribute('Id')] = r.getAttribute('Target');
  const SS = st ? tag(xml(st), 'si').map(si => tag(si, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('')) : [];
  const out = []; let k = 0;
  for (const s of tag(xml(await z.leggi('xl/workbook.xml')), 'sheet')) {
    k++;
    let p = rels[attr(s, 'id')] || 'worksheets/sheet' + k + '.xml'; p = p.startsWith('/') ? p.slice(1) : 'xl/' + p.replace(/^\.\//, '');
    const t = await z.leggi(p); if (!t) continue;
    const righe = []; let nr = 0, tagliato = false, larghe = false;
    for (const row of tag(xml(t), 'row')) {
      nr = +row.getAttribute('r') > 0 ? +row.getAttribute('r') : nr + 1; if (nr > MAX_RIGHE) { tagliato = true; break; }
      const R = []; let c = 0;
      for (const cel of tag(row, 'c')) {
        const ref = cel.getAttribute('r'); if (ref) { let n = 0; for (const ch of ref.replace(/[^A-Z]/gi, '').toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; c = n - 1; }
        const tp = cel.getAttribute('t'), v = tag(cel, 'v')[0]?.textContent; let val = '';
        if (tp === 's') val = SS[+v] ?? '';
        else if (tp === 'inlineStr') val = tag(cel, 't').map(x => x.textContent).join('');
        else if (tp === 'str') val = v ?? '';
        else if (tp === 'b') val = v === '1' ? 'sì' : 'no';
        else if (tp !== 'e' && v != null && v !== '') { const n = Number(v), sti = ST[+cel.getAttribute('s')] || ''; val = !isFinite(n) ? v : sti === 'd' ? dataExcel(n) : sti === 'p' ? String(tondo(n * 100, 4)).replace('.', ',') + '%' : tondo(n, 6); }
        if (c < MAX_COL) R[c] = typeof val === 'string' ? val.replace(/\s+/g, ' ').trim() : val; else if (val !== '' && val != null) larghe = true;
        c++;
      }
      righe[nr - 1] = R;
    }
    out.push({ nome: s.getAttribute('name') || 'Foglio ' + k, righe: pulisci(Array.from(righe)), tagliato, larghe });
  }
  return out;
}

/* ---------- Word ---------- */
async function docx(z) {
  const body = tag(xml(await z.leggi('word/document.xml')), 'body')[0]; if (!body) throw new Error('formato');
  const testoP = p => { let s = ''; (function giro(e) { for (const n of e.children) { const L = n.localName; if (L === 't') s += n.textContent; else if (L === 'tab') s += '\t'; else if (L === 'br' || L === 'cr') s += '\n'; else giro(n); } })(p); return s; };
  const tabelle = [], linee = []; let ultimo = '', porzT = null;
  (function giro(e) {
    for (const n of e.children) {
      const L = n.localName;
      if (L === 'p') for (const s of testoP(n).split('\n')) { const x = s.trim(); linee.push(x); if (x && x.length <= 80) { const p = porzioniIn(x), n = p == null ? x.replace(/\s+/g, ' ').replace(/:$/, '') : senzaPorz(x); if (p != null) porzT = p; else if (!/^(ingredienti|dosi|occorrente)$/.test(senza(n))) porzT = null; else continue; if (/[a-zà-ù]{3}/i.test(n)) ultimo = n; } }
      else if (L === 'tbl') {
        const tutte = [...n.children].filter(r => r.localName === 'tr'), righe = tutte.slice(0, MAX_RIGHE).map(r => [...r.children].filter(c => c.localName === 'tc').flatMap(c => {
          const gs = tag(c, 'gridSpan')[0], largo = Math.min(gs ? +attr(gs, 'val') || 1 : 1, 10);
          return [tag(c, 'p').map(testoP).join(' ').replace(/\s+/g, ' ').trim(), ...Array(largo - 1).fill('')];
        }));
        tabelle.push({ nome: ultimo || 'Tabella ' + (tabelle.length + 1), porz: porzT, righe: pulisci(righe), tagliato: tutte.length > MAX_RIGHE, larghe: righe.some(r => r.length > MAX_COL) }); linee.push(''); porzT = null;
      } else if (L === 'sdt' || L === 'sdtContent') giro(n);
    }
  })(body);
  return tabelle.concat(daTesto(linee));
}

/* ---------- testo libero: «200 g di farina», «Farina 00: 200 g», «3 uova» ---------- */
function daTesto(linee) {
  const U = '(kg|kilo|chili|g|gr|grammi|hg|etti|l|lt|litri|litro|ml|cl|dl|pz|pezzi|pezzo)';
  const A = new RegExp('^(\\d+(?:[.,]\\d+)?)\\s*' + U + '\\.?\\s+(?:di\\s+|d[\'’]\\s*)?(\\S.{1,70})$', 'i');
  const B = new RegExp('^(\\S.{1,70}?)[\\s:;.…_–-]+(\\d+(?:[.,]\\d+)?)\\s*' + U + '\\.?$', 'i');
  const C = /^(\d{1,3})\s+([a-zà-ù'’]+(?:\s+[a-zà-ù'’]+){0,2})$/i, D = /^([a-zà-ù'’]+(?:\s+[a-zà-ù'’]+){0,2})\s*[:\s]\s*(\d{1,2})$/i;
  const TEMPO = /^\d+\s*(?:°|gradi|minut|min\b|second|sec\b|or[ae]\b|h\b|giorn)/i; // «20 minuti», «180 gradi»: non sono ingredienti
  const MISURA = /^(?:cucchia|tazz|bicchier|pizzic|pugn|manciat|gocc|pres[ae]\b|noc[ei] di|filo\b)/i; // «2 cucchiai di olio»: quantità che l'app non sa pesare
  const QB = /\d|q\.?\s?b\b|quanto basta|a piacere|facoltativ/i; // una riga così, dentro un elenco, è un ingrediente scritto senza una quantità leggibile
  const out = []; let tit = '', porz = null, blocco = null, attesa = [], vuota = true;
  // attesa: righe non capite arrivate dentro un elenco. Se l'elenco continua restano nell'elenco, senza quantità: chi importa le vede tra le righe saltate
  const tieni = soloQB => { for (const a of attesa) if (!soloQB || QB.test(a.s)) blocco.righe.push([a.s, '', '']); attesa = []; };
  const chiudi = () => { if (blocco) { tieni(true); const buone = blocco.righe.filter((r, k) => k && r[1] !== '').length; if (buone >= 2 || (buone === 1 && blocco.righe.length > 2)) out.push(blocco); porz = null; } blocco = null; attesa = []; };
  const nuova = (t, p) => { chiudi(); tit = t.replace(/:$/, ''); porz = p; };
  const ultima = () => blocco && attesa.length && !QB.test(attesa[attesa.length - 1].s) ? attesa[attesa.length - 1] : null;
  for (let s of linee) {
    s = String(s).replace(/\t+/g, ' ').replace(/^[\s•*·▪◦–-]+/, '').replace(/\s+/g, ' ').trim(); if (!s) { vuota = true; continue; }
    const dopoVuota = vuota; vuota = false;
    let m, r = null, p;
    if ((m = s.match(A))) r = [m[3], m[1], m[2]]; else if ((m = s.match(B))) r = [m[1], m[2], m[3]];
    else if (TEMPO.test(s)) continue;
    else if ((p = porzioniIn(s)) != null) {
      // «Tiramisù per 8 persone» è un titolo con le porzioni; «Ingredienti per 4 persone» sono solo le porzioni
      const t0 = senzaPorz(s);
      const u = ultima();
      if (/[a-zà-ù]{3}/i.test(t0) && !/^(?:porzion|persone|coperti|pax)/i.test(t0)) nuova(t0, p);
      else if (u) { attesa.pop(); nuova(u.s, p); }
      else if (blocco && blocco.porz == null) blocco.porz = p; else porz = p;
      continue;
    }
    else if ((m = s.match(C)) && !MISURA.test(m[2])) r = [m[2], m[1], 'pz'];
    else if (blocco && (m = s.match(D))) r = [m[1], m[2], 'pz']; // «Uova 2»
    if (r) {
      if (blocco && attesa.length) { const u = ultima(); if (u && u.vuota) { attesa.pop(); nuova(u.s, null); } else tieni(); } // una riga dopo uno spazio vuoto è il titolo della ricetta dopo
      if (!blocco) blocco = { nome: tit || 'Ricetta dal testo', porz, daTesto: true, righe: [['Ingrediente', 'Quantità', 'Unità']] };
      blocco.righe.push(r); continue;
    }
    if (/^(ingredienti|dosi|occorrente)\b/.test(senza(s))) { const u = ultima(); if (u) { attesa.pop(); nuova(u.s, null); } continue; }
    if (blocco && /:$/.test(s)) continue; // sottotitolo dentro l'elenco («Per la salsa:»)
    const corta = s.length <= 60 && (!/[.;]$/.test(s) || /q\.?\s?b\.$/i.test(s));
    if (blocco && corta && attesa.filter(a => !QB.test(a.s)).length < 2) { attesa.push({ s, vuota: dopoVuota }); continue; }
    const u = ultima(); chiudi();
    if (corta) { tit = s.replace(/:$/, ''); porz = null; } else if (u) { tit = u.s.replace(/:$/, ''); porz = null; }
  }
  chiudi(); return out;
}
// «per 4 persone», «Porzioni: 6», «10 porzioni da 150 g»: il numero scritto prima della parola vince su quello dopo; «Costo porzione 2,35» non sono porzioni
const senzaPorz = s => s.replace(/[\s,;:(–-]*(?:\bper\b\s*|\bx\s*)?\d{1,3}(?:[.,]\d+)?\s*(?:porzion|persone|coperti|pax).*$/i, '').replace(/\b(?:ingredienti|dosi|dose|occorrente|ricetta)\b/gi, ' ').replace(/^[\s:,;.–-]+|[\s:,;.–-]+$/g, '').replace(/\s+/g, ' ');
function porzioniIn(s) {
  const t = senza(s), m = t.match(/(\d{1,3}(?:[.,]\d+)?)\s*(?:porzion|persone|coperti|pax)/) || (/(?:cost|pes|prezz|grammatur|incidenz)\w*\W+(?:\w+\W+)?porzion/.test(t) ? null : t.match(/(?:porzion[ei]|coperti|pax|persone)\s*[:=]?\s*(\d{1,3}(?:[.,]\d+)?)(?![\d.,])(?!\s*(?:g|gr|kg|ml|cl|l|euro|€)\b)/));
  const n = m ? numero(m[1]) : NaN; return n > 0 ? n : null;
}

/* ---------- CSV ---------- */
function csv(t) {
  t = t.replace(/^\uFEFF/, '');
  const prima = t.split(/\r?\n/).slice(0, 5).join('\n'), conta = c => prima.split(c).length - 1, sep = [';', '\t', ','].sort((a, b) => conta(b) - conta(a))[0];
  const R = []; let r = [], v = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; }
    else if (c === '"' && v === '') q = true;
    else if (c === sep) { r.push(v.trim()); v = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(v.trim()); R.push(r); r = []; v = ''; if (R.length >= MAX_RIGHE) { R.tagliato = i < t.length - 2; break; } }
    else v += c;
  }
  if (v || r.length) { r.push(v.trim()); R.push(r); }
  return R;
}

/* ---------- lettura del file ---------- */
// restituisce { tipo, tabelle: [{ nome, righe: [[cella, …], …] }] }; le celle sono testo o numeri
async function leggi(file) {
  if (file.size > MAX_BYTE) throw new Error('grande');
  const n = file.name.toLowerCase(), est = n.slice(n.lastIndexOf('.') + 1);
  const buf = await file.arrayBuffer(), u = new Uint8Array(buf);
  if (u[0] === 0xD0 && u[1] === 0xCF || est === 'xls' || est === 'doc') throw new Error('vecchio');
  if (u[0] === 0x50 && u[1] === 0x4B) {
    if (typeof DecompressionStream === 'undefined') throw new Error('browser');
    const z = await apriZip(buf);
    if (z.ha('xl/workbook.xml')) return { tipo: 'Excel', tabelle: await xlsx(z) };
    if (z.ha('word/document.xml')) return { tipo: 'Word', tabelle: await docx(z) };
    throw new Error('formato');
  }
  if (!['csv', 'txt', 'tsv'].includes(est)) throw new Error('formato');
  let t; if (u[0] === 0xFF && u[1] === 0xFE || u[0] === 0xFE && u[1] === 0xFF) t = new TextDecoder(u[0] === 0xFF ? 'utf-16le' : 'utf-16be').decode(u); // «Testo Unicode» di Excel
  else try { t = new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { t = new TextDecoder('windows-1252').decode(u); }
  t = t.replace(/^\uFEFF/, '');
  if (est === 'txt' && !/[;\t]/.test(t.slice(0, 2000))) return { tipo: 'Testo', tabelle: daTesto(t.split(/\r?\n/)) };
  const R = csv(t);
  return { tipo: 'CSV', tabelle: [{ nome: file.name, righe: pulisci(R), tagliato: !!R.tagliato, larghe: R.some(r => r.length > MAX_COL && r.slice(MAX_COL).some(v => v !== '')) }] };
}

/* ---------- numeri e unità ---------- */
// come in app.js: 1,50 · 1.50 · 1.234,50 · 1,234.50 (all'inglese: l'ultimo segno è il decimale); «1.500» sono migliaia.
// punto = true: nella colonna il punto è il decimale («0.750» e «1.250» sono chili, non migliaia)
function numero(s, punto) {
  if (typeof s === 'number') return isFinite(s) ? s : NaN;
  s = String(s ?? '').replace(/[€%\s]/g, ''); if (!s) return NaN;
  const iv = s.lastIndexOf(','), ip = s.lastIndexOf('.');
  if (iv >= 0 && ip > iv) { if (!/^\d{1,3}(,\d{3})+\.\d*$/.test(s)) return NaN; s = s.replace(/,/g, ''); }
  else if (iv >= 0) s = s.replace(/\./g, '').replace(',', '.'); else if (!punto && /^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN;
}
const UNI = [[/^(kg|kilo|kili|chilo|chili|chilogramm[oi]|kilogramm[oi])$/, 'kg', 1], [/^(g|gr|grammo|grammi)$/, 'g', 1], [/^(hg|etto|etti)$/, 'g', 100], [/^(l|lt|litro|litri)$/, 'l', 1], [/^dl$/, 'ml', 100], [/^cl$/, 'cl', 1], [/^(ml|cc)$/, 'ml', 1], [/^(pz|pezzo|pezzi|n|nr|num|cad|cadauno|unita|uovo|uova|u)$/, 'pz', 1]];
// «Kg.», «lt», «etti» → { un: unità dell'app, k: quante ne vale una }
function unita(s) { s = senza(s).replace(/[.\s€\/()]/g, ''); for (const [r, un, k] of UNI) if (r.test(s)) return { un, k }; return null; }
// unità scritta dentro un titolo: «Prezzo al kg», «€/lt», «Peso (g)»
function unitaIn(t) { for (const p of senza(t).split(/[^a-z]+/)) { if (!p || ['n', 'u', 'num', 'nr', 'unita', 'cad'].includes(p)) continue; const r = unita(p); if (r) return r; } return null; }
// «12,50 €/kg», «200 g», 3.2 → { n, u }
function numUn(v, punto) {
  if (typeof v === 'number') return { n: v, u: null };
  const m = String(v ?? '').trim().match(/^(?:€|eur|euro)?\s*(\d[\d.,]*)\s*(?:€|euro|eur)?\s*(?:\/|alla|al|a|per)?\s*([^\d\s]{0,12})\s*$/i);
  if (!m) return { n: NaN, u: null };
  const u = m[2] ? unita(m[2]) : null;
  return { n: numero(m[1], punto), u, ignota: !!m[2] && !u }; // ignota: c'è scritto qualcosa dopo il numero, ma non è un'unità che l'app conosce («2 cucchiai»)
}
// in una colonna di un CSV scritto all'inglese il punto è il decimale: lo dice un valore come «0.750» o «2.5», se nessuno usa la virgola
function colPunto(righe, j, da) {
  if (j < 0) return false; let si = false;
  for (let k = da; k < righe.length; k++) { const v = righe[k][j]; if (typeof v !== 'string') continue; const m = v.match(/\d[\d.,]*/); if (!m) continue; if (m[0].includes(',')) return false; if (/^\d*\.\d+$/.test(m[0]) && !/^[1-9]\d{0,2}\.\d{3}$/.test(m[0])) si = true; }
  return si;
}
// «1.250» senza virgola: in Italia è milleduecentocinquanta, in un file all'inglese è 1,25. Se la colonna non aiuta a capirlo, si legge all'italiana e si avvisa
const dubbio = v => typeof v === 'string' && /^\D*[1-9]\d{0,2}\.\d{3}(?!\d)[^\d.,]*$/.test(v.trim());
const CONF = /^(conf|cf|ct|crt|cart|sc|scat|bust|bott|latt|vasch|sacc|fust)/;
// «5 kg», «6x1 l», «10 kg x 2», «6 pz x 1 kg», «cartone 12 pz» → confezione. Se non è chiaro (frazioni, due «x») non si indovina: null
function confezione(v) {
  const s = String(v ?? ''), N = '(\\d+(?:[.,]\\d+)?)', W = '([a-zA-Z]+)\\.?', X = '\\s*[x×*]\\s*';
  if (/\d\s*\/\s*\d/.test(s) || (s.match(/[\da-zA-Z.]\s*[x×*]\s*\d/g) || []).length > 1) return null;
  let m, p = 1, c, u;
  if ((m = s.match(new RegExp(N + '\\s*' + W + X + N + '\\s*' + W)))) { // «6 pz x 1 kg» o «1 kg x 6 pz»
    const a = unita(m[2]), b = unita(m[4]);
    if (a && b && a.un === 'pz' && b.un !== 'pz') { p = numero(m[1]); c = numero(m[3]); u = b; } else if (a && b && b.un === 'pz' && a.un !== 'pz') { p = numero(m[3]); c = numero(m[1]); u = a; } else return null;
  }
  else if ((m = s.match(new RegExp('(\\d+)' + X + N + '\\s*' + W)))) { p = +m[1]; c = numero(m[2]); u = unita(m[3]); } // «6x700 g»
  else if ((m = s.match(new RegExp(N + '\\s*' + W + X + '(\\d+)(?![\\d.,])')))) { p = +m[3]; c = numero(m[1]); u = unita(m[2]); } // «10 kg x 2»
  else if ((m = s.match(new RegExp(N + '\\s*' + W)))) { c = numero(m[1]); u = unita(m[2]); }
  if (!u || !(c > 0) || !(p > 0) || p !== Math.round(p)) return null;
  return u.un === 'pz' ? { pezzi: p * c, cont: 1, un: 'pz' } : { pezzi: p, cont: tondo(c * u.k), un: u.un };
}

/* ---------- riconoscere le colonne ---------- */
// l'ordine conta: il primo che corrisponde vince («Prezzo di vendita» non è il prezzo d'acquisto)
const CAMPI = [
  ['vend', /prezzo.{0,12}(vendita|menu|carta|pubblico)|^vendita/], ['porz', /^(n\.? ?°? ?|nr\.? ?|num\w*\.? ?)?(di )?(porzion|coperti|pax)|^per quant/], ['forn', /fornitor/], ['scarto', /scart|sfrid|^resa/],
  ['prezzo', /^(prezz|cost)\w*.{0,8}(confezion|cartone|collo|pezzo)/], ['cont', /confezion|^conf\b|^formato|contenuto|pezzatura|imballo/], ['ric', /^(ricett|piatt|preparazion|nome (del )?piatto|nome (della )?ricetta|scheda)/],
  ['cat', /tipolog|categori|reparto|merceolog|^famiglia|^gruppo|^settore/],
  ['un', /^(u\.? ?m\.?$|u\.? ?d\.? ?m|unita|misura)/], ['q', /quantit|^q\.? ?t|dose|dosi|^peso|grammi|^gr?\.?$|^(netto|lordo)/],
  ['prezzo', /prezz|cost|€|euro|importo/], ['nome', /ingredient|prodott|articol|descrizion|materia|^nome|^voce|denominazion|merce/]];
// cerca la riga dei titoli tra le prime 15 e dice quale colonna è cosa; tipo = 'ing' (listino) o 'ric' (ricette)
function indovina(righe) {
  let best = { testa: -1, col: {}, n: 0 };
  for (let k = 0; k < Math.min(righe.length, 15); k++) {
    const col = {}; let n = 0;
    righe[k].forEach((v, j) => {
      if (typeof v !== 'string' || !v || v.length > 40) return; const t = senza(v);
      if (/^(cod\b|cod\.|codice|id\b|rif\b|rif\.|sku|ean|barcode|#)/.test(t)) return; // «Cod. articolo» è un codice, non il nome
      if (/(cost|pes|prezz|grammatur|incidenz)\w*\W+(\w+\W+)?porzion/.test(t)) return; // «Costo porzione», «Peso porzione»: non sono il numero di porzioni
      for (const [c, re] of CAMPI) if (re.test(t) && col[c] == null) { col[c] = j; n++; break; }
    });
    if (n > best.n) best = { testa: k, col, n };
  }
  if (best.n < 2) best = { testa: -1, col: {}, n: 0 };
  const col = {}; for (const [c] of CAMPI) col[c] = best.col[c] ?? -1;
  // «Preparazione» dopo la colonna dell'ingrediente è una nota («tritata», «a cubetti»), non il nome della ricetta
  if (col.ric >= 0 && col.nome >= 0 && col.ric > col.nome && /^(preparazion|lavorazion)/.test(senza(righe[best.testa][col.ric]))) col.ric = -1;
  let soloQ = false;
  if (best.testa < 0) { // senza titoli: la prima colonna di testo è il nome; il prezzo è una colonna di numeri soli o con «€»; «25 kg» è la confezione (o la quantità)
    const N = Math.max(0, ...righe.map(r => r.length)); let tx = -1, nu = -1, cf = -1;
    const che = v => { if (typeof v === 'number') return 'n'; const p = numUn(v); return !isFinite(p.n) || p.ignota ? 't' : /[€\/]|eur/i.test(v) ? 'n' : p.u ? 'c' : 'n'; };
    for (let j = 0; j < N; j++) {
      const V = righe.map(r => r[j]).filter(v => v !== '' && v != null); if (!V.length) continue;
      const quanti = k => V.filter(v => che(v) === k).length / V.length;
      if (quanti('n') > .7) { if (nu < 0) nu = j; } else if (quanti('c') > .7) { if (cf < 0) cf = j; } else if (tx < 0 && quanti('t') > .5) tx = j;
    }
    col.nome = tx; col.prezzo = nu >= 0 ? nu : cf; col.q = cf >= 0 ? cf : nu; col.cont = nu >= 0 ? cf : -1; soloQ = nu < 0 && cf >= 0;
  }
  return { testa: best.testa, col, tipo: (best.testa >= 0 && col.q >= 0) || soloQ ? 'ric' : 'ing' };
}

/* ---------- interpretare le righe ---------- */
const PRINC = { g: 'kg', ml: 'l', pz: 'pz' };
// listino: una voce per riga. fisso = unità scelta a mano ('kg', 'l', 'pz') quando il file non la dice
function ingredienti(righe, col, testa, fisso) {
  const T = testa >= 0 ? righe[testa] : [], uTesta = col.prezzo >= 0 ? unitaIn(T[col.prezzo]) : null, resa = col.scarto >= 0 && /^resa/.test(senza(T[col.scarto])), out = [];
  const pP = colPunto(righe, col.prezzo, testa + 1), pS = colPunto(righe, col.scarto, testa + 1), visti = new Map();
  for (let k = testa + 1; k < righe.length; k++) {
    const R = righe[k], c = j => j >= 0 ? R[j] ?? '' : '', nome = String(c(col.nome)).replace(/\s+/g, ' ').trim(), pv = c(col.prezzo);
    if (!nome && pv === '') continue;
    if (/^(totale|tot|subtotale|imponibile)\b/.test(senza(nome))) continue; // riga di totale in fondo al listino
    const v = { riga: k + 1, nome: nome.slice(0, 80) }; out.push(v);
    if (!nome) { v.err = 'manca il nome'; continue; }
    if (visti.has(senza(nome))) { v.err = 'doppione: c\'è già alla riga ' + visti.get(senza(nome)) + ' (ho tenuto quella)'; continue; }
    const p = numUn(pv, pP);
    if (!(p.n > 0) || p.ignota) { v.err = pv === '' ? 'manca il prezzo' : 'prezzo non leggibile («' + pv + '»)'; continue; }
    if (!pP && dubbio(pv)) v.nota = 'prezzo «' + pv + '» letto come ' + p.n.toLocaleString('it-IT') + ' € (il punto come separatore delle migliaia). Se era ' + String(pv).match(/\d+\.\d{3}/)[0].replace('.', ',') + ', correggilo';
    const tu = col.un >= 0 ? senza(c(col.un)) : '', cv = col.cont >= 0 ? c(col.cont) : ''; let cf = cv !== '' ? confezione(cv) : null;
    if (!cf && !p.u && cv !== '' && CONF.test(tu) && numero(cv) > 0) { // «CT» e 180: il numero da solo è quanto c'è nel cartone
      const q = numero(cv), uh = unitaIn(T[col.cont]);
      if (uh) cf = uh.un === 'pz' ? { un: 'pz', pezzi: q, cont: 1 } : { un: uh.un, pezzi: 1, cont: tondo(q * uh.k) };
      else if (Number.isInteger(q) && /^(conf|cf|ct|crt|cart|scat)/.test(tu)) { cf = { un: 'pz', pezzi: q, cont: 1 }; v.nota = (v.nota ? v.nota + '; ' : '') + '«' + cv + '» letto come ' + q + ' pezzi per confezione: se sono chili o litri, correggilo'; }
    }
    if (cf && dubbio(String(cv))) v.nota = (v.nota ? v.nota + '; ' : '') + 'formato «' + cv + '» letto con il punto come separatore delle migliaia (' + String(cv).match(/\d+\.\d{3}/)[0].replace('.', '') + '). Se era ' + String(cv).match(/\d+\.\d{3}/)[0].replace('.', ',') + ', correggilo';
    let u = p.u || (tu ? unita(tu) : null);
    // il titolo dice «Prezzo al kg»: il prezzo è al chilo anche se accanto c'è la colonna del formato («25 kg»). «Prezzo al pezzo» con un formato a peso è invece il prezzo della confezione
    if (!u && !tu && uTesta && !(cf && uTesta.un === 'pz' && cf.un !== 'pz')) u = uTesta;
    if (!u && !tu && !cf && /\d/.test(String(cv))) { v.err = 'confezione non leggibile («' + cv + '»)'; continue; }
    if (cf && !p.u && (!u || CONF.test(tu))) { v.fam = FAMU[cf.un]; v.acq = { modo: 'conf', prezzo: tondo(p.n), un: cf.un, pezzi: cf.pezzi, cont: cf.cont }; }
    else if (!u && tu) { v.err = CONF.test(tu) ? 'prezzo a confezione («' + c(col.un) + '»), ma non so quanto contiene' : 'unità non riconosciuta («' + c(col.un) + '»)'; continue; }
    else {
      u = u || (fisso ? { un: fisso, k: 1 } : null) || uTesta;
      if (!u) { v.err = 'non so a cosa si riferisce il prezzo (kg, litro o pezzo)'; continue; }
      const dn = u.un === 'pz' && u.k === 1 && !fisso ? dalNome(nome) : null;
      if (dn) { // prezzo al pezzo e contenuto nel nome: è una confezione. Resta usabile anche a pezzi, se è a peso
        v.fam = FAMU[dn.un]; v.acq = { modo: 'conf', prezzo: tondo(p.n), un: dn.un, pezzi: 1, cont: dn.n }; if (v.fam === 'g') v.pesoPz = tondo(dn.n * INB[dn.un]);
        v.nota = (v.nota ? v.nota + '; ' : '') + 'dal nome leggo una confezione da ' + String(dn.n).replace('.', ',') + ' ' + dn.un;
      } else
      v.fam = FAMU[u.un], v.acq = { modo: 'unit', prezzo: tondo(p.n / (u.k * INB[u.un]) * INB[PRINC[v.fam]]), un: PRINC[v.fam] };
    }
    visti.set(senza(nome), k + 1);
    if (col.scarto >= 0 && c(col.scarto) !== '') {
      // 0,15 senza «%» è il 15% (così Excel scrive le percentuali); per la resa anche 1 = 100%
      const raw = c(col.scarto); let s = numero(raw, pS);
      if (!(typeof raw === 'string' && raw.includes('%')) && s > 0 && (s < 1 || (resa && s === 1))) s *= 100;
      if (resa) s = 100 - s;
      if (s >= 0 && s <= 99) v.scarto = tondo(s, 2); else v.nota = (v.nota ? v.nota + '; ' : '') + (resa ? 'resa' : 'scarto') + ' non leggibile («' + raw + '»): importato senza toccare lo scarto, scrivilo a mano';
    }
    if (col.forn >= 0) v.forn = String(c(col.forn)).replace(/\s+/g, ' ').trim().slice(0, 60);
    if (col.cat >= 0) v.cat = String(c(col.cat)).replace(/\s+/g, ' ').trim().slice(0, 40);
  }
  return out;
}
// «Pelati latta KG 2,5», «Olio LT 5»: quanto contiene un pezzo, se nel nome la lettura è una sola
function dalNome(nome) {
  const s = String(nome || ''), L = [...s.matchAll(/(?:^|[^\w.,×*\/])(\d+(?:[.,]\d+)?)\s*(kg|gr?|lt?|ml)\b/gi)].map(x => [x[1], x[2]]).concat([...s.matchAll(/\b(kg|gr?|lt?|ml)\.?\s*(\d+(?:[.,]\d+)?)(?![\w\/]|\s*[x×*])/gi)].map(x => [x[2], x[1]]))
    .map(([n, u]) => ({ n: parseFloat(n.replace(',', '.')), un: { k: 'kg', g: 'g', l: 'l', m: 'ml' }[u[0].toLowerCase()] })).filter(x => x.n > 0);
  return L.length && L.every(x => x.n === L[0].n && x.un === L[0].un) ? L[0] : null;
}
// ricette: con la colonna «ricetta» ce ne possono essere tante; senza, la tabella è una ricetta sola (nome dato da fuori)
const TEMPI = /^(min|minut[oi]|or[ae]|h|sec|second[oi]|giorn[oi]|gradi|°c?)\.?$/;
function ricette(righe, col, testa, nome, fisso) {
  const T = testa >= 0 ? righe[testa] : [], uTesta = col.q >= 0 ? unitaIn(T[col.q]) : null, out = [], saltate = [];
  const apri = n => { let r = out.find(x => senza(x.nome) === senza(n)); if (!r) out.push(r = { nome: n, porz: null, vend: null, righe: [], fuori: [] }); return r; }, note = [];
  const pQ = colPunto(righe, col.q, testa + 1), pV = colPunto(righe, col.vend, testa + 1);
  let cur = null;
  // una riga saltata resta scritta nella ricetta: senza, il costo sembrerebbe completo. «q.b.» non cambia il costo, ma può contare per gli allergeni
  const TIT = /^(porzion|coperti|pax|persone|procediment|preparazion|svolgiment|esecuzion|metodo|note?\b|tempo|tempi|cottura|resa)/; let proc = false;
  const fuori = (ni, qv, tu) => { if (TIT.test(senza(ni)) || TEMPI.test(senza(tu)) || (String(qv ?? '') === '' && !tu && (proc || ni.length > 60))) return; const q = [qv, tu].map(x => String(x ?? '').trim()).filter(Boolean).join(' '); cur.fuori.push({ t: (ni + (q ? ' (' + q + ')' : '')).slice(0, 90), qb: /\bq\.?\s?b\b|quanto basta|a piacere|facoltativ/i.test(ni + ' ' + q) }); };
  if (col.ric < 0) {
    cur = apri(String(nome || 'Ricetta importata').trim().slice(0, 80));
    for (let k = 0; k < testa; k++) { const p = porzioniIn(righe[k].join(' ')); if (p) cur.porz = p; }
  }
  for (let k = testa + 1; k < righe.length; k++) {
    const R = righe[k], c = j => j >= 0 ? R[j] ?? '' : '';
    if (col.ric >= 0) { const n = String(c(col.ric)).replace(/\s+/g, ' ').trim(); if (n) { if (!cur || senza(cur.nome) !== senza(n)) proc = false; cur = apri(n.slice(0, 80)); } }
    if (cur && col.porz >= 0 && cur.porz == null && numero(c(col.porz)) > 0) cur.porz = numero(c(col.porz));
    if (cur && col.vend >= 0 && cur.vend == null && numUn(c(col.vend), pV).n > 0) cur.vend = numUn(c(col.vend), pV).n;
    const ni = String(c(col.nome)).replace(/\s+/g, ' ').trim(), qv = c(col.q);
    if (!ni && qv === '') continue;
    if (/^(totale|tot|subtotale|costo|food ?cost|margine|prezzo|ricarico)\b/.test(senza(ni))) continue; // parola intera: «Costolette» non è un totale
    if (!cur) { saltate.push({ riga: k + 1, perche: 'manca il nome della ricetta' }); continue; }
    if (!ni) { fuori('riga senza nome', qv, col.un >= 0 ? c(col.un) : ''); saltate.push({ riga: k + 1, perche: 'manca il nome dell\'ingrediente' }); continue; }
    const q = numUn(qv, pQ);
    const tu = col.un >= 0 ? String(c(col.un)).trim() : '';
    if (qv === '' && /^(procediment|preparazion|svolgiment|esecuzion)\w*\s*:?$/.test(senza(ni))) proc = true;
    if (/^(porzion\w*|coperti|pax|persone)\s*:?$/.test(senza(ni)) && q.n > 0) { if (cur.porz == null) cur.porz = q.n; continue; }
    if (!(q.n > 0) || q.ignota) { if (qv !== '' || tu || !/^(per|ingredient[ie]?|dosi)\b|:$/.test(senza(ni))) fuori(ni, qv, tu); saltate.push({ riga: k + 1, perche: ni + ': ' + (qv === '' ? 'manca la quantità' : 'quantità non leggibile («' + qv + '»)') }); continue; }
    if (!q.u && tu && !unita(tu)) { fuori(ni, qv, tu); saltate.push({ riga: k + 1, perche: ni + ': unità non riconosciuta («' + tu + '»)' }); continue; }
    const u = q.u || (tu ? unita(tu) : null) || (fisso ? { un: fisso, k: 1 } : null) || uTesta;
    if (!u) { fuori(ni, qv, ''); saltate.push({ riga: k + 1, perche: ni + ': manca l\'unità' }); continue; }
    if (!pQ && dubbio(qv)) note.push({ riga: k + 1, ric: cur.nome, perche: ni + ': «' + qv + '» letto come ' + q.n.toLocaleString('it-IT') + ' (il punto come separatore delle migliaia). Se era ' + String(qv).match(/\d+\.\d{3}/)[0].replace('.', ',') + ', correggi la quantità' });
    cur.righe.push({ nome: ni.slice(0, 80), q: tondo(q.n * u.k), un: u.un });
  }
  return { ricette: out.filter(r => r.righe.length), saltate, note };
}

g.FCIMP = { dalNome, leggi, csv, daTesto, pulisci, numero, unita, unitaIn, numUn, confezione, indovina, ingredienti, ricette, porzioniIn, colPunto };
})(typeof window !== 'undefined' ? window : globalThis);
