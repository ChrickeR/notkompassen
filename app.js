{
// Ställena ligger i data.js; besökarnas tips hämtas från databasen (samlingen "tips").
const K = window.KALLOR, T = ['typ','stad','n','niva','t','nar','k'];
const platser = window.PLATSER.map(r => Object.fromEntries(T.map((k, i) => [k, r[i]])))
  .map(p => ({ ...p, ar: +(String(p.nar).match(/\d{4}/) || [0])[0] }));
let besok = [];

const issues = [
  {d:'2026-12', h:'Lussebullar utan mandelmassa', t:'Vårt recept med vaniljfyllning, och hur du hittar nötfria semlor inför februari.'},
  {d:'2026-11', h:'Julbordet: så frågar du rätt', t:'Sju frågor att ställa innan du bokar julbord, och varför du alltid ska fråga om knäcken.'},
  {d:'2026-10', h:'Skidresa med adrenalinpenna', t:'Hur du håller pennan varm i backen och vad du ska fråga fjällhotellet.'},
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
  ['Svenska','Jag har svår allergi mot jordnötter och nötter. Även små spår kan vara livsfarliga. Innehåller rätten nötter, jordnötter eller nötolja?'],
  ['Engelska','I have a severe allergy to peanuts and tree nuts. Even small traces can be life-threatening. Does this dish contain nuts, peanuts or nut oil?'],
  ['Tyska','Ich habe eine schwere Allergie gegen Erdnüsse und Nüsse. Schon kleinste Spuren können lebensgefährlich sein. Enthält dieses Gericht Nüsse, Erdnüsse oder Nussöl?'],
  ['Franska','J\u2019ai une allergie grave aux arachides et aux fruits à coque. Même des traces peuvent mettre ma vie en danger. Ce plat contient-il des noix, des cacahuètes ou de l\u2019huile de noix\u00a0?'],
  ['Spanska','Tengo una alergia grave a los cacahuetes y a los frutos secos. Incluso pequeñas trazas pueden poner en peligro mi vida. ¿Este plato contiene frutos secos, cacahuetes o aceite de frutos secos?'],
  ['Italienska','Ho una grave allergia alle arachidi e alla frutta a guscio. Anche piccole tracce possono essere pericolose per la mia vita. Questo piatto contiene frutta a guscio, arachidi o olio di arachidi?'],
];

const niv = {3:['p3','Nötfritt'], 2:['p2','Nötfri meny'], 1:['p1','Hjälpsamma']};
const nu = new Date().getFullYear();
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// Språk: sidan ritas på svenska och översätts sedan text för text med en.js
const EN = window.EN, saved = store.get('nf-lang', 'sv');
let lang = saved === 'en' ? 'en' : 'sv';
const L = (sv, en) => lang === 'en' ? en : sv;
const sv = new WeakMap();
const swap = (key, name, now, set) => {
  const m = sv.get(key) || {}, o = m[name];
  const src = o && (now === o || now === EN[o]) ? o : now;
  sv.set(key, { ...m, [name]: src });
  const out = lang === 'en' && Object.hasOwn(EN, src) ? EN[src] : src;
  if (out !== now) set(out);
};
const tr = () => {
  document.documentElement.lang = lang;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, now = n.nodeValue.trim().replace(/\s+/g, ' ');
    if (!now || /^(SCRIPT|STYLE)$/.test(n.parentNode.tagName) || n.parentNode.closest('[data-raw]')) continue;
    swap(n, 't', now, v => { n.nodeValue = n.nodeValue.match(/^\s*/)[0] + v + n.nodeValue.match(/\s*$/)[0]; });
  }
  document.querySelectorAll('[placeholder],[aria-label],img[alt]').forEach(e => ['placeholder', 'aria-label', 'alt'].forEach(a =>
    e.hasAttribute(a) && swap(e, a, e.getAttribute(a), v => e.setAttribute(a, v))));
};

// Lista och filter
const typer = ['Alla', 'Restaurang', 'Kafé & bageri', 'Hotell', 'Nöje & kultur', 'Butik'];
let typ = 'Alla';
const alla = () => $('bes').checked ? [...platser, ...besok] : platser;
const SIDA = 24;
let visa = SIDA;

const drawOrter = () => {
  const v = $('stad').value;
  $('stad').innerHTML = '<option value="">Alla orter</option>' + [...new Set(alla().map(p => p.stad))]
    .sort((a, b) => a.localeCompare(b, 'sv')).map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  $('stad').value = v;
};
const drawChips = () => {
  $('typer').innerHTML = typer.map(t => `<button type="button" class="chip" aria-pressed="${t===typ}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
};

const matches = () => {
  const q = $('q').value.trim().toLowerCase(), s = $('stad').value, n = +$('niva').value || 0;
  return alla().filter(p =>
    (!q || [p.n, p.stad, p.typ, p.t, EN[p.stad], EN[p.typ], EN[p.t]].join(' ').toLowerCase().includes(q)) &&
    (!s || p.stad === s) && (typ === 'Alla' || p.typ === typ) && p.niva >= n
  ).sort((a, b) => b.niva - a.niva || (b.ar || 0) - (a.ar || 0) || a.stad.localeCompare(b.stad, 'sv'));
};

const safeUrl = u => /^https:\/\//.test(u || '') ? u : '';
const kalla = p => {
  if (p.besok) {
    const u = safeUrl(p.url);
    return `${L('Tips från besökare', 'Visitor’s tip')} ${p.ar}, ${L('inte kontrollerat', 'not verified')}${u ? ` · <a href="${esc(u)}" rel="noopener">webbplats</a>` : ''}`;
  }
  const [namn, url] = K[p.k];
  return `${L('Uppgift från', 'Information from')} ${esc(L(p.nar, p.nar.replace('dec', 'Dec').replace('aug', 'Aug')))} · <a href="${esc(url)}" rel="noopener">${esc(namn)}</a>`;
};

const kort = p => `
    <article class="card${p.besok ? ' visitor' : ''}">
      <div class="top"><span class="pill ${niv[p.niva][0]}">${niv[p.niva][1]}</span><span>${esc(p.stad)}</span></div>
      <h3 data-raw>${esc(p.n)}</h3>
      <span class="small">${esc(p.typ)}</span>
      <p${p.besok ? ' data-raw' : ''}>${esc(p.t)}</p>
      <div class="src">${kalla(p)}</div>
    </article>`;

const draw = () => {
  const r = matches();
  $('count').textContent = `${r.length} ${r.length === 1 ? L('ställe', 'place') : L('ställen', 'places')}`;
  $('more').hidden = r.length <= visa;
  $('more').textContent = `${L('Visa', 'Show')} ${Math.min(SIDA, r.length - visa)} ${L('till', 'more')}`;
  $('list').innerHTML = r.length ? r.slice(0, visa).map(kort).join('')
    : `<div class="empty"><b>Inga ställen matchar.</b><br>Känner du till något? <a href="#tipsa">Lägg till det</a></div>`;
  $('top3').innerHTML = [...platser].sort((a, b) => b.niva - a.niva).slice(0, 3).map(kort).join('');
  tr();
};

$('typer').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  typ = b.dataset.t; visa = SIDA; drawChips(); draw();
});
['q','stad','niva','bes'].forEach(id => $(id).addEventListener('input', () => { visa = SIDA; draw(); }));
$('more').addEventListener('click', () => { visa += SIDA; draw(); });
$('heroSearch').addEventListener('submit', e => {
  e.preventDefault();
  $('q').value = $('hq').value; $('stad').value = ''; $('niva').value = ''; typ = 'Alla'; visa = SIDA;
  drawChips(); draw(); location.hash = 'platser';
});
addEventListener('claude:export', e => e.detail.setRows('#list', alla().map(p => ({
  Namn: p.n, Typ: p.typ, Ort: p.stad, 'Nivå': niv[p.niva][1], Beskrivning: p.t, 'Uppgift från': p.nar || p.ar || '',
  'Källa': p.besok ? 'Tips från besökare' : K[p.k][0], 'Länk': p.besok ? safeUrl(p.url) : K[p.k][1],
}))));


// Besökarnas tips
let db = null;
const tipLage = () => { $('tipMsg').textContent = window.claude ? L('Logga in för att lägga till ställen.', 'Sign in to add places.')
  : L('Det går inte att lämna tips på den här adressen ännu.', 'Tips can’t be submitted at this address yet.'); };
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const fromDoc = d => {
  const x = d.data();
  return { besok: true, n: clean(x.n, 80), stad: clean(x.stad, 40), typ: typer.includes(x.typ) && x.typ !== 'Alla' ? x.typ : 'Restaurang',
    niva: [1,2,3].includes(x.niva) ? x.niva : 1, t: clean(x.t, 400), url: clean(x.url, 200), ar: +x.ar || nu };
};
(async () => {
  try { db = await window.claude?.use?.('db'); } catch { db = null; }
  if (!db) {
    // Utanför Claude finns ingen databas, så formuläret stängs i stället för att be om en inloggning som inte finns
    if (!window.claude) $('tipForm').querySelectorAll('input,select,textarea,button').forEach(x => { x.disabled = true; });
    tipLage(); return;
  }
  db.collection('tips').onSnapshot(snap => {
    besok = snap.docs.map(fromDoc).filter(p => p.n && p.stad);
    drawOrter(); stats(); draw();
  }, () => {});
})();
$('tipForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!db) { $('tipMsg').textContent = L('Det går inte att spara just nu. Logga in och försök igen.', 'Saving isn’t possible right now. Sign in and try again.'); return; }
  const doc = { n: clean($('tName').value, 80), stad: clean($('tCity').value, 40), typ: $('tType').value,
    niva: +$('tLvl').value, t: clean($('tWhy').value, 400), url: clean($('tUrl').value, 200), ar: nu, skapad: Date.now() };
  $('tBtn').disabled = true;
  try {
    await db.doc('tips/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)).set(doc);
    $('tipMsg').textContent = L(`Tack! ${doc.n} ligger nu i listan.`, `Thank you! ${doc.n} is now in the list.`);
    e.target.reset();
  } catch {
    $('tipMsg').textContent = L('Det gick inte att spara. Du kanske saknar behörighet att lägga till.', 'It couldn’t be saved. You may not have permission to add places.');
  }
  $('tBtn').disabled = false;
});

// Checklista
const done = store.get('nf-checks', []);
$('checks').innerHTML = checks.map((c, i) => `<li><label><input type="checkbox" id="c${i}" ${done.includes(i)?'checked':''}><span>${esc(c)}</span></label></li>`).join('');
$('checks').addEventListener('change', () => {
  store.set('nf-checks', checks.map((_, i) => i).filter(i => $('c'+i).checked));
});

// Kopiera: navigator.clipboard saknas på http-adresser i nätverket, därför reserven
const copy = async text => {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const a = document.createElement('textarea');
  a.value = text; a.style.cssText = 'position:fixed;opacity:0';
  document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch {}
  a.remove(); return ok;
};

// Nötuppropet
let vem = 0;
const uText = () => window.UPPROP[lang][vem][1];
const uSync = () => {
  const t = $('uTxt').value, n = [...t].length;
  $('uCnt').textContent = `${n} ${L('tecken', 'characters')}${n > 280 ? L(', för långt för X', ', too long for X') : ''}`;
  $('sLi').href = 'https://www.linkedin.com/feed/?shareActive=true&text=' + encodeURIComponent(t);
  $('sX').href = 'https://x.com/intent/post?text=' + encodeURIComponent(t);
};
const drawWho = () => {
  $('who').innerHTML = window.UPPROP[lang].map(([k], i) => `<button type="button" aria-pressed="${i === vem}" data-w="${i}">${esc(k)}</button>`).join('');
};
const uSet = () => { $('uTxt').value = uText(); drawWho(); uSync(); };
$('who').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) { vem = +b.dataset.w; uSet(); } });
$('uTxt').addEventListener('input', uSync);
$('uReset').addEventListener('click', uSet);
const uCopy = async () => {
  const ok = await copy($('uTxt').value);
  $('uMsg').textContent = ok ? L('Kopierat! Klistra in texten i ditt inlägg.', 'Copied! Paste the text into your post.')
    : L('Det gick inte att kopiera. Markera texten och kopiera själv.', 'Couldn’t copy. Select the text and copy it yourself.');
};
$('uCopy').addEventListener('click', uCopy);
['sLi', 'sFb', 'sIg', 'sX'].forEach(id => $(id).addEventListener('click', uCopy));

// Fraser
$('phrases').innerHTML = phrases.map(([l, t], i) => `
  <div class="ph" data-l="${esc(l)}"><div><b>${esc(l)}</b><p id="p${i}" data-raw>${esc(t)}</p></div>
  <button type="button" data-i="${i}">Kopiera</button></div>`).join('');
$('phrases').addEventListener('click', async e => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  b.textContent = await copy(phrases[b.dataset.i][1]) ? L('Kopierad', 'Copied') : L('Markera texten', 'Select the text');
  setTimeout(() => { b.textContent = 'Kopiera'; tr(); }, 1800);
});

// Månadsbrev
const fmt = d => { const [y, m] = d.split('-').map(Number), s = new Date(y, m-1, 1).toLocaleDateString(L('sv-SE', 'en-GB'), {month:'long', year:'numeric'}); return s[0].toUpperCase() + s.slice(1); };
const drawIssues = () => { $('issues').innerHTML = issues.map(i => `<div class="issue"><time datetime="${i.d}">${fmt(i.d)}</time><h3>${esc(i.h)}</h3><p>${esc(i.t)}</p></div>`).join('')
  + '<p class="small" style="color:inherit;opacity:.7;margin-top:10px">Exempel på hur breven ser ut.</p>'; };
$('nlForm').addEventListener('submit', e => {
  e.preventDefault();
  $('nlMsg').className = 'ok';
  $('nlMsg').textContent = L('Tack! Utskicken är inte igång än, så adressen sparas inte ännu.', 'Thank you! The newsletter hasn’t started yet, so your address isn’t saved.');
  e.target.reset();
});

const stats = () => {
  const a = [...platser, ...besok];
  $('sAntal').textContent = a.length;
  $('sFria').textContent = a.filter(p => p.niva === 3).length;
};
const setLang = l => {
  const orord = !$('uTxt').value || $('uTxt').value === uText();
  lang = l;
  store.set('nf-lang', l);
  $('lang').textContent = L('English', 'Svenska');
  $('lang').lang = L('en', 'sv');
  document.querySelector('[data-l="Svenska"]').hidden = l === 'sv';
  document.querySelector('[data-l="Engelska"]').hidden = l === 'en';
  if (db) $('tipMsg').textContent = ''; else tipLage();
  $('nlMsg').textContent = '';
  if (orord) uSet(); else { drawWho(); uSync(); }
  $('uMsg').textContent = 'Texten kopieras när du väljer ett nätverk. Klistra in den om fältet är tomt.';
  drawOrter(); drawChips(); drawIssues(); stats(); draw();
};
// Sidor: varje <section class="page"> har egen adress, t.ex. #platser
const sidor = [...document.querySelectorAll('.page')];
const titel = () => {
  const p = sidor.find(x => !x.hidden);
  document.title = p.id === 'hem' ? 'Nötkompassen' : `${p.querySelector('h1').textContent} | Nötkompassen`;
};
const meny = open => {
  $('nav').classList.toggle('open', open);
  $('menu').setAttribute('aria-expanded', open);
};
const visaSida = start => {
  const id = location.hash.slice(1), p = sidor.find(x => x.id === id) || sidor[0];
  sidor.forEach(x => { x.hidden = x !== p; });
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + p.id
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  meny(false); titel(); scrollTo(0, 0);
  if (start !== true) { const h = p.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
};
addEventListener('hashchange', visaSida);
$('menu').addEventListener('click', () => meny(!$('nav').classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape') meny(false); });

$('lang').dataset.raw = '';
$('lang').addEventListener('click', () => { setLang(lang === 'en' ? 'sv' : 'en'); titel(); });
setLang(lang);
visaSida(true);
}
