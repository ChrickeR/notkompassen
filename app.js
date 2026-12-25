{
// Ställena ligger i data.js. Besökarnas tips kommer som mejl och läggs in där efter kontroll.
const K = window.KALLOR, T = ['typ','stad','n','niva','t','nar','k','land'];
const platser = window.PLATSER.map(r => Object.fromEntries(T.map((k, i) => [k, r[i]])))
  .map(p => ({ ...p, land: p.land || 'Sverige', ar: +(String(p.nar).match(/\d{4}/) || [0])[0] }));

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
const SIDA = 24;
let visa = SIDA;

const drawOrter = () => {
  const v = $('stad').value;
  const sort = l => [...new Set(l)].sort((a, b) => a.localeCompare(b, 'sv'));
  const val = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
  $('stad').innerHTML = val('', 'Alla länder och orter') + ['Sverige', 'Norge', 'Danmark', 'Island'].map(l => `<optgroup label="${esc(L(l, EN[l]))}">`
    + val('@' + l, L('Alla i ', 'All in ') + L(l, EN[l])) + sort(platser.filter(p => p.land === l).map(p => p.stad)).map(s => val(s, s)).join('') + '</optgroup>').join('');
  $('stad').value = v;
};
const drawChips = () => {
  $('typer').innerHTML = typer.map(t => `<button type="button" class="chip" aria-pressed="${t===typ}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
};

const matches = () => {
  const q = $('q').value.trim().toLowerCase(), s = $('stad').value, n = +$('niva').value || 0;
  return platser.filter(p =>
    (!q || [p.n, p.stad, p.land, p.typ, p.t, EN[p.stad], EN[p.land], EN[p.typ], EN[p.t]].join(' ').toLowerCase().includes(q)) &&
    (!s || p.stad === s || s === '@' + p.land) && (typ === 'Alla' || p.typ === typ) && p.niva >= n
  ).sort((a, b) => b.niva - a.niva || (b.ar || 0) - (a.ar || 0) || a.stad.localeCompare(b.stad, 'sv'));
};

const kalla = p => {
  const [namn, url, gast] = K[p.k];
  return `${gast ? `${L('Gästen är allergisk mot', 'The guest is allergic to')} ${esc(L(gast, EN[gast]))}.<br>` : ''}${L('Uppgift från', 'Information from')} ${esc(L(p.nar, p.nar.replace('dec', 'Dec').replace('aug', 'Aug').replace('jan', 'Jan').replace('apr', 'Apr')))} · <a href="${esc(url)}" rel="noopener">${esc(namn)}</a>`;
};

const kort = p => `
    <article class="card">
      <div class="top"><span class="pill ${niv[p.niva][0]}">${niv[p.niva][1]}</span><span>${esc(L(p.stad, EN[p.stad] || p.stad) + (p.land === 'Sverige' ? '' : ', ' + L(p.land, EN[p.land])))}</span></div>
      <h3 data-raw>${esc(p.n)}</h3>
      <span class="small">${esc(p.typ)}</span>
      <p>${esc(p.t)}</p>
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
['q','stad','niva'].forEach(id => $(id).addEventListener('input', () => { visa = SIDA; draw(); }));
$('more').addEventListener('click', () => { visa += SIDA; draw(); });
$('heroSearch').addEventListener('submit', e => {
  e.preventDefault();
  $('q').value = $('hq').value; $('stad').value = ''; $('niva').value = ''; typ = 'Alla'; visa = SIDA;
  drawChips(); draw(); location.hash = 'platser';
});
addEventListener('claude:export', e => e.detail.setRows('#list', platser.map(p => ({
  Namn: p.n, Typ: p.typ, Ort: p.stad, Land: p.land, 'Nivå': niv[p.niva][1], Beskrivning: p.t, 'Uppgift från': p.nar,
  'Källa': K[p.k][0], 'Länk': K[p.k][1],
}))));


// Tips: formuläret blir ett färdigt mejl i besökarens eget mejlprogram, inget skickas härifrån
const MEJL = 'notkompassen@troi.se';
const val = id => $(id).value.trim();
const valt = id => $(id).selectedOptions[0].value;
const tipText = () => [
  ['Ställe', val('tName')], ['Ort', val('tCity')], ['Typ', valt('tType')], ['Nötter', valt('tLvl')],
  ['Gäller', valt('tNut')], ['Besökt', val('tWhen')], ['Webbadress', val('tUrl') || '-'], ['Vad de gjorde', val('tWhy')],
].map(r => r.join(': ')).join('\r\n');
$('tipForm').addEventListener('submit', e => {
  e.preventDefault();
  const amne = `Tips till Nötkompassen: ${val('tName')}, ${val('tCity')}`;
  $('tipKlar').hidden = false;
  spara('Öppnade tipsmejl');
  location.href = `mailto:${MEJL}?subject=${encodeURIComponent(amne)}&body=${encodeURIComponent(tipText())}`;
});
$('tCopy').addEventListener('click', async () => {
  $('tCopy').textContent = await copy(tipText()) ? 'Kopierad' : 'Det gick inte att kopiera'; tr();
  setTimeout(() => { $('tCopy').textContent = 'Kopiera texten'; tr(); }, 1800);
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

const stats = () => {
  const a = platser;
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
  $('tipKlar').hidden = true;
  if (orord) uSet(); else { drawWho(); uSync(); }
  $('uMsg').textContent = 'Texten kopieras när du väljer ett nätverk. Klistra in den om fältet är tomt.';
  drawOrter(); drawChips(); stats(); draw();
};
// Sidor: varje <section class="page"> har egen adress, t.ex. #platser
const sidor = [...document.querySelectorAll('.page')];
const titel = () => {
  const p = sidor.find(x => !x.hidden);
  document.title = p.id === 'hem' ? L('Nötkompassen: nötfria restauranger och kaféer i Norden', 'Nötkompassen: nut-free restaurants and cafés in the Nordics') : `${p.querySelector('h1').textContent} | Nötkompassen`;
};
const meny = open => {
  $('nav').classList.toggle('open', open);
  $('menu').setAttribute('aria-expanded', open);
};
const visaSida = start => {
  const id = location.hash.slice(1), mal = id ? $(id) : null, p = mal?.closest('.page') || sidor[0];
  sidor.forEach(x => { x.hidden = x !== p; });
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + p.id
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  meny(false); titel(); scrollTo(0, 0);
  if (mal && mal !== p) { mal.scrollIntoView(); return; }
  if (start !== true) { const h = p.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
};
// Cronitor räknar bara riktiga sidladdningar, så byten mellan #-sidor skickas härifrån
const spara = namn => { if (typeof window.cronitor === 'function') window.cronitor('track', namn); };
addEventListener('hashchange', () => { visaSida(); spara('Pageview'); });
document.querySelector('footer').addEventListener('click', e => {
  const m = e.target.closest('a')?.getAttribute('href').match(/^([a-z]+)\/$/);
  if (m && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); location.hash = m[1]; }
});
['uCopy', 'sLi', 'sFb', 'sIg', 'sX'].forEach(id => $(id).addEventListener('click', () => spara('Kopierade inlägg')));
$('menu').addEventListener('click', () => meny(!$('nav').classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape') meny(false); });

// Julrutan: visas 1 december till och med 1 januari, tills besökaren stänger den
const nu = new Date(), julAr = nu.getMonth() === 0 ? nu.getFullYear() - 1 : nu.getFullYear();
const jultid = nu.getMonth() === 11 || (nu.getMonth() === 0 && nu.getDate() === 1);
const stangJul = () => { $('julpop').hidden = true; store.set('jul', julAr); };
$('julpop').hidden = !jultid || store.get('jul', 0) === julAr || location.hash === '#jul';
$('julx').addEventListener('click', stangJul);
$('julpop').querySelector('a').addEventListener('click', stangJul);

$('lang').dataset.raw = '';
$('lang').addEventListener('click', () => { setLang(lang === 'en' ? 'sv' : 'en'); titel(); });
setLang(lang);
visaSida(true);
}
