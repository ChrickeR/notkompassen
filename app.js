{
// Ställena ligger i data.js; besökarnas tips hämtas från databasen (samlingen "tips").
const K = window.KALLOR, T = ['typ','stad','n','niva','t','ar','k'];
const platser = window.PLATSER.map(r => Object.fromEntries(T.map((k, i) => [k, r[i]])));
let besok = [];

const issues = [
  {d:'2026-12-17', h:'Julbordet: så frågar du rätt', t:'Sju frågor att ställa innan du bokar julbord, och varför knäcken ofta är den farligaste rätten.'},
  {d:'2026-12-10', h:'Lussebullar utan mandelmassa', t:'Vårt recept med vaniljfyllning, och hur du hittar nötfria semlor inför februari.'},
  {d:'2026-12-03', h:'Skidresa med adrenalinpenna', t:'Hur du håller pennan varm i backen och vad du ska fråga fjällhotellet.'},
];

const checks = [
  'Två adrenalinpennor, kontrollera bäst före-datum',
  'Skriftlig behandlingsplan och läkarintyg på engelska',
  'Allergikort på resmålets språk',
  'Antihistamin och övriga mediciner enligt din plan',
  'Egna mellanmål för resan och första dagen',
  'Reseförsäkring som täcker akut sjukvård',
  'EU-kortet om du reser inom EU',
  'Adress till närmaste sjukhus på resmålet',
];

const phrases = [
  ['Engelska','I have a severe allergy to peanuts and tree nuts. Even small traces can be life-threatening. Does this dish contain nuts, peanuts or nut oil?'],
  ['Tyska','Ich habe eine schwere Allergie gegen Erdnüsse und Nüsse. Schon kleinste Spuren können lebensgefährlich sein. Enthält dieses Gericht Nüsse, Erdnüsse oder Nussöl?'],
  ['Franska','J\u2019ai une allergie grave aux arachides et aux fruits à coque. Même des traces peuvent mettre ma vie en danger. Ce plat contient-il des noix, des cacahuètes ou de l\u2019huile de noix\u00a0?'],
  ['Spanska','Tengo una alergia grave a los cacahuetes y a los frutos secos. Incluso pequeñas trazas pueden poner en peligro mi vida. ¿Este plato contiene frutos secos, cacahuetes o aceite de frutos secos?'],
  ['Italienska','Ho una grave allergia alle arachidi e alla frutta a guscio. Anche piccole tracce possono essere pericolose per la mia vita. Questo piatto contiene frutta a guscio, arachidi o olio di arachidi?'],
];

const niv = {3:['d3','Nötfritt'], 2:['d2','Nötfri meny'], 1:['d1','Hjälpsamma']};
const nu = new Date().getFullYear();
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// Lista och filter
const typer = ['Alla', 'Restaurang', 'Kafé & bageri', 'Hotell', 'Nöje & kultur'];
let typ = 'Alla';
const alla = () => [...platser, ...besok];

const drawOrter = () => {
  const v = $('stad').value;
  $('stad').innerHTML = '<option value="">Alla orter</option>' + [...new Set(alla().map(p => p.stad))]
    .sort((a, b) => a.localeCompare(b, 'sv')).map(s => `<option>${esc(s)}</option>`).join('');
  $('stad').value = v;
};
const drawChips = () => {
  $('typer').innerHTML = typer.map(t => `<button type="button" class="chip" aria-pressed="${t===typ}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
};

const matches = () => {
  const q = $('q').value.trim().toLowerCase(), s = $('stad').value, n = +$('niva').value || 0, ny = $('nya').checked;
  return alla().filter(p =>
    (!q || [p.n, p.stad, p.typ, p.t].join(' ').toLowerCase().includes(q)) &&
    (!s || p.stad === s) && (typ === 'Alla' || p.typ === typ) && p.niva >= n && (!ny || (p.ar || 0) >= 2020)
  ).sort((a, b) => b.niva - a.niva || (b.ar || 0) - (a.ar || 0) || a.stad.localeCompare(b.stad, 'sv'));
};

const safeUrl = u => /^https:\/\//.test(u || '') ? u : '';
const kalla = p => {
  if (p.besok) {
    const u = safeUrl(p.url);
    return `Tips från besökare ${p.ar}, inte kontrollerat${u ? ` · <a href="${esc(u)}" rel="noopener">webbplats</a>` : ''}`;
  }
  const [namn, url] = K[p.k];
  const ar = !p.ar ? '<span class="old">Årtal saknas</span>'
    : nu - p.ar >= 5 ? `<span class="old">Uppgift från ${p.ar}</span>` : `Uppgift från ${p.ar}`;
  return `${ar} · <a href="${esc(url)}" rel="noopener">${esc(namn)}</a>`;
};

const draw = () => {
  const r = matches();
  $('count').textContent = r.length === 1 ? '1 ställe' : `${r.length} ställen`;
  $('list').innerHTML = r.length ? r.map(p => `
    <article class="card${p.besok ? ' visitor' : ''}">
      <div class="top"><span>${esc(p.typ)}</span><span>${esc(p.stad)}</span></div>
      <h3>${esc(p.n)}</h3>
      <div class="lvl"><i class="dot ${niv[p.niva][0]}"></i>${niv[p.niva][1]}</div>
      <p>${esc(p.t)}</p>
      <div class="src">${kalla(p)}</div>
    </article>`).join('')
    : `<div class="empty"><b>Inga ställen matchar.</b><br>Känner du till något? <a href="#tipsa">Lägg till det</a>.</div>`;
};

$('typer').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  typ = b.dataset.t; drawChips(); draw();
});
['q','stad','niva','nya'].forEach(id => $(id).addEventListener('input', draw));
$('heroSearch').addEventListener('submit', e => {
  e.preventDefault(); draw();
  $('platser').scrollIntoView();
});
addEventListener('claude:export', e => e.detail.setRows('#list', alla().map(p => ({
  Namn: p.n, Typ: p.typ, Ort: p.stad, 'Nivå': niv[p.niva][1], Beskrivning: p.t, 'År': p.ar || '',
  'Källa': p.besok ? 'Tips från besökare' : K[p.k][0], 'Länk': p.besok ? safeUrl(p.url) : K[p.k][1],
}))));
$('antal').textContent = `${platser.length} ställen i Sverige`;

// Besökarnas tips
let db = null;
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const fromDoc = d => {
  const x = d.data();
  return { besok: true, n: clean(x.n, 80), stad: clean(x.stad, 40), typ: typer.includes(x.typ) && x.typ !== 'Alla' ? x.typ : 'Restaurang',
    niva: [1,2,3].includes(x.niva) ? x.niva : 1, t: clean(x.t, 400), url: clean(x.url, 200), ar: +x.ar || nu };
};
(async () => {
  try { db = await window.claude?.use?.('db'); } catch { db = null; }
  if (!db) { $('tipMsg').textContent = 'Logga in för att lägga till ställen.'; return; }
  db.collection('tips').onSnapshot(snap => {
    besok = snap.docs.map(fromDoc).filter(p => p.n && p.stad);
    drawOrter(); draw();
  }, () => {});
})();
$('tipForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!db) { $('tipMsg').textContent = 'Det går inte att spara just nu. Logga in och försök igen.'; return; }
  const doc = { n: clean($('tName').value, 80), stad: clean($('tCity').value, 40), typ: $('tType').value,
    niva: +$('tLvl').value, t: clean($('tWhy').value, 400), url: clean($('tUrl').value, 200), ar: nu, skapad: Date.now() };
  $('tBtn').disabled = true;
  try {
    await db.doc('tips/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)).set(doc);
    $('tipMsg').textContent = `Tack! ${doc.n} ligger nu i listan.`;
    e.target.reset();
  } catch {
    $('tipMsg').textContent = 'Det gick inte att spara. Du kanske saknar behörighet att lägga till.';
  }
  $('tBtn').disabled = false;
});

// Checklista
const done = store.get('nf-checks', []);
$('checks').innerHTML = checks.map((c, i) => `<li><label><input type="checkbox" id="c${i}" ${done.includes(i)?'checked':''}><span>${esc(c)}</span></label></li>`).join('');
$('checks').addEventListener('change', () => {
  store.set('nf-checks', checks.map((_, i) => i).filter(i => $('c'+i).checked));
});

// Fraser
$('phrases').innerHTML = phrases.map(([l, t], i) => `
  <div class="ph"><div><b>${esc(l)}</b><p id="p${i}">${esc(t)}</p></div>
  <button type="button" data-i="${i}">Kopiera</button></div>`).join('');
$('phrases').addEventListener('click', async e => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  try { await navigator.clipboard.writeText(phrases[b.dataset.i][1]); b.textContent = 'Kopierad'; }
  catch { b.textContent = 'Markera texten'; }
  setTimeout(() => b.textContent = 'Kopiera', 1800);
});

// Veckobrev
const fmt = d => { const [y,m,da] = d.split('-').map(Number); return new Date(y, m-1, da).toLocaleDateString('sv-SE', {day:'numeric', month:'long', year:'numeric'}); };
$('issues').innerHTML = issues.map(i => `<div class="issue"><time datetime="${i.d}">Torsdag ${fmt(i.d)}</time><h3>${esc(i.h)}</h3><p>${esc(i.t)}</p></div>`).join('')
  + '<p class="small" style="color:inherit;opacity:.7;margin-top:10px">Exempel på hur breven ser ut.</p>';
$('nlForm').addEventListener('submit', e => {
  e.preventDefault();
  $('nlMsg').className = 'ok';
  $('nlMsg').textContent = 'Tack! Utskicken är inte igång än, så adressen sparas inte ännu.';
  e.target.reset();
});

drawOrter(); drawChips(); draw();
}
