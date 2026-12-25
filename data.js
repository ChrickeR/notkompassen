// Ställen med uppgifter från 2025 eller senare. Kontrollerat december 2026.
// Varje rad: [typ, ort, namn, nivå, vad källan säger (vår sammanfattning), när uppgiften gäller, källa]
// Nivå 3 = nötfritt, 2 = nötfri meny eller nötfri mat på begäran, 1 = hjälpsamma men nötter förekommer.
// "dec 2026" betyder ställets egen aktuella webbsida, läst i december 2026.
// Omdömen från Spokin är återgivna med egna ord och länkade. Datumet är när guiden kom ut.
window.KALLOR = {
  ekhaga: ['Ekhagas webbplats', 'https://ekhagabageri.se/'],
  almasa: ['Almåsas webbplats', 'https://almasa.se/restaurang/matavvikelser/'],
  boda: ['Boda Borgs webbplats', 'https://www.bodaborg.se/karlskoga/discover-boda-borg/restaurang-borgen/'],
  max: ['Max produktinformation', 'https://www.max.se/maten/produktinformation/'],
  ludvika: ['Ludvikas webbplats', 'https://www.ludvikaskonditori.se/'],
  omberg: ['Ombergs webbplats', 'https://ombergsturisthotell.com/restaurang/'],
  nalen: ['Nalens specialkostpolicy', 'https://nalen.com/en/specialkost'],
  malmo: ['Malmö Chokladfabriks webbplats', 'https://malmochokladfabrik.se/pages/vanliga-fragor'],
  hawaii: ['Hawaii Pokés meny', 'https://hawaiipoke.se/meny/'],
  coffee: ['Coffee and Bakery’s webbplats', 'https://coffeebakerys.se/kostavvikelser/'],
  brodernas: ['Brödernas meny', 'https://www.brodernas.nu/meny'],
  blackbird: ['Blackbirds meny', 'https://blackbirdvegan.se/meny/'],
  sp25: ['omdöme på Spokin', 'https://www.spokin.com/peanut-tree-nut-dairy-and-egg-free-sweden-top-picks'],
  sp26: ['omdöme på Spokin', 'https://www.spokin.com/tree-nut-friendly-stockholm-top-picks'],
  spgbg: ['omdöme på Spokin', 'https://www.spokin.com/tree-nut-and-gluten-free-sweden-and-norway-top-picks'],
};

window.PLATSER = [
  ['Kafé & bageri','Bredared','Ekhaga specialbageri',3,'Alla bakverk är fria från nötter, och dessutom glutenfria, mjölkfria och äggfria. Säljs bland annat på Vänga kvarnkafé och Bokcafét i Od.','dec 2026','ekhaga'],
  ['Hotell','Västerhaninge','Almåsa Havshotell',2,'Köket är nötfritt sedan 2025, men mandel och pinjenötter serveras. Kan inte hantera allvarliga allergier på Svartkrogen, middagen i mörker.','2025','almasa'],
  ['Restaurang','Karlskoga','Restaurang Borgen, Boda Borg',2,'Maten kan alltid fås nötfri om man meddelar senast en vecka före besöket.','dec 2026','boda'],
  ['Restaurang','Hela Sverige','Max',2,'Produktinformationen anger att nötter och jordnötter inte ingår som ingrediens. Max skriver att de inte kan garantera att maten är helt fri från allergener.','dec 2026','max'],
  ['Kafé & bageri','Ludvika','Ludvikas Bageri & Konditori',1,'Några tårtor och bakelser är märkta nötfria i beställningsmenyn. Andra innehåller hasselnötter.','dec 2026','ludvika'],
  ['Hotell','Ödeshög','Ombergs Turisthotell',1,'Nötfri müsli på frukosten och vandringslunchen anpassas efter allergier. Flera rätter på menyn innehåller mandel eller hasselnötter.','dec 2026','omberg'],
  ['Nöje & kultur','Stockholm','Nalen',1,'Jordnötter och nötter ingår i deras allergihantering. Anmäl minst fem arbetsdagar före evenemanget. Kan inte hantera luftburen allergi.','dec 2026','nalen'],
  ['Butik','Hela Sverige','Malmö Chokladfabrik',3,'Fabriken hanterar inga nötter, och chokladen är garanterat fri från nötter och mandel. Skickas i hela Sverige.','dec 2026','malmo'],
  ['Restaurang','Stockholm','Hawaii Poké',2,'Alla poké bowls är utan nötter enligt kedjan. Undvik desserterna: allergenlistan anger nötter i en hallon- och lakritsbit och spår i chokladbollar och brownie.','dec 2026','hawaii'],
  ['Restaurang','Göteborg','Hawaii Poké',2,'Alla poké bowls är utan nötter enligt kedjan. Undvik desserterna: allergenlistan anger nötter i en hallon- och lakritsbit och spår i chokladbollar och brownie.','dec 2026','hawaii'],
  ['Restaurang','Stockholm','Österlånggatan 17',1,'Tipsad av en resenär med jordnöts- och nötallergi som ätit här många gånger. Personalen tog själv upp allergin, för både mat och drinkar.','aug 2025','sp25'],
  ['Restaurang','Stockholm','Nybrogatan 38',1,'En resenär med jordnöts- och nötallergi visade sitt allergikort och fick lax med grönsaker som passade.','aug 2025','sp25'],
  ['Restaurang','Stockholm','Meatballs for the People',1,'En resenär med nötallergi åt köttbullar och tyckte att personalen kunde allergenerna väl. Omdömet nämner inte jordnötter.','aug 2026','sp26'],
  ['Restaurang','Stockholm','Urban Deli',1,'Serverade en förbokad middag utan nötter till en resenär med nötallergi. Omdömet nämner inte jordnötter.','aug 2026','sp26'],
  ['Restaurang','Stockholm','Kvarnen',1,'Anpassade en gruppmiddag när nötallergin var anmäld i förväg. Omdömet nämner inte jordnötter.','aug 2026','sp26'],
  ['Restaurang','Stockholm','Tokyo Ramen',1,'Kort meny, och personalen kontrollerade rätten åt en resenär med nötallergi. Omdömet nämner inte jordnötter.','aug 2026','sp26'],
  ['Kafé & bageri','Stockholm','Rosendals Trädgård',1,'Dagens lunchrätter var utan nötter när en resenär med nötallergi åt här, men många bakverk innehöll nötter.','aug 2026','sp26'],
  ['Kafé & bageri','Stockholm','Coffee and Bakery’s',1,'Leverans i Stockholm. Alla frallor och bröd utom valnötsbrödet anges som nötfria, men valnötter används alltså i bageriet.','dec 2026','coffee'],
  ['Restaurang','Stockholm','Brödernas',1,'Menyn på webben märker ut nötter och jordnötter för varje rätt. Nutellashaken innehåller hasselnöt, och för en del rätter anges spår av nötter.','dec 2026','brodernas'],
  ['Restaurang','Göteborg','Brödernas',1,'Menyn på webben märker ut nötter och jordnötter för varje rätt. Nutellashaken innehåller hasselnöt, och för en del rätter anges spår av nötter.','dec 2026','brodernas'],
  ['Restaurang','Göteborg','Sjöbaren',1,'I Haga. En resenär med svår nötallergi fick svar på alla frågor och en egen förrätt. Menyn är inte märkt, och omdömet nämner inte jordnötter.','dec 2025','spgbg'],
  ['Restaurang','Göteborg','Tvåkanten',1,'Kocken är van vid nötallergi, och servitrisen gick igenom rätterna med en resenär med svår nötallergi. Menyn är inte märkt, och omdömet nämner inte jordnötter.','dec 2025','spgbg'],
  ['Restaurang','Göteborg','Blackbird',1,'Veganskt kök där menyn märker ut nötter, mandel och jordnötter. De används i köket, och restaurangen garanterar inte allergenfri mat.','dec 2026','blackbird'],
  ['Restaurang','Uppsala','Åkanten',1,'En resenär med jordnöts- och nötallergi åt här många gånger. Maten tillagades i ugn för att inte komma i kontakt med grillen.','aug 2025','sp25'],
  ['Restaurang','Uppsala','Restaurang Sverre',1,'Gjorde om en av sina rätter för en resenär med jordnöts- och nötallergi. Ta med ett allergikort.','aug 2025','sp25'],
];
