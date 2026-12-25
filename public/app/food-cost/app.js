/* Food cost SOS Cucina · interfaccia. I calcoli stanno in calc.js. I dati stanno solo nel browser (localStorage). */
(function () {
'use strict';
const { INB, ALLERGENI, AVVISO_ALLERGENI, MAX_LIVELLI, unitario, erroreIngrediente, converti, motore, vecchia, testoAllergeni, motivoAllergeni, colore, riepilogo, vendite, prezzoPer, prezzoVecchio } = FC;
const VERSIONE = 'Versione di prova 0.14 del 25/12/2026';
const $ = i => document.getElementById(i), K = 'soscucina-foodcost-v1', KB = K + '-bozza';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oggi = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
const dt = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? s.split('-').reverse().join('/') : '';
// accetta 1,50 · 1.50 · 1.234,50; testo non valido = NaN
// «1.500» e «12.500» sono migliaia (in Italia il punto separa le migliaia); «0.500» e «1.5» restano decimali
const num = s => { s = String(s ?? '').trim().replace(/[€%\s]/g, ''); if (!s) return NaN; const iv = s.lastIndexOf(','), ip = s.lastIndexOf('.'); if (iv >= 0 && ip > iv) { if (!/^\d{1,3}(,\d{3})+\.\d*$/.test(s)) return NaN; s = s.replace(/,/g, ''); } else if (iv >= 0) s = s.replace(/\./g, '').replace(',', '.'); else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN; };
const it = (n, min = 2, max = 2) => n.toLocaleString('it-IT', { minimumFractionDigits: min, maximumFractionDigits: max });
const campo = n => n == null || isNaN(n) ? '' : String(n).replace('.', ',');
const eur = n => n == null || !isFinite(n) ? '–' : it(n, 2, n > 0 && n < .1 ? 3 : 2) + ' €';
const pct = n => n == null || !isFinite(n) ? '–' : it(n) + '%';
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const min = s => String(s || '').trim().toLocaleLowerCase('it');
const uguale = (a, b) => min(a) === min(b);
const perNome = (a, b) => a.nome.localeCompare(b.nome, 'it');
const FAM = { g: { un: ['kg', 'g'], piccole: ['g', 'kg'], base: 1000, nome: 'kg', et: 'kg' }, ml: { un: ['l', 'cl', 'ml'], piccole: ['ml', 'cl', 'l'], base: 1000, nome: 'litro', et: 'l' }, pz: { un: ['pz'], piccole: ['pz'], base: 1, nome: 'pezzo', et: 'pz' } };
const eurUn = (perBase, fam) => { const n = perBase * FAM[fam].base; return it(n, 2, n < .1 ? 4 : 2) + ' €/' + FAM[fam].et; };
const qb = (b, fam) => fam === 'pz' ? it(b, 0, 2) + ' pz' : b >= 1000 ? it(b / 1000, 0, 3) + (fam === 'g' ? ' kg' : ' l') : it(b, 0, b < 10 ? 2 : 1) + (fam === 'g' ? ' g' : ' ml');
const qr = (q, un) => q > 0 ? it(q, 0, 3) + ' ' + esc(un) : 'quantità da scrivere';
const plur = (n, uno, molti) => n + ' ' + (n === 1 ? uno : molti);
// tipologie merceologiche: servono solo a ordinare l'elenco degli ingredienti
const TIPI = ['Ortofrutta', 'Carne', 'Salumi', 'Pesce', 'Latticini e uova', 'Pasta, riso e farine', 'Conserve e scatolame', 'Oli, aceti e condimenti', 'Spezie ed erbe', 'Surgelati', 'Pane e prodotti da forno', 'Dolci e pasticceria', 'Bevande', 'Vini e alcolici', 'Altro'];

/* ---------- stato ---------- */
function migra(x) {
  // i dati possono arrivare da un file di ripristino: si tengono solo le voci ben fatte e i valori del tipo giusto
  const voci = (L, ok) => (Array.isArray(L) ? L : []).filter(o => o && typeof o === 'object' && typeof o.nome === 'string' && o.nome.trim() && (!ok || ok(o)));
  const UN = ['kg', 'g', 'l', 'ml', 'pz'], FA = ['g', 'ml', 'pz'];
  x.v = 2;
  x.ing = voci(x.ing, i => FA.includes(i.fam));
  x.forn = voci(x.forn); x.ric = voci(x.ric); x.menu = voci(x.menu);
  x.imp = Object.assign({ target: 30, toll: 5, iva: 10, varie: 5 }, x.imp);
  for (const k of ['target', 'toll', 'iva', 'varie']) x.imp[k] = +x.imp[k] >= 0 ? +x.imp[k] : { target: 30, toll: 5, iva: 10, varie: 5 }[k];
  x.meta = Object.assign({ backup: null, mod: 0, inizio: oggi(), visto: false }, x.meta);
  x.meta.mod = +x.meta.mod || 0;
  x.meta.periodo = typeof x.meta.periodo === 'string' ? x.meta.periodo.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  if (!/^\d{4}-\d\d-\d\d/.test(x.meta.backup || '')) x.meta.backup = null;
  for (const i of x.ing) {
    i.id = String(i.id || nid());
    if (!i.acq || typeof i.acq !== 'object') i.acq = { modo: 'unit', prezzo: 0 };
    if (!INB[i.acq.un]) i.acq.un = i.fam === 'pz' ? 'pz' : i.fam === 'ml' ? 'l' : 'kg';
    i.storico = (Array.isArray(i.storico) ? i.storico : []).filter(h => h && typeof h === 'object' && h.acq && typeof h.acq === 'object'); for (const h of i.storico) if (!FAM[h.fam]) h.fam = i.fam;
    if (i.dens === undefined) { i.dens = i.fam === 'ml' && i.extra > 0 ? i.extra : null; i.pesoPz = i.fam === 'pz' && i.extra > 0 ? i.extra : null; delete i.extra; }
    if (!i.all || !i.all.stato) i.all = { stato: 'nc' };
    i.cat = typeof i.cat === 'string' ? i.cat.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
    delete i.allergeni; i.storico = i.storico || [];
  }
  for (const r of x.ric) { r.id = String(r.id || nid()); r.righe = (Array.isArray(r.righe) ? r.righe : []).filter(y => y && typeof y === 'object'); for (const y of r.righe) { y.id = String(y.id || nid()); y.un = String(y.un || ''); if (y.ref != null) y.ref = String(y.ref); } if (r.tipo !== 'sub') r.tipo = 'piatto'; r.vendute = r.tipo === 'piatto' && r.vendute != null && r.vendute !== '' && +r.vendute >= 0 && isFinite(+r.vendute) ? Math.min(Math.round(+r.vendute), 1e6) : null; if (r.resa && !UN.includes(r.resa.un)) r.resa.un = 'kg'; }
  for (const m of x.menu) { m.id = String(m.id || nid()); m.piatti = [...new Set((Array.isArray(m.piatti) ? m.piatti : []).map(String))]; }
  return x;
}
let S = migra({}), salvaOk = true, M, illeggibile = false;
// se i dati salvati non si leggono, se ne tiene una copia a parte prima che il primo salvataggio li sostituisca
{ let raw = null;
  try { raw = localStorage.getItem(K); if (raw) { const x = JSON.parse(raw); if (!(x && Array.isArray(x.ing) && Array.isArray(x.forn))) throw 0; S = migra(x); } }
  catch (e) { illeggibile = !!raw; S = migra({}); if (raw) try { localStorage.setItem(K + '-illeggibile', raw); } catch (_) { salvaOk = false; } } }
function salva(conta) {
  if (conta !== false) { S.meta.mod = (S.meta.mod || 0) + 1; $('tst').hidden = true; } // un «Annulla» vecchio non deve cancellare il lavoro fatto dopo
  try { localStorage.setItem(K, JSON.stringify(S)); salvaOk = true; } catch (e) { salvaOk = false; }
  M = motore(S);
  $('noSalva').hidden = salvaOk;
}
const ing = id => S.ing.find(i => i.id === id), ric = id => S.ric.find(r => r.id === id);
const TUTTI = '*'; // menu finto: tutti i piatti, per il quadro generale della home
const menu = id => id === TUTTI ? { id: TUTTI, nome: 'Tutti i piatti', finto: true, piatti: S.ric.filter(r => r.tipo === 'piatto').sort(perNome).map(r => r.id) } : S.menu.find(m => m.id === id);
const nf = id => S.forn.find(f => f.id === id)?.nome || '';
// le tipologie tra cui scegliere: quelle fisse, poi quelle aggiunte a mano, «Altro» in fondo
const tipi = () => [...TIPI.slice(0, -1), ...[...new Set(S.ing.map(i => i.cat).filter(c => c && !TIPI.includes(c)))].sort((a, b) => a.localeCompare(b, 'it')), 'Altro'];
const tipoGiusto = t => { t = String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 40); return !t ? '' : tipi().find(x => uguale(x, t)) || t[0].toLocaleUpperCase('it') + t.slice(1); };
const foto = () => JSON.stringify(S);
const torna = f => { chiudiTutti(); viaBozza(); S = migra(JSON.parse(f)); salva(false); disegna(); };

/* ---------- piccoli strumenti ---------- */
let tT;
// con una finestra aperta il messaggio va dentro la finestra, altrimenti resta sotto e non si vede
const casaToast = () => { const e = $('tst'), d = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (e.parentNode !== d) d.appendChild(e); };
new MutationObserver(casaToast).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
// campo sbagliato: bordo rosso finché non lo si corregge (il messaggio può essere lontano dal campo)
function sbagliato(el) { if (!el || !el.setAttribute || el.type === 'radio') return; el.setAttribute('aria-invalid', 'true'); el.addEventListener('input', () => el.removeAttribute('aria-invalid'), { once: true }); }
const viaSbagli = f => f.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
function toast(t, f) { casaToast(); const e = $('tst'), b = e.querySelector('button'); e.querySelector('span').textContent = t; b.hidden = !f; b.onclick = () => { f(); e.hidden = true; }; e.hidden = false; clearTimeout(tT); tT = setTimeout(() => e.hidden = true, f ? 20000 : Math.min(10000, 3500 + 60 * String(t).length)); }
// conferma: html già sicuro; azioni = [{t, pri, via, f}]
function chiedi(titolo, html, azioni) {
  $('tSi').textContent = titolo; $('pSi').innerHTML = html;
  const box = $('azSi'); box.innerHTML = '<button type="button" data-chiudi>Annulla</button>';
  for (const a of azioni) { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.t; if (a.pri) b.className = 'pri'; if (a.via) b.className = 'via'; b.onclick = () => { $('dSi').close(); a.f(); }; box.appendChild(b); }
  $('dSi').showModal();
}
const radio = n => document.querySelector(`input[name=${n}]:checked`)?.value;
const metti = (n, v) => { const e = document.querySelector(`input[name=${n}][value="${v}"]`); if (e) e.checked = true; };
function scarica(blob, nome) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const scartoDi = i => i.fam === 'pz' ? 0 : i.scarto || 0; // a pezzi lo scarto non si conta
const mostra = (i, scarto) => { const n = unitario(i.acq) * FAM[i.fam].base / (scarto ? 1 - scartoDi(i) / 100 : 1); return it(n, 2, n < .1 ? 4 : 2) + ' €/' + FAM[i.fam].et; };
const conf = i => { const a = i.acq; if (a.modo === 'unit') return 'prezzo diretto'; const c = a.un === 'pz' ? it(a.pezzi, 0, 3) + ' pz' : (a.pezzi !== 1 ? it(a.pezzi, 0, 3) + ' × ' : '') + it(a.cont, 0, 3) + ' ' + a.un; return c + ' a ' + it(a.prezzo) + ' €'; };

/* ---------- navigazione ---------- */
const VISTE = ['home', 'ric', 'det', 'ing', 'menu', 'mdet', 'dati'];
let vista = 'home', curR = null, curM = null, daHome = false, ordM = 'menu';
function vai(v, id, senzaStoria) {
  salvaProc();
  vista = v; if (v === 'det') curR = id; if (v === 'mdet') curM = id;
  if (!senzaStoria) { try { history.pushState({ v, id }, ''); } catch (e) { /* in alcune anteprime non si può */ } }
  disegna(); scrollTo(0, 0);
  if (v === 'det' || v === 'mdet') { const h = $('v-' + vista).querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
addEventListener('popstate', e => { const s = e.state || { v: 'home' }; document.querySelectorAll('dialog[open]').forEach(d => d.close()); vai(s.v, s.id, true); });
function disegna() {
  if (vista === 'det' && !ric(curR)) vista = 'ric';
  if (vista === 'mdet' && !menu(curM)) vista = 'menu';
  const tab = vista === 'det' ? 'ric' : vista === 'mdet' ? (daHome ? 'home' : 'menu') : vista;
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  for (const v of VISTE) $('v-' + v).hidden = v !== vista;
  const n = S.ric.length, m = S.ing.length;
  $('conta').textContent = (n || m) ? plur(n, 'ricetta', 'ricette') + ' · ' + plur(m, 'ingrediente', 'ingredienti') : 'Versione di prova · SOS Cucina';
  ({ home: vHome, ric: vRic, det: vDet, ing: vIng, menu: vMenu, mdet: vMdet, dati: vDati })[vista]();
}

/* ---------- schede negli elenchi ---------- */
function cardRic(r) {
  const c = M.ricetta(r.id), a = M.allergeni(r.id), sub = r.tipo === 'sub';
  const p = !c.ok ? '–' : sub ? eurUn(c.costoUnita, c.fam) : eur(c.costoPorzione);
  const s1 = !c.ok ? `<small class="ko">Incompleta: ${esc(c.errori[0])}</small>` : sub ? '<small>Prep base</small>' : c.fc != null ? `<small>${pallino(c.colore)}Food cost ${pct(c.fc)}</small>` : '<small>Prezzo in menu da scrivere</small>';
  const s2 = sub ? '' : c.ok ? 'a porzione' : '';
  const s3 = motivoAllergeni(a) ? '<small class="ar tutta">Allergeni incompleti</small>' : '';
  return `<li><button type="button" data-r="${esc(r.id)}"><b>${esc(r.nome)}</b><span class="p">${p}</span>${s1}<small class="d">${s2}</small>${s3}</button></li>`;
}
const statoAll = i => { const a = i.all || { stato: 'nc' }; return a.stato === 'nc' ? '<small class="ar tutta">Allergeni da compilare</small>' : vecchia(a.data) ? '<small class="ar tutta">Allergeni da riverificare: più di 12 mesi</small>' : ''; };
// prezzi vecchi: dopo 90 giorni si avvisa (non è un errore: è un invito a guardare l'ultima fattura)
const GIORNI_PREZZO = 90, pVecchio = i => prezzoVecchio(i.data, GIORNI_PREZZO, oggi());
function cardIng(i) {
  const e = erroreIngrediente(i);
  return `<li><button type="button" data-i="${esc(i.id)}"><b>${esc(i.nome)}</b><span class="p">${e ? '–' : mostra(i)}</span><small>${e ? '<span class="ko">' + esc(e) + '</span>' : esc(conf(i)) + (i.forn ? ', ' + esc(nf(i.forn)) : '')}</small><small class="d">${!e && scartoDi(i) ? 'pulito ' + mostra(i, 1) : ''}</small>${statoAll(i)}${!e && pVecchio(i) ? `<small class="ar tutta">Prezzo del ${dt(i.data)}: più di ${GIORNI_PREZZO} giorni fa</small>` : ''}</button></li>`;
}

/* ---------- Home ---------- */
const giorniDa = d => Math.round((new Date(oggi() + 'T00:00:00Z') - new Date(String(d).slice(0, 10) + 'T00:00:00Z')) / 864e5);
function serveBackup() {
  const m = S.meta;
  if (!S.ing.length && !S.ric.length) return null;
  if (!m.backup) return (m.mod >= 20 || giorniDa(m.inizio) >= 7) ? 'Non hai ancora una copia di sicurezza.' : null;
  if (m.mod > 0 && giorniDa(m.backup) >= 7) return 'L\'ultima copia di sicurezza è del ' + dt(m.backup) + '.';
  if (m.mod >= 20) return 'Hai fatto molte modifiche dopo l\'ultima copia di sicurezza (' + dt(m.backup) + ').';
  return null;
}
let daSist = '';
async function copia(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* si prova il modo vecchio */ }
  try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; (document.querySelector('dialog[open]') || document.body).appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; }
}
function vHome() {
  const q = min($('qh').value); let h = '';
  if (q) {
    const R = S.ric.filter(r => min(r.nome).includes(q)).sort(perNome), I = S.ing.filter(i => min(i.nome + ' ' + nf(i.forn)).includes(q)).sort(perNome);
    if (R.length) h += `<h3 style="margin:4px 0 8px">Ricette</h3><ul class="lista" style="margin-bottom:16px">${R.map(cardRic).join('')}</ul>`;
    if (I.length) h += `<h3 style="margin:4px 0 8px">Ingredienti</h3><ul class="lista">${I.map(cardIng).join('')}</ul>`;
    if (!h) h = `<div class="vuoto"><p>Niente con «${esc($('qh').value.trim())}».</p><button class="pri" data-az="nuovaRic">Crea la ricetta</button><button data-az="nuovoIng">Crea l'ingrediente</button></div>`;
    $('homeCorpo').innerHTML = h; return;
  }
  if (!S.meta.visto) h += `<div class="card"><h3>Prima di cominciare</h3><p>Questa è una <b>versione di prova</b>: controlla i numeri prima di usarli per prezzi, menu o acquisti.</p><p>I dati restano <b>solo su questo dispositivo</b>: SOS Cucina non li riceve. Fai ogni tanto una copia di sicurezza dalla sezione «Dati».</p><p>Gli allergeni sono quelli che inserisci tu leggendo le etichette: l'app non li verifica.</p><button class="pri" data-az="visto">Ho capito</button></div>`;
  const b = serveBackup();
  if (b) h += `<div class="avv ar"><b>${esc(b)}</b> Se perdi il telefono o cancelli i dati del browser, senza copia si perde tutto.<div class="az" style="margin-top:10px"><button data-az="backup">Salva una copia adesso</button></div></div>`;
  if (!S.ing.length && !S.ric.length) {
    h += `<div class="vuoto"><h2>Comincia da un piatto</h2><p>Scrivi nome e porzioni, poi aggiungi gli ingredienti uno alla volta: quelli che mancano li crei mentre scrivi. Il costo si vede subito.</p><button class="pri" data-az="nuovaRic">Prima ricetta</button><button data-az="esempio">Carica un esempio inventato</button></div>`;
  } else {
    // riepilogo: quadro generale, poi un riquadro per ogni menu; toccandoli si apre l'elenco dei piatti con food cost e margine
    const piatti = S.ric.filter(r => r.tipo === 'piatto'), g = statMenu(menu(TUTTI));
    h += '<div class="card"><h3>Quadro generale</h3>';
    if (!piatti.length) h += '<p>Qui vedrai food cost e margine appena c\'è un piatto con il prezzo in menu.</p>';
    else h += `<div class="num">${box('Food cost medio dei piatti', g.medio != null ? pct(g.medio) : '–')}${box('Margine medio a porzione', eur(g.margine))}${box('Piatti', piatti.length)}${box('Menu', S.menu.length)}</div>${barra(g)}${fasce(g)}<p class="nota">Media semplice su ${g.conPrezzo} di ${plur(piatti.length, 'piatto', 'piatti')}: contano solo quelli completi e con prezzo in menu. Non tiene conto di quanto vendi di ciascuno. Il margine è ciò che resta dopo gli ingredienti: non è il guadagno.</p><button type="button" data-m="${TUTTI}" style="width:100%;margin-top:12px">Vedi tutti i piatti</button>`;
    h += '</div>' + cardVend(g.V, g.conPrezzo, '');
    if (piatti.length) {
      const L = [...S.menu].sort(perNome), fuori = piatti.filter(p => !S.menu.some(m => m.piatti.includes(p.id))).length;
      h += '<h3 style="margin:4px 0 8px">I tuoi menu</h3>';
      if (L.length) h += `<ul class="lista" style="margin-bottom:14px">${L.map(cardMenu).join('')}</ul>` + (fuori ? `<p class="nota" style="margin:-6px 0 14px">${fuori === 1 ? 'Un piatto non è in nessun menu: lo' : fuori + ' piatti non sono in nessun menu: li'} trovi in «Vedi tutti i piatti».</p>` : '');
      else h += '<div class="card"><p>Raggruppa i piatti in un menu (pranzo, cena, dolci) per vedere food cost e margine di ciascuno.</p><button type="button" class="pri" data-az="nuovoMenu">Nuovo menu</button></div>';
    }
    const P = [];
    for (const r of [...S.ric].sort(perNome)) {
      const c = M.ricetta(r.id), a = M.allergeni(r.id);
      if (!c.ok) P.push([r, 'Incompleta: ' + c.errori[0], 'ko']);
      else if (r.tipo === 'piatto' && c.colore === 'rosso') P.push([r, 'Food cost ' + pct(c.fc) + ': sopra il ' + it(M.imp.target + M.imp.toll, 0, 1) + '%', 'ko']);
      if (motivoAllergeni(a)) P.push([r, 'Allergeni incompleti: ' + (a.mancanti.size ? plur(a.mancanti.size, 'ingrediente', 'ingredienti') + ' da compilare' : a.senzaRighe.size ? 'una prep base è senza ingredienti' : 'una riga da sistemare'), 'ar']);
    }
    const nc = S.ing.filter(i => (i.all || {}).stato === 'nc' || !i.all).length, vec = S.ing.filter(i => i.all && i.all.stato !== 'nc' && vecchia(i.all.data)).length, pv = S.ing.filter(i => !erroreIngrediente(i) && pVecchio(i)).length;
    // lo stesso elenco, in parole, da copiare e mandare a chi deve portare i dati che mancano
    const senzaP = S.ing.filter(i => erroreIngrediente(i)).sort(perNome), nomi = L => L.map(i => '- ' + i.nome).join('\n');
    const Pd = P.filter(([, t]) => !t.startsWith('Food cost ')); // i food cost alti non sono dati che mancano: nell'elenco da mandare non entrano
    daSist = [Pd.length ? 'RICETTE\n' + Pd.map(([r, t]) => '- ' + r.nome + ': ' + t).join('\n') : '', senzaP.length ? 'INGREDIENTI SENZA PREZZO O INCOMPLETI\n' + senzaP.map(i => '- ' + i.nome + ': ' + erroreIngrediente(i)).join('\n') : '',
      nc ? 'ALLERGENI DA COMPILARE (leggere l\'etichetta)\n' + nomi(S.ing.filter(i => (i.all || {}).stato === 'nc' || !i.all).sort(perNome)) : '', vec ? 'ALLERGENI VERIFICATI PIÙ DI 12 MESI FA\n' + nomi(S.ing.filter(i => i.all && i.all.stato !== 'nc' && vecchia(i.all.data)).sort(perNome)) : '',
      pv ? 'PREZZI SCRITTI PIÙ DI ' + GIORNI_PREZZO + ' GIORNI FA\n' + S.ing.filter(i => !erroreIngrediente(i) && pVecchio(i)).sort(perNome).map(i => '- ' + i.nome + ': del ' + dt(i.data)).join('\n') : ''].filter(Boolean).join('\n\n');
    h += '<div class="card"><h3>Da sistemare</h3>';
    if (!P.length && !nc && !vec && !pv) h += '<p>Niente da sistemare: tutte le ricette hanno costi e allergeni completi.</p>';
    else {
      h += '<ul class="righe">' + P.slice(0, 12).map(([r, t, k]) => `<li><button type="button" data-r="${esc(r.id)}"><b>${esc(r.nome)}</b><small class="${k}">${esc(t)}</small></button></li>`).join('');
      if (P.length > 12) h += `<li class="nota" style="padding:8px 0">e altre ${P.length - 12}: le trovi in Ricette.</li>`;
      if (nc) h += `<li><button type="button" data-v="ing"><b>Ingredienti</b><small class="ar">${plur(nc, 'ingrediente ha', 'ingredienti hanno')} gli allergeni da compilare</small></button></li>`;
      if (vec) h += `<li><button type="button" data-v="ing"><b>Ingredienti</b><small class="ar">${plur(vec, 'ingrediente ha', 'ingredienti hanno')} gli allergeni verificati più di 12 mesi fa</small></button></li>`;
      if (pv) h += `<li><button type="button" data-az="prezzi"><b>Prezzi</b><small class="ar">${plur(pv, 'ingrediente ha', 'ingredienti hanno')} il prezzo scritto più di ${GIORNI_PREZZO} giorni fa: da aggiornare o confermare</small></button></li>`;
      h += '</ul><div class="az" style="margin-top:12px"><button type="button" data-az="copiaElenco">Copia l\'elenco</button></div><p class="nota">Copia l\'elenco in parole, senza costi né margini, da mandare a chi deve portare i dati che mancano.</p>';
    }
    h += '</div>';
  }
  h += '<p class="nota">I dati stanno solo su questo dispositivo e in questo browser. Prezzi di acquisto sempre IVA esclusa.</p>';
  $('homeCorpo').innerHTML = h;
}

/* ---------- Ricette ---------- */
function vRic() {
  const q = min($('qr').value), f = radio('filtro') || '';
  const L = S.ric.filter(r => (!f || r.tipo === f) && (!q || min(r.nome).includes(q))).sort(perNome);
  $('lRic').innerHTML = L.map(cardRic).join('');
  $('vRic').innerHTML = L.length ? '' : S.ric.length ? `<div class="vuoto"><p>Nessuna ricetta qui${q ? ' con «' + esc($('qr').value.trim()) + '»' : ''}.</p><button class="pri" data-az="nuovaRic">Nuova ricetta</button></div>`
    : `<div class="vuoto"><h2>Nessuna ricetta</h2><p>Un piatto è quello che vendi. Una prep base è una base che usi in più piatti: salsa, fondo, impasto.</p><button class="pri" data-az="nuovaRic">Prima ricetta</button></div>`;
}
const STATO = { verde: 'entro il target', giallo: 'al limite', rosso: 'sopra soglia' };
const pallino = k => `<i class="sem ${k}"></i><span class="vh">${STATO[k] || ''}: </span>`;
const box = (t, v) => `<div><span>${t}</span><b>${v}</b></div>`;
function vDet() {
  const r = ric(curR), sub = r.tipo === 'sub', u = (r.resa && r.resa.un) || 'kg';
  const campi = sub
    ? `<div class="due"><div><label for="c-resaq">Quanta ne esce</label><input id="c-resaq" data-c="resaq" inputmode="decimal" autocomplete="off" value="${campo(r.resa && r.resa.q)}"></div>
       <div><label for="c-resaun">Unità</label><select id="c-resaun" data-c="resaun">${['kg', 'g', 'l', 'ml', 'pz'].map(x => `<option${x === u ? ' selected' : ''}>${x}</option>`).join('')}</select></div></div>
       <p class="aiuto">È la resa totale: pesala a fine cottura. Gli extra (sale, olio) non si aggiungono qui, si contano una volta sola nel piatto.</p>
       <div style="margin-top:12px"><label for="c-dens">Peso di 1 litro, in kg <i>(solo se la usi sia a peso sia a volume)</i></label><input id="c-dens" data-c="dens" inputmode="decimal" autocomplete="off" value="${campo(r.dens)}"></div>`
    : `<div class="due"><div><label for="c-porzioni">Porzioni</label><input id="c-porzioni" data-c="porzioni" inputmode="decimal" autocomplete="off" value="${campo(r.porzioni)}"></div>
       <div><label for="c-prezzo">Prezzo in menu, € <i>(IVA inclusa)</i></label><input id="c-prezzo" data-c="prezzo" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${campo(r.prezzo)}"></div></div>
       <div class="due" style="margin-top:12px"><div><label for="c-iva">IVA %</label><input id="c-iva" data-c="iva" inputmode="decimal" autocomplete="off" placeholder="${campo(S.imp.iva)}" value="${campo(r.iva)}"></div>
       <div><label for="c-varie">Extra % <i>(sale, olio di cottura, piccole aggiunte; 0 se lo rivendi com'è)</i></label><input id="c-varie" data-c="varie" inputmode="decimal" autocomplete="off" placeholder="${campo(S.imp.varie)}" value="${campo(r.varie)}"></div></div>
       <div style="margin-top:12px"><label for="c-pesoCotto">Peso cotto di una porzione, in g <i>(facoltativo)</i></label><input id="c-pesoCotto" data-c="pesoCotto" inputmode="decimal" autocomplete="off" value="${campo(r.pesoCotto)}"><p class="aiuto">È un promemoria per chi impiatta: il costo si calcola sulle quantità scritte negli ingredienti, non su questo peso.</p></div>
       <div style="margin-top:12px"><label for="c-vendute">Porzioni vendute <i>(facoltativo)</i></label><input id="c-vendute" data-c="vendute" inputmode="numeric" autocomplete="off" value="${campo(r.vendute)}"><p class="aiuto">In un periodo a tua scelta, lo stesso per tutti i piatti (una settimana, un mese): serve per il food cost sulle vendite, nella Home e nei menu.</p></div>`;
  $('v-det').innerHTML = `<button type="button" class="indietro" data-v="ric">‹ Ricette</button>
    <div class="tit"><h2>${esc(r.nome)}</h2><button type="button" data-az="modRic">Modifica</button></div>
    <p class="nota" style="margin:0 0 12px">${sub ? 'Prep base: una base che usi dentro altre ricette' : 'Piatto'}</p>
    <div class="card"><div class="num" id="detRis"></div><div id="detErr"></div></div>
    <div class="card"><h3>Ingredienti</h3><ul class="righe" id="detRighe"></ul><button type="button" class="pri" data-az="riga" style="width:100%">+ Aggiungi una riga</button></div>
    <div class="card"><h3>${sub ? 'Resa' : 'Porzioni e prezzo'}</h3>${campi}</div>
    ${sub ? '' : `<div class="card"><h3>Che prezzo per quale food cost</h3><label for="fcVoluto">Food cost che vuoi, %</label><input id="fcVoluto" inputmode="decimal" autocomplete="off" value="${campo(S.imp.target)}"><p class="nota" id="fcRis" aria-live="polite"></p></div>`}
    <div class="card"><h3>Allergeni</h3><div id="detAll"></div></div>
    <div class="card"><h3>Procedimento</h3><textarea id="detProc" aria-label="Procedimento" rows="5" placeholder="Passaggi, tempi, note per chi la prepara">${esc(r.proc || '')}</textarea></div>
    <div id="detUsi"></div>
    <div class="az"><button type="button" data-az="stampaRic">Stampa con i costi</button><button type="button" data-az="stampaCucina">Scheda per la cucina</button><button type="button" data-az="scala">Scala le dosi</button><button type="button" data-az="duplica">Duplica</button><button type="button" class="via" data-az="viaRic">Elimina</button></div>`;
  aggDet();
}
function htmlAll(a) {
  if (a.vuota && !a.rotta && !a.senzaRighe.size) return '<p><b>Allergeni non compilati:</b> aggiungi gli ingredienti.</p>';
  let h = '';
  if (!a.completa) h += `<p class="avv ar"><b>Allergeni incompleti:</b> ${esc(motivoAllergeni(a))}.</p>`;
  const L = ALLERGENI.filter(d => a.presenti.has(d.c));
  if (L.length) h += '<ul style="margin:0 0 8px;padding-left:20px">' + L.map(d => { const p = a.presenti.get(d.c), t = [...p.tipi]; return `<li><b>${esc(d.n)}</b>${t.length ? ' (' + t.map(esc).join(', ') + ')' : ''}<br><small style="color:var(--soft)">da: ${[...p.da].map(esc).join(', ')}</small></li>`; }).join('') + '</ul>';
  else h += `<p>${a.completa ? 'Nessuno dei 14 allergeni negli ingredienti, secondo quello che hai dichiarato tu.' : '<b>Allergeni non compilati.</b> Finora non ne risulta nessuno, ma mancano dei dati: non vuol dire «nessuno».'}</p>`;
  if (a.nessuno.size) h += `<p class="nota">Dichiarati da te «nessuno dei 14»: ${[...a.nessuno].map(esc).join(', ')}.</p>`;
  if (a.vecchi.size) h += `<p class="nota"><span class="ar">Verifica più vecchia di 12 mesi:</span> ${[...a.vecchi].map(esc).join(', ')}.</p>`;
  return h + `<p class="nota">${esc(AVVISO_ALLERGENI)}</p>`;
}
function aggDet() {
  const r = ric(curR); if (!r || vista !== 'det') return;
  const c = M.ricetta(r.id), a = M.allergeni(r.id), sub = r.tipo === 'sub';
  $('detRis').innerHTML = sub
    ? box('Costo totale', eur(c.totale)) + box('Costo al ' + FAM[c.fam || 'g'].nome, c.costoUnita != null ? eurUn(c.costoUnita, c.fam) : '–') + box('Resa', c.resaBase ? qb(c.resaBase, c.fam) : '–')
    : box('Costo a porzione', eur(c.costoPorzione)) + box('Food cost', c.fc != null ? pallino(c.colore) + pct(c.fc) : '–') + box('Margine a porzione', eur(c.margine)) + box('Prezzo senza IVA', eur(c.netto));
  // resa poco credibile rispetto al peso degli ingredienti: si avvisa, non si blocca (soglie indicative)
  let avvResa = '';
  if (sub && c.ok && c.resaBase > 0 && c.fam !== 'pz') {
    const stessa = c.righe.filter(o => !o.err && o.famBase === c.fam), somma = stessa.reduce((t, o) => t + (o.base || 0), 0);
    if (somma > 0 && c.resaBase < somma * .2) avvResa = `La resa (${qb(c.resaBase, c.fam)}) è molto più bassa del peso degli ingredienti (${qb(somma, c.fam)}). Controlla numero e unità: per esempio 2 g al posto di 2 kg.`;
    else if (somma > 0 && stessa.length === c.righe.length && c.resaBase > somma * 3) avvResa = `La resa (${qb(c.resaBase, c.fam)}) è più del triplo del peso degli ingredienti (${qb(somma, c.fam)}). Se è giusta così (acqua assorbita o aggiunta), lascia pure.`;
  }
  $('detErr').innerHTML = (avvResa ? `<p class="avv ar" style="margin:12px 0 0"><b>Controlla la resa.</b> ${avvResa}</p>` : '') + (!c.ok ? `<p class="avv ar" style="margin:12px 0 0"><b>Ricetta incompleta:</b> ${esc(c.errori.join('; '))}. Finché manca qualcosa non mostro il costo, per non darti un numero sbagliato.</p>`
    : !sub && c.fc == null ? '<p class="nota">Scrivi il prezzo in menu per vedere food cost e margine.</p>'
    : !sub ? `<p class="nota"><b>Food cost</b>: quanta parte del prezzo senza IVA va in ingredienti. <b>Margine</b>: quello che resta dopo gli ingredienti, prima di personale, affitto ed energia. Non è il guadagno.</p><p class="nota">Il segno è un cerchio verde fino al ${it(M.imp.target, 0, 1)}%, un triangolo giallo fino al ${it(M.imp.target + M.imp.toll, 0, 1)}%, un quadrato rosso oltre: sono i valori che hai scelto tu in «Dati».</p>` : '');
  let h = r.righe.map((x, k) => {
    const o = c.righe[k] || {};
    const dopo = o.err ? ' · ' + esc(o.err) : (x.tipo === 'ing' && o.lordo > o.base + 1e-9 ? ' · da acquistare ' + qb(o.lordo, o.famBase) : '');
    return `<li><button type="button" data-riga="${esc(x.id)}"><b>${esc(o.nome || 'Voce eliminata')}${x.tipo === 'ric' ? ' <small style="font-weight:400">(prep base)</small>' : ''}</b><span class="p">${o.err ? '–' : eur(o.costo)}</span><small${o.err ? ' class="ko"' : ''}>${qr(x.q, x.un)}${dopo}</small></button></li>`;
  }).join('');
  if (!h) h = '<li class="nota" style="padding:4px 0 12px">Nessuna riga: aggiungi il primo ingrediente.</li>';
  else if (c.ok && !sub) { const varie = r.varie >= 0 && r.varie != null ? r.varie : M.imp.varie; h += `<li class="nota" style="padding:8px 0;margin:0">Ingredienti ${eur(c.totale)} · extra ${it(varie, 0, 2)}% · ${it(r.porzioni, 0, 2)} ${r.porzioni === 1 ? 'porzione' : 'porzioni'}</li>`; }
  $('detRighe').innerHTML = h;
  $('detAll').innerHTML = htmlAll(a);
  const U = sub ? M.usi('ric', r.id).sort(perNome) : [];
  $('detUsi').innerHTML = U.length ? `<div class="card"><h3>Dove si usa</h3><ul class="righe">${U.map(x => `<li><button type="button" data-r="${esc(x.id)}"><b>${esc(x.nome)}</b></button></li>`).join('')}</ul></div>` : '';
  aggPrezzo();
}
// il prezzo che dà il food cost scritto: un conto in più, non salva niente
function aggPrezzo() {
  const e = $('fcRis'), r = ric(curR); if (!e || !r) return;
  const c = M.ricetta(r.id), f = num($('fcVoluto').value), iva = r.iva != null && r.iva >= 0 ? r.iva : M.imp.iva, p = c.ok && f >= 1 ? prezzoPer(c.costoPorzione, f, iva) : null;
  e.innerHTML = !c.ok ? 'Completa la ricetta per fare il conto.' : !(c.costoPorzione > 0) ? 'Il costo a porzione è zero: non c\'è un conto da fare.' : !p ? 'Scrivi un food cost tra 1 e 100.'
    : `Con un costo a porzione di ${eur(c.costoPorzione)}, per un food cost del ${it(f, 0, 2)}% il prezzo in menu è <b>${eur(p.prezzo)}</b> IVA inclusa (${eur(p.netto)} senza IVA, con l'IVA al ${it(iva, 0, 2)}%). È un conto, non un consiglio: il prezzo lo decidi tu, guardando il locale e i clienti.`;
}
let tProc;
function salvaProc() { clearTimeout(tProc); const e = $('detProc'), r = ric(curR); if (e && r && vista === 'det' && (r.proc || '') !== e.value) { r.proc = e.value; salva(); } }

/* nuova ricetta / modifica nome e tipo */
let ricMod = null;
function formaRic(blocco) { const sub = radio('rtipo') === 'sub'; $('boxPorz').hidden = sub; $('boxResa').hidden = !sub; $('aiTipo').textContent = blocco || (sub ? 'Una base che usi in più piatti: salsa, fondo, impasto, crema.' : 'Quello che vendi: ha porzioni e prezzo in menu.'); }
function apriRic(id, nome) {
  const r = ricMod = id ? ric(id) : null;
  $('fRic').reset(); $('errR').hidden = true;
  $('tRic').textContent = r ? 'Modifica' : 'Nuova ricetta'; $('bRic').textContent = r ? 'Salva' : 'Crea e aggiungi le righe';
  $('rnome').value = r ? r.nome : (nome || ''); metti('rtipo', r ? r.tipo : 'piatto');
  $('rporz').value = r ? campo(r.porzioni) : ''; // vuoto apposta: con un «1» già scritto il costo della ricetta intera passava per costo a porzione
  if (r && r.resa) { $('rresa').value = campo(r.resa.q); $('rresaun').value = r.resa.un || 'kg'; }
  let blocco = '';
  if (r && r.tipo === 'sub' && M.usi('ric', r.id).length) blocco = 'È usata in altre ricette: resta una prep base.';
  if (r && r.tipo === 'piatto' && S.menu.some(m => m.piatti.includes(r.id))) blocco = 'È in un menu: resta un piatto.';
  document.querySelectorAll('input[name=rtipo]').forEach(x => x.disabled = !!blocco);
  $('fRic').dataset.blocco = blocco; formaRic(blocco);
  $('dRic').showModal(); if (!r) $('rnome').focus();
}
$('fRic').addEventListener('change', e => { if (e.target.name === 'rtipo') formaRic($('fRic').dataset.blocco); });
$('fRic').addEventListener('submit', e => {
  e.preventDefault();
  const nome = $('rnome').value.trim(), tipo = radio('rtipo'); let err = '', porz = null, resa = null;
  if (!nome) err = 'Scrivi il nome.';
  else if (S.ric.some(x => x !== ricMod && uguale(x.nome, nome))) err = '«' + nome + '» c\'è già: usa un altro nome.';
  if (tipo === 'piatto') { porz = num($('rporz').value); if (!err && !(porz > 0)) err = 'Scrivi per quante porzioni è la ricetta.'; }
  else { const t = $('rresa').value.trim(), q = t ? num(t) : null; if (!err && t && !(q > 0)) err = 'La resa non è valida: correggila o lasciala vuota.'; resa = { q, un: $('rresaun').value }; }
  $('errR').textContent = err; $('errR').hidden = !err; if (err) return;
  if (ricMod) {
    const prima = ricMod.tipo; Object.assign(ricMod, { nome, tipo });
    if (tipo === 'piatto') { ricMod.porzioni = porz; if (prima === 'sub' || ricMod.varie == null) ricMod.varie = S.imp.varie; if (ricMod.iva == null) ricMod.iva = S.imp.iva; }
    else { ricMod.resa = resa; ricMod.varie = 0; }
    salva(); $('dRic').close(); disegna(); toast('Salvato: ' + nome);
  } else {
    const r = { id: nid(), nome, tipo, porzioni: porz, resa, varie: tipo === 'piatto' ? S.imp.varie : 0, iva: S.imp.iva, prezzo: null, pesoCotto: null, dens: null, proc: '', righe: [], creata: oggi() };
    S.ric.push(r); salva(); $('dRic').close(); vai('det', r.id); apriRiga(null);
  }
});

/* righe: aggiungere in fretta */
let rg = { id: null, sc: null };
function apriRiga(rigaId) {
  const r = ric(curR); if (!r) return;
  rg = { id: rigaId, sc: null }; $('errRiga').hidden = true;
  if (rigaId) { const x = r.righe.find(y => y.id === rigaId); if (!x) return; $('tRiga').textContent = 'Modifica la riga'; scegli(x.tipo, x.ref, x); }
  else { $('tRiga').textContent = 'Aggiungi una riga'; mostraCerca(); }
  if (!$('dRiga').open) $('dRiga').showModal();
}
function mostraCerca() { rg.sc = null; $('rigaCerca').hidden = false; $('rigaQta').hidden = true; $('qriga').value = ''; listaRiga(); setTimeout(() => $('qriga').focus(), 40); }
function listaRiga() {
  const r = ric(curR), testo = $('qriga').value.trim(), q = min(testo);
  const I = S.ing.filter(i => !q || min(i.nome).includes(q)).sort(perNome).slice(0, q ? 40 : 15);
  const sopra = M.sopra(r.id);
  const B = S.ric.filter(s => s.tipo === 'sub' && s.id !== r.id && (!q || min(s.nome).includes(q))).sort(perNome);
  let h = I.map(i => `<li><button type="button" data-sc="ing:${esc(i.id)}"><b>${esc(i.nome)}</b><span class="p">${erroreIngrediente(i) ? '–' : mostra(i)}</span></button></li>`).join('');
  h += B.map(s => {
    const no = M.contiene(s.id, r.id) ? 'non si può: contiene questa ricetta' : sopra + 1 + M.livelli(s.id) > MAX_LIVELLI ? 'non si può: troppi livelli di prep base' : '';
    const c = M.ricetta(s.id);
    return `<li><button type="button" data-sc="ric:${esc(s.id)}"${no ? ' disabled' : ''}><b>${esc(s.nome)} <small style="font-weight:400">(prep base)</small></b><span class="p">${c.costoUnita != null ? eurUn(c.costoUnita, c.fam) : '–'}</span>${no ? '<small>' + no + '</small>' : ''}</button></li>`;
  }).join('');
  if (q && !S.ing.some(i => uguale(i.nome, testo))) h += `<li style="border:0;padding-top:10px"><button type="button" class="pri" data-az="alVolo" style="border-radius:10px;padding:0 14px;display:block;text-align:center;background:var(--oliva);color:#fff">+ Crea «${esc(testo)}» come nuovo ingrediente</button></li>`;
  if (!h) h = '<li class="nota" style="padding:6px 0">Non hai ancora ingredienti: scrivi il nome del primo e crealo qui.</li>';
  $('rigaLista').innerHTML = h;
}
function scegli(tipo, ref, x) {
  rg.sc = { tipo, ref }; let nome, un, info;
  if (tipo === 'ing') {
    const i = ing(ref); if (!i) { if (x) { nome = 'Voce eliminata'; un = [x.un]; info = 'Togli questa riga e aggiungi l\'ingrediente giusto.'; } else return mostraCerca(); }
    else {
      nome = i.nome; un = [...FAM[i.fam].piccole];
      if (i.fam === 'g' && i.dens > 0) un.push('ml', 'l'); if (i.fam === 'ml' && i.dens > 0) un.push('g', 'kg');
      if (i.fam === 'g' && i.pesoPz > 0) un.push('pz'); if (i.fam === 'pz' && i.pesoPz > 0) un.push('g', 'kg');
      info = erroreIngrediente(i) ? 'Ingrediente da completare: ' + erroreIngrediente(i) : mostra(i) + (scartoDi(i) ? ' · scarto ' + it(i.scarto, 0, 1) + '%' : '');
    }
  } else {
    const s = ric(ref), c = s && M.ricetta(ref);
    if (!s) { nome = 'Voce eliminata'; un = [x ? x.un : 'g']; info = 'Togli questa riga.'; }
    else { const f = c.fam || 'g'; nome = s.nome; un = [...FAM[f].piccole.filter(u => u !== 'cl')]; if (s.dens > 0 && f !== 'pz') un.push(...(f === 'g' ? ['ml', 'l'] : ['g', 'kg'])); info = 'Prep base' + (c.costoUnita != null ? ' · ' + eurUn(c.costoUnita, f) : ' · incompleta'); }
  }
  if (x && !un.includes(x.un)) un.push(x.un);
  $('rigaCerca').hidden = true; $('rigaQta').hidden = false; $('errRiga').hidden = true;
  $('rigaNome').textContent = nome; $('rigaInfo').textContent = info;
  $('rigaLab').innerHTML = tipo === 'ric' ? 'Quantità di prep base <i>(già pronta, come l\'hai pesata nella resa)</i>' : 'Quantità netta <i>(a crudo, già pulita)</i>';
  $('rigaUn').innerHTML = un.map(u => `<option>${esc(u)}</option>`).join('');
  $('rigaQ').value = x ? campo(x.q) : ''; if (x) $('rigaUn').value = x.un;
  $('rigaVia').hidden = !rg.id; $('rigaCambia').hidden = !!rg.id; $('rigaOk').textContent = rg.id ? 'Salva' : 'Aggiungi';
  costoRiga(); setTimeout(() => $('rigaQ').focus(), 40);
}
function costoRiga() {
  if (!rg.sc) return;
  const q = num($('rigaQ').value), un = $('rigaUn').value, { tipo, ref } = rg.sc; let costo = null, extra = '';
  if (q > 0) {
    if (tipo === 'ing') { const i = ing(ref); if (i && !erroreIngrediente(i)) { const b = converti(q, un, i.fam, i.dens, i.pesoPz); if (b != null) { const resa = 100 - scartoDi(i); costo = b * unitario(i.acq) * 100 / resa; if (scartoDi(i)) extra = 'Da acquistare, con lo scarto: ' + qb(b * 100 / resa, i.fam); } } }
    else { const c = M.ricetta(ref), s = ric(ref); if (s && c.ok) { const b = converti(q, un, c.fam, s.dens, null); if (b != null) costo = b * c.costoUnita; } }
  }
  $('rigaRis').innerHTML = costo != null ? `<b>${eur(costo)}</b>${extra || 'Costo di questa riga'}` : q > 0 ? 'Con questi dati non riesco a calcolare il costo: controlla prezzo e unità. Puoi salvare lo stesso, la riga resta da sistemare.' : tipo === 'ric' ? 'Scrivi quanta prep base usi, già pronta: cotta, se è una preparazione cotta.' : 'Scrivi la quantità netta: quella già pulita, che finisce nel piatto.';
}
$('qriga').addEventListener('input', listaRiga);
$('rigaQ').addEventListener('input', costoRiga); $('rigaUn').addEventListener('change', costoRiga);
$('fRiga').addEventListener('submit', e => {
  e.preventDefault(); if (!rg.sc) return;
  const r = ric(curR), q = num($('rigaQ').value), un = $('rigaUn').value;
  if (!(q > 0)) { $('errRiga').textContent = 'Scrivi la quantità, più alta di zero.'; $('errRiga').hidden = false; sbagliato($('rigaQ')); $('rigaQ').focus(); return; }
  if (rg.id) { Object.assign(r.righe.find(y => y.id === rg.id), { q, un }); salva(); $('dRiga').close(); aggDet(); toast('Riga salvata'); }
  else { r.righe.push({ id: nid(), tipo: rg.sc.tipo, ref: rg.sc.ref, q, un }); salva(); aggDet(); toast('Aggiunta: ' + $('rigaNome').textContent); mostraCerca(); }
});
$('rigaCambia').onclick = mostraCerca;
$('rigaVia').onclick = () => { const r = ric(curR), f = foto(); r.righe = r.righe.filter(y => y.id !== rg.id); salva(); $('dRiga').close(); aggDet(); toast('Riga tolta', () => torna(f)); };

/* ---------- Ingredienti e fornitori ---------- */
function vIng() {
  const forn = radio('sotto') === 'for'; $('boxIng').hidden = forn; $('boxFor').hidden = !forn;
  const q = min($('q').value), n = S.ing.length;
  const L = S.ing.filter(i => !q || min(i.nome + ' ' + nf(i.forn) + ' ' + (i.cat || '')).includes(q)).sort(perNome);
  // elenco in ordine alfabetico oppure diviso per tipologia: la scelta resta salvata
  const ord = ['az', 'cat'].includes(S.meta.ord) ? S.meta.ord : S.ing.some(i => i.cat) ? 'cat' : 'az'; metti('ord', ord); $('segOrd').hidden = !n; $('bPrezzi').hidden = !n;
  $('notaOrd').hidden = !(ord === 'cat' && n && !S.ing.some(i => i.cat));
  $('lIng').innerHTML = ord === 'az' ? L.map(cardIng).join('')
    : [...tipi(), ''].map(t => [t, L.filter(i => (i.cat || '') === t)]).filter(g => g[1].length).map(([t, V]) => `<li class="gruppo"><h3>${esc(t || 'Senza tipologia')} <small>${V.length}</small></h3></li>` + V.map(cardIng).join('')).join('');
  $('vIng').innerHTML = L.length ? '' : n ? `<div class="vuoto"><p>Nessun ingrediente con «${esc($('q').value.trim())}».</p><button class="pri" data-az="nuovoIng">Aggiungilo</button></div>` : `<div class="vuoto"><h2>Comincia dalla fattura</h2><p>Scrivi quanto paghi la confezione e cosa contiene: il prezzo al chilo, al litro o al pezzo lo calcola l'app.</p><button class="pri" data-az="nuovoIng">Primo ingrediente</button></div>`;
  const F = [...S.forn].sort(perNome);
  $('lFor').innerHTML = F.map(f => { const k = S.ing.filter(i => i.forn === f.id).length; return `<li><button type="button" data-f="${esc(f.id)}"><b>${esc(f.nome)}</b><span class="p">${k}</span><small>${esc((f.nota || '').slice(0, 70))}</small><small class="d">${k === 1 ? 'ingrediente' : 'ingredienti'}</small></button></li>`; }).join('');
  $('vFor').innerHTML = F.length ? '' : '<div class="vuoto"><h2>Nessun fornitore</h2><p>Compaiono qui da soli quando ne scrivi uno in un ingrediente.</p></div>';
  $('dl').innerHTML = F.map(f => `<option value="${esc(f.nome)}">`).join('');
}
// elenco dei 14 allergeni nel modulo
$('listaAll').innerHTML = ALLERGENI.map(d => `<label><input type="checkbox" data-all="${d.c}">${esc(d.n)}</label>` + (d.tipi ? `<div class="tipi" id="tipi-${d.c}" hidden><p>Quale? Segna tutti quelli scritti in etichetta.</p>${d.tipi.map(t => `<label><input type="checkbox" data-tipo="${d.c}" value="${esc(t)}">${esc(t)}</label>`).join('')}</div>` : '')).join('');
function formaAll() {
  const s = radio('ast'); $('listaAll').hidden = s !== 'si'; $('boxAllData').hidden = s === 'nc';
  for (const d of ALLERGENI) if (d.tipi) $('tipi-' + d.c).hidden = !document.querySelector(`[data-all="${d.c}"]`).checked;
  $('aiAll').textContent = s === 'nc' ? 'Finché resta così, le ricette che lo usano mostrano «allergeni incompleti».' : s === 'nessuno' ? 'Lo dichiari tu, dopo aver letto etichetta e scheda tecnica. Se cambi marca, ricontrolla. «Nessuno» non esclude le tracce: se l\'etichetta dice «può contenere», annotalo a parte.' : 'Segna quelli scritti in etichetta. Le tracce («può contenere») qui non si registrano: annotale a parte e dille a chi è allergico.';
  if (s !== 'nc' && !$('alldata').value) $('alldata').value = oggi();
}
function leggiAll() {
  const stato = radio('ast');
  if (stato === 'nc') return { all: { stato: 'nc' } };
  const data = $('alldata').value || oggi();
  if (data > oggi()) return { err: ['alldata', 'La data della verifica è nel futuro.'] };
  if (stato === 'nessuno') return { all: { stato: 'nessuno', data } };
  const lista = [...document.querySelectorAll('[data-all]:checked')].map(e => e.dataset.all), tipi = {};
  if (!lista.length) return { err: ['listaAll', 'Segna almeno un allergene, oppure scegli «Ho controllato: nessuno dei 14».'] };
  for (const d of ALLERGENI) if (d.tipi && lista.includes(d.c)) {
    tipi[d.c] = [...document.querySelectorAll(`[data-tipo="${d.c}"]:checked`)].map(e => e.value);
    if (!tipi[d.c].length) return { err: ['tipi-' + d.c, d.c === 'glutine' ? 'Scegli quale cereale con glutine.' : 'Scegli quale frutta a guscio.'] };
  }
  return { all: { stato: 'si', lista, tipi, data } };
}
function forma(tieniUn) { // adatta i campi a peso, volume, pezzi
  const f = radio('fam'), c = radio('modo') === 'conf', pz = f === 'pz', u = $('un').value;
  $('un').innerHTML = FAM[f].un.map(x => `<option>${x}</option>`).join(''); if (tieniUn && FAM[f].un.includes(u)) $('un').value = u;
  $('etU').textContent = $('lPrezzo').textContent = 'Prezzo al ' + FAM[f].nome; if (c) $('lPrezzo').textContent = 'Prezzo della confezione';
  $('boxConf').hidden = !c; $('boxCont').hidden = $('boxUn').hidden = pz;
  $('esConf').textContent = pz ? 'Es. vassoio da 30 uova: scrivi 30' : f === 'ml' ? 'Es. cartone da 6 bottiglie da 75 cl: 6, 75, cl' : 'Es. sacco da 25 kg: 1, 25, kg';
  $('boxDens').hidden = pz; $('boxScarto').hidden = pz; $('boxPeso').hidden = f === 'ml';
  $('aiExtra').textContent = f === 'g' ? 'Servono solo se in ricetta lo scrivi anche in litri o a pezzi (es. 1 cipolla).' : f === 'ml' ? 'Serve solo se in ricetta lo scrivi anche a peso.' : 'Serve solo se in ricetta lo scrivi anche a peso.';
  calcola();
}
function leggi() { // legge il modulo e dice il primo errore
  const fam = radio('fam'), modo = radio('modo'), pz = fam === 'pz', o = { nome: $('nome').value.trim(), fam, scarto: !pz && $('scarto').value.trim() ? num($('scarto').value) : 0, acq: { modo, prezzo: num($('prezzo').value), un: modo === 'unit' ? FAM[fam].un[0] : $('un').value } };
  if (modo === 'conf') { o.acq.pezzi = num($('pezzi').value); o.acq.cont = pz ? 1 : num($('cont').value); }
  o.cat = $('cat').value === '+' ? tipoGiusto($('catN').value) : $('cat').value;
  const d = $('dens').value.trim(), p = $('pesoPz').value.trim();
  o.dens = pz || !d ? null : num(d); o.pesoPz = fam === 'ml' || !p ? null : num(p);
  let err = null; const no = (id, t) => { err = err || [id, t]; };
  if (!(o.acq.prezzo > 0)) no('prezzo', 'Scrivi il prezzo, più alto di zero.');
  if (modo === 'conf') { if (!(o.acq.pezzi > 0)) no('pezzi', 'Scrivi quanti pezzi ci sono nella confezione.'); if (!(o.acq.cont > 0)) no('cont', 'Scrivi quanto contiene ogni pezzo.'); }
  if (!(o.scarto >= 0 && o.scarto <= 99)) no('scarto', 'Lo scarto va da 0 a 99.');
  if (o.dens !== null && !(o.dens > 0)) no('dens', 'Il peso di 1 litro non è valido: correggilo o lascialo vuoto.');
  if (o.pesoPz !== null && !(o.pesoPz > 0)) no('pesoPz', 'Il peso di 1 pezzo non è valido: correggilo o lascialo vuoto.');
  return { o, err };
}
function calcola() {
  const { o, err } = leggi();
  if (err && ['prezzo', 'pezzi', 'cont', 'scarto'].includes(err[0])) { $('ris').textContent = 'Compila prezzo e contenuto per vedere il prezzo al ' + FAM[o.fam].nome + '.'; return; }
  $('ris').innerHTML = `<b>${mostra(o)}</b>${o.scarto ? 'Sul pulito, tolto lo scarto: <strong>' + mostra(o, 1) + '</strong>' : 'Senza scarto'}`;
}
const CAMPI = ['nome', 'cat', 'catN', 'prezzo', 'pezzi', 'cont', 'un', 'scarto', 'dens', 'pesoPz', 'forn', 'data'];
const spunte = s => [...document.querySelectorAll(s)].filter(e => e.checked);
const bozza = () => { try { localStorage.setItem(KB, JSON.stringify({ id: cur?.id || null, fam: radio('fam'), modo: radio('modo'), c: Object.fromEntries(CAMPI.map(i => [i, $(i).value])), al: { ast: radio('ast'), lista: spunte('[data-all]').map(e => e.dataset.all), tipi: spunte('[data-tipo]').map(e => e.dataset.tipo + '|' + e.value), data: $('alldata').value } })); } catch (e) { /* niente */ } };
const viaBozza = () => { try { localStorage.removeItem(KB); } catch (e) { /* niente */ } };
const formaCat = () => { $('boxCatN').hidden = $('cat').value !== '+'; };
let cur = null, curF = null, ritorno = false;
function apri(id, nome, perRiga) {
  cur = ing(id) || null; ritorno = !!perRiga; const i = cur, a = i?.acq;
  $('fIng').reset(); viaSbagli($('fIng')); $('errI').hidden = true; $('tIng').textContent = i ? i.nome : 'Nuovo ingrediente'; $('elimina').hidden = !i;
  $('cat').innerHTML = '<option value="">Non indicata</option>' + tipi().map(t => `<option>${esc(t)}</option>`).join('') + '<option value="+">Nuova tipologia…</option>'; $('cat').value = i?.cat || ''; formaCat();
  metti('fam', i?.fam || 'g'); metti('modo', a?.modo || 'conf'); forma();
  $('nome').value = i?.nome || nome || ''; $('data').value = i?.data || oggi();
  if (i) { $('prezzo').value = a.prezzo > 0 ? campo(a.prezzo) : ''; $('scarto').value = campo(i.scarto); $('dens').value = campo(i.dens); $('pesoPz').value = campo(i.pesoPz); $('forn').value = nf(i.forn); if (a.modo === 'conf') { $('pezzi').value = campo(a.pezzi); $('cont').value = i.fam === 'pz' ? '' : campo(a.cont); $('un').value = a.un; } }
  const al = i?.all || { stato: 'nc' }; metti('ast', al.stato);
  document.querySelectorAll('[data-all]').forEach(e => e.checked = al.stato === 'si' && (al.lista || []).includes(e.dataset.all));
  document.querySelectorAll('[data-tipo]').forEach(e => e.checked = al.stato === 'si' && ((al.tipi || {})[e.dataset.tipo] || []).includes(e.value));
  $('alldata').value = al.data || ''; formaAll();
  const U = i ? M.usi('ing', i.id).sort(perNome) : [];
  $('usato').innerHTML = U.length ? `<h3 style="font-size:19px;margin:6px 0 4px">Usato in ${plur(U.length, 'ricetta', 'ricette')}</h3><ul class="righe">${U.map(r => `<li><button type="button" data-r="${esc(r.id)}"><b>${esc(r.nome)}</b></button></li>`).join('')}</ul>` : '';
  $('storia').innerHTML = i && i.storico.length ? `<h3 style="font-size:19px;margin:6px 0 4px">Storico prezzi</h3><table><thead><tr><th scope="col">Data</th><th scope="col">Prezzo</th><th scope="col">Fornitore</th></tr></thead><tbody>${[...i.storico].reverse().map(s => `<tr><td>${dt(s.data)}</td><td><b>${mostra({ ...s, scarto: 0 })}</b></td><td>${esc(s.forn || 'non indicato')}</td></tr>`).join('')}</tbody></table>` : '';
  calcola(); $('dIng').showModal(); $('dIng').scrollTop = 0; if (!i && !nome) $('nome').focus(); else if (!i) $('prezzo').focus();
}
const fornitore = n => { n = n.trim(); if (!n) return null; let f = S.forn.find(x => uguale(x.nome, n)); if (!f) S.forn.push(f = { id: nid(), nome: n, nota: '' }); return f.id; };
function scrivi(o, data, forn, i, all) {
  const r = { data, fam: o.fam, acq: o.acq, forn: nf(forn) };
  if (!i) { const id = nid(); S.ing.push({ id, nome: o.nome, cat: o.cat || '', fam: o.fam, scarto: o.scarto, dens: o.dens, pesoPz: o.pesoPz, acq: o.acq, data, forn, all: all || { stato: 'nc' }, storico: [r] }); return { id }; }
  const cambia = JSON.stringify([i.acq, i.fam, i.forn]) !== JSON.stringify([o.acq, o.fam, forn]) || i.data !== data;
  // prezzo valido ma storico vuoto (copie vecchie): prima si mette nello storico lo stato di adesso, così una fattura più vecchia non lo sostituisce
  if (cambia && !i.storico.length && i.acq && i.acq.prezzo > 0 && i.data) i.storico.push({ data: i.data, fam: i.fam, acq: i.acq, forn: nf(i.forn) });
  if (cambia) { const u = i.storico.findIndex(s => s.data === data); if (u >= 0) i.storico[u] = r; else i.storico.push(r); i.storico.sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0); }
  const ult = i.storico.at(-1); Object.assign(i, { nome: o.nome, scarto: o.scarto, dens: o.dens, pesoPz: o.pesoPz }); if (o.cat !== undefined) i.cat = o.cat; if (all) i.all = all;
  if (cambia && ult !== r) { Object.assign(i, { acq: ult.acq, fam: ult.fam, data: ult.data, forn: fornitore(ult.forn || '') }); return { id: i.id, vecchio: true }; }
  Object.assign(i, { fam: o.fam, acq: o.acq, data, forn }); return { id: i.id };
}
$('fIng').addEventListener('submit', e => {
  e.preventDefault();
  let { o, err } = leggi(); const data = $('data').value || oggi(), A = leggiAll();
  if (!o.nome) err = ['nome', 'Scrivi il nome dell\'ingrediente.'];
  else if (S.ing.some(x => x !== cur && uguale(x.nome, o.nome))) err = ['nome', '«' + o.nome + '» c\'è già: usa un altro nome o modifica quello.'];
  else if (!err && data > oggi()) err = ['data', 'La data del prezzo è nel futuro.'];
  else if (!err && A.err) err = A.err;
  if (err) { $('errI').textContent = err[1]; $('errI').hidden = false; const el = $(err[0]); viaSbagli($('fIng')); sbagliato(el); if (el) { el.scrollIntoView({ block: 'center' }); if (el.focus) el.focus(); } return; }
  const fine = () => {
    const forn = fornitore($('forn').value), r = scrivi(o, data, forn, cur, A.all), perRiga = ritorno;
    salva(); viaBozza(); $('dIng').close();
    if (perRiga && $('dRiga').open) { aggDet(); scegli('ing', r.id); toast('Creato: ' + o.nome + '. Allergeni ' + (A.all.stato === 'nc' ? 'da compilare' : 'registrati')); return; }
    disegna(); toast(r.vecchio ? 'Prezzo aggiunto allo storico: quello attuale è più recente.' : salvaOk ? 'Salvato: ' + o.nome : 'Non sono riuscito a salvare su questo browser.');
  };
  // cambio prezzo: quali ricette tocca, prima e dopo
  if (cur && data >= cur.data) {
    const usate = M.usi('ing', cur.id);
    if (usate.length) {
      const S2 = JSON.parse(foto()), i2 = S2.ing.find(x => x.id === cur.id); Object.assign(i2, { fam: o.fam, scarto: o.scarto, dens: o.dens, pesoPz: o.pesoPz, acq: o.acq });
      const M2 = motore(S2), D = [];
      for (const r of usate.sort(perNome)) {
        const a = M.ricetta(r.id), b = M2.ricetta(r.id), sub = r.tipo === 'sub';
        const va = sub ? a.costoUnita : a.costoPorzione, vb = sub ? b.costoUnita : b.costoPorzione;
        if (a.ok === b.ok && (va == null || Math.abs(va - vb) < 1e-9)) continue;
        const f = (c) => !c.ok ? 'incompleta' : sub ? eurUn(c.costoUnita, c.fam) : c.fc != null ? 'food cost ' + pct(c.fc) : eur(c.costoPorzione) + ' a porzione';
        D.push(`<li><b>${esc(r.nome)}</b><br>${f(a)} → <b>${f(b)}</b></li>`);
      }
      if (D.length) return chiedi('Toccate ' + plur(D.length, 'ricetta', 'ricette'), `<p style="margin:0 0 8px">Con il nuovo prezzo di <b>${esc(o.nome)}</b> cambiano così:</p><ul style="margin:0;padding-left:20px">${D.join('')}</ul>`, [{ t: 'Salva il nuovo prezzo', pri: true, f: fine }]);
    }
  }
  fine();
});
$('elimina').onclick = () => {
  const i = cur, U = M.usi('ing', i.id).length;
  chiedi('Eliminare ' + i.nome + '?', `<p style="margin:0">Si cancella anche il suo storico prezzi.${U ? ' <b>È usato in ' + plur(U, 'ricetta', 'ricette') + '</b>: resteranno incomplete finché non lo sostituisci.' : ''}</p>`, [{ t: 'Elimina', via: true, f: () => { const f = foto(); S.ing = S.ing.filter(x => x !== i); salva(); viaBozza(); $('dIng').close(); disegna(); toast('Eliminato: ' + i.nome, () => torna(f)); } }]);
};
$('fIng').addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'fam' || t.name === 'modo') forma(true);
  else if (t.id === 'cat') formaCat();
  else if (t.name === 'ast' || t.dataset.all) formaAll();
  else calcola();
  // se cambia il prezzo di un ingrediente già salvato, la data diventa oggi: così lo storico non si sovrascrive
  if (cur && ['prezzo', 'pezzi', 'cont', 'un'].includes(t.id) && $('data').value === cur.data && cur.data < oggi()) $('data').value = oggi();
  $('errI').hidden = true; bozza();
});
$('fFor').addEventListener('submit', e => {
  e.preventDefault(); const n = $('fnome').value.trim(), x = !n ? 'Scrivi il nome.' : S.forn.some(f => f !== curF && uguale(f.nome, n)) ? 'Questo nome c\'è già.' : ''; $('errF').textContent = x; $('errF').hidden = !x; if (x) return;
  for (const i of S.ing) for (const s of i.storico) if (s.forn === curF.nome) s.forn = n; curF.nome = n; curF.nota = $('fnota').value.trim(); salva(); $('dFor').close(); disegna(); toast('Salvato: ' + n);
});
function apriFor(id) {
  curF = S.forn.find(f => f.id === id); if (!curF) return; const L = S.ing.filter(i => i.forn === curF.id).sort(perNome);
  $('tFor').textContent = curF.nome; $('fnome').value = curF.nome; $('fnota').value = curF.nota || ''; $('errF').hidden = true;
  $('fing').innerHTML = L.length ? `<h3 style="font-size:19px;margin:4px 0 8px">Cosa compri qui</h3><ul class="righe">${L.map(i => `<li><button type="button" data-i="${esc(i.id)}"><b>${esc(i.nome)}</b><span class="p">${erroreIngrediente(i) ? '–' : mostra(i)}</span></button></li>`).join('')}</ul>` : '<button type="button" class="via" data-az="viaFor">Elimina fornitore</button>';
  $('dFor').showModal();
}

/* ---------- Menu ---------- */
function statMenu(m) {
  const P = m.piatti.map(ric).filter(Boolean), C = P.map(p => M.ricetta(p.id));
  return Object.assign(riepilogo(C, M.imp), { P, C, V: vendite(C, P.map(p => p.vendute), M.imp) });
}
// riquadro «Sulle vendite»: il food cost pesato su quanto si vende. Senza vendite scritte, l'invito a scriverle
function cardVend(v, conPrezzo, extra) {
  if (!(v.porzioni > 0)) return conPrezzo ? '<div class="card"><h3>Sulle vendite</h3><p>Scrivi quante porzioni vendi di ogni piatto: vedrai il food cost che conta davvero, quello pesato sulle vendite, e quali piatti portano più margine.</p><button type="button" data-az="vendite" style="width:100%">Scrivi le porzioni vendute</button></div>' : '';
  const manca = (v.senza ? '; ' + (v.senza === 1 ? 'ne manca 1' : 'ne mancano ' + v.senza) : '') + (v.fuori ? '; ' + (v.fuori === 1 ? '1 piatto venduto non conta perché è incompleto o senza prezzo' : v.fuori + ' piatti venduti non contano perché sono incompleti o senza prezzo') : '');
  return `<div class="card"><h3>Sulle vendite</h3><div class="num">${box('Food cost sulle vendite', pallino(v.colore) + pct(v.fc))}${box('Margine sugli ingredienti', eur(v.margine))}${box('Incasso da listino, senza IVA', eur(v.incasso))}${box('Porzioni vendute', it(v.porzioni, 0, 0))}</div>
    <p class="nota">È il costo di tutte le porzioni vendute diviso l'incasso senza IVA: pesa ogni piatto per quanto vende. Calcolato su ${plur(v.n, 'piatto', 'piatti')} con le vendite scritte${manca}.${S.meta.periodo ? ' Periodo: ' + esc(S.meta.periodo) + '.' : ''}</p>
    <p class="nota">È un conto teorico: viene dalle ricette e dai prezzi scritti oggi, non da acquisti e giacenze. Non vede sprechi, omaggi, sconti e menu fissi. Il margine sugli ingredienti è ciò che resta dopo gli ingredienti: non è il guadagno.</p>${extra}
    <button type="button" data-az="vendite" style="width:100%;margin-top:12px">Aggiorna le porzioni vendute</button></div>`;
}
// piatto per piatto: quanto vende e quanto margine porta. Le due etichette sono il confronto classico tra vendite e margine
// Il confronto è scritto come confronto, non come giudizio: «sopra/sotto la soglia», «più/meno della media». Si mostra solo dentro un menu vero
// (in «Tutti i piatti» metterebbe insieme primi, dolci e bevande) e solo con almeno MIN_CONFRONTO piatti
function tabVend(s, finto) {
  const v = s.V, K = s.P.map((_, k) => k).filter(k => v.righe[k]).sort((a, b) => v.righe[b].margine - v.righe[a].margine), conf = !finto && v.n >= FC.MIN_CONFRONTO;
  const et = (r, c) => !conf || r.pop == null ? '' : 'vendite ' + (r.pop ? 'sopra' : 'sotto') + ' la soglia · margine a porzione ' + (Math.abs(c.margine - v.margineMedio) < .005 ? 'nella media' : r.alto ? 'sopra la media' : 'sotto la media');
  return `<div class="scorri" style="margin-top:12px"><table><thead><tr><th scope="col">Piatto</th><th scope="col" class="n">Vendute</th><th scope="col" class="n">Margine</th></tr></thead><tbody>${K.map(k => { const r = v.righe[k], c = s.C[k]; return `<tr><td><b>${esc(s.P[k].nome)}</b>${et(r, c) ? '<br><small>' + et(r, c) + '</small>' : ''}</td><td class="n">${it(r.v, 0, 0)}<br><small>${it(r.quota * 100, 0, 0)}%</small></td><td class="n">${eur(r.margine)}<br><small>${eur(c.margine)} a porzione</small></td></tr>`; }).join('')}</tbody></table></div>
    <p class="nota">${conf ? `Soglia delle vendite: ${it(Math.ceil(v.soglia - 1e-9), 0, 0)} porzioni, il 70% della media dei piatti. Media del margine: ${eur(v.margineMedio)} a porzione venduta (pesata sulle vendite, quindi diversa dalla media semplice in alto). È un confronto tra i tuoi piatti, non un consiglio: un piatto può restare in carta per altri motivi, e vicino alla soglia bastano poche porzioni per cambiare lato. Ha senso tra piatti dello stesso tipo: fai un menu per i primi, uno per i dolci.`
      : finto ? 'Il confronto tra piatti (vendite e margine a porzione) si vede dentro ogni menu, tra piatti dello stesso tipo: qui primi, dolci e bevande starebbero insieme.' : `Il confronto tra piatti compare con almeno ${FC.MIN_CONFRONTO} piatti con le vendite scritte.`}</p>`;
}
// le due soglie del pallino, come si leggono: «entro il 30%», «sopra il 35%»
const soglie = () => ({ t: it(M.imp.target, 0, 1), l: it(M.imp.target + M.imp.toll, 0, 1) });
// barra a tre colori: quanti piatti in ogni fascia. È solo un disegno: i numeri sono scritti accanto
const barra = s => s.conPrezzo ? `<span class="barra" aria-hidden="true">${[['verde', s.verdi], ['giallo', s.gialli], ['rosso', s.rossi]].map(([k, n]) => n ? `<i class="${k}" style="flex:${n}"></i>` : '').join('')}</span>` : '';
function fasce(s) {
  const g = soglie(), v = [];
  if (s.verdi) v.push(`<span><i class="sem verde"></i>${s.verdi} entro il ${g.t}%</span>`);
  if (s.gialli) v.push(`<span><i class="sem giallo"></i>${s.gialli} fino al ${g.l}%</span>`);
  if (s.rossi) v.push(`<span><i class="sem rosso"></i>${s.rossi} sopra il ${g.l}%</span>`);
  if (s.senza) v.push(`<span><i class="sem"></i>${s.senza} senza food cost</span>`);
  return v.length ? `<p class="fasce">${v.join('')}</p>` : '';
}
function cardMenu(m) {
  const s = statMenu(m);
  return `<li><button type="button" data-m="${esc(m.id)}"><b>${esc(m.nome)}</b><span class="p">${s.medio != null ? pct(s.medio) : '–'}</span><small>${plur(s.P.length, 'piatto', 'piatti')}</small><small class="d">${s.medio != null ? 'food cost medio' : ''}</small>${s.margine != null ? `<small class="tutta">Margine medio a porzione: ${eur(s.margine)}</small>` : ''}${barra(s)}${s.rossi ? `<small class="ko tutta">${plur(s.rossi, 'piatto', 'piatti')} sopra il ${soglie().l}%</small>` : ''}${s.senza ? `<small class="ar tutta">${plur(s.senza, 'piatto', 'piatti')} senza food cost</small>` : ''}</button></li>`;
}
function vMenu() {
  const L = [...S.menu].sort(perNome);
  $('lMenu').innerHTML = L.map(cardMenu).join('');
  $('vMenu').innerHTML = L.length ? '' : `<div class="vuoto"><h2>Nessun menu</h2><p>${S.ric.some(r => r.tipo === 'piatto') ? 'Crea un menu e scegli i piatti che ne fanno parte.' : 'Prima crea almeno un piatto in «Ricette», poi mettilo in un menu.'}</p><button class="pri" data-az="nuovoMenu">Nuovo menu</button></div>`;
}
function vMdet() {
  const m = menu(curM), s = statMenu(m), K = s.P.map((_, k) => k), cond = m.finto ? 0 : s.P.filter(p => S.menu.filter(x => x.piatti.includes(p.id)).length > 1).length;
  if (ordM === 'fc') K.sort((a, b) => (s.C[b].fc ?? -1e9) - (s.C[a].fc ?? -1e9)); // i piatti senza food cost in fondo
  if (ordM === 'mar') K.sort((a, b) => (s.C[a].margine ?? 1e9) - (s.C[b].margine ?? 1e9));
  const ord = s.P.length > 1 ? `<div class="seg" style="margin-bottom:10px" role="group" aria-label="Ordine dei piatti">${[['menu', m.finto ? 'Per nome' : 'Come nel menu'], ['fc', 'Food cost alto'], ['mar', 'Margine basso']].map(([v, t]) => `<label><input type="radio" name="ordm" value="${v}"${ordM === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>` : '';
  const righe = K.map(k => { const p = s.P[k], c = s.C[k]; return `<tr><td><button type="button" data-r="${esc(p.id)}" style="border:0;background:none;padding:0;min-height:0;text-align:left;font-weight:600;color:var(--testo)">${esc(p.nome)}</button>${!c.ok ? '<br><small class="ko">incompleta</small>' : ''}</td><td class="n">${eur(p.prezzo)}</td><td class="n stretto">${eur(c.costoPorzione)}</td><td class="n">${c.fc != null ? pallino(c.colore) + pct(c.fc) : '–'}</td><td class="n">${eur(c.margine)}</td></tr>`; }).join('');
  const all = s.P.map(p => { const a = M.allergeni(p.id); return `<li style="margin-bottom:6px"><b>${esc(p.nome)}</b>: <span${a.completa || a.vuota ? '' : ' class="ar"'}>${esc(testoAllergeni(a))}</span></li>`; }).join('');
  $('v-mdet').innerHTML = `<button type="button" class="indietro" data-v="${daHome ? 'home' : 'menu'}">‹ ${daHome ? 'Home' : 'Menu'}</button>
    <div class="tit"><h2>${esc(m.nome)}</h2>${m.finto ? '' : '<button type="button" data-az="modMenu">Rinomina</button>'}</div>
    <div class="card"><div class="num">${box('Piatti', s.P.length)}${box('Food cost medio dei piatti', s.medio != null ? pct(s.medio) : '–')}${box('Margine medio a porzione', eur(s.margine))}</div>${barra(s)}${fasce(s)}<p class="nota">Media semplice su ${s.conPrezzo} di ${plur(s.P.length, 'piatto', 'piatti')}: contano solo quelli completi e con prezzo. Non tiene conto di quanto vendi di ciascuno. Il margine è ciò che resta dopo gli ingredienti: non è il guadagno.</p></div>
    ${cardVend(s.V, s.conPrezzo, (s.V.porzioni > 0 ? tabVend(s, m.finto) : '') + (cond && s.V.porzioni > 0 ? `<p class="nota">${plur(cond, 'piatto sta', 'piatti stanno')} anche in altri menu: le porzioni vendute di un piatto sono le stesse in tutti i menu e qui contano per intero.</p>` : ''))}
    <div class="card"><h3>Piatti</h3>${s.P.length ? `${ord}<div class="scorri"><table><thead><tr><th scope="col">Piatto</th><th scope="col" class="n">Prezzo</th><th scope="col" class="n stretto">Costo</th><th scope="col" class="n">Food cost</th><th scope="col" class="n">Margine</th></tr></thead><tbody>${righe}</tbody></table></div>` : m.finto ? '<p>Nessun piatto: creane uno in «Ricette».</p>' : '<p>Nessun piatto in questo menu.</p>'}${m.finto ? '' : '<button type="button" class="pri" data-az="piatti" style="width:100%;margin-top:12px">Scegli i piatti</button>'}</div>
    <div class="card"><h3>${m.finto ? 'Allergeni dei piatti' : 'Allergeni del menu'}</h3>${s.P.length ? `<ul style="margin:0 0 8px;padding-left:20px">${all}</ul><p class="nota">${esc(AVVISO_ALLERGENI)}</p><p class="nota">Elenco a uso interno: non è la tabella degli allergeni per il cliente.</p>` : '<p>Nessun dato.</p>'}</div>
    <div class="az"><button type="button" data-az="stampaMenu">Stampa / PDF</button>${m.finto ? '' : '<button type="button" class="via" data-az="viaMenu">Elimina</button>'}</div>`;
}
let menuMod = null;
function apriMenu(id) { menuMod = id ? menu(id) : null; $('tMenu').textContent = menuMod ? 'Rinomina' : 'Nuovo menu'; $('mnome').value = menuMod ? menuMod.nome : ''; $('errM').hidden = true; $('dMenu').showModal(); $('mnome').focus(); }
$('fMenu').addEventListener('submit', e => {
  e.preventDefault(); const n = $('mnome').value.trim(), x = !n ? 'Scrivi il nome.' : S.menu.some(m => m !== menuMod && uguale(m.nome, n)) ? 'Questo nome c\'è già.' : ''; $('errM').textContent = x; $('errM').hidden = !x; if (x) return;
  if (menuMod) { menuMod.nome = n; salva(); $('dMenu').close(); disegna(); }
  else { const m = { id: nid(), nome: n, piatti: [] }; S.menu.push(m); salva(); $('dMenu').close(); vai('mdet', m.id); if (S.ric.some(r => r.tipo === 'piatto')) apriPiatti(); }
});
function apriPiatti() {
  const m = menu(curM), P = S.ric.filter(r => r.tipo === 'piatto').sort(perNome);
  $('listaPiatti').innerHTML = P.length ? P.map(p => `<label><input type="checkbox" value="${esc(p.id)}"${m.piatti.includes(p.id) ? ' checked' : ''}>${esc(p.nome)}</label>`).join('') : '<p style="margin:0">Non ci sono ancora piatti: creali in «Ricette».</p>';
  $('dPiatti').showModal();
}
$('fPiatti').addEventListener('submit', e => { e.preventDefault(); const m = menu(curM), scelti = [...$('listaPiatti').querySelectorAll('input:checked')].map(x => x.value); m.piatti = [...m.piatti.filter(id => scelti.includes(id)), ...scelti.filter(id => !m.piatti.includes(id))]; salva(); $('dPiatti').close(); disegna(); });

/* ---------- porzioni vendute: si scrivono tutte insieme, dal riepilogo della cassa ---------- */
let vendP = [];
function apriVend(mid) {
  const m = menu(mid); vendP = m.piatti.map(ric).filter(Boolean);
  $('tVend').textContent = m.finto ? 'Porzioni vendute' : 'Porzioni vendute · ' + m.nome;
  $('vper').value = S.meta.periodo || ''; $('errV').hidden = true; viaSbagli($('fVend'));
  $('listaVend').innerHTML = vendP.length ? vendP.map((p, k) => `<div class="rv"><span>${esc(p.nome)}</span><input data-vend="${k}" inputmode="numeric" autocomplete="off" aria-label="Porzioni vendute di ${esc(p.nome)}" value="${campo(p.vendute)}"></div>`).join('') : '<p style="margin:10px 0 0">Non ci sono piatti qui: creali in «Ricette».</p>';
  $('dVend').showModal();
}
$('vendVuota').onclick = () => { $('listaVend').querySelectorAll('input').forEach(e => e.value = ''); };
$('fVend').addEventListener('input', () => { $('errV').hidden = true; });
$('fVend').addEventListener('submit', e => {
  e.preventDefault(); viaSbagli($('fVend')); const V = [];
  for (const el of $('listaVend').querySelectorAll('input')) {
    const t = el.value.trim(), v = t ? num(t) : null;
    if (t && !(v >= 0 && v <= 1e6 && Number.isInteger(v))) { $('errV').textContent = 'Scrivi un numero intero di porzioni, oppure lascia vuoto.'; $('errV').hidden = false; sbagliato(el); el.focus(); return; }
    V.push(v);
  }
  const per = $('vper').value.replace(/\s+/g, ' ').trim().slice(0, 40), altri = S.ric.filter(r => r.tipo === 'piatto' && r.vendute != null && !vendP.includes(r));
  const fine = svuota => { const f = foto(); vendP.forEach((p, k) => p.vendute = V[k]); if (svuota) altri.forEach(r => r.vendute = null); S.meta.periodo = per; salva(); $('dVend').close(); disegna(); toast('Vendite salvate', () => torna(f)); };
  // il periodo è uno solo per tutta l'app: se cambia, le vendite degli altri piatti sono di un altro periodo e i numeri si mescolerebbero
  if (altri.length && !uguale(per, S.meta.periodo || '')) return chiedi('Il periodo è cambiato', `<p style="margin:0">${altri.length === 1 ? 'Un altro piatto ha' : 'Altri ' + altri.length + ' piatti hanno'} ancora le vendite ${S.meta.periodo ? 'di «' + esc(S.meta.periodo) + '»' : 'scritte prima'}. Mescolare due periodi falsa il food cost sulle vendite.</p>`, [{ t: 'Svuota le altre', pri: true, f: () => fine(true) }, { t: 'Lasciale', f: () => fine(false) }]);
  fine(false);
});

/* ---------- aggiornare i prezzi di seguito, fattura alla mano ---------- */
let PZ = {};
// a che cosa si riferisce il prezzo: resta com'è scritto nell'ingrediente (alla confezione oppure al chilo, litro, pezzo)
const cosaPrezzo = i => i.acq.modo === 'unit' ? 'prezzo al ' + FAM[i.fam].nome : 'prezzo di ' + (i.acq.un === 'pz' ? it(i.acq.pezzi, 0, 3) + ' pz' : (i.acq.pezzi !== 1 ? it(i.acq.pezzi, 0, 3) + ' × ' : '') + it(i.acq.cont, 0, 3) + ' ' + i.acq.un);
const prezzabile = i => !!i.acq && !!INB[i.acq.un] && (i.acq.modo === 'unit' || (i.acq.pezzi > 0 && i.acq.cont > 0));
function apriPrezzi(soloVecchi) {
  // i prezzi scritti e non salvati restano (finestra chiusa per sbaglio, tasto Indietro): si azzerano solo dopo il salvataggio
  for (const id of Object.keys(PZ)) if (!ing(id) || !String(PZ[id]).trim()) delete PZ[id];
  $('errP').hidden = true; viaSbagli($('fPrezzi')); $('pdata').value = oggi(); $('pdata').max = oggi();
  $('pvecchi').checked = !!soloVecchi && S.ing.some(i => prezzabile(i) && (pVecchio(i) || !(i.acq.prezzo > 0)));
  $('pforn').innerHTML = '<option value="">Tutti i fornitori</option>' + [...S.forn].sort(perNome).filter(f => S.ing.some(i => i.forn === f.id)).map(f => `<option value="${esc(f.id)}">${esc(f.nome)}</option>`).join('') + (S.ing.some(i => !i.forn) && S.ing.some(i => i.forn) ? '<option value="-">Senza fornitore</option>' : '');
  listaPrezzi(); $('dPrezzi').showModal();
}
function listaPrezzi() {
  const f = $('pforn').value, v = $('pvecchi').checked; $('errP').hidden = true;
  const L = S.ing.filter(i => prezzabile(i) && (!f || (f === '-' ? !i.forn : i.forn === f)) && (!v || pVecchio(i) || !(i.acq.prezzo > 0))).sort(perNome);
  $('listaPrezzi').innerHTML = L.length ? L.map(i => `<div class="rv"><span>${esc(i.nome)}<small>${esc(cosaPrezzo(i))} · ${i.acq.prezzo > 0 ? 'ora ' + it(i.acq.prezzo) + ' €, del ' + dt(i.data) : 'ancora senza prezzo'}</small></span><input data-pz="${esc(i.id)}" inputmode="decimal" autocomplete="off" placeholder="${i.acq.prezzo > 0 ? it(i.acq.prezzo) : '0,00'}" aria-label="Nuovo prezzo di ${esc(i.nome)}, ${esc(cosaPrezzo(i))}" value="${esc(PZ[i.id] || '')}"></div>`).join('') : '<p style="margin:10px 0 0">Nessun ingrediente con questi filtri.</p>';
  const altri = Object.keys(PZ).filter(id => String(PZ[id]).trim() && !L.some(i => i.id === id)).length;
  const scritti = Object.keys(PZ).filter(id => String(PZ[id]).trim()).length;
  $('notaPrezzi').textContent = altri ? 'Hai scritto anche ' + plur(altri, 'prezzo', 'prezzi') + ' fuori da questo filtro: si salvano lo stesso.' : scritti ? (scritti === 1 ? 'C\'è 1 prezzo scritto e non ancora salvato.' : 'Ci sono ' + scritti + ' prezzi scritti e non ancora salvati.') : ''; $('notaPrezzi').hidden = !altri && !scritti;
}
$('fPrezzi').addEventListener('input', e => { if (e.target.dataset.pz !== undefined) { PZ[e.target.dataset.pz] = e.target.value; $('errP').hidden = true; } });
$('fPrezzi').addEventListener('change', e => { if (e.target.id === 'pforn' || e.target.id === 'pvecchi') listaPrezzi(); });
$('fPrezzi').addEventListener('submit', e => {
  e.preventDefault(); viaSbagli($('fPrezzi'));
  const no = (t, el) => { $('errP').textContent = t; $('errP').hidden = false; if (el) { sbagliato(el); el.focus(); } };
  const data = $('pdata').value || oggi(), N = [], dubbi = []; if (data > oggi()) return no('La data della fattura è nel futuro.', $('pdata'));
  for (const id of Object.keys(PZ)) {
    const t = String(PZ[id]).trim(), i = ing(id); if (!t || !i) continue;
    const v = num(t);
    if (!(v > 0 && v < 1e6)) { const el = [...$('listaPrezzi').querySelectorAll('input')].find(x => x.dataset.pz === id); return no('Il prezzo di ' + i.nome + ' non è un numero valido.' + (el ? '' : ' Togli il filtro per correggerlo.'), el); }
    N.push([i, v]); if (/^[1-9]\d{0,2}\.\d{3}$/.test(t.replace(/[€\s]/g, ''))) dubbi.push([i, t, v]);
  }
  if (!N.length) return no('Non hai scritto nessun prezzo.');
  const fine = () => {
    const f = foto(); let vecchi = 0; PZ = {};
    for (const [i, v] of N) if (scrivi({ nome: i.nome, fam: i.fam, scarto: i.scarto, dens: i.dens, pesoPz: i.pesoPz, acq: Object.assign({}, i.acq, { prezzo: v }) }, data, i.forn, i, null).vecchio) vecchi++;
    salva(); $('dPrezzi').close(); disegna();
    toast(plur(N.length, 'prezzo salvato', 'prezzi salvati') + (vecchi ? ' · ' + vecchi + ' solo nello storico: il prezzo attuale è più recente' : ''), () => torna(f));
  };
  // quali ricette cambiano, prima e dopo: si provano i prezzi nuovi su una copia dei dati
  // stessa regola di «scrivi»: il prezzo nuovo diventa quello attuale se la fattura non è più vecchia dell'ultimo prezzo
  const S2 = JSON.parse(foto()); for (const [i, v] of N) { const u = i.storico.at(-1) || (i.acq.prezzo > 0 && i.data ? i : null); if (!u || data >= u.data) S2.ing.find(x => x.id === i.id).acq.prezzo = v; }
  const M2 = motore(S2), D = [];
  for (const r of [...S.ric].sort(perNome)) {
    const a = M.ricetta(r.id), b = M2.ricetta(r.id), sub = r.tipo === 'sub', va = sub ? a.costoUnita : a.costoPorzione, vb = sub ? b.costoUnita : b.costoPorzione;
    if (a.ok === b.ok && (va == null || Math.abs(va - vb) < 1e-9)) continue;
    const t = c => !c.ok ? 'incompleta' : sub ? eurUn(c.costoUnita, c.fam) : c.fc != null ? 'food cost ' + pct(c.fc) : eur(c.costoPorzione) + ' a porzione';
    D.push(`<li><b>${esc(r.nome)}</b><br>${t(a)} → <b>${t(b)}</b></li>`);
  }
  const avanti = () => D.length ? chiedi('Toccate ' + plur(D.length, 'ricetta', 'ricette'), `<p style="margin:0 0 8px">Con ${N.length === 1 ? 'il nuovo prezzo' : 'i ' + N.length + ' prezzi nuovi'} cambiano così:</p><ul style="margin:0;padding-left:20px">${D.slice(0, 40).join('')}${D.length > 40 ? '<li>… e altre ' + (D.length - 40) + '</li>' : ''}</ul>`, [{ t: N.length === 1 ? 'Salva il prezzo' : 'Salva i prezzi', pri: true, f: fine }]) : fine();
  // «1.250» può essere 1250 oppure 1,25 scritto con il punto: prima di salvare si fa vedere come è stato letto
  if (dubbi.length) return chiedi('Controlla ' + (dubbi.length === 1 ? 'questo prezzo' : 'questi prezzi'), `<p style="margin:0 0 8px">Il punto è stato letto come separatore delle migliaia:</p><ul style="margin:0;padding-left:20px">${dubbi.map(([i, t, v]) => `<li><b>${esc(i.nome)}</b>: hai scritto «${esc(t)}», letto come <b>${it(v)} €</b> (${esc(cosaPrezzo(i))})</li>`).join('')}</ul><p class="nota">Se volevi i decimali, torna indietro e usa la virgola: 1,25.</p>`, [{ t: dubbi.length === 1 ? 'È giusto' : 'Sono giusti', pri: true, f: avanti }]);
  avanti();
});

/* ---------- scala dosi: le quantità per un altro numero di porzioni, senza toccare la ricetta ---------- */
function apriScala() {
  const r = ric(curR), c = M.ricetta(r.id), sub = r.tipo === 'sub';
  $('sqLab').textContent = sub ? 'Quanta te ne serve' : 'Porzioni che ti servono'; $('sUnBox').hidden = !sub;
  if (sub) { const U = FAM[c.fam || 'g'].un; $('sun').innerHTML = U.map(u => `<option>${u}</option>`).join(''); $('sun').value = r.resa && U.includes(r.resa.un) ? r.resa.un : U[0]; }
  $('sq').value = ''; scala(); $('dScala').showModal(); $('sq').focus();
}
function scala() {
  const r = ric(curR), e = $('scalaCorpo'); $('scalaStampa').hidden = true; if (!r) return null;
  const c = M.ricetta(r.id), sub = r.tipo === 'sub', q = num($('sq').value), base = sub ? c.resaBase : r.porzioni;
  if (!(base > 0)) { e.innerHTML = `<p class="avv ar" style="margin:0">${sub ? 'Scrivi prima la resa totale della prep base.' : 'Scrivi prima per quante porzioni è la ricetta.'}</p>`; return null; }
  const scritta = sub ? qb(c.resaBase, c.fam) : it(r.porzioni, 0, 2) + (r.porzioni === 1 ? ' porzione' : ' porzioni');
  if (!(q > 0 && q < 1e7)) { e.innerHTML = `<p class="nota" style="margin:0">La ricetta è scritta per ${scritta}. Scrivi quanto ti serve: le dosi si ricalcolano qui, la ricetta non cambia.</p>`; return null; }
  const voluta = sub ? q * INB[$('sun').value] : q, f = voluta / base, tit = sub ? qb(voluta, c.fam) : it(q, 0, 2) + (q === 1 ? ' porzione' : ' porzioni');
  const tab = `<table><thead><tr><th scope="col">Ingrediente</th><th scope="col" class="n">Netto</th><th scope="col" class="n">Da comprare</th></tr></thead><tbody>${r.righe.map((x, k) => { const o = c.righe[k] || {}, ok = !o.err && o.base != null && o.famBase; return `<tr><td>${esc(o.nome || 'Voce eliminata')}${x.tipo === 'ric' ? ' (prep base)' : ''}</td><td class="n">${qr(x.q * f, x.un)}</td><td class="n">${ok && x.tipo === 'ing' && o.lordo > o.base + 1e-9 ? qb(o.lordo * f, o.famBase) : ''}</td></tr>`; }).join('')}</tbody></table>`;
  e.innerHTML = `<p style="margin:0 0 8px"><b>Dosi per ${tit}</b> · la ricetta è scritta per ${scritta}</p><div class="scorri">${tab}</div>
    ${c.ok ? `<p class="nota">${sub ? 'Costo degli ingredienti' : 'Costo, extra compresi'}: <b>${eur(sub ? c.totale * f : c.costoPorzione * q)}</b>, con i prezzi di oggi.</p>` : ''}
    ${r.righe.some(x => x.tipo === 'ric') ? '<p class="nota">Le prep base sono scritte come quantità già pronta: per le loro dosi apri la prep base e scalala lì.</p>' : ''}
    <p class="nota">Le dosi crescono in proporzione; tempi di cottura, sale e resa no: sulle grandi quantità fai una prova.</p>`;
  $('scalaStampa').hidden = false; return { tit, tab };
}
$('sq').addEventListener('input', scala); $('sun').addEventListener('change', scala);
$('scalaStampa').onclick = () => {
  const s = scala(), r = ric(curR); if (!s) return; salvaProc();
  $('stampa').innerHTML = `<h1>${esc(r.nome)}</h1><p class="picc">Dosi per ${s.tit} · scheda per la cucina · stampata il ${dt(oggi())}</p>${s.tab}${r.proc ? '<h2>Procedimento</h2><p style="white-space:pre-wrap">' + esc(r.proc) + '</p>' : ''}
    <p class="picc" style="margin-top:14pt">Dosi calcolate in proporzione da Food cost SOS Cucina (versione di prova): tempi di cottura, sale e resa vanno controllati. Per gli allergeni vale la scheda della ricetta.</p>`;
  $('dScala').close(); print();
};

/* ---------- Stampa ---------- */
function datePrezzi(id) {
  let da = '', a = ''; const visti = new Set();
  (function giu(rid) { if (visti.has(rid)) return; visti.add(rid); const r = ric(rid); if (!r) return; for (const x of r.righe) { if (x.tipo === 'ing') { const i = ing(x.ref); if (i && i.data) { if (!da || i.data < da) da = i.data; if (i.data > a) a = i.data; } } else giu(x.ref); } })(id);
  return !a ? '' : da === a ? 'Prezzi degli ingredienti del ' + dt(a) : 'Prezzi degli ingredienti: dal ' + dt(da) + ' al ' + dt(a);
}
const piede = () => `<p class="picc" style="margin-top:14pt">Scheda a uso interno, stampata il ${dt(oggi())} da Food cost SOS Cucina (versione di prova). Prezzi di acquisto IVA esclusa. Non è l'informazione sugli allergeni per il cliente.</p>`;
function stampaRic() {
  salvaProc(); const r = ric(curR), c = M.ricetta(r.id), a = M.allergeni(r.id), sub = r.tipo === 'sub';
  const righe = r.righe.map((x, k) => { const o = c.righe[k] || {}; return `<tr><td>${esc(o.nome || 'Voce eliminata')}${x.tipo === 'ric' ? ' (prep base)' : ''}${o.err ? ' · ' + esc(o.err) : ''}</td><td class="n">${qr(x.q, x.un)}</td><td class="n">${o.lordo != null && x.tipo === 'ing' ? qb(o.lordo, o.famBase) : ''}</td><td class="n">${o.err ? '–' : eur(o.costo)}</td></tr>`; }).join('');
  const num = sub ? `<p>Costo totale: <b>${eur(c.totale)}</b> · Resa: <b>${c.resaBase ? qb(c.resaBase, c.fam) : '–'}</b> · Costo al ${FAM[c.fam || 'g'].nome}: <b>${c.costoUnita != null ? eurUn(c.costoUnita, c.fam) : '–'}</b></p>`
    : `<p>Porzioni: <b>${r.porzioni > 0 ? it(r.porzioni, 0, 2) : '–'}</b> · Costo a porzione: <b>${eur(c.costoPorzione)}</b> · Prezzo in menu: <b>${eur(r.prezzo)}</b> (senza IVA ${eur(c.netto)}) · Food cost: <b>${pct(c.fc)}</b> · Margine a porzione: <b>${eur(c.margine)}</b>${r.pesoCotto > 0 ? ' · Peso cotto a porzione: <b>' + it(r.pesoCotto, 0, 1) + ' g</b>' : ''}</p>`;
  $('stampa').innerHTML = `<h1>${esc(r.nome)}</h1><p class="picc">${sub ? 'Prep base' : 'Piatto'} · scheda a uso interno · ${esc(datePrezzi(r.id))}</p>
    ${!c.ok ? '<p class="box"><b>Ricetta incompleta:</b> ' + esc(c.errori.join('; ')) + '. I costi non sono mostrati.</p>' : ''}${num}
    <h2>Ingredienti</h2><table><thead><tr><th scope="col">Ingrediente</th><th scope="col" class="n">Quantità netta</th><th scope="col" class="n">Da acquistare</th><th scope="col" class="n">Costo</th></tr></thead><tbody>${righe}</tbody></table>
    ${!sub && c.ok ? `<p class="picc">Somma ingredienti ${eur(c.totale)}, più ${it(r.varie >= 0 && r.varie != null ? r.varie : M.imp.varie, 0, 2)}% di extra (sale, olio, piccole aggiunte).</p>` : ''}
    <h2>Allergeni</h2><p${motivoAllergeni(a) ? ' class="box"' : ''}>${esc(testoAllergeni(a))}</p>${a.nessuno.size ? '<p class="picc">Dichiarati «nessuno dei 14»: ' + [...a.nessuno].map(esc).join(', ') + '.</p>' : ''}<p class="picc">${esc(AVVISO_ALLERGENI)}</p>
    ${r.proc ? '<h2>Procedimento</h2><p style="white-space:pre-wrap">' + esc(r.proc) + '</p>' : ''}${piede()}`;
  print();
}
// scheda da appendere in cucina: dosi, procedimento e allergeni, senza prezzi né costi
function stampaCucina() {
  salvaProc(); const r = ric(curR), c = M.ricetta(r.id), a = M.allergeni(r.id), sub = r.tipo === 'sub';
  const righe = r.righe.map((x, k) => { const o = c.righe[k] || {}; return `<tr><td>${esc(o.nome || 'Voce eliminata')}${x.tipo === 'ric' ? ' (prep base)' : ''}</td><td class="n">${qr(x.q, x.un)}</td><td class="n">${o.lordo != null && x.tipo === 'ing' && o.lordo > o.base + 1e-9 ? qb(o.lordo, o.famBase) : ''}</td></tr>`; }).join('');
  const dosi = sub ? (c.resaBase ? 'Resa: <b>' + qb(c.resaBase, c.fam) + '</b>' : '') : [r.porzioni > 0 ? 'Porzioni: <b>' + it(r.porzioni, 0, 2) + '</b>' : '', r.pesoCotto > 0 ? 'Peso cotto a porzione: <b>' + it(r.pesoCotto, 0, 1) + ' g</b>' : ''].filter(Boolean).join(' · ');
  $('stampa').innerHTML = `<h1>${esc(r.nome)}</h1><p class="picc">${sub ? 'Prep base' : 'Piatto'} · scheda per la cucina · stampata il ${dt(oggi())}</p>${dosi ? '<p>' + dosi + '</p>' : ''}
    <h2>Ingredienti</h2><table><thead><tr><th scope="col">Ingrediente</th><th scope="col" class="n">Quantità netta (già pulita)</th><th scope="col" class="n">Da prendere, con lo scarto</th></tr></thead><tbody>${righe}</tbody></table>
    ${r.proc ? '<h2>Procedimento</h2><p style="white-space:pre-wrap">' + esc(r.proc) + '</p>' : ''}
    <h2>Allergeni</h2><p${motivoAllergeni(a) ? ' class="box"' : ''}>${esc(testoAllergeni(a))}</p><p class="picc">${esc(AVVISO_ALLERGENI)}</p><p class="picc" style="margin-top:14pt">Scheda a uso interno, da Food cost SOS Cucina (versione di prova). Non è l'informazione sugli allergeni per il cliente.</p>`;
  print();
}
function stampaMenu() {
  const m = menu(curM), s = statMenu(m);
  $('stampa').innerHTML = `<h1>${esc(m.nome)}</h1><p class="picc">Menu · scheda a uso interno · food cost medio ${pct(s.medio)} (media semplice dei piatti con prezzo)${s.V.porzioni > 0 ? ' · food cost sulle vendite ' + pct(s.V.fc) + ' · margine sugli ingredienti ' + eur(s.V.margine) + (S.meta.periodo ? ' · periodo: ' + esc(S.meta.periodo) : '') : ''}</p>
    <table><thead><tr><th scope="col">Piatto</th><th scope="col" class="n">Prezzo</th><th scope="col" class="n">Costo</th><th scope="col" class="n">Food cost</th><th scope="col" class="n">Margine</th>${s.V.porzioni > 0 ? '<th scope="col" class="n">Vendute</th>' : ''}</tr></thead><tbody>${s.P.map((p, k) => { const c = s.C[k]; return `<tr><td>${esc(p.nome)}${c.ok ? '' : ' (incompleta)'}</td><td class="n">${eur(p.prezzo)}</td><td class="n">${eur(c.costoPorzione)}</td><td class="n">${pct(c.fc)}</td><td class="n">${eur(c.margine)}</td>${s.V.porzioni > 0 ? '<td class="n">' + (s.V.righe[k] ? it(s.V.righe[k].v, 0, 0) : p.vendute > 0 ? it(p.vendute, 0, 0) + ' (non conta)' : '') + '</td>' : ''}</tr>`; }).join('')}</tbody></table>${s.V.porzioni > 0 && s.V.fuori ? `<p class="picc">${s.V.fuori === 1 ? '1 piatto venduto non conta' : s.V.fuori + ' piatti venduti non contano'} nel food cost sulle vendite: ${s.V.fuori === 1 ? 'è incompleto o senza prezzo' : 'sono incompleti o senza prezzo'}.</p>` : ''}
    <h2>Allergeni</h2><table><tbody>${s.P.map(p => `<tr><td><b>${esc(p.nome)}</b></td><td>${esc(testoAllergeni(M.allergeni(p.id)))}</td></tr>`).join('')}</tbody></table><p class="picc">${esc(AVVISO_ALLERGENI)}</p>${piede()}`;
  print();
}

/* ---------- Dati: copie, CSV, impostazioni ---------- */
// dice se l'app è pronta a funzionare senza rete (serve per la prova in modalità aereo)
async function statoRete() {
  const e = $('senzaRete'); let t = 'Senza rete: non disponibile in questo browser, serve la connessione per aprirla.';
  try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) { const r = await navigator.serviceWorker.getRegistration(); t = r && (r.active || navigator.serviceWorker.controller) ? 'Senza rete: pronta. Puoi aprirla e usarla anche in modalità aereo.' : 'Senza rete: non ancora pronta. Tienila aperta qualche secondo con la connessione attiva, poi riaprila.'; } } catch (x) { /* niente */ }
  e.textContent = t;
}
function vDati() {
  const m = S.meta;
  $('statoBackup').innerHTML = m.backup ? `Ultima copia: <b>${dt(m.backup)}</b>${m.mod ? ', poi ' + plur(m.mod, 'modifica', 'modifiche') : ', nessuna modifica dopo'}.` : (S.ing.length || S.ric.length) ? '<b>Non hai ancora fatto una copia.</b>' : 'Non ci sono ancora dati da copiare.';
  for (const k of ['target', 'toll', 'iva', 'varie']) document.querySelector(`[data-imp=${k}]`).value = campo(S.imp[k]);
  $('versione').textContent = VERSIONE;
  statoRete();
  $('bCondividi').hidden = !puoCondividere() || aTocco();
}
const fileCopia = () => new File([JSON.stringify({ app: 'soscucina-foodcost', formato: 2, quando: oggi() + 'T' + new Date().toTimeString().slice(0, 8), dati: S }, null, 1)], 'foodcost-soscucina-' + oggi() + '.json', { type: 'application/json' });
function fattaCopia() { S.meta.backup = oggi(); S.meta.mod = 0; salva(false); disegna(); }
const puoCondividere = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'prova.json', { type: 'application/json' })] })); } catch (e) { return false; } };
const aTocco = () => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } };
// sul telefono lo scaricamento può non lasciare nessun file (succede su iPhone con l'app installata):
// lì si passa da «Condividi», che conferma solo se la copia è andata davvero; se non va, si scarica.
async function backup() {
  if (!S.ing.length && !S.ric.length) return toast('Non ci sono ancora dati da copiare.');
  if (puoCondividere() && aTocco() && await condividi() !== 'errore') return;
  const f = fileCopia(); scarica(f, f.name); fattaCopia(); toast('Copia scaricata: ' + f.name + '. Controlla che il file ci sia, poi mettilo al sicuro fuori da questo dispositivo.');
}
async function condividi() { try { const f = fileCopia(); await navigator.share({ files: [f], title: 'Copia Food cost SOS Cucina' }); fattaCopia(); toast('Copia fatta.'); return 'ok'; } catch (e) { return e && e.name === 'AbortError' ? 'annullato' : 'errore'; } }
function unisci(B) {
  const mF = {}, mI = {}, mR = {}, nuove = [], clona = x => JSON.parse(JSON.stringify(x)), libero = (L, id) => L.some(x => x.id === id) ? nid() : id;
  for (const f of B.forn) { const e = S.forn.find(x => uguale(x.nome, f.nome)); if (e) mF[f.id] = e.id; else { const n = clona(f); n.id = libero(S.forn, f.id); S.forn.push(n); mF[f.id] = n.id; } }
  for (const i of B.ing) { const e = S.ing.find(x => uguale(x.nome, i.nome)); if (e) mI[i.id] = e.id; else { const n = clona(i); n.id = libero(S.ing, i.id); n.forn = mF[i.forn] || null; S.ing.push(n); mI[i.id] = n.id; } }
  for (const r of B.ric) { const e = S.ric.find(x => uguale(x.nome, r.nome)); if (e) mR[r.id] = e.id; else { const n = clona(r); n.id = libero(S.ric, r.id); if (!uguale((B.meta || {}).periodo || '', S.meta.periodo || '')) n.vendute = null; S.ric.push(n); nuove.push(n); mR[r.id] = n.id; } }
  for (const n of nuove) for (const x of n.righe) x.ref = (x.tipo === 'ing' ? mI : mR)[x.ref] || x.ref;
  for (const m of B.menu) if (!S.menu.some(x => uguale(x.nome, m.nome))) { const n = clona(m); n.id = libero(S.menu, m.id); n.piatti = n.piatti.map(id => mR[id]).filter(Boolean); S.menu.push(n); }
}
$('fileRip').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const x = JSON.parse(await f.text()), d = x && x.dati ? x.dati : x;
    if (!d || !Array.isArray(d.ing) || !Array.isArray(d.forn)) throw new Error('formato');
    const B = migra(d), prima = foto(), ho = S.ing.length || S.ric.length;
    const dopo = t => { salva(); vai('home'); toast(t, () => torna(prima)); };
    chiedi('Ripristinare questa copia?', `<p style="margin:0 0 8px">Nel file${x.quando ? ' del ' + dt(String(x.quando).slice(0, 10)) : ''}: <b>${plur(B.ing.length, 'ingrediente', 'ingredienti')}, ${plur(B.ric.length, 'ricetta', 'ricette')}, ${plur(B.menu.length, 'menu', 'menu')}, ${plur(B.forn.length, 'fornitore', 'fornitori')}</b>.</p>${ho ? `<p style="margin:0 0 8px">Su questo dispositivo ora hai ${plur(S.ing.length, 'ingrediente', 'ingredienti')} e ${plur(S.ric.length, 'ricetta', 'ricette')}.</p><p style="margin:0"><b>Sostituisci</b> cancella i dati di adesso e mette quelli del file. <b>Unisci</b> aggiunge solo ciò che manca: se un nome c'è già, resta quello che hai ora.</p>` : ''}<p class="nota">Dopo il ripristino ricontrolla le ricette con allergeni incompleti.</p>`,
      ho ? [{ t: 'Unisci', f: () => { unisci(B); dopo('Copia unita ai dati di adesso.'); } }, { t: 'Sostituisci tutto', pri: true, f: () => { S = B; dopo('Copia ripristinata.'); } }] : [{ t: 'Ripristina', pri: true, f: () => { S = B; dopo('Copia ripristinata.'); } }]);
  } catch (err) { toast('Questo file non è una copia di Food cost SOS Cucina.'); }
});
const csv = R => '\uFEFF' + R.map(r => r.map(c => { c = String(c ?? ''); return /[";\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';')).join('\r\n');
const n2 = n => n == null || !isFinite(n) ? '' : n.toFixed(2).replace('.', ','), nP = n => n == null || !isFinite(n) ? '' : String(n).replace('.', ',');
const statoTesto = a => !a || a.stato === 'nc' ? 'DA COMPILARE' : a.stato === 'nessuno' ? 'dichiarato: nessuno dei 14' : (a.lista || []).map(c => { const d = ALLERGENI.find(x => x.c === c), t = (a.tipi || {})[c] || []; return (d ? d.n : c) + (t.length ? ' (' + t.join(', ') + ')' : ''); }).join(', ');
function csvIng() {
  const R = [['Ingrediente', 'Tipologia', 'Unità', 'Prezzo per unità (2 decimali)', 'Prezzo per unità (valore pieno)', 'Scarto %', 'Prezzo sul pulito', 'Acquisto', 'Fornitore', 'Data del prezzo', 'Allergeni', 'Ultima verifica allergeni']];
  for (const i of [...S.ing].sort(perNome)) { const e = erroreIngrediente(i), u = e ? null : unitario(i.acq) * FAM[i.fam].base; R.push([i.nome, i.cat || '', '€/' + FAM[i.fam].et, n2(u), nP(u), nP(i.scarto || 0), e ? '' : n2(u / (1 - (i.scarto || 0) / 100)), e ? e : conf(i), nf(i.forn), dt(i.data), statoTesto(i.all), dt(i.all && i.all.data)]); }
  R.push([], ['Prezzi di acquisto IVA esclusa. Esportato il ' + dt(oggi()) + ' da Food cost SOS Cucina, versione di prova.'], ['Allergeni: ' + AVVISO_ALLERGENI]);
  scarica(new Blob([csv(R)], { type: 'text/csv;charset=utf-8' }), 'ingredienti-' + oggi() + '.csv');
}
function csvRic() {
  const R = [['Ricetta', 'Tipo', 'Porzioni o resa', 'Costo ingredienti', 'Costo a porzione o per unità (2 decimali)', 'Costo (valore pieno)', 'Unità del costo', 'Prezzo in menu IVA inclusa', 'IVA %', 'Prezzo senza IVA', 'Food cost %', 'Margine a porzione', 'Porzioni vendute', 'Stato', 'Allergeni']];
  for (const r of [...S.ric].sort(perNome)) {
    const c = M.ricetta(r.id), a = M.allergeni(r.id), sub = r.tipo === 'sub', v = sub ? (c.costoUnita != null ? c.costoUnita * FAM[c.fam].base : null) : c.costoPorzione;
    R.push([r.nome, sub ? 'prep base' : 'piatto', sub ? (c.resaBase ? qb(c.resaBase, c.fam) : '') : nP(r.porzioni), n2(c.totale), n2(v), nP(v), sub ? '€/' + FAM[c.fam || 'g'].et : '€ a porzione', sub ? '' : n2(r.prezzo), sub ? '' : nP(r.iva >= 0 && r.iva != null ? r.iva : M.imp.iva), sub ? '' : n2(c.netto), sub ? '' : n2(c.fc), sub ? '' : n2(c.margine), sub ? '' : nP(r.vendute), c.ok ? 'completa' : 'INCOMPLETA: ' + c.errori.join('; '), testoAllergeni(a)]);
  }
  R.push([], ['Prezzi di acquisto IVA esclusa. Esportato il ' + dt(oggi()) + ' da Food cost SOS Cucina, versione di prova.'], ['Allergeni: ' + AVVISO_ALLERGENI]);
  scarica(new Blob([csv(R)], { type: 'text/csv;charset=utf-8' }), 'ricette-' + oggi() + '.csv');
}
/* ---------- importa da Excel, Word o CSV (la lettura del file sta in importa.js) ---------- */
let IMP = null;
const ERR_IMP = {
  grande: 'Il file è troppo grande (più di 15 MB).',
  vecchio: 'È un file del formato vecchio (.xls o .doc) oppure è protetto da password. Aprilo, salvalo come .xlsx o .docx senza password e riprova.',
  browser: 'Questo browser non riesce ad aprire i file Excel e Word. Aggiorna il browser, oppure salva il file come CSV.',
  formato: 'Non riesco a leggere questo file. Vanno bene .xlsx, .docx e .csv.',
  vuoto: 'Nel file non ho trovato tabelle né elenchi di ingredienti con le quantità.'
};
const lettera = j => { let s = ''; j++; while (j > 0) { s = String.fromCharCode(65 + (j - 1) % 26) + s; j = Math.floor((j - 1) / 26); } return s; };
const FAMN = { g: 'a peso', ml: 'a volume', pz: 'a pezzi' };
$('fileImp').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const no = t => { $('errFile').textContent = t; $('errFile').hidden = false; };
  try {
    const x = await FCIMP.leggi(f), T = x.tabelle.filter(t => t.righe.length > 1);
    if (!T.length) return no(ERR_IMP.vuoto);
    IMP = { file: f.name, tipo: x.tipo, T, i: 0, tutti: false, g: null };
    $('impFile').textContent = x.tipo + ' · ' + f.name;
    $('impTab').innerHTML = T.map((t, i) => `<option value="${i}">${esc(t.nome)} (${plur(t.righe.length, 'riga', 'righe')})</option>`).join('') + (T.length > 1 ? `<option value="tutti">Tutti insieme (${T.length})</option>` : '');
    $('boxTab').hidden = T.length < 2;
    scegliTab(); $('dImp').showModal(); $('dImp').scrollTop = 0;
  } catch (err) { no(ERR_IMP[err && err.message] || ERR_IMP.formato); }
});
// nuova tabella scelta: l'app prova a capire da sola cosa contiene e quali sono le colonne
function scegliTab() {
  const v = $('impTab').value; IMP.tutti = v === 'tutti'; IMP.i = IMP.tutti ? 0 : +v;
  const t = IMP.T[IMP.i]; IMP.g = FCIMP.indovina(t.righe); IMP.g.fisso = null; IMP.nome = t.nome;
  metti('itipo', t.daTesto ? 'ric' : IMP.g.tipo); campiImp(); esitoImp();
}
function campiImp() {
  const t = IMP.T[IMP.i], g = IMP.g, R = t.righe, tipo = radio('itipo'), N = Math.max(0, ...R.map(r => r.length));
  const cella = v => typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? '');
  const tit = j => { const h = g.testa >= 0 ? cella(R[g.testa][j]) : ''; return lettera(j) + (h ? ' · ' + h.slice(0, 28) : ''); };
  const sel = (id, et, val, vuoto, extra) => `<div><label for="${id}">${et}</label><select id="${id}"><option value="-1">${vuoto}</option>${(extra || []).map(([v, n]) => `<option value="${v}"${v === val ? ' selected' : ''}>${n}</option>`).join('')}${Array.from({ length: N }, (_, j) => `<option value="${j}"${j === val ? ' selected' : ''}>Colonna ${esc(tit(j))}</option>`).join('')}</select></div>`;
  const ricOpz = `<div><span class="lab">Che ricette sono</span><div class="opz"><label><input type="radio" name="icosa" value="piatto" ${IMP.cosa === 'sub' ? '' : 'checked'}> Piatti che vendi</label><label><input type="radio" name="icosa" value="sub" ${IMP.cosa === 'sub' ? 'checked' : ''}> Prep base</label><label><input type="checkbox" id="iSost" ${IMP.sost ? 'checked' : ''}> Sostituisci le ricette che hanno lo stesso nome</label></div></div>`;
  let h = '';
  if (IMP.tutti) h = '<p class="nota" style="margin:0">Per ogni foglio o tabella l\'app riconosce da sola le colonne' + (tipo === 'ric' ? ' e, se non c\'è una colonna con il nome della ricetta, usa il nome del foglio' : '') + '. Se uno non viene letto bene, importalo da solo.</p>' + (tipo === 'ric' ? ricOpz : '');
  else {
    h = `<div><label for="iTesta">Riga con i titoli delle colonne</label><select id="iTesta"><option value="-1">Non c'è: i dati partono dalla prima riga</option>${R.slice(0, 15).map((r, k) => `<option value="${k}"${k === g.testa ? ' selected' : ''}>Riga ${k + 1}: ${esc(r.filter(v => v !== '').map(cella).join(' · ').slice(0, 44) || 'vuota')}</option>`).join('')}</select></div>`;
    if (tipo === 'ing') h += sel('iNome', 'Nome dell\'ingrediente', g.col.nome, 'Scegli la colonna') + sel('iPrezzo', 'Prezzo', g.col.prezzo, 'Scegli la colonna')
      + sel('iUn', 'Il prezzo è per', g.fisso || g.col.un, 'Lo dice il file, accanto al prezzo o nel titolo', [['kg', 'Sempre al kg'], ['l', 'Sempre al litro'], ['pz', 'Sempre al pezzo']])
      + sel('iCat', 'Tipologia <i>(se c\'è)</i>', g.col.cat, 'Non c\'è')
      + sel('iCont', 'Confezione o formato <i>(se c\'è)</i>', g.col.cont, 'Non c\'è') + sel('iForn', 'Fornitore <i>(se c\'è)</i>', g.col.forn, 'Non c\'è') + sel('iScarto', 'Scarto o resa in % <i>(se c\'è)</i>', g.col.scarto, 'Non c\'è');
    else h += sel('iRic', 'Nome della ricetta', g.col.ric, 'Una ricetta sola: scrivo io il nome') + `<div id="boxNomeRic"><label for="iNomeRic">Nome della ricetta</label><input id="iNomeRic" maxlength="80" autocomplete="off" value="${esc(IMP.nome)}"></div>`
      + sel('iNome', 'Ingrediente', g.col.nome, 'Scegli la colonna') + sel('iQ', 'Quantità', g.col.q, 'Scegli la colonna')
      + sel('iUn', 'Unità', g.fisso || g.col.un, 'La dice il file, accanto alla quantità o nel titolo', [['g', 'Sempre grammi'], ['kg', 'Sempre kg'], ['ml', 'Sempre millilitri'], ['l', 'Sempre litri'], ['pz', 'Sempre pezzi']])
      + sel('iPorz', 'Porzioni <i>(se c\'è)</i>', g.col.porz, 'Non c\'è') + sel('iVend', 'Prezzo di vendita <i>(se c\'è)</i>', g.col.vend, 'Non c\'è') + ricOpz;
  }
  $('impCol').innerHTML = h;
  if ($('boxNomeRic')) $('boxNomeRic').hidden = g.col.ric >= 0;
  const da = g.testa + 1, cols = Array.from({ length: Math.min(N, 12) }, (_, j) => j);
  $('impAnte').innerHTML = IMP.tutti ? '' : `<span class="lab">Prime righe del file</span><div style="overflow:auto"><table><thead><tr>${cols.map(j => `<th scope="col">${esc(tit(j))}</th>`).join('')}</tr></thead><tbody>${R.slice(da, da + 4).map(r => '<tr>' + cols.map(j => `<td>${esc(cella(r[j]).slice(0, 40))}</td>`).join('') + '</tr>').join('')}</tbody></table></div>`;
}
// porta in IMP le scelte fatte nella finestra
function scelteImp() {
  const g = IMP.g, n = id => $(id) ? +$(id).value : null;
  for (const [id, c] of [['iNome', 'nome'], ['iPrezzo', 'prezzo'], ['iCont', 'cont'], ['iForn', 'forn'], ['iCat', 'cat'], ['iScarto', 'scarto'], ['iRic', 'ric'], ['iQ', 'q'], ['iPorz', 'porz'], ['iVend', 'vend']]) if ($(id)) g.col[c] = n(id);
  if ($('iUn')) { const v = $('iUn').value; g.fisso = isNaN(+v) ? v : null; g.col.un = isNaN(+v) ? -1 : +v; }
  if ($('iNomeRic')) { IMP.nome = $('iNomeRic').value.trim(); $('boxNomeRic').hidden = g.col.ric >= 0; }
  if ($('iSost')) { IMP.sost = $('iSost').checked; IMP.cosa = radio('icosa') || 'piatto'; }
}
// dal file alle voci da importare, senza toccare i dati
function leggiImp() {
  const tipo = radio('itipo'), d = { tipo, ing: [], ric: [], salt: [], note: [], tagliato: false, larghe: false, err: '' }, piu = IMP.tutti || IMP.T.length > 1;
  const una = (t, g, nome) => {
    if (t.tagliato) d.tagliato = true; if (t.larghe) d.larghe = true;
    const dove = k => (piu ? t.nome + ', ' : '') + 'riga ' + k, c = g.col, manca = tipo === 'ing' ? (c.nome < 0 || c.prezzo < 0) : (c.nome < 0 || c.q < 0);
    if (manca) { if (IMP.tutti) d.salt.push({ dove: t.nome, perche: 'non trovo le colonne che servono' }); else d.err = tipo === 'ing' ? 'Scegli la colonna del nome e quella del prezzo.' : 'Scegli la colonna dell\'ingrediente e quella della quantità.'; return; }
    if (tipo === 'ing') { for (const v of FCIMP.ingredienti(t.righe, c, g.testa, g.fisso)) { if (v.err) d.salt.push({ dove: dove(v.riga), perche: (v.nome ? v.nome + ': ' : '') + v.err }); else { d.ing.push(v); if (v.nota) d.note.push({ dove: dove(v.riga), perche: v.nome + ': ' + v.nota }); } } return; }
    if (c.ric < 0 && !nome) { d.err = 'Scrivi il nome della ricetta.'; return; }
    const x = FCIMP.ricette(t.righe, c, g.testa, nome, g.fisso);
    for (const r of x.ricette) { if (r.porz == null && t.porz) r.porz = t.porz; d.ric.push(r); }
    for (const s of x.saltate) d.salt.push({ dove: dove(s.riga), perche: s.perche });
    for (const s of x.note || []) d.note.push({ dove: dove(s.riga), perche: s.perche });
  };
  if (IMP.tutti) for (const t of IMP.T) una(t, FCIMP.indovina(t.righe), t.nome); else una(IMP.T[IMP.i], IMP.g, IMP.nome);
  return d;
}
// scrive in S le voci lette e conta cosa è cambiato. Chi chiama decide se salvare o tornare indietro.
function applicaImp(d) {
  const n = { nuovi: 0, agg: 0, uguali: 0, ricN: 0, ricS: 0, righe: 0, senzaPrezzo: 0, senzaPorz: 0, salt: [] }, giriPrima = S.ric.filter(r => M.ricetta(r.id).ciclo).length;
  for (const v of d.ing) {
    const i = S.ing.find(x => uguale(x.nome, v.nome));
    if (i && i.fam !== v.fam && !erroreIngrediente(i)) { n.salt.push({ dove: 'riga ' + v.riga, perche: v.nome + ': nell\'app è ' + FAMN[i.fam] + ', nel file è ' + FAMN[v.fam] + '. Correggilo a mano.' }); continue; }
    const forn = v.forn ? fornitore(v.forn) : i ? i.forn : null;
    const o = { nome: i ? i.nome : v.nome, fam: v.fam, scarto: v.scarto ?? (i ? i.scarto || 0 : 0), dens: i ? i.dens : null, pesoPz: i ? i.pesoPz : null, acq: v.acq };
    const cat = v.cat ? tipoGiusto(v.cat) : undefined; if (cat !== undefined) o.cat = cat;
    const stesso = i && JSON.stringify([i.acq, i.fam]) === JSON.stringify([o.acq, o.fam]);
    if (stesso && (i.scarto || 0) === o.scarto && i.forn === forn && (cat === undefined || cat === (i.cat || ''))) { n.uguali++; continue; }
    scrivi(o, stesso ? i.data : oggi(), forn, i); if (i) n.agg++; else n.nuovi++;
  }
  for (const r of d.ric) {
    const e = S.ric.find(x => uguale(x.nome, r.nome)), sub = e ? e.tipo === 'sub' : IMP.cosa === 'sub';
    if (e && !IMP.sost) { n.salt.push({ dove: r.nome, perche: 'c\'è già una ricetta con questo nome' }); continue; }
    const righe = r.righe.map(y => {
      const s = S.ric.find(x => x.tipo === 'sub' && x !== e && uguale(x.nome, y.nome));
      if (s) return { id: nid(), tipo: 'ric', ref: s.id, q: y.q, un: y.un };
      let i = S.ing.find(x => uguale(x.nome, y.nome));
      if (!i) { const fam = FC.FAMU[y.un]; S.ing.push(i = { id: nid(), nome: y.nome, fam, scarto: 0, dens: null, pesoPz: null, acq: { modo: 'unit', prezzo: 0, un: FAM[fam].un[0] }, data: oggi(), forn: null, all: { stato: 'nc' }, storico: [] }); n.senzaPrezzo++; }
      return { id: nid(), tipo: 'ing', ref: i.id, q: y.q, un: y.un };
    });
    if (e) { e.righe = righe; if (!sub && r.porz > 0) e.porzioni = r.porz; if (!sub && r.vend > 0) e.prezzo = r.vend; n.ricS++; }
    else {
      S.ric.push({ id: nid(), nome: r.nome, tipo: sub ? 'sub' : 'piatto', porzioni: sub ? null : r.porz > 0 ? r.porz : 1, resa: sub ? { q: null, un: 'kg' } : null, varie: sub ? 0 : S.imp.varie, iva: S.imp.iva, prezzo: !sub && r.vend > 0 ? r.vend : null, pesoCotto: null, dens: null, proc: '', righe, creata: oggi() });
      n.ricN++; if (!sub && !(r.porz > 0)) n.senzaPorz++;
    }
    n.righe += righe.length;
  }
  n.fatto = n.nuovi + n.agg + n.ricN + n.ricS;
  // «Sostituisci» può chiudere un giro tra prep base (una contiene l'altra): si conta, per dirlo prima di importare
  if (n.ricS) { const M2 = motore(S); n.giri = S.ric.filter(r => M2.ricetta(r.id).ciclo).length - giriPrima; }
  return n;
}
const testoImp = (d, n) => d.tipo === 'ing'
  ? [plur(n.nuovi, 'ingrediente nuovo', 'ingredienti nuovi'), plur(n.agg, 'aggiornato', 'aggiornati'), n.uguali ? plur(n.uguali, 'già uguale', 'già uguali') : ''].filter(Boolean).join(' · ')
  : [plur(n.ricN, 'ricetta nuova', 'ricette nuove'), n.ricS ? plur(n.ricS, 'sostituita', 'sostituite') : '', plur(n.righe, 'riga', 'righe'), n.senzaPrezzo ? plur(n.senzaPrezzo, 'ingrediente nuovo senza prezzo', 'ingredienti nuovi senza prezzo') : ''].filter(Boolean).join(' · ');
// prova a vuoto: si applica, si conta e si torna subito ai dati di prima. Così l'anteprima dice esattamente quello che farà «Importa».
function esitoImp() {
  scelteImp();
  const d = leggiImp(); let n = null;
  if (!d.err) { const f = foto(); n = applicaImp(d); S = migra(JSON.parse(f)); M = motore(S); }
  const salt = d.salt.concat(n ? n.salt : []);
  let h = d.err ? '<b>' + esc(d.err) + '</b>' : '<b>Se importi:</b> ' + esc(testoImp(d, n)) + '.';
  if (n && n.giri > 0) h += '<br><b class="ko">Attenzione:</b> con questa importazione ' + (n.giri === 1 ? 'una ricetta resterebbe incompleta' : n.giri + ' ricette resterebbero incomplete') + ' per un giro tra prep base (una contiene l\'altra, e ci vanno di mezzo anche i piatti che le usano), finché non togli una delle due righe.';
  if (d.larghe) h += '<br><b class="ar">Il file ha più di 40 colonne: ho letto solo le prime 40.</b> Se i dati che servono stanno più a destra, sposta le colonne.';
  if (d.tagliato) h += '<br><b class="ar">Il file è molto lungo: ho letto solo le prime 3000 righe.</b> Per il resto, dividilo in più file.';
  if (d.note.length) h += `<details open style="margin-top:8px"><summary><b>${plur(d.note.length, 'riga da controllare', 'righe da controllare')}</b></summary><ul style="margin:6px 0 0;padding-left:20px">${d.note.slice(0, 40).map(s => `<li>${esc(s.dove)}: ${esc(s.perche)}</li>`).join('')}</ul></details>`;
  if (n && n.senzaPrezzo) h += '<br>Gli ingredienti senza prezzo li trovi in «Ingredienti»: finché non scrivi il prezzo, le ricette che li usano restano incomplete.';
  if (n && n.senzaPorz) h += '<br>' + (n.senzaPorz === 1 ? 'Un piatto non ha' : n.senzaPorz + ' piatti non hanno') + ' le porzioni nel file: metto 1, poi correggi.';
  if (n && d.tipo === 'ric' && IMP.cosa === 'sub' && n.ricN) h += '<br>Per le prep base, dopo, scrivi la resa totale: serve per il costo al kg.';
  if (salt.length) h += `<details style="margin-top:8px"><summary><b>${plur(salt.length, 'riga saltata', 'righe saltate')}</b>: guarda perché</summary><ul style="margin:6px 0 0;padding-left:20px">${salt.slice(0, 60).map(s => `<li>${esc(s.dove)}: ${esc(s.perche)}</li>`).join('')}${salt.length > 60 ? '<li>… e altre ' + (salt.length - 60) + '</li>' : ''}</ul></details>`;
  $('impEsito').innerHTML = h; $('impVai').disabled = !(n && n.fatto);
}
$('fImp').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'impTab') return scegliTab();
  scelteImp();
  if (t.id === 'iTesta') { IMP.g.testa = +t.value; campiImp(); } else if (t.name === 'itipo') campiImp();
  esitoImp();
});
$('fImp').addEventListener('input', e => { if (e.target.id === 'iNomeRic') esitoImp(); });
$('fImp').addEventListener('submit', e => {
  e.preventDefault(); scelteImp();
  const d = leggiImp(); if (d.err) return;
  const f = foto(), n = applicaImp(d);
  if (!n.fatto) { S = migra(JSON.parse(f)); M = motore(S); return; }
  salva(); $('dImp').close(); vai(d.tipo === 'ing' ? 'ing' : 'ric'); toast('Importato: ' + testoImp(d, n), () => torna(f));
});

function esempio() {
  const f = fornitore('Fornitore di esempio'), id = {}, nes = { stato: 'nessuno', data: oggi() };
  const CE = { 'Pomodori pelati': 'Conserve e scatolame', Cipolla: 'Ortofrutta', 'Olio extravergine': 'Oli, aceti e condimenti', Basilico: 'Spezie ed erbe', Penne: 'Pasta, riso e farine', Parmigiano: 'Latticini e uova', Uova: 'Latticini e uova' };
  for (const [nome, fam, prezzo, pezzi, cont, un, scarto, dens, pesoPz, all] of [
    ['Pomodori pelati', 'g', 27, 6, 2.5, 'kg', 0, null, null, nes], ['Cipolla', 'g', 12, 1, 10, 'kg', 10, null, 150, nes], ['Olio extravergine', 'ml', 41.4, 1, 5, 'l', 0, .92, null, nes],
    ['Basilico', 'g', 1.6, 1, 100, 'g', 40, null, null, { stato: 'nc' }], ['Penne', 'g', 7.5, 1, 5, 'kg', 0, null, null, { stato: 'si', lista: ['glutine'], tipi: { glutine: ['grano'] }, data: oggi() }],
    ['Parmigiano', 'g', 72, 1, 4, 'kg', 10, null, null, { stato: 'si', lista: ['latte'], tipi: {}, data: oggi() }], ['Uova', 'pz', 7.2, 30, 1, 'pz', 0, null, 55, { stato: 'si', lista: ['uova'], tipi: {}, data: oggi() }]]) {
    const e = S.ing.find(x => uguale(x.nome, nome)); id[nome] = e ? e.id : scrivi({ nome, cat: CE[nome], fam, scarto, dens, pesoPz, acq: { modo: 'conf', prezzo, un, pezzi, cont } }, oggi(), f, null, all).id;
  }
  const riga = (nome, q, un) => ({ id: nid(), tipo: 'ing', ref: id[nome], q, un });
  if (!S.ric.some(r => uguale(r.nome, 'Salsa di pomodoro')) && !S.ric.some(r => uguale(r.nome, 'Penne al pomodoro'))) {
    const salsa = { id: nid(), nome: 'Salsa di pomodoro', tipo: 'sub', porzioni: null, resa: { q: 2, un: 'kg' }, varie: 0, iva: S.imp.iva, prezzo: null, pesoCotto: null, dens: null, proc: 'Soffriggere la cipolla nell\'olio, unire i pelati, cuocere 40 minuti. Basilico a fine cottura.', righe: [riga('Pomodori pelati', 2, 'kg'), riga('Cipolla', 200, 'g'), riga('Olio extravergine', 100, 'g'), riga('Basilico', 20, 'g')], creata: oggi() };
    const penne = { id: nid(), nome: 'Penne al pomodoro', tipo: 'piatto', porzioni: 4, resa: null, varie: 5, iva: 10, prezzo: 9, pesoCotto: null, dens: null, proc: '', righe: [riga('Penne', 320, 'g'), { id: nid(), tipo: 'ric', ref: salsa.id, q: 400, un: 'g' }, riga('Parmigiano', 40, 'g'), riga('Basilico', 4, 'g')], creata: oggi() };
    S.ric.push(salsa, penne); S.menu.push({ id: nid(), nome: 'Menu di esempio', piatti: [penne.id] });
  }
  salva(); disegna(); toast('Esempio caricato: prezzi e allergeni sono inventati.');
}

/* ---------- eventi ---------- */
let installa = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installa = e; $('boxInstalla').hidden = false; });
const AZ = {
  nuovaRic: () => apriRic(null, vista === 'home' ? $('qh').value.trim() : vista === 'ric' ? $('qr').value.trim() : ''),
  nuovoIng: () => apri(null, vista === 'home' ? $('qh').value.trim() : $('q').value.trim()),
  visto: () => { S.meta.visto = true; salva(false); disegna(); },
  esempio, backup, condividi, csvIng, csvRic, stampaRic, stampaCucina, stampaMenu,
  ripristina: () => $('fileRip').click(),
  importa: () => { $('errFile').hidden = true; $('fileImp').click(); },
  installa: async () => { if (!installa) return; installa.prompt(); try { await installa.userChoice; } catch (e) { /* niente */ } installa = null; $('boxInstalla').hidden = true; },
  svuota: () => chiedi('Cancellare tutto?', '<p style="margin:0">Ingredienti, ricette, menu, fornitori e storico spariscono da questo dispositivo. Se non hai una copia, non si recuperano.</p>', [{ t: 'Cancella tutto', via: true, f: () => { const f = foto(); S = migra({ meta: { visto: true } }); salva(false); viaBozza(); vai('home'); toast('Dati cancellati', () => torna(f)); } }]),
  modRic: () => apriRic(curR), riga: () => apriRiga(null),
  alVolo: () => apri(null, $('qriga').value.trim(), true),
  duplica: () => { salvaProc(); const r = ric(curR), n = JSON.parse(JSON.stringify(r)); n.id = nid(); let k = 1, nome; do { nome = r.nome + ' (copia' + (k > 1 ? ' ' + k : '') + ')'; k++; } while (S.ric.some(x => uguale(x.nome, nome))); n.nome = nome; n.righe.forEach(x => x.id = nid()); n.vendute = null; S.ric.push(n); salva(); vai('det', n.id); toast('Creata: ' + nome); },
  viaRic: () => { const r = ric(curR), U = M.usi('ric', r.id).length; chiedi('Eliminare ' + r.nome + '?', `<p style="margin:0">${U ? '<b>È usata in ' + plur(U, 'ricetta', 'ricette') + '</b>: resteranno incomplete finché non la sostituisci. ' : ''}Viene tolta anche dai menu.</p>`, [{ t: 'Elimina', via: true, f: () => { const f = foto(); S.ric = S.ric.filter(x => x !== r); for (const m of S.menu) m.piatti = m.piatti.filter(id => id !== r.id); salva(); vai('ric'); toast('Eliminata: ' + r.nome, () => torna(f)); } }]); },
  copiaElenco: async () => !daSist ? toast('Non mancano dati: nell\'elenco ci sono solo food cost da rivedere.') : toast(await copia('Food cost · da sistemare, ' + dt(oggi()) + '\n\n' + daSist) ? 'Elenco copiato: incollalo in un messaggio o in un foglio.' : 'Non sono riuscito a copiare: questo browser non lo permette.'),
  vendite: () => apriVend(vista === 'mdet' ? curM : TUTTI), prezzi: () => apriPrezzi(vista === 'home'), scala: () => apriScala(),
  nuovoMenu: () => apriMenu(null), modMenu: () => apriMenu(curM), piatti: apriPiatti,
  viaMenu: () => { const m = menu(curM); chiedi('Eliminare ' + m.nome + '?', '<p style="margin:0">I piatti restano in «Ricette».</p>', [{ t: 'Elimina', via: true, f: () => { const f = foto(); S.menu = S.menu.filter(x => x !== m); salva(); vai('menu'); toast('Eliminato: ' + m.nome, () => torna(f)); } }]); },
  viaFor: () => { const f = foto(), n = curF.nome; S.forn = S.forn.filter(x => x !== curF); salva(); $('dFor').close(); disegna(); toast('Eliminato: ' + n, () => torna(f)); }
};
const chiudiTutti = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.v) { chiudiTutti(); vai(d.v); }
  else if (d.chiudi !== undefined) { const g = b.closest('dialog'); if (g.id === 'dIng') viaBozza(); g.close(); }
  else if (d.sc) { const [t, id] = d.sc.split(':'); scegli(t, id); }
  else if (d.riga) apriRiga(d.riga);
  else if (d.r) { chiudiTutti(); viaBozza(); vai('det', d.r); }
  else if (d.m) { daHome = vista === 'home'; ordM = 'menu'; vai('mdet', d.m); }
  else if (d.i) { if ($('dFor').open) $('dFor').close(); apri(d.i); }
  else if (d.f) apriFor(d.f);
  else if (d.az && AZ[d.az]) AZ[d.az]();
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.name === 'filtro') return vRic();
  if (el.name === 'sotto') return vIng();
  if (el.name === 'ordm') { ordM = el.value; vMdet(); const f = document.querySelector('input[name=ordm]:checked'); if (f) f.focus(); return; }
  if (el.name === 'ord') { S.meta.ord = el.value; salva(false); return vIng(); }
  if (el.dataset.imp) {
    const k = el.dataset.imp, v = num(el.value), ok = k === 'target' ? v >= 1 && v <= 99 : k === 'toll' ? v >= 0 && v <= 50 : v >= 0 && v <= 99;
    el.setAttribute('aria-invalid', String(!ok)); if (!ok) return toast('Valore non valido: scrivi un numero.');
    S.imp[k] = v; salva(); return;
  }
  if (el.dataset.c) {
    const r = ric(curR), c = el.dataset.c; if (!r) return;
    if (c === 'resaun') { r.resa = r.resa || { q: null }; r.resa.un = el.value; }
    else {
      const t = el.value.trim(), v = num(t), ok = !t || (c === 'vendute' ? v >= 0 && v <= 1e6 && Number.isInteger(v) : c === 'iva' || c === 'varie' ? v >= 0 && v < 100 : v > 0);
      el.setAttribute('aria-invalid', String(!ok)); if (!ok) return toast(c === 'vendute' ? 'Scrivi un numero intero di porzioni, oppure lascia vuoto.' : 'Valore non valido: scrivi un numero.');
      const val = t ? v : null;
      if (c === 'resaq') { r.resa = r.resa || { un: 'kg' }; r.resa.q = val; } else r[c] = val;
    }
    salva(); aggDet();
  }
});
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'qh') vHome(); else if (id === 'qr') vRic(); else if (id === 'q') vIng();
  else if (id === 'fcVoluto') aggPrezzo();
  else if (id === 'detProc') { clearTimeout(tProc); tProc = setTimeout(salvaProc, 700); }
});
addEventListener('pagehide', salvaProc);
document.querySelectorAll('dialog').forEach(d => d.addEventListener('cancel', () => { if (d.id === 'dIng') viaBozza(); }));

// la stessa app aperta in un'altra scheda (o installata) ha salvato: si prendono i suoi dati, per non sovrascriverli con quelli vecchi
addEventListener('storage', e => {
  if (e.key !== K || !e.newValue) return;
  try { const x = JSON.parse(e.newValue); if (!(x && Array.isArray(x.ing) && Array.isArray(x.forn))) return; clearTimeout(tProc); chiudiTutti(); viaBozza(); S = migra(x); M = motore(S); disegna(); toast('Dati aggiornati da un\'altra scheda'); } catch (_) { /* dato non leggibile: si tiene quello che c'è */ }
});

/* ---------- avvio ---------- */
$('noLeggo').hidden = !illeggibile;
salva(false);
try { history.replaceState({ v: 'home' }, ''); } catch (e) { /* niente */ }
disegna();
{ const h = location.hash.slice(1); if (['ric', 'ing', 'menu', 'dati'].includes(h)) vai(h, null, true); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) { /* niente */ }
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
try { const b = JSON.parse(localStorage.getItem(KB) || 'null'); if (b && b.c) { vai('ing'); apri(b.id); metti('fam', b.fam); metti('modo', b.modo); forma(); for (const i of CAMPI) if (b.c[i] != null) $(i).value = b.c[i]; calcola(); formaCat();
  if (b.al && typeof b.al === 'object') { const L = Array.isArray(b.al.lista) ? b.al.lista : [], T = Array.isArray(b.al.tipi) ? b.al.tipi : []; if (['nc', 'nessuno', 'si'].includes(b.al.ast)) metti('ast', b.al.ast); document.querySelectorAll('[data-all]').forEach(e => e.checked = L.includes(e.dataset.all)); document.querySelectorAll('[data-tipo]').forEach(e => e.checked = T.includes(e.dataset.tipo + '|' + e.value)); $('alldata').value = /^\d{4}-\d\d-\d\d$/.test(b.al.data || '') ? b.al.data : ''; formaAll(); } } } catch (e) { viaBozza(); }
window.FCAPP = { stato: () => S, motore: () => M };
})();
