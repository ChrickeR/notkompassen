// Nötlexikonet: data, sökning och kort. Används av appen (index.html) och av den fristående sidan /lexikon/.
// Lägg till en råvara: en rad i POSTER. Varje namn ska gå att belägga i någon av källorna.
//   grupp   nyckel i GRUPPER: jordnot, not (EU:s nötgrupp), utanfor, annan eller meny
//   namn    första namnet per språk visas som huvudnamn, övriga som alternativa namn
//   sok     böjningar och stavningar som bara ska gå att söka på, de visas inte
//   text    [svenska, engelska]
(root => {
const GRANSKAD = ['27 december 2026', '27 December 2026'];
const LV = 'https://www.livsmedelsverket.se/matvanor-halsa--miljo/sjukdomar-allergier-och-halsa/allergi-och-overkanslighet/';
const KALLOR = {
  eu: ['EU 1169/2011, bilaga II', 'https://eur-lex.europa.eu/eli/reg/2011/1169/oj/swe', 'EU 1169/2011, Annex II'],
  kw: ['Livsmedelsverket om allergeninformation', 'https://kontrollwiki.livsmedelsverket.se/artikel/39', 'Swedish Food Agency on allergen information'],
  nf: ['Livsmedelsverket om nötter och fröer', LV + 'notter-och-froer/', 'Swedish Food Agency on nuts and seeds'],
  bj: ['Livsmedelsverket om baljväxter och jordnötter', LV + 'baljvaxter-jordnotter/', 'Swedish Food Agency on legumes and peanuts'],
  namn: ['EU 2018/62, råvarunamn på EU-språken', 'https://eur-lex.europa.eu/eli/reg/2018/62/oj/swe', 'EU 2018/62, names in EU languages'],
  kosm: ['EU 2017/2228 om jordnötsolja i kosmetika', 'https://eur-lex.europa.eu/eli/reg/2017/2228/oj/swe', 'EU 2017/2228 on peanut oil in cosmetics'],
  lmv: ['Läkemedelsverket om jordnötsolja', 'https://www.lakemedelsverket.se/sv/sok-lakemedelsfakta/substans?id=E4POE9UA243VERT1', 'Swedish Medical Products Agency on peanut oil'],
  no: ['Mattilsynet, Norge', 'https://mattilsynet.no/mat-og-drikke/merking-av-mat/slik-skal-allergenene-merkes/de-14-allergenene', 'Norwegian Food Safety Authority'],
  dk: ['Fødevarestyrelsen, Danmark', 'https://www.foedevarestyrelsen.dk/kost-og-foedevarer/maerkning-og-markedsfoering-af-foedevarer/generelle-maerkningskrav/oplysning-om-allergener', 'Danish Veterinary and Food Administration'],
  fi: ['Livsmedelsverket i Finland', 'https://www.ruokavirasto.fi/elintarvikkeet/ohjeita-kuluttajille/ruoka-allergeenit/yleisimmat-ruoka-allergian-aiheuttajat/pahkinat-ja-siemenet/', 'Finnish Food Authority'],
  snl: ['Store norske leksikon om jordnötsolja', 'https://snl.no/jordn%C3%B8ttolje', 'Store norske leksikon on peanut oil'],
  snlp: ['Store norske leksikon om pinjekärnor', 'https://snl.no/pinjekjerner', 'Store norske leksikon on pine nuts'],
  snlm: ['Store norske leksikon om muskot', 'https://snl.no/muskat', 'Store norske leksikon on nutmeg'],
  snlk: ['Store norske leksikon om ätlig kastanj', 'https://snl.no/edelkastanje', 'Store norske leksikon on chestnut'],
  lex: ['Lex.dk om arachidolie', 'https://lex.dk/arachidolie', 'Lex.dk on arachidolie'],
  so: ['Svenska Akademiens ordböcker', 'https://svenska.se/', 'Swedish Academy dictionaries'],
  gbif: ['GBIF om sheaträdets namn', 'https://www.gbif.org/species/2886770', 'GBIF on the shea tree’s names'],
  cuh: ['Cambridge University Hospitals om nötter', 'https://www.cuh.nhs.uk/patient-information/advice-on-nut-avoidance/', 'Cambridge University Hospitals on avoiding nuts'],
  faren: ['FARE om nötter', 'https://www.foodallergy.org/living-food-allergies/food-allergy-essentials/common-allergens/tree-nut', 'FARE on tree nuts'],
  farej: ['FARE om jordnötter', 'https://www.foodallergy.org/living-food-allergies/food-allergy-essentials/common-allergens/peanut', 'FARE on peanuts'],
  rch: ['Royal Children’s Hospital om dolda nötter', 'https://www.rch.org.au/uploadedFiles/Main/Content/allergy/Tree%20Nut%20Allergy.pdf', 'Royal Children’s Hospital on hidden nuts'],
  frang: ['Wikipedia om frangipane', 'https://en.wikipedia.org/wiki/Frangipane', 'Wikipedia on frangipane'],
};
// nyckel: [rubrik sv, en, etikett på kortet sv, en, ingress sv, en]
const GRUPPER = {
  jordnot: ['Jordnötter', 'Peanuts', 'Egen allergengrupp', 'Separate allergen group',
    'Jordnöt är en baljväxt, inte en trädnöt. Den har en egen grupp i EU:s allergenregler.', 'Peanut is a legume, not a tree nut. It has its own group in the EU allergen rules.'],
  not: ['Nötter', 'Nuts', 'EU:s allergengrupp nötter', 'EU allergen group: nuts',
    'Åtta nötter räknas upp i EU:s allergenregler. De ska framhävas när de ingår i en vara.', 'The EU allergen rules list eight nuts. They must be emphasised when they are ingredients in a product.'],
  utanfor: ['Andra råvaror med namn som kan förvirra', 'Other ingredients with confusing names', 'Ingår inte i EU:s nötgrupp', 'Not in the EU nut group',
    'Dessa ingår inte i EU:s särskilda allergengrupp för nötter, men kan orsaka individuella allergiska reaktioner.', 'These are not in the EU allergen group for nuts, but can cause allergic reactions in some people.'],
  annan: ['Andra relevanta allergener', 'Other relevant allergens', 'Egen allergengrupp', 'Separate allergen group',
    'Sesam, lupin och soja har var sin grupp i EU:s regler. Allergi mot dem är inte automatiskt samma sak som allergi mot jordnötter eller nötter.', 'Sesame, lupin and soy each have their own group in the EU rules. Being allergic to them is not automatically the same as being allergic to peanuts or nuts.'],
  meny: ['Ord på menyn', 'Words on the menu', 'Kan innehålla nötter eller jordnötter', 'May contain nuts or peanuts',
    'Recepten varierar, så namnet räcker inte. Fråga om just det här receptet och hur maten hanteras.', 'Recipes vary, so the name is not enough. Ask about the actual recipe and how the food is handled.'],
};
const SPRAK = { sv: ['Svenska', 'Swedish'], no: ['Norska', 'Norwegian'], da: ['Danska', 'Danish'], fi: ['Finska', 'Finnish'], en: ['Engelska', 'English'], de: ['Tyska', 'German'], fr: ['Franska', 'French'], es: ['Spanska', 'Spanish'], it: ['Italienska', 'Italian'] };
const TRANING = ['allergi', 'traning', 'Träning och allergi', 'Exercise and food allergy'];

const POSTER = [
  { id: 'jordnot', grupp: 'jordnot', latin: ['Arachis hypogaea'], kallor: ['eu', 'nf', 'namn', 'no'], lank: TRANING,
    namn: { sv: ['Jordnöt'], no: ['peanøtt'], da: ['jordnød'], fi: ['maapähkinä'], en: ['peanut', 'groundnut'], de: ['Erdnuss'], fr: ['arachide', 'cacahuète'], es: ['cacahuete'], it: ['arachide'] }, sok: ['arachidi'],
    text: ['Jordnöten är en baljväxt, släkt med sojabönor, lupin, ärtor och linser.', 'Peanut is a legume, related to soybeans, lupin, peas and lentils.'] },
  { id: 'jordnotsolja', grupp: 'jordnot', produkt: true, latin: ['Arachis hypogaea oil'], kallor: ['kw', 'bj', 'lmv', 'cuh', 'snl', 'lex', 'kosm'],
    namn: { sv: ['Jordnötsolja', 'jordnötolja', 'arakidolja', 'arakisolja'], no: ['peanøttolje', 'arachisolje', 'jordnøttolje'], da: ['jordnøddeolie', 'arachidolie'], fi: ['maapähkinäöljy'], en: ['peanut oil', 'groundnut oil', 'arachis oil'], de: ['Erdnussöl'], fr: ['huile d’arachide'], es: ['aceite de cacahuete'], it: ['olio di arachidi'] }, sok: ['arachisolja', 'arachidolja', 'jordnötsoljor', 'oleum arachidis'],
    text: ['Olja som görs av jordnötter och omfattas av allergenmärkningen. Rå och kallpressad olja kan innehålla rester av jordnötsprotein som ger reaktioner. På krämer och oljor för huden står den som Arachis hypogaea oil.', 'Oil made from peanuts, covered by allergen labelling. Raw and cold-pressed oils can contain traces of peanut protein that cause reactions. On skin creams and oils it is listed as Arachis hypogaea oil.'],
    not: ['Arakidolja och arakisolja är ovanliga namn på svenska. De motsvarar danskans arachidolie och norskans arachisolje.', 'Arakidolja and arakisolja are uncommon names in Swedish. They correspond to Danish arachidolie and Norwegian arachisolje.'] },

  { id: 'mandel', grupp: 'not', latin: ['Prunus dulcis', 'Amygdalus communis'], kallor: ['eu', 'nf', 'namn', 'no', 'dk', 'fi'],
    namn: { sv: ['Mandel'], no: ['mandel'], da: ['mandel'], fi: ['manteli'], en: ['almond'], de: ['Mandel'], fr: ['amande'], es: ['almendra'], it: ['mandorla'] }, sok: ['mandlar', 'mandler', 'mantelit', 'mandorle'],
    text: ['Botaniskt fröet i en stenfrukt, släkt med körsbär, plommon och persika. Räknas som nöt i allergenmärkningen.', 'Botanically the seed of a stone fruit, related to cherry, plum and peach. Counts as a nut in allergen labelling.'] },
  { id: 'hasselnot', grupp: 'not', latin: ['Corylus avellana'], kallor: ['eu', 'nf', 'namn', 'no', 'dk', 'fi', 'faren'],
    namn: { sv: ['Hasselnöt'], no: ['hasselnøtt'], da: ['hasselnød'], fi: ['hasselpähkinä'], en: ['hazelnut', 'filbert', 'cobnut'], de: ['Haselnuss'], fr: ['noisette'], es: ['avellana'], it: ['nocciola'] }, sok: ['nocciole'],
    text: ['Vanlig i nougat, praliner och bakverk.', 'Common in nougat, pralines and pastries.'] },
  { id: 'valnot', grupp: 'not', latin: ['Juglans regia'], kallor: ['eu', 'nf', 'no', 'dk', 'fi'],
    namn: { sv: ['Valnöt'], no: ['valnøtt'], da: ['valnød'], fi: ['saksanpähkinä'], en: ['walnut'], de: ['Walnuss'], fr: ['noix'], es: ['nuez'], it: ['noce'] }, sok: ['noci'],
    text: ['Hör till samma växtfamilj som pekannöt.', 'Belongs to the same plant family as pecan.'],
    not: ['På franska, spanska och italienska kan ordet också användas om nötter i allmänhet. Fråga vilken nöt som menas.', 'In French, Spanish and Italian the word can also be used about nuts in general. Ask which nut is meant.'] },
  { id: 'cashewnot', grupp: 'not', latin: ['Anacardium occidentale'], kallor: ['eu', 'nf', 'namn', 'no', 'dk', 'fi'],
    namn: { sv: ['Cashewnöt', 'cashew'], no: ['kasjunøtt'], da: ['cashewnød'], fi: ['cashewpähkinä'], en: ['cashew'], de: ['Kaschunuss'], fr: ['noix de cajou'], es: ['anacardo'], it: ['noce di acagiù', 'noce di anacardio'] }, sok: ['anacardi', 'noci di acagiù', 'noci di anacardi'],
    text: ['Hör till samma växtfamilj som pistagenöt, mango och rosépeppar.', 'Belongs to the same plant family as pistachio, mango and pink pepper.'] },
  { id: 'pekannot', grupp: 'not', latin: ['Carya illinoinensis'], kallor: ['eu', 'nf', 'namn', 'no', 'dk', 'fi'],
    namn: { sv: ['Pekannöt'], no: ['pekannøtt'], da: ['pekannød'], fi: ['pekaanipähkinä'], en: ['pecan'], de: ['Pekannuss', 'Pecannuss'], fr: ['noix de pécan'], es: ['pacana'], it: ['noce di pecan'] }, sok: ['pekanpähkinä', 'noci di pecan'],
    text: ['Hör till samma växtfamilj som valnöt.', 'Belongs to the same plant family as walnut.'] },
  { id: 'paranot', grupp: 'not', latin: ['Bertholletia excelsa'], kallor: ['eu', 'nf', 'namn', 'no', 'dk', 'fi'],
    namn: { sv: ['Paranöt'], no: ['paranøtt'], da: ['paranød'], fi: ['parapähkinä'], en: ['Brazil nut'], de: ['Paranuss'], fr: ['noix du Brésil'], es: ['nuez de Brasil'], it: ['noce del Brasile'] }, sok: ['noci del Brasile'],
    text: ['Heter något helt annat på engelska: Brazil nut.', 'Called paranöt in Swedish, and similar in the other Nordic languages.'] },
  { id: 'pistagenot', grupp: 'not', latin: ['Pistacia vera'], kallor: ['eu', 'nf', 'so', 'namn', 'no', 'dk', 'fi'],
    namn: { sv: ['Pistagenöt', 'pistage', 'pistasch', 'pistaschmandel', 'pistagemandel'], no: ['pistasienøtt'], da: ['pistacienød'], fi: ['pistaasipähkinä'], en: ['pistachio'], de: ['Pistazie'], fr: ['pistache'], es: ['alfóncigo', 'pistacho'], it: ['pistacchio'] }, sok: ['pistacchi', 'pistaschmandlar', 'pistagemandlar', 'pistaschnöt'],
    text: ['I ingrediensförteckningen kan den heta pistaschmandel. Hör till samma växtfamilj som cashewnöt.', 'Swedish ingredient lists may call it pistaschmandel. Belongs to the same plant family as cashew.'] },
  { id: 'makadamianot', grupp: 'not', latin: ['Macadamia ternifolia', 'Macadamia integrifolia'], kallor: ['eu', 'kw', 'nf', 'namn', 'no', 'dk', 'fi'],
    namn: { sv: ['Makadamianöt', 'macadamianöt', 'macadamia', 'Queenslandnöt', 'Queenslandsnöt'], no: ['macadamianøtt'], da: ['macadamianød', 'queenslandnød'], fi: ['macadamiapähkinä', 'queenslandpähkinä', 'australianpähkinä'], en: ['macadamia nut', 'Queensland nut'], de: ['Macadamianuss', 'Queenslandnuss'], fr: ['noix de Macadamia', 'noix du Queensland'], es: ['nuez macadamia', 'nuez de Australia'], it: ['noce macadamia', 'noce del Queensland'] }, sok: ['nueces de Australia', 'noci macadamia', 'noci del Queensland'],
    text: ['Queenslandnöt är samma nöt. Båda namnen finns i EU:s regler.', 'Queensland nut is the same nut. Both names appear in the EU rules.'] },

  { id: 'pinjenot', grupp: 'utanfor', latin: ['Pinus spp.'], kallor: ['kw', 'nf', 'namn', 'so', 'faren', 'fi', 'snlp'],
    namn: { sv: ['Pinjenöt', 'pinjekärna'], no: ['pinjekjerne'], da: ['pinjekerne'], fi: ['pinjansiemen'], en: ['pine nut', 'pignoli'], de: ['Pinienkern'], fr: ['pignon de pin'], es: ['piñón'], it: ['pinolo', 'pinoli'] }, sok: ['pinjekärnor', 'pinjekjerner', 'pinjekerner', 'pinjansiemenet', 'piñones', 'pinus pinea'],
    text: ['Frö från olika tallar. Vanlig i pesto.', 'Seed from several species of pine. Common in pesto.'] },
  { id: 'muskotnot', grupp: 'utanfor', latin: ['Myristica fragrans'], kallor: ['kw', 'nf', 'namn', 'snlm'],
    namn: { sv: ['Muskotnöt', 'muskot'], no: ['muskatnøtt'], da: ['muskatnød'], fi: ['muskottipähkinä'], en: ['nutmeg'], de: ['Muskatnuss'], fr: ['noix muscade'], es: ['nuez moscada'], it: ['noce moscata'] },
    text: ['Ett frö som används som krydda. Inte släkt med andra nötter.', 'A seed used as a spice. Not related to other nuts.'] },
  { id: 'kokosnot', grupp: 'utanfor', latin: ['Cocos nucifera'], kallor: ['kw', 'nf', 'namn'],
    namn: { sv: ['Kokosnöt', 'kokos'], da: ['kokosnød'], fi: ['kookospähkinä'], en: ['coconut'], de: ['Kokosnuss'], fr: ['noix de coco'], es: ['coco'], it: ['noce di cocco'] }, sok: ['noci di cocco'],
    text: ['Kokospalmens frukt, inte släkt med nötterna i EU-gruppen. Allergi mot kokos är mycket ovanligt men finns.', 'The fruit of the coconut palm, not related to the nuts in the EU group. Coconut allergy is very uncommon but does occur.'] },
  { id: 'kastanj', grupp: 'utanfor', latin: ['Castanea sativa'], kallor: ['nf', 'namn', 'eu', 'snlk'],
    namn: { sv: ['Ätlig kastanj', 'kastanj'], no: ['edelkastanje'], da: ['kastanje'], fi: ['kastanja'], en: ['chestnut'], de: ['Esskastanie'], fr: ['châtaigne'], es: ['castaña'], it: ['castagna', 'marrone'] }, sok: ['kastanjat', 'castagne', 'marroni'],
    text: ['Släkt med hasselnöt och björk. Har också förknippats med korsallergi mot latex.', 'Related to hazelnut and birch. Has also been linked to cross-reactions with latex.'] },
  { id: 'sheanot', grupp: 'utanfor', latin: ['Vitellaria paradoxa', 'Butyrospermum parkii'], kallor: ['nf', 'namn', 'gbif', 'eu'],
    namn: { sv: ['Sheanöt', 'shea'], da: ['sheanød'], fi: ['voipuun pähkinä', 'kariten pähkinä'], en: ['shea nut'], de: ['Sheanuss', 'Kariténuss'], fr: ['amande de karité'], es: ['semilla de karité'], it: ['seme di karité'] }, sok: ['sheasmör', 'shea butter', 'karité', 'semi di karité'],
    text: ['Frö från sheaträdet. Sheasmör är en produkt av sheanöten. Butyrospermum parkii är ett äldre namn på samma växt.', 'Seed of the shea tree. Shea butter is a product made from the nut. Butyrospermum parkii is an older name for the same plant.'] },

  { id: 'sesam', grupp: 'annan', latin: ['Sesamum indicum'], kallor: ['eu', 'kw', 'nf', 'namn'],
    namn: { sv: ['Sesam', 'sesamfrö'], no: ['sesamfrø'], da: ['sesamfrø'], fi: ['seesaminsiemen'], en: ['sesame'], de: ['Sesamsamen'], fr: ['graine de sésame'], es: ['semilla de sésamo'], it: ['seme di sesamo'] }, sok: ['sesamfrön', 'semi di sesamo', 'graines de sésame', 'semillas de sésamo'],
    text: ['Ett av de frön som flest är allergiska mot. Finns bland annat i hummus.', 'One of the seeds that most often causes allergy. Found in hummus, for example.'] },
  { id: 'lupin', grupp: 'annan', latin: ['Lupinus'], kallor: ['eu', 'kw', 'bj', 'namn'],
    namn: { sv: ['Lupin', 'lupinmjöl'], no: ['lupin'], da: ['lupin'], fi: ['lupiini'], en: ['lupin', 'lupine', 'lupin flour'], de: ['Lupine'], fr: ['lupin'], es: ['altramuz'], it: ['lupino'] }, sok: ['altramuces', 'lupiner', 'lupini'],
    text: ['En baljväxt i samma familj som jordnöt. Lupinmjöl kan finnas i bröd och pasta.', 'A legume in the same family as peanut. Lupin flour can be found in bread and pasta.'] },
  { id: 'soja', grupp: 'annan', latin: ['Glycine max'], kallor: ['eu', 'kw', 'bj', 'namn', 'no'], lank: TRANING,
    namn: { sv: ['Soja', 'sojaböna'], no: ['soya'], da: ['soja', 'sojabønne'], fi: ['soija', 'soijapapu'], en: ['soybean', 'soya', 'soy'], de: ['Sojabohne'], fr: ['soja'], es: ['soja'], it: ['soia'] }, sok: ['sojabönor', 'soijapavut', 'sojabønner'],
    text: ['En baljväxt i samma familj som jordnöt. Sojaprotein finns i många färdiga livsmedel.', 'A legume in the same family as peanut. Soy protein is found in many ready-made foods.'] },

  { id: 'satay', grupp: 'meny', kallor: ['kw', 'bj', 'rch'], rubrik: ['Satay och jordnötssås', 'Satay and peanut sauce'], sok: ['satay', 'saté', 'sataysås', 'satay sauce', 'jordnötssås', 'peanut sauce'],
    text: ['Såsen görs vanligtvis på jordnötter. Jordnötspasta kan också säljas som ”Satay mein paste”.', 'The sauce is usually made with peanuts. Peanut paste can also be sold as “Satay mein paste”.'] },
  { id: 'marsipan', grupp: 'meny', kallor: ['nf', 'faren', 'frang'], rubrik: ['Marsipan, mandelmassa och frangipane', 'Marzipan, almond paste and frangipane'], sok: ['marsipan', 'marzipan', 'mandelmassa', 'almond paste', 'frangipane', 'bakmassa'],
    text: ['Görs vanligtvis på mandel. Bakmassa kan i stället innehålla andra nötter eller aprikoskärnor.', 'Usually made with almonds. Baking paste (bakmassa) may instead contain other nuts or apricot kernels.'] },
  { id: 'nougat', grupp: 'meny', kallor: ['nf', 'faren', 'cuh'], rubrik: ['Gianduja, praliner och nougat', 'Gianduja, pralines and nougat'], sok: ['gianduja', 'pralin', 'praliner', 'praline', 'nougat'],
    text: ['Innehåller ofta hasselnöt eller mandel. Praliner kan ha många olika fyllningar.', 'Often contain hazelnut or almond. Pralines can have many different fillings.'] },
  { id: 'pesto', grupp: 'meny', kallor: ['fi', 'cuh', 'bj', 'faren'], rubrik: ['Pesto', 'Pesto'], sok: ['pesto'],
    text: ['Recept kan innehålla pinjenötter, cashewnötter eller andra nötter. Även jordnötter förekommer.', 'Recipes may contain pine nuts, cashews or other nuts. Peanuts are sometimes used too.'] },
  { id: 'dukkah', grupp: 'meny', kallor: ['rch', 'farej'], rubrik: ['Dukkah, mole och vissa currypastor', 'Dukkah, mole and some curry pastes'], sok: ['dukkah', 'mole', 'currypasta', 'currypastor', 'curry paste', 'curry'],
    text: ['Dukkah är en kryddblandning som ofta innehåller nötter. Mole och currypastor kan innehålla nötter eller jordnötter.', 'Dukkah is a spice mix that often contains nuts. Mole and curry pastes may contain nuts or peanuts.'] },
  { id: 'granola', grupp: 'meny', kallor: ['nf', 'farej', 'rch'], rubrik: ['Granola, müsli och vissa vegetariska produkter', 'Granola, muesli and some vegetarian products'], sok: ['granola', 'müsli', 'muesli', 'vegetarisk', 'vegetariska', 'vegetarian', 'vegansk', 'vegan'],
    text: ['Nötter är vanliga i flingor och müsli, och kan finnas i vegetariska rätter och produkter.', 'Nuts are common in cereals and muesli, and can be found in vegetarian dishes and products.'] },
];

// Sökning: utan hänsyn till stora bokstäver, accenter, bindestreck, mellanslag och vanliga ändelser
const norm = s => s.toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z0-9]/g, '');
const stam = s => {
  const n = norm(s), m = n
    .replace(/not(ter|terna|ternas|en|ens|s)$/, 'not').replace(/nod(der|derne|den|s)$/, 'nod').replace(/pahkin(at|an|oita|oiden|aa)$/, 'pahkina')
    .replace(/nussen?$/, 'nuss').replace(/^nueces/, 'nuez').replace(/olj(or|an|orna)$/, 'olja').replace(/karn(or|an|orna)$/, 'karna').replace(/bon(or|an|orna)$/, 'bona').replace(/fro(n|et|na)$/, 'fro');
  return m !== n || m.length < 6 ? m : m.replace(/(er|ar|en|s|n)$/, '');
};
const termer = p => [
  ...Object.entries(p.namn || {}).flatMap(([l, a]) => a.map(t => [t, l])),
  ...(p.latin || []).map(t => [t, 'latin']), ...(p.sok || []).map(t => [t, '']),
];
const INDEX = POSTER.map(p => [p, termer(p).map(([t, l]) => ({ t, l, n: norm(t), s: stam(t) }))]);
const NORDISKT = ['sv', 'no', 'da', 'en', ''];
const poang = (x, n, s) =>
  x.n === n || x.s === s ? 4
  : x.n.startsWith(n) || (s.length > 2 && x.n.startsWith(s)) ? 3
  : (n.length > 3 || /^(not|nod|nut)$/.test(n)) && (x.n.includes(n) || (s.length > 3 && x.n.includes(s))) ? 2
  // ”mandelmjölk” och ”jordnötssmör” ska leda till mandel och jordnöt
  : x.s.length > 3 && NORDISKT.includes(x.l) && n.startsWith(x.s) ? 1 : 0;
const leta = q => {
  const n = norm(q), s = stam(q);
  if (!n) return [];
  return INDEX.map(([p, x], i) => {
    let b = { v: 0 };
    for (const t of x) { const v = poang(t, n, s); if (v > b.v) b = { v, t: t.t, l: t.l }; }
    return { p, i, ...b };
  }).filter(r => r.v).sort((a, b) => b.v - a.v || a.i - b.i);
};
// Hela frasen först. Ger den inget provas orden var för sig, till exempel ”rostade cashewnötter”
const sok = q => {
  const hel = leta(q);
  if (hel.length || !/\s/.test(q.trim())) return hel;
  const sett = new Map();
  for (const ord of q.trim().split(/\s+/)) if (norm(ord).length > 3) for (const r of leta(ord)) if (!sett.has(r.p)) sett.set(r.p, r);
  return [...sett.values()];
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stor = s => s[0].toUpperCase() + s.slice(1);
const rad = (p, l, en) => `<div><dt>${SPRAK[l][+en]}</dt><dd lang="${l}">${p.namn[l].map(esc).join(', ')}</dd></div>`;
const namnet = (p, en) => p.rubrik ? p.rubrik[+en] : stor(p.namn[en ? 'en' : 'sv'][0]);
const kort = (p, en, r, rot) => {
  const e = +en, g = GRUPPER[p.grupp], n = p.namn, h = namnet(p, en);
  const andra = n ? n[en ? 'en' : 'sv'].slice(1) : [];
  const traff = r && r.t && r.l && norm(r.t) !== norm(h) ? `<p class="lxt">${en ? 'Match' : 'Träff'}: <b>${esc(r.t)}</b> (${r.l === 'latin' ? (en ? 'scientific name' : 'vetenskapligt namn') : en ? SPRAK[r.l][1] : SPRAK[r.l][0].toLowerCase()})</p>` : '';
  return `<article class="card lx" id="lx${p.id}">
<span class="pill ${p.grupp === 'meny' ? 'p2' : 'p1'}">${g[2 + e]}</span>
<h3>${esc(h)}</h3>${p.latin ? `<p class="lxl"><i lang="la">${p.latin.map(esc).join(', ')}</i></p>` : ''}${traff}
${andra.length ? `<p><b>${en ? 'Also called' : 'Kallas också'}:</b> ${andra.map(esc).join(', ')}</p>` : ''}
<p>${esc(p.text[e])}</p>${p.not ? `<p class="small">${esc(p.not[e])}</p>` : ''}
${p.grupp === 'meny' ? `<p><b>${en ? 'Ask about the actual recipe and how the food is handled.' : 'Fråga om det aktuella receptet och hur maten hanteras.'}</b></p>` : ''}
${n ? `<dl>${['sv', 'no', 'da', 'fi', 'en'].filter(l => n[l]).map(l => rad(p, l, en)).join('')}</dl>${n.de ? `<details><summary>${en ? 'More languages' : 'Fler språk'}</summary><dl>${['de', 'fr', 'es', 'it'].filter(l => n[l]).map(l => rad(p, l, en)).join('')}</dl></details>` : ''}` : ''}
${p.lank ? `<p><a class="more" href="${rot ? `/${p.lank[0]}/` : ''}#${p.lank[1]}">${p.lank[2 + e]}</a></p>` : ''}
<div class="src">${en ? 'Sources' : 'Källor'}: ${p.kallor.map(k => `<a href="${KALLOR[k][1]}" rel="noopener">${esc(KALLOR[k][en ? 2 : 0])}</a>`).join(', ')}.<br>${en ? 'Checked' : 'Granskad'} ${(p.granskad || GRANSKAD)[e]}</div></article>`;
};
const alla = (en, rot) => Object.entries(GRUPPER).map(([k, g]) => `<h2 class="sek">${g[+en]}</h2><p class="lead">${g[4 + en]}</p><div class="list">${POSTER.filter(p => p.grupp === k).map(p => kort(p, en, null, rot)).join('')}</div>`).join('');
const INGET = ['Vi hittade inget matchande namn. Det betyder inte att ingrediensen är säker. Fråga personalen eller tillverkaren.', 'We found no matching name. That does not mean the ingredient is safe. Ask the staff or the manufacturer.'];
const kallista = en => Object.values(KALLOR).map(k => `<li><a href="${k[1]}" rel="noopener">${esc(k[en ? 2 : 0])}</a></li>`).join('');

// Kopplar sökfältet till listan. rot = true på den fristående sidan, där länkarna behöver hela sökvägen
const start = (ar_en, rot) => {
  const $ = id => document.getElementById(id), q = $('lxq'), ut = $('lxLista'), antal = $('lxAntal');
  const rita = () => {
    const en = ar_en(), s = q.value.trim(), r = s ? sok(s) : [];
    ut.innerHTML = !s ? alla(en, rot) : r.length ? `<div class="list">${r.map(x => kort(x.p, en, x, rot)).join('')}</div>` : `<div class="empty"><p>${INGET[+en]}</p></div>`;
    antal.textContent = !s ? '' : !r.length ? (en ? 'No matching name' : 'Inget matchande namn') : en ? `${r.length} ${r.length === 1 ? 'match' : 'matches'}` : `${r.length} ${r.length === 1 ? 'träff' : 'träffar'}`;
    $('lxRensa').hidden = !s;
    $('lxKallor').innerHTML = kallista(en);
  };
  q.addEventListener('input', rita);
  $('lxRensa').addEventListener('click', () => { q.value = ''; rita(); q.focus(); });
  $('lxForm').addEventListener('submit', e => { e.preventDefault(); q.blur(); });
  return rita;
};
root.LEX = { POSTER, GRUPPER, KALLOR, SPRAK, INGET, sok, alla, kallista, start, namnet };
})(typeof window === 'undefined' ? globalThis : window);
