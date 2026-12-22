{
// Exempeldata: påhittade ställen som visar hur listan fungerar.
// niva: 3 = nötfritt kök, 2 = nötfria rutiner, 1 = allergimedvetet
const platser = [
  {n:'Kafé Hasselfri', typ:'Kafé', stad:'Stockholm', niva:3, t:'Bakar allt på plats utan nötter och mandel, även kardemummabullar och kladdkaka.', tag:['Bakverk','Glutenfritt finns']},
  {n:'Bistro Lugnet', typ:'Restaurang', stad:'Stockholm', niva:2, t:'Separat bänk och egna redskap för allergibeställningar. Kocken kommer gärna ut och pratar.', tag:['Middag','Vegetariskt']},
  {n:'Hotell Skeppsbron Sju', typ:'Hotell', stad:'Stockholm', niva:2, t:'Nötfri frukostbuffé på begäran och egen bricka från köket. Kylskåp på alla rum.', tag:['Frukost','Kylskåp']},
  {n:'Glassbaren Vinga', typ:'Glassbar', stad:'Göteborg', niva:3, t:'Gör egen glass i ett kök där varken nötter eller jordnötter förekommer. Strösslet är kontrollerat.', tag:['Sommaröppet']},
  {n:'Trattoria Majorna', typ:'Restaurang', stad:'Göteborg', niva:1, t:'Pesto görs utan nötter, men desserterna innehåller pistasch. Fråga om dagens.', tag:['Pizza','Pasta']},
  {n:'Hotell Kvarnberget', typ:'Hotell', stad:'Göteborg', niva:2, t:'Allergiansvarig i köket och märkta skyltar vid varje rätt på frukosten.', tag:['Frukost','Familj']},
  {n:'Brödboden Möllan', typ:'Bageri', stad:'Malmö', niva:3, t:'Nötfritt bageri sedan starten. Semlor med egen fyllning utan mandelmassa i februari.', tag:['Bakverk','Semlor']},
  {n:'Saluhallens Soppkök', typ:'Restaurang', stad:'Malmö', niva:2, t:'Fyra soppor varje dag med allergener tydligt uppskrivna. Inga nötter i köket på vardagar.', tag:['Lunch']},
  {n:'Gästis vid Domkyrkan', typ:'Hotell', stad:'Uppsala', niva:1, t:'Ingredienslistor till all mat. Kan ställa fram en egen frukosttallrik om man säger till kvällen innan.', tag:['Frukost']},
  {n:'Ågatans Lunchkök', typ:'Restaurang', stad:'Uppsala', niva:3, t:'Husmanskost utan nötter, jordnötter och sesam. Populärt bland skolklasser.', tag:['Lunch','Husman']},
  {n:'Fjällstugan Åreskutan', typ:'Hotell', stad:'Åre', niva:2, t:'Köket lagar allergimåltider i en egen del. Personalen har gått kurs i anafylaxi.', tag:['Skidresa','Halvpension']},
  {n:'Ringmurens Kafé', typ:'Kafé', stad:'Visby', niva:1, t:'Saffranspannkaka med salmbärssylt men mandel på toppen, som kan tas bort. Spår kan finnas.', tag:['Sommaröppet']},
  {n:'Lundagård Deli', typ:'Kafé', stad:'Lund', niva:2, t:'Smörgåsar görs på en egen yta. Granolan förvaras i ett separat skåp.', tag:['Lunch','Fika']},
  {n:'Strandhotellet Norrby', typ:'Hotell', stad:'Umeå', niva:3, t:'Hela hotellet har nötfri policy, även minibaren.', tag:['Familj','Konferens']},
  {n:'Pho Nordost', typ:'Restaurang', stad:'Umeå', niva:1, t:'Kan laga flera rätter utan jordnötter men jordnötsolja används i köket. Bara för lindrigt allergiska.', tag:['Asiatiskt']},
];

const issues = [
  {d:'2026-12-17', h:'Julbordet: så frågar du rätt', t:'Sju frågor att ställa innan du bokar julbord, och varför knäcken ofta är den farligaste rätten.'},
  {d:'2026-12-10', h:'Lussebullar utan mandelmassa', t:'Vårt recept med vaniljfyllning, plus tre nya nötfria bagerier i Malmö.'},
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

const niv = {3:['d3','Nötfritt kök'], 2:['d2','Nötfria rutiner'], 1:['d1','Allergimedvetet']};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// Filter
const typer = ['Alla', ...new Set(platser.map(p => p.typ))];
let typ = 'Alla';
$('stad').innerHTML += [...new Set(platser.map(p => p.stad))].sort((a,b)=>a.localeCompare(b,'sv'))
  .map(s => `<option>${esc(s)}</option>`).join('');
const drawChips = () => {
  $('typer').innerHTML = typer.map(t => `<button type="button" class="chip" aria-pressed="${t===typ}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
};

const matches = () => {
  const q = $('q').value.trim().toLowerCase(), s = $('stad').value, n = +$('niva').value || 0;
  return platser.filter(p =>
    (!q || [p.n, p.stad, p.typ, p.t, ...p.tag].join(' ').toLowerCase().includes(q)) &&
    (!s || p.stad === s) && (typ === 'Alla' || p.typ === typ) && p.niva >= n
  ).sort((a, b) => b.niva - a.niva || a.stad.localeCompare(b.stad, 'sv'));
};

const draw = () => {
  const r = matches();
  $('count').textContent = r.length === 1 ? '1 ställe' : `${r.length} ställen`;
  $('list').innerHTML = r.length ? r.map(p => `
    <article class="card">
      <div class="top"><span>${esc(p.typ)}</span><span>${esc(p.stad)}</span></div>
      <h3>${esc(p.n)}</h3>
      <div class="lvl"><i class="dot ${niv[p.niva][0]}"></i>${niv[p.niva][1]}</div>
      <p>${esc(p.t)}</p>
      <div class="tags">${p.tag.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    </article>`).join('')
    : `<div class="empty"><b>Inga ställen matchar ännu.</b><br>Känner du till något? <a href="#tipsa">Tipsa oss</a>.</div>`;
};

$('typer').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  typ = b.dataset.t; drawChips(); draw();
});
['q','stad','niva'].forEach(id => $(id).addEventListener('input', draw));
$('heroSearch').addEventListener('submit', e => {
  e.preventDefault(); draw();
  $('platser').scrollIntoView();
});
addEventListener('claude:export', e => e.detail.setRows('#list', platser.map(p => ({
  Namn: p.n, Typ: p.typ, Stad: p.stad, 'Nivå': niv[p.niva][1], Beskrivning: p.t, Taggar: p.tag.join(', ')
}))));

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
$('tipForm').addEventListener('submit', e => {
  e.preventDefault();
  $('tipMsg').textContent = `Tack för tipset om ${$('tName').value}! Inskickning kopplas på snart; tipset sparas inte ännu.`;
  e.target.reset();
});

drawChips(); draw();
}
