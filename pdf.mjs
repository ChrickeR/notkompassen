// Gör akutstegen till PDF: A4, A3 och kort till pennfodralet. Texten hämtas från index.html och en.js.
// Kör "node pdf.mjs" när stegen på akutsidan har ändrats, och granska PDF:erna innan de läggs ut.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const w = {}; new Function('window', fs.readFileSync('en.js', 'utf8'))(w);
const html = fs.readFileSync('index.html', 'utf8');
const del = html.slice(html.indexOf('<div class="emerg">'), html.indexOf('</ol>', html.indexOf('<div class="emerg">')));
const rubrik = del.match(/<h3>(.*?)<\/h3>/)[1], info = del.match(/<p>(.*?)<\/p>/)[1];
const steg = [...del.matchAll(/<li><div><b>(.*?)<\/b> (.*?)<\/div><\/li>/g)].map(m => [m[1], m[2]]);
if (steg.length !== 4) throw Error('Hittade inte de fyra stegen');
const t = (s, en) => { if (!en) return s; if (!w.EN[s]) throw Error('Saknar engelska: ' + s); return w.EN[s]; };
const X = {
  plan: ['Följ alltid din egen behandlingsplan. Stegen bygger på nationella vårdprogrammet för anafylaxi 2024.', 'Always follow your own treatment plan. The steps are based on the Swedish national guideline on anaphylaxis, 2024.'],
  namn: ['Namn', 'Name'], ring: ['Anhörig, telefon', 'Emergency contact'], allergi: ['Allergisk mot', 'Allergic to'],
};
const x = (k, en) => X[k][+!!en];
const logo = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#f2b844"/><path d="M20 6 25 20 20 34 15 20Z" fill="#1f1a14"/><path d="M20 6 25 20H15Z" fill="#fff"/></svg>';
const lista = en => `<ol>${steg.map(([a, b], i) => `<li><i>${i + 1}</i><div><b>${t(a, en)}</b> ${t(b, en)}</div></li>`).join('')}</ol>`;
const url = `<div class="url">${logo}<b>notkompassen.troi.se</b></div>`;

const bas = `*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:"Familjen Grotesk";font-weight:500;color:#1f1a14;background:#fff}
ol{list-style:none}li{display:flex;background:#fff}i{font-style:normal;font-weight:600;color:#c22a1c;flex:none}b{font-weight:700}svg{display:block;flex:none}.url{display:flex;align-items:center}`;
const affisch = (en, z) => `<style>@page{size:${z > 1 ? '297mm 420mm' : '210mm 297mm'};margin:0}${bas}
.sida{zoom:${z};width:210mm;height:296.5mm;padding:10mm;overflow:hidden}.ruta{background:#fde9e4;border-radius:9mm;height:100%;padding:12mm 13mm 10mm;display:flex;flex-direction:column}
h1{font-size:34pt;line-height:1;letter-spacing:-.03em;font-weight:600}.nr{font-size:150pt;line-height:.86;font-weight:600;letter-spacing:-.06em;color:#c22a1c;margin:5mm 0 6mm -1.5mm}.info{font-size:16pt;line-height:1.35}
ol{margin:8mm 0 auto;display:grid;gap:3.5mm}li{border-radius:6mm;padding:6.8mm 7mm;font-size:20pt;line-height:1.25}i{width:14mm;font-size:27pt;line-height:.95}
.fot{display:flex;justify-content:space-between;align-items:center;gap:10mm;font-size:10pt;line-height:1.35;margin-top:6mm}.fot p{max-width:105mm}.url{gap:2mm;font-size:12.5pt}.url svg{width:7mm}</style>
<div class="sida"><div class="ruta"><h1>${t(rubrik, en)}</h1><div class="nr">112</div><p class="info">${t(info, en)}</p>${lista(en)}<div class="fot"><p>${x('plan', en)}</p>${url}</div></div></div>`;

const stor = en => `<div class="s"><h2>${t(rubrik, en)}</h2><div class="nr">112</div>${lista(en)}<p>${t(info, en)}</p><div class="rad"><span>${x('namn', en)}</span></div><div class="rad"><span>${x('allergi', en)}</span></div><div class="rad"><span>${x('ring', en)}</span></div>${url}</div>`;
const liten = en => `<div class="l"><header><h2>${t(rubrik, en)}</h2><span>112</span></header>${lista(en)}</div>`;
const fodral = `<style>@page{size:210mm 297mm;margin:0}${bas}
.sida{width:210mm;height:296.5mm;padding:8mm 0 0;overflow:hidden}.hj{width:174mm;margin:0 auto 4mm;font-size:9.5pt;line-height:1.35}.hj b{font-size:12pt}
.k{margin:0 auto;display:grid;position:relative}.k::after{content:"";position:absolute;inset:0;border:.25mm dashed #6f665a}.stor{width:140mm;height:140mm;grid-template-columns:70mm 70mm}.stor>.s+.s{border-left:.25mm dotted #8a8073}
.s{background:#fde9e4;padding:5mm 5mm 4mm;display:flex;flex-direction:column;min-width:0}.s h2{font-size:14pt;line-height:1;font-weight:600;letter-spacing:-.02em}.s .nr{font-size:46pt;line-height:.9;font-weight:600;letter-spacing:-.05em;color:#c22a1c;margin:1.5mm 0 2mm}
.s ol{display:grid;gap:1.3mm}.s li{border-radius:2mm;padding:1.7mm 2.2mm;font-size:9.4pt;line-height:1.2}.s i{width:4.6mm;font-size:11pt;line-height:1}.s p{font-size:7.8pt;line-height:1.28;margin:2.2mm 0 auto}
.rad{border-bottom:.2mm solid #1f1a14;height:6.6mm;display:flex;align-items:flex-end;font-size:7pt;padding-bottom:.6mm}.s .url{gap:1mm;font-size:7.5pt;margin-top:2.2mm}.s .url svg{width:3.4mm}
.par{display:flex;gap:4mm;justify-content:center;margin-top:7mm}.lk{width:85mm;height:108mm;grid-template-rows:54mm 54mm;margin:0}.lk>.l+.l{border-top:.25mm dotted #8a8073}
.l{background:#fde9e4;padding:3mm 3.4mm;overflow:hidden}.vand{transform:rotate(180deg)}.l header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.6mm}.l h2{font-size:12pt;font-weight:600;letter-spacing:-.02em}.l header span{font-size:21pt;line-height:.8;font-weight:600;letter-spacing:-.04em;color:#c22a1c}
.l ol{display:grid;gap:1mm}.l li{border-radius:1.4mm;padding:1.3mm 1.8mm;font-size:8.3pt;line-height:1.17}.l i{width:3.8mm;font-size:9pt;line-height:1}</style>
<div class="sida"><p class="hj"><b>Kort till pennfodralet</b> · Skriv ut i verklig storlek (100 %). Klipp längs de streckade linjerna och vik längs de prickade, så får du svenska på ena sidan och engelska på den andra.<br><span lang="en">Print at actual size (100%). Cut along the dashed lines and fold along the dotted ones.</span></p>
<div class="k stor">${stor(0)}${stor(1)}</div><div class="par">${[1, 2].map(() => `<div class="k lk">${liten(0).replace('"l"', '"l vand"')}${liten(1)}</div>`).join('')}</div></div>`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'akutpdf-'));
const gor = (namn, titel, lang, kropp) => {
  const f = path.join(tmp, namn + '.html');
  fs.writeFileSync(f, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${titel}</title><link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400;500;600;700&display=block" rel="stylesheet">${kropp}</html>`);
  execFileSync(CHROME, ['--headless=new', '--user-data-dir=' + path.join(tmp, namn), '--no-first-run', '--no-pdf-header-footer', '--virtual-time-budget=8000', `--print-to-pdf=${path.resolve('pdf', namn + '.pdf')}`, 'file://' + f], { stdio: 'ignore', timeout: 60000 });
  console.log(namn, fs.statSync(`pdf/${namn}.pdf`).size);
};
fs.mkdirSync('pdf', { recursive: true });
for (const en of [0, 1]) for (const [f, z] of [['a4', 1], ['a3', Math.SQRT2]]) gor(`akut-${f}${en ? '-en' : ''}`, `${t(rubrik, en)}: 112`, en ? 'en' : 'sv', affisch(en, z));
gor('akut-fodral', 'Kort till pennfodralet', 'sv', fodral);
fs.rmSync(tmp, { recursive: true, force: true });
