// Ställen med uppgifter från 2025 eller senare. Kontrollerat december 2026.
// Varje rad: [typ, ort, namn, nivå, vad källan säger (vår sammanfattning), när uppgiften gäller, källa]
// Nivå 3 = nötfritt, 2 = nötfri meny eller nötfri mat på begäran, 1 = hjälpsamma men nötter förekommer.
// "dec 2026" betyder ställets egen aktuella webbsida, läst i december 2026.
window.KALLOR = {
  ekhaga: ['Ekhagas webbplats', 'https://ekhagabageri.se/'],
  almasa: ['Almåsas webbplats', 'https://almasa.se/restaurang/matavvikelser/'],
  boda: ['Boda Borgs webbplats', 'https://www.bodaborg.se/karlskoga/discover-boda-borg/restaurang-borgen/'],
  max: ['Max produktinformation', 'https://www.max.se/maten/produktinformation/'],
  ludvika: ['Ludvikas webbplats', 'https://www.ludvikaskonditori.se/'],
  omberg: ['Ombergs webbplats', 'https://ombergsturisthotell.com/restaurang/'],
  nalen: ['Nalens specialkostpolicy', 'https://nalen.com/en/specialkost'],
};

window.PLATSER = [
  ['Kafé & bageri','Bredared','Ekhaga specialbageri',3,'Alla bakverk är fria från nötter, och dessutom glutenfria, mjölkfria och äggfria. Säljs bland annat på Vänga kvarnkafé och Bokcafét i Od.','dec 2026','ekhaga'],
  ['Hotell','Västerhaninge','Almåsa Havshotell',2,'Köket är nötfritt sedan 2025, men mandel och pinjenötter serveras. Kan inte hantera allvarliga allergier på Svartkrogen, middagen i mörker.','2025','almasa'],
  ['Restaurang','Karlskoga','Restaurang Borgen, Boda Borg',2,'Maten kan alltid fås nötfri om man meddelar senast en vecka före besöket.','dec 2026','boda'],
  ['Restaurang','Hela Sverige','Max',2,'Produktinformationen anger att nötter och jordnötter inte ingår som ingrediens. Max skriver att de inte kan garantera att maten är helt fri från allergener.','dec 2026','max'],
  ['Kafé & bageri','Ludvika','Ludvikas Bageri & Konditori',1,'Några tårtor och bakelser är märkta nötfria i beställningsmenyn. Andra innehåller hasselnötter.','dec 2026','ludvika'],
  ['Hotell','Ödeshög','Ombergs Turisthotell',1,'Nötfri müsli på frukosten och vandringslunchen anpassas efter allergier. Flera rätter på menyn innehåller mandel eller hasselnötter.','dec 2026','omberg'],
  ['Nöje & kultur','Stockholm','Nalen',1,'Jordnötter och nötter ingår i deras allergihantering. Anmäl minst fem arbetsdagar före evenemanget. Kan inte hantera luftburen allergi.','dec 2026','nalen'],
];
