// Gör en egen adress av varje avsnitt (/akut/, /platser/ ...) så att sökmotorer hittar dem,
// plus sitemap.xml och robots.txt. Körs av lagg-ut.sh. Ändra i index.html, aldrig i de färdiga mapparna.
import fs from 'fs';
const BAS = 'https://notkompassen.troi.se/';
const las = f => fs.readFileSync(f, 'utf8');
const index = las('index.html'), app = las('app.js'), w = {};
new Function('window', las('data.js') + las('upprop.js') + las('lexikon.js'))(w);
const { checks, phrases } = new Function(app.slice(app.indexOf('const checks'), app.indexOf('const niv')) + 'return { checks, phrases };')();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const exempel = `Hej!

Jag är allergisk mot jordnötter och andra nötter och vill gärna äta hos er. Kan ni hjälpa till med några frågor?

1. Använder ni jordnötter, nötter eller mandel?
2. Vilka rätter är helt utan, eller kan göras utan?
3. Kan det finnas spår, till exempel från redskap, bänkar eller frityrolja?
4. Kan ni laga maten på en ren yta med rena redskap?
5. Vem ska vi prata med på plats?

Svara gärna även om ni har nötter i huset. Då vet vi vad vi ska tänka på.

Tack för hjälpen!`;
const sidor = {
  platser: ['Nötfria restauranger, kaféer och bagerier i Norden', 'Lista över ställen i Sverige, Norge, Danmark och Island som är nötfria eller bra på nötallergi, med källa och datum för varje uppgift.'],
  akut: ['Akut allergisk reaktion: så tar du adrenalinpennan', 'Steg för steg vid anafylaxi: EpiPen och Jext, när du ringer 112 och varför antihistamin och kortison inte räcker vid en svår reaktion.'],
  allergi: ['Jordnötsallergi, nötallergi och vanliga korsallergier', 'Symtom, var nötter gömmer sig, hur du läser etiketter och vilka korsallergier som är vanliga: lupin, soja, cashew, pistage, valnöt och björkpollen. Plus luftburen allergi, typer av jordnötsallergi, hur många som har den och hur träning kan påverka.'],
  forskning: ['Forskning om jordnötsallergi 2025 och 2026', 'De senaste studierna om jordnötsallergi och behandling, kort förklarade på svenska.'],
  resor: ['Resa med nötallergi: packlista och allergikort', 'Packlista, råd för flyg och hotell och färdiga fraser om nötallergi på svenska, engelska, tyska, franska, spanska och italienska.'],
  appar: ['Appar för dig med nötallergi', 'Appar och webbsidor som skannar varor, översätter allergikort och hjälper dig att hitta säkra ställen.'],
  jul: ['Nötallergi i jul och nyår: det här ska du se upp med', 'Knäck, ischoklad, lussebullar, glögg och nyårsbuffén. Så undviker du nötter, mandel och jordnötter i jul.'],
  uppropet: ['Nötuppropet: inlägg om nötallergi att dela', 'Varma, roliga och allvarliga texter om nötallergi att dela på LinkedIn, Facebook och Instagram.'],
  anhorig: ['Känner du någon med nötallergi? Så hjälper du till', 'Till vänner, familj och kollegor: vad du kan fråga, säga och göra, och hur du hjälper till vid en allergisk reaktion.'],
  myter: ['Nötallergi: myt eller fakta?', 'Räcker det att plocka bort nötterna? Hjälper handsprit? Finns luftburen allergi? Tio vanliga myter om nötallergi och vad källorna säger.'],
  blad: ['Nötallergi: blad att skriva ut till förskola, restaurang och jobb', 'Gratis A4-blad om nötallergi för förskola och skola, restaurang, kalas, barnvakt och jobbet, samt en dekal med QR-kod.'],
  fraga: ['Mejl till restaurang eller bageri om nötallergi', 'Ett färdigt mejl att skicka till restaurangen, bageriet eller hotellet om du är allergisk mot jordnötter eller nötter.'],
  handla: ['Kan innehålla spår av nötter: vad märkningen betyder', 'Vad ”kan innehålla spår av” betyder, var du ser återkallade varor och vad du gör om du misstänker att något är felmärkt.'],
  lexikon: ['Nötlexikon: arakidolja, Queenslandnöt och andra namn på nötter', 'Vad heter jordnöt, mandel och andra nötter på svenska, norska, danska, finska, engelska och fler språk? Sök på namnet och se vad det är.'],
  arshjul: ['Nötåret: nötfällor månad för månad', 'Semlor, alla hjärtans dag, påskägg, studentbuffé, glass, skolstart, halloween och jul. Det här kan du som har nötallergi se upp med under året.'],
};
const NIVA = { 3: 'Nötfritt', 2: 'Nötfri meny', 1: 'Hjälpsamma' };
const lista = () => {
  const land = {};
  for (const p of w.PLATSER) (land[p[7] || 'Sverige'] ??= []).push(p);
  return Object.entries(land).map(([l, ps]) => `<h2 class="sek">${l}</h2><div class="list">${ps.map(([typ, ort, namn, n, text, nar, k, , tips]) => {
    const [kn, ku, gast] = w.KALLOR[k];
    return `<article class="card"><div class="top"><span class="pill p${n}">${NIVA[n]}</span><span>${esc(ort)}</span></div><h3>${esc(namn)}</h3><span class="small">${typ}</span><p>${esc(text)}</p><div class="src">${tips ? `Tipset gäller ${esc(tips[1])}.<br>Tips från ${esc(tips[0])}, besök ${nar}` : `${gast ? `Gästen är allergisk mot ${esc(gast)}.<br>` : ''}Uppgift från ${nar}`} · <a href="${esc(ku)}" rel="noopener">${esc(kn)}</a></div></article>`;
  }).join('')}</div>`).join('');
};

const sektion = id => {
  const i = index.indexOf(`<section class="page band" id="${id}"`), j = index.indexOf('</section>', i);
  if (i < 0) throw Error('Avsnittet saknas: ' + id);
  return index.slice(i, j + 10).replace(' hidden>', '>');
};
const hem = {}; // ankare inne i ett avsnitt -> avsnittets sida
for (const id in sidor) for (const m of sektion(id).matchAll(/ id="([^"]+)"/g)) hem[m[1]] = id;
const lankar = s => s.replace(/href="#([a-z]+)"/g, (_, x) => x === 'hem' ? 'href="/"' : x === 'bilder' ? 'href="/#bilder"' : sidor[x] ? `href="/${x}/"` : hem[x] ? `href="/${hem[x]}/#${x}"` : `href="/#${x}"`)
  .replace(/href="([a-z]+)\/"/g, 'href="/$1/"').replace(/href="(favicon\.svg|apple-touch-icon\.png)"/g, 'href="/$1"');

const huvud = index.slice(0, index.indexOf('<body>')), body = index.slice(index.indexOf('<body>'), index.indexOf('<section class="page"'));
const fot = index.slice(index.indexOf('<footer>'), index.indexOf('</footer>') + 9);
for (const [id, [titel, text]] of Object.entries(sidor)) {
  const url = `${BAS}${id}/`;
  let s = sektion(id);
  if (id === 'platser') s = `<section class="page band" id="platser"><div class="in"><h1>${titel}</h1><p class="lead">${text}</p><p><a class="btn" href="/#platser">Sök och filtrera i listan</a></p>${lista()}</div></section>`;
  if (id === 'uppropet') s = `<section class="page band" id="uppropet"><div style="max-width:760px"><h1>Nötuppropet</h1><p class="lead">${text}</p><p><a class="btn" href="/#uppropet">Välj, ändra och dela</a></p>${w.UPPROP.sv.map(([k, t]) => `<h2 class="sek">${esc(k)}</h2><p style="white-space:pre-line">${esc(t)}</p>`).join('')}</div></section>`;
  if (id === 'resor') s = s.replace('<ul class="check" id="checks"></ul>', `<ul class="clean">${checks.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`)
    .replace('<div class="phr" id="phrases"></div>', phrases.map(([l, t]) => `<p><b>${l}</b><br>${esc(t)}</p>`).join(''))
    .replace(' Bocka av listan inför avresa; den sparas i din webbläsare.', '');
  if (id === 'uppropet') s = s.replace('Välj, ändra och dela', 'Välj, ändra och dela, med bild');
  if (id === 'blad') s = s.replace(/<article class="ark([^"]*)" id="(\w+)" hidden>/g, '<article class="ark$1" id="$2">')
    .replace(/<p><button type="button" class="skrivut"[\s\S]*?<\/p>\s*<p class="small">[\s\S]*?<\/p>/, '<p><a class="btn" href="/#blad">Välj ett blad och skriv ut</a></p>');
  if (id === 'fraga') s = s.replace(/<form id="fForm">[\s\S]*?<\/form>/, () => `<p><a class="btn" href="/#fraga">Fyll i och skicka</a></p><h2 class="sek">Exempel</h2><p style="white-space:pre-line;max-width:62ch">${esc(exempel)}</p>`);
  // Lexikonet fungerar även här: listan finns i sidan, och lexikon.js sköter sökningen
  if (id === 'lexikon') s = s.replace('id="lxLista" data-raw>', () => 'id="lxLista">' + w.LEX.alla(false, true)).replace('id="lxKallor" data-raw>', () => 'id="lxKallor">' + w.LEX.kallista(false));
  // Det som kräver app.js (klassen js) finns bara i själva appen
  s = s.replace(/<(p|span|button|div) [^>]*class="(?:[^"]* )?js"[\s\S]*?<\/\1>/g, '');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: titel, url, description: text, inLanguage: 'sv', isPartOf: { '@type': 'WebSite', name: 'Nötkompassen', url: BAS } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Nötkompassen', item: BAS }, { '@type': 'ListItem', position: 2, name: titel, item: url }] }] };
  const h = huvud.replace(/<title>.*?<\/title>/, () => `<title>${titel} | Nötkompassen</title>`)
    .replace(/<meta name="claude:search"[^>]*>\n?/, '')
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + text).replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + text)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + titel)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + url).replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + url)
    .replace(/<script type="application\/ld\+json">.*?<\/script>/, () => `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  const b = body.replace(/ *<button[^>]*id="lang"[\s\S]*?<\/button>\n?/, '').replace('id="menu"', 'id="menu" style="margin-left:auto"').replace(`href="#${id}"`, `href="#${id}" aria-current="page"`);
  fs.mkdirSync(id, { recursive: true });
  fs.writeFileSync(`${id}/index.html`, lankar(h + b + s + '\n</main>\n' + fot) + `
<script>const m=document.getElementById('menu'),n=document.getElementById('nav'),u=document.querySelectorAll('.sub');m.onclick=()=>{const o=n.classList.toggle('open');m.setAttribute('aria-expanded',o);u.forEach(s=>s.open=o)};onclick=e=>{if(!e.target.closest('#menu')&&!n.classList.contains('open'))u.forEach(s=>{if(!s.contains(e.target))s.open=false})}</script>${id === 'lexikon' ? `\n<script src="/${index.match(/lexikon\.js[^"]*/)[0]}"></script><script>LEX.start(() => false, true)</script>` : ''}
</body>
</html>
`);
}
const dag = new Date().toISOString().slice(0, 10);
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...Object.keys(sidor).map(x => x + '/')].map(x => `<url><loc>${BAS}${x}</loc><lastmod>${dag}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BAS}sitemap.xml\n`);
console.log(Object.keys(sidor).length, 'sidor,', w.PLATSER.length, 'ställen');
