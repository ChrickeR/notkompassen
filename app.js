{
// Ställena ligger i data.js. Besökarnas tips kommer som mejl och läggs in där efter kontroll.
const K = window.KALLOR, T = ['typ','stad','n','niva','t','nar','k','land','tips','ny'];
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
  ).sort((a, b) => b.niva - a.niva || !!arNy(b) - !!arNy(a) || (b.ar || 0) - (a.ar || 0) || a.stad.localeCompare(b.stad, 'sv'));
};

const kalla = p => {
  const [namn, url, gast] = K[p.k];
  const nar = L(p.nar, EN[p.nar] || p.nar.replace(/^[a-z]/, c => c.toUpperCase())), lank = `<a href="${esc(url)}" rel="noopener">${esc(namn)}</a>`;
  if (p.tips) return `${L('Tipset gäller', 'The tip covers')} ${esc(L(p.tips[1], EN[p.tips[1]]))}.<br>${L('Tips från', 'Tip from')} ${esc(p.tips[0])}, ${L('besök', 'visited')} ${esc(nar)} · ${lank}`;
  return `${gast ? `${L('Gästen är allergisk mot', 'The guest is allergic to')} ${esc(L(gast, EN[gast]))}.<br>` : ''}${L('Uppgift från', 'Information from')} ${esc(nar)} · ${lank}`;
};

// Tips märks som nya i 60 dagar från dagen de lades in
const arNy = p => Date.now() - Date.parse(p.ny || p.tips?.[2]) < 60 * 864e5;
const kort = p => `
    <article class="card">
      <div class="top"><span class="pills"><span class="pill ${niv[p.niva][0]}">${niv[p.niva][1]}</span>${arNy(p) ? '<span class="pill ny">Nytt tips</span>' : ''}</span><span>${esc(L(p.stad, EN[p.stad] || p.stad) + (p.land === 'Sverige' ? '' : ', ' + L(p.land, EN[p.land])))}</span></div>
      <h3 data-raw>${esc(p.n)}</h3>
      <span class="small">${esc(p.typ)}</span>
      <p>${esc(p.t)}</p>
      <div class="src">${kalla(p)}</div>
      <p class="fr"><a class="more" href="#fraga" data-f="${platser.indexOf(p)}">Fråga stället</a></p>
    </article>`;

const draw = () => {
  const r = matches();
  $('count').textContent = `${r.length} ${r.length === 1 ? L('ställe', 'place') : L('ställen', 'places')}`;
  $('more').hidden = r.length <= visa;
  $('more').textContent = `${L('Visa', 'Show')} ${Math.min(SIDA, r.length - visa)} ${L('till', 'more')}`;
  $('list').innerHTML = r.length ? r.slice(0, visa).map(kort).join('')
    : `<div class="empty"><b>Inga ställen matchar.</b><br>Känner du till något? <a href="#tipsa">Lägg till det</a></div>`;
  // Startsidan: nya tips, ett kort per källa. Finns inga nya visas tre ur listan.
  const nya = platser.filter((p, i) => arNy(p) && platser.findIndex(x => x.k === p.k) === i);
  $('topH').textContent = nya.length ? 'Nya tips' : 'Ur listan';
  $('top3').innerHTML = [...(nya.length ? nya : platser)].sort((a, b) => b.niva - a.niva).slice(0, nya.length ? 6 : 3).map(kort).join('');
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

// Fråga stället: texten byggs av fälten tills besökaren ändrar i den själv
let fSenast = '';
const fAndrad = () => $('fTxt').value !== fSenast;
const fText = () => {
  const en = $('fSpr').value === 'en', x = (s, e) => en ? e : s, typ = $('fTyp').value, namn = val('fNamn'), barn = $('fVem').value === 'b';
  const not = { b: x('jordnötter och andra nötter', 'peanuts and tree nuts'), j: x('jordnötter', 'peanuts'), n: x('nötter', 'tree nuts') }[$('fNot').value];
  const hos = namn ? x(`hos ${namn}`, `at ${namn}`) : x('hos er', 'with you');
  const gora = { r: x('äta', 'eat'), b: x('fika', 'have coffee and cake'), h: x('bo och äta', 'stay and eat'), o: x('komma och äta', 'come and eat') }[typ];
  const fragor = [
    x('Använder ni jordnötter, nötter eller mandel?', 'Do you use peanuts, tree nuts or almonds?'),
    typ === 'b' ? x('Vilka bröd och bakverk är helt utan?', 'Which breads and cakes are completely free from them?') : x('Vilka rätter är helt utan, eller kan göras utan?', 'Which dishes are free from them, or can be made without?'),
    x('Kan det finnas spår, till exempel från redskap, bänkar eller frityrolja?', 'Could there be traces, for example from utensils, worktops or frying oil?'),
    typ === 'b' ? x('Hålls bakverk med och utan nötter isär, med egna tänger?', 'Are cakes with and without nuts kept apart, with separate tongs?') : x('Kan ni laga maten på en ren yta med rena redskap?', 'Can you prepare the food on a clean surface with clean utensils?'),
    x('Vem ska vi prata med på plats?', 'Who should we talk to when we arrive?'),
  ];
  return [
    x('Hej!', 'Hello,'),
    (barn ? x(`Mitt barn är allergiskt mot ${not}, och vi vill gärna ${gora} ${hos}.`, `My child is allergic to ${not}, and we would love to ${gora} ${hos}.`)
      : x(`Jag är allergisk mot ${not} och vill gärna ${gora} ${hos}.`, `I am allergic to ${not} and would love to ${gora} ${hos}.`)) + x(' Kan ni hjälpa till med några frågor?', ' Could you help with a few questions?'),
    fragor.map((f, i) => `${i + 1}. ${f}`).join('\n'),
    x('Svara gärna även om ni har nötter i huset. Då vet vi vad vi ska tänka på.', 'Please answer even if you have nuts on the premises. Then we know what to look out for.'),
    ...($('fLov').checked ? [x('Får Nötkompassen visa ert svar, med namn och datum? Det är en guide för alla med nötallergi: https://notkompassen.troi.se', 'May Nötkompassen show your answer, with name and date? It is a guide for everyone with a nut allergy: https://notkompassen.troi.se')] : []),
    x('Tack för hjälpen!', 'Thank you for your help!'),
  ].join('\n\n');
};
const fRita = tvinga => {
  if (tvinga === true || !fAndrad()) $('fTxt').value = fSenast = fText();
  $('fOm').hidden = !fAndrad();
};
['fNamn', 'fTyp', 'fVem', 'fNot', 'fSpr', 'fLov'].forEach(id => $(id).addEventListener('input', fRita));
$('fTxt').addEventListener('input', () => { $('fOm').hidden = !fAndrad(); });
$('fOm').addEventListener('click', () => fRita(true));
$('fForm').addEventListener('submit', e => {
  e.preventDefault(); spara('Frågade ett ställe');
  const amne = $('fSpr').value === 'en' ? 'Question about nut allergy' : 'Fråga om nötallergi';
  location.href = `mailto:${encodeURIComponent(val('fMejl')).replace('%40', '@')}?subject=${encodeURIComponent(amne)}&body=${encodeURIComponent($('fTxt').value.replace(/\n/g, '\r\n'))}`;
});
$('fKop').addEventListener('click', async () => {
  $('fKop').textContent = await copy($('fTxt').value) ? 'Kopierad' : 'Det gick inte att kopiera'; tr();
  setTimeout(() => { $('fKop').textContent = 'Kopiera texten'; tr(); }, 1800);
});
// Länken på varje kort fyller i ställets namn och typ
document.addEventListener('click', e => {
  const p = platser[e.target.closest('[data-f]')?.dataset.f]; if (!p) return;
  $('fNamn').value = p.n.split(',')[0]; $('fMejl').value = '';
  $('fTyp').value = { Restaurang: 'r', 'Kafé & bageri': 'b', Hotell: 'h' }[p.typ] || 'o';
  $('fSpr').value = p.land === 'Island' ? 'en' : lang;
  fRita(true);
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
const uSet = () => { $('uTxt').value = uText(); drawWho(); uSync(); bSet(); };

// Bilder att dela: ritas i webbläsaren, inget skickas härifrån
const notbild = new Image(); notbild.src = 'jordnot.webp';
const rader = (c, text, bredd) => text.split('\n').flatMap(stycke => {
  const ut = []; let r = '';
  for (const o of stycke.split(' ')) { const p = r ? r + ' ' + o : o; if (r && c.measureText(p).width > bredd) { ut.push(r); r = o; } else r = p; }
  return [...ut, r];
});
const ritaBild = async (duk, h, text, svar) => {
  await Promise.all([notbild.decode().catch(() => {}), document.fonts.load('700 80px "Familjen Grotesk"', text), document.fonts.load('500 40px "Familjen Grotesk"', text)].map(p => p.catch(() => {})));
  duk.width = 1080; duk.height = h;
  const c = duk.getContext('2d'), F = '"Familjen Grotesk",system-ui,sans-serif', topp = h > 1200 ? 250 : 90, botten = h > 1200 ? 300 : 100;
  const g = c.createRadialGradient(900, h * .3, 0, 900, h * .3, h * 1.1);
  g.addColorStop(0, '#f7d38a'); g.addColorStop(.5, '#fbecc9'); g.addColorStop(1, '#fdf6e6');
  c.fillStyle = g; c.fillRect(0, 0, 1080, h);
  const s = h > 1200 ? 420 : 250, nx = 1080 - s - 80, ny = h - botten - s * .86;
  if (notbild.naturalWidth) { c.filter = 'grayscale(.75)'; c.globalAlpha = .5; c.drawImage(notbild, nx, ny, s, s * .86); c.globalAlpha = 1; c.filter = 'none'; }
  c.strokeStyle = '#d8321f'; c.lineWidth = s * .078; c.lineCap = 'round';
  c.beginPath(); c.moveTo(nx + s * .22, ny + s * .12); c.lineTo(nx + s * .79, ny + s * .74); c.moveTo(nx + s * .8, ny + s * .11); c.lineTo(nx + s * .21, ny + s * .75); c.stroke();
  c.fillStyle = '#1f1a14'; c.textBaseline = 'top';
  let y = topp;
  const plats = ny - topp - 40;
  if (svar) { c.font = '700 34px ' + F; c.fillStyle = '#c22a1c'; c.fillText(L('MYT', 'MYTH'), 80, y); y += 58; c.fillStyle = '#1f1a14'; }
  for (let px = h > 1200 ? 124 : 104; ; px -= 4) {
    const lilla = Math.max(32, Math.round(px * .44));
    c.font = `700 ${px}px ${F}`; const a = rader(c, text, 920);
    c.font = `500 ${lilla}px ${F}`; const b = svar ? rader(c, svar, 920) : [];
    const hojd = a.length * px * 1.06 + (svar ? 58 + 34 + b.length * lilla * 1.32 : 0);
    c.font = `700 ${px}px ${F}`; const bredast = Math.max(...a.map(r => c.measureText(r).width));
    if (px > 36 && (hojd > plats || bredast > 920)) continue;
    for (const r of a) { c.fillText(r, 80, y); y += px * 1.06; }
    if (svar) { y += 34; c.font = `500 ${lilla}px ${F}`; for (const r of b) { c.fillText(r, 80, y); y += lilla * 1.32; } }
    break;
  }
  const by = h - botten - 32;
  c.fillStyle = '#1f1a14'; c.beginPath(); c.arc(104, by, 24, 0, 7); c.fill();
  c.fillStyle = '#f2b844'; c.beginPath(); c.moveTo(104, by - 17); c.lineTo(110, by); c.lineTo(104, by + 17); c.lineTo(98, by); c.fill();
  c.fillStyle = '#1f1a14'; c.textBaseline = 'middle'; c.font = '600 34px ' + F; c.fillText('notkompassen.troi.se', 144, by + 2);
};
const laddaNer = (duk, namn) => duk.toBlob(async b => {
  spara('Laddade ner bild');
  const fil = new File([b], namn + '.png', { type: 'image/png' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [fil] })) {
    try { await navigator.share({ files: [fil] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fil.name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}, 'image/png');
let bHojd = 1080;
const bRita = () => ritaBild($('bDuk'), bHojd, $('bTxt').value.trim());
const bSet = () => { $('bTxt').value = window.BILD[lang][vem]; bRita(); };
$('bTxt').addEventListener('input', bRita);
$('bFormat').addEventListener('click', e => {
  const b = e.target.closest('[data-h]'); if (!b) return;
  bHojd = +b.dataset.h; [...$('bFormat').children].forEach(x => x.setAttribute('aria-pressed', x === b)); bRita();
});
$('bNed').addEventListener('click', async () => { await bRita(); laddaNer($('bDuk'), 'notkompassen'); });
$('myter').addEventListener('click', async e => {
  const k = e.target.closest('[data-myt]')?.closest('.myt'); if (!k) return;
  const duk = document.createElement('canvas');
  await ritaBild(duk, 1080, k.querySelector('h3').textContent, k.querySelector('p').textContent);
  laddaNer(duk, 'notkompassen-myt');
});

// Blad att skriva ut: ett i taget
const visaBlad = id => {
  document.querySelectorAll('.ark').forEach(a => { a.hidden = a.id !== id; });
  [...$('bladval').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.b === id));
};
$('bladval').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) visaBlad(b.dataset.b); });
document.querySelector('.skrivut').addEventListener('click', () => spara('Skrev ut blad'));

$('dela').addEventListener('click', async () => {
  const url = 'https://notkompassen.troi.se/' + L('anhorig/', '#anhorig');
  if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ url }); } catch {} return; }
  $('dela').textContent = await copy(url) ? L('Länken är kopierad', 'Link copied') : url;
  setTimeout(() => { $('dela').textContent = 'Skicka sidan till någon'; tr(); }, 2500);
});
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
  document.querySelectorAll('[data-pdf]').forEach(a => { a.href = a.getAttribute('href').replace(/(-en)?\.pdf$/, L('.pdf', '-en.pdf')); });
  document.querySelector('[data-l="Svenska"]').hidden = l === 'sv';
  document.querySelector('[data-l="Engelska"]').hidden = l === 'en';
  $('tipKlar').hidden = true;
  if (!fAndrad()) { $('fSpr').value = l; fRita(); }
  if (orord) uSet(); else { drawWho(); uSync(); bRita(); }
  $('uMsg').textContent = 'Texten kopieras när du väljer ett nätverk. Klistra in den om fältet är tomt.';
  drawOrter(); drawChips(); stats(); draw(); ritaLex();
};
// Nötlexikonet (lexikon.js) har egna texter på båda språken
const ritaLex = window.LEX.start(() => lang === 'en', false);
// Sidor: varje <section class="page"> har egen adress, t.ex. #platser
const sidor = [...document.querySelectorAll('.page')];
const titel = () => {
  const p = sidor.find(x => !x.hidden);
  document.title = p.id === 'hem' ? L('Nötkompassen: nötfria restauranger och kaféer i Norden', 'Nötkompassen: nut-free restaurants and cafés in the Nordics') : `${p.querySelector('h1').textContent} | Nötkompassen`;
};
const meny = open => {
  $('nav').classList.toggle('open', open);
  document.querySelectorAll('.sub').forEach(s => { s.open = open; }); // på mobilen ska alla rader synas direkt
  $('menu').setAttribute('aria-expanded', open);
};
const visaSida = start => {
  const id = location.hash.slice(1), mal = id ? $(id) : null, p = mal?.closest('.page') || sidor[0];
  sidor.forEach(x => { x.hidden = x !== p; });
  if (mal?.matches('.ark')) visaBlad(id);
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + p.id
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  meny(false); titel(); scrollTo(0, 0);
  if (mal && mal !== p) { mal.scrollIntoView(); return; }
  if (start !== true) { const h = p.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
};
// Cronitor räknar bara riktiga sidladdningar, så byten mellan #-sidor skickas härifrån
const spara = namn => { if (typeof window.cronitor === 'function') window.cronitor('track', namn); };
document.addEventListener('click', e => { if (e.target.closest('#nav a')) meny(false); else if (!e.target.closest('#menu') && !$('nav').classList.contains('open')) document.querySelectorAll('.sub').forEach(s => { if (!s.contains(e.target)) s.open = false; }); });
addEventListener('hashchange', () => { visaSida(); spara('Pageview'); });
document.querySelector('footer').addEventListener('click', e => {
  const m = e.target.closest('a')?.getAttribute('href').match(/^([a-z]+)\/$/);
  if (m && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); location.hash = m[1]; }
});
['uCopy', 'sLi', 'sFb', 'sIg', 'sX'].forEach(id => $(id).addEventListener('click', () => spara('Kopierade inlägg')));
$('menu').addEventListener('click', () => meny(!$('nav').classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape') meny(false); });

// Säsongsrutan: visas under sin period tills besökaren stänger den. Perioderna styr också "Just nu" i Nötåret.
const DAG = 864e5, idag = new Date(); idag.setHours(12, 0, 0, 0);
const paskdag = y => { // Påskdagen enligt den gregorianska kalendern
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = (19 * a + b + 15 - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3)) % 30,
    e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, m = Math.floor((a + 11 * d + 22 * e) / 451), n = d + e - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1, 12);
};
const fran = (d, n) => new Date(+d + n * DAG);
const sasonger = y => [
  ['hjartan', new Date(y, 1, 10), new Date(y, 1, 14, 23), 'Inga nötpussar, tack', 'En puss kan räcka för en reaktion om den andra nyss har ätit nötter. Kolla chokladasken också.', '#hjartan'], // före semlan, så att den vinner när de krockar
  ['semla', fran(paskdag(y), -61), fran(paskdag(y), -47), 'Se upp med semlan', 'Semlor fylls oftast med mandelmassa. Fråga om det finns en utan mandel.', '#arshjul'],
  ['pask', fran(paskdag(y), -14), fran(paskdag(y), 1), 'Kika i påskägget', 'Praliner, nougat och marsipan ligger ofta blandat. Läs på varje bit innan någon smakar.', '#pask'],
  ['student', new Date(y, 4, 20), new Date(y, 5, 15, 23), 'Dags för mottagning', 'Buffé, tårta och många kockar. Be värden spara förpackningarna.', '#student'],
  ['skolstart', new Date(y, 7, 8), new Date(y, 7, 31, 23), 'Ny termin, nya pennor?', 'Kolla datumet på pennorna och lämna ett nytt blad till skolan.', '#blad'],
  ['halloween', new Date(y, 9, 17), new Date(y, 9, 31, 23), 'Bus, godis och nötter', 'Töm påsen på bordet och läs på varje bit innan någon smakar.', '#halloween'],
  ['jul', new Date(y, 11, 1), new Date(y + 1, 0, 1, 23), 'Se upp i godisskålen', 'Knäck, ischoklad, lussebullar och glögg kan innehålla mandel, nötter eller jordnötter. Fråga innan du smakar.', '#jul'],
].map(s => [s[0] + y, ...s]);
const nu = [...sasonger(idag.getFullYear() - 1), ...sasonger(idag.getFullYear())].find(s => idag >= s[2] && idag <= s[3]);
const stangda = store.get('sasong', []);
if (store.get('jul', 0)) stangda.push('jul' + store.get('jul', 0)); // stängd innan rutan gällde alla säsonger
const stang = () => { $('julpop').hidden = true; store.set('sasong', [...new Set([...stangda, nu[0]])]); };
if (nu) {
  const pop = $('julpop'), a = pop.querySelector('a');
  pop.querySelector('h2').textContent = nu[4]; pop.querySelector('p').textContent = nu[5];
  a.href = nu[6]; a.textContent = nu[1] === 'jul' ? 'Läs julråden' : 'Läs mer';
  $('julx').addEventListener('click', stang); a.addEventListener('click', stang);
  const ruta = document.querySelector(`[data-s="${nu[1]}"]`);
  ruta.classList.add('nu'); ruta.insertAdjacentHTML('afterbegin', '<span class="pill p2">Just nu</span> ');
  pop.hidden = stangda.includes(nu[0]) || location.hash === nu[6];
}

$('lang').dataset.raw = '';
$('lang').addEventListener('click', () => { setLang(lang === 'en' ? 'sv' : 'en'); titel(); });
setLang(lang);
visaSida(true);
}
