const assert = require('assert');
const L = require('../src/logic.js');

let n = 0;
const t = (name, fn) => { fn(); n++; };

t('parseLine Art', () => {
  assert.equal(L.parseLine('').kind, 'sep');
  assert.equal(L.parseLine('   ').kind, 'sep');
  assert.deepEqual([L.parseLine('Baumarkt:').kind, L.parseLine('Baumarkt:').label], ['heading', 'Baumarkt']);
  assert.equal(L.parseLine(':').kind, 'item');
});

t('parseLine Menge und Klammern', () => {
  assert.equal(L.parseLine('Limetten (1–2 Stück)').key, 'limetten');
  assert.equal(L.parseLine('500 g Hackfleisch').key, 'hackfleisch');
  assert.equal(L.parseLine('500 g Hackfleisch').qty, '500 g');
  assert.equal(L.parseLine('2 Milch').key, 'milch');
  assert.equal(L.parseLine('2x Milch').key, 'milch');
  assert.equal(L.parseLine('1 Dose passierte Tomaten').key, 'passierte tomaten');
  assert.equal(L.parseLine('7 Zwerge').key, 'zwerge');
});

t('Kategorien aus dem Wörterbuch', () => {
  const c = s => L.categorize(L.parseLine(s).key, {});
  const cases = {
    'Tomaten': 'obst', 'Klopapier': 'drogerie', 'Gurke': 'obst', 'Bananen': 'obst', 'Zahnpasta': 'drogerie', 'Zewa': 'drogerie',
    'Tk Frühlingsrollen groß': 'tk', 'Nikoläuse': 'suess', 'Joghurt': 'kuehl', 'Zarte Haferflocken': 'fruehstueck', 'Dinkelmehl': 'backen',
    'Adventskalender': 'suess', 'Lebkuchenhaus': 'suess', 'Stern basteln': 'sonstiges', 'Eier': 'kuehl', 'Avocado': 'obst',
    'Gemüse für Picknick': 'obst', 'Limetten (1–2 Stück)': 'obst', 'Knoblauchzehe': 'obst', 'Kokosmilch': 'konserven',
    'Milchreis': 'kuehl', 'Reis': 'nudeln', 'Eistee': 'getraenke', 'Orangensaft': 'getraenke', 'Apfelsaft': 'getraenke',
    'Wassermelone': 'obst', 'Hühnereier': 'kuehl', 'Olivenöl': 'gewuerze', 'Sonnenblumenöl': 'gewuerze', 'Thunfisch': 'konserven',
    'Lachs': 'fisch', '500 g Hackfleisch': 'fleisch', '1 Dose passierte Tomaten': 'konserven', 'Tomatenmark': 'konserven',
    'Mozzarella': 'kaese', 'Frischkäse': 'kuehl', 'Leberkäse': 'fleisch', 'Lasagneplatten': 'nudeln', 'Schokoladenpudding': 'kuehl',
    'Erdbeermarmelade': 'aufstrich', 'Honig': 'aufstrich', 'Kaffeepads': 'kaffee', 'Schokomüsli': 'fruehstueck', 'Rouladen': 'fleisch', 'Rosenkohl': 'obst', 'Kartoffeln': 'obst', 'Fischstäbchen': 'tk',
    'Tee': 'kaffee', 'Chips': 'snacks', 'Salzstangen': 'snacks', 'Milka Schokolade': 'suess', 'Gummibärchen': 'suess', 'Schweinefilet': 'fleisch', 'Weintrauben': 'obst', 'Linsen': 'nudeln', 'Salz': 'gewuerze', 'Tortilla Chips': 'snacks', 'Elmex Zahnpasta': 'drogerie', 'Gyros': 'fleisch', 'Ritter Sport': 'suess', 'Stückige Tomaten': 'konserven', 'Spülmaschinentabs': 'drogerie', 'Pak Choi': 'obst', 'Speck für Feldsalat': 'fleisch', 'Joghurt mit Erdbeeren': 'kuehl', 'Feldsalat': 'obst', 'Geflügel- oder Gemüsebrühe': 'konserven',
  };
  for (const [s, cat] of Object.entries(cases)) assert.equal(c(s), cat, s);
});

t('Tippfehler', () => {
  const c = s => L.categorize(L.parseLine(s).key, {});
  const cases = { 'Plätzchne': 'suess', 'Tomatn': 'obst', 'Zahnpsta': 'drogerie', 'Joghut': 'kuehl', 'Klopapir': 'drogerie',
    'Erdbeermarmlade': 'aufstrich', 'Spagetti': 'nudeln', 'Mozarella': 'kaese', 'Bannane': 'obst', 'Kartofeln': 'obst' };
  for (const [s, cat] of Object.entries(cases)) assert.equal(c(s), cat, s);
  // kurze Wörter und echte Fremdwörter nicht raten
  assert.equal(c('Rais'), 'sonstiges');
  assert.equal(c('Stern basteln'), 'sonstiges');
  assert.equal(c('Gutschein'), 'sonstiges');
});

t('Gelernte Zuordnung schlägt Wörterbuch', () => {
  assert.equal(L.categorize('stern basteln', { 'stern basteln': 'drogerie' }), 'drogerie');
  assert.equal(L.categorize('tomaten', { tomaten: 'konserven' }), 'konserven');
});

t('Sortierung nach Laufweg mit Überschrift-Block', () => {
  const rows = ['Baumarkt:', 'Schrauben', '', 'Tomaten', 'Klopapier', 'Gurke', 'Bananen', 'Zahnpasta', 'Zewa', 'Stern basteln', '', 'Joghurt']
    .map(text => ({ id: text || L.uid(), text }));
  const m = { id: 'aldi', name: 'Aldi', order: ['drogerie', 'obst', 'kuehl'], hidden: ['kuehl'] };
  const r = L.sortForMarket(rows, m, L.CATEGORIES, {});
  const ids = r.groups.map(g => g.cat);
  assert.deepEqual(ids.slice(0, 2), ['drogerie', 'obst']);
  assert.deepEqual(r.groups[0].rows.map(x => x.text), ['Klopapier', 'Zahnpasta', 'Zewa']);
  assert.deepEqual(r.groups[1].rows.map(x => x.text), ['Tomaten', 'Gurke', 'Bananen']);
  assert.equal(ids[ids.length - 1], 'sonstiges');
  assert.ok(ids.includes('kuehl'), 'ausgeblendete Kategorie landet am Ende');
  assert.ok(ids.indexOf('kuehl') > ids.indexOf('obst'));
  assert.equal(r.blocks.length, 1);
  assert.equal(r.blocks[0].heading.text, 'Baumarkt:');
  assert.deepEqual(r.blocks[0].rows.map(x => x.text), ['Schrauben']);
});

t('Block endet an Trenner und an nächster Überschrift', () => {
  const rows = ['Baumarkt:', 'Schrauben', 'Dübel', 'Apotheke:', 'Pflaster', '', 'Milch'].map(text => ({ id: L.uid(), text }));
  const r = L.sortForMarket(rows, L.defaultMarkets()[0], L.CATEGORIES, {});
  assert.equal(r.blocks.length, 2);
  assert.deepEqual(r.blocks[1].rows.map(x => x.text), ['Pflaster']);
  assert.deepEqual(r.groups.map(g => g.rows.map(x => x.text)).flat(), ['Milch']);
});

t('Import aus Google Notizen', () => {
  const r = L.parseKeepPaste('\n☐ Milch\n☐ \n☑ Eier\n[x] Brot\n- Butter\n\n');
  assert.deepEqual(r, [{ text: 'Milch', done: false }, { text: '', done: false }, { text: 'Eier', done: true }, { text: 'Brot', done: true }, { text: 'Butter', done: false }]);
});

t('Autovervollständigung', () => {
  const h = { 'Milch': { count: 9 }, 'Mehl': { count: 2 }, 'Hafermilch': { count: 1 }, 'Mozzarella': { count: 5 } };
  assert.deepEqual(L.suggest('m', h, []), ['Milch', 'Mozzarella', 'Mehl', 'Hafermilch']);
  assert.deepEqual(L.suggest('mi', h, []).slice(0, 2), ['Milch', 'Hafermilch']);
  assert.deepEqual(L.suggest('mi', h, ['Milch']), ['Hafermilch']);
  assert.deepEqual(L.suggest('', h, []), []);
});

console.log(`${n} Testgruppen bestanden`);

t('Zutaten lesen', () => {
  const p = L.parseIngredient;
  let i = p('500 g Hackfleisch');
  assert.deepEqual([i.qty, i.unit, i.name, i.key], [500, 'g', 'Hackfleisch', 'hackfleisch']);
  i = p('500g Hackfleisch'); assert.deepEqual([i.qty, i.unit, i.name], [500, 'g', 'Hackfleisch']);
  i = p('2 Zwiebeln, gewürfelt'); assert.deepEqual([i.qty, i.unit, i.name, i.note], [2, '', 'Zwiebeln', 'gewürfelt']);
  i = p('1 Lauch'); assert.deepEqual([i.qty, i.unit, i.name], [1, '', 'Lauch']);
  i = p('1 l Milch'); assert.deepEqual([i.qty, i.unit, i.name], [1, 'l', 'Milch']);
  i = p('1 ½ EL Öl'); assert.deepEqual([i.qty, i.unit, i.name], [1.5, 'EL', 'Öl']);
  i = p('½ TL Salz'); assert.deepEqual([i.qty, i.unit], [.5, 'TL']);
  i = p('2-3 Knoblauchzehen'); assert.deepEqual([i.qty, i.qtyMax, i.name], [2, 3, 'Knoblauchzehen']);
  i = p('1 Dose passierte Tomaten'); assert.deepEqual([i.qty, i.unit, i.name, i.key], [1, 'Dose', 'passierte Tomaten', 'passierte tomaten']);
  i = p('Parmesan zum Bestreuen (optional)'); assert.deepEqual([i.optional, i.name, i.qty], [true, 'Parmesan zum Bestreuen', null]);
  i = p('Salz'); assert.deepEqual([i.qty, i.name], [null, 'Salz']);
  i = p('1/2 Bund Petersilie'); assert.deepEqual([i.qty, i.unit, i.name], [.5, 'Bund', 'Petersilie']);
  assert.equal(p('   '), null);
});

t('Umrechnen und Listentext', () => {
  const p = L.parseIngredient;
  assert.equal(L.listText(p('500 g Hackfleisch')), 'Hackfleisch (500 g)');
  assert.equal(L.listText(p('500 g Hackfleisch'), 6 / 4), 'Hackfleisch (750 g)');
  assert.equal(L.listText(p('375 g Mehl'), 1), 'Mehl (375 g)');
  assert.equal(L.listText(p('3 Eier'), 2 / 4), 'Eier (2)');
  assert.equal(L.fmtAmount(p('3 Eier'), 2 / 4), '1½');
  assert.equal(L.listText(p('1 Dose passierte Tomaten'), 1.5), 'passierte Tomaten (2 Dosen)');
  assert.equal(L.fmtAmount(p('1 Dose passierte Tomaten'), 1.5), '1½ Dosen');
  assert.equal(L.listText(p('2 Knoblauchzehen'), 1.5), 'Knoblauchzehen (3)');
  assert.equal(L.listText(p('1 Zwiebel'), 1 / 4), 'Zwiebel (1)');
  assert.equal(L.listText(p('1 Prise Zucker'), 0.5), 'Zucker (1 Prise)');
  assert.equal(L.listText(p('2-3 EL Öl'), 2), 'Öl (4–6 EL)');
  assert.equal(L.listText(p('1,5 kg Kartoffeln'), 4 / 6), 'Kartoffeln (1 kg)');
  assert.equal(L.listText(p('Salz')), 'Salz');
  assert.equal(L.fmtAmount(p('200 ml Sahne'), 1.333), '265 ml');
});

t('Schritte', () => {
  assert.deepEqual(L.parseSteps('1. Zwiebeln schneiden.\n\n2. Anbraten.\nWeiter rühren.\n\n'), ['Zwiebeln schneiden.', 'Anbraten.\nWeiter rühren.']);
  assert.deepEqual(L.parseSteps(''), []);
});
console.log('Rezept-Tests bestanden');

t('Mengen zusammenfassen', () => {
  const p = L.parseIngredient;
  assert.equal(L.sumAmounts([{ ing: p('200 g Hack'), factor: 1 }, { ing: p('300 g Hack'), factor: 1 }]), '500 g');
  assert.equal(L.sumAmounts([{ ing: p('1 Dose Tomaten'), factor: 1.5 }, { ing: p('200 g Tomaten'), factor: 1 }]), '2 Dosen + 200 g');
  assert.equal(L.sumAmounts([{ ing: p('Salz'), factor: 1 }]), '');
  assert.equal(L.sumAmounts([{ ing: p('2 Zwiebeln'), factor: 1 }, { ing: p('1 Zwiebel'), factor: 1.5 }]), '4');
});
t('Datum', () => {
  assert.equal(L.mondayOf('2026-11-27'), '2026-11-23');
  assert.equal(L.mondayOf('2026-11-29'), '2026-11-23');
  assert.equal(L.mondayOf('2026-11-30'), '2026-11-30');
  assert.equal(L.addDays('2026-11-30', 2), '2026-12-02');
  assert.equal(L.isoWeek('2026-11-27'), 48);
  assert.equal(L.isoWeek('2027-01-01'), 53);
  assert.equal(L.weekday('2026-11-29'), 6);
  assert.equal(L.shortDate('2026-12-02'), '2.12.');
});
t('Angebote: Vorauswahl', () => {
  const names = ['Kochschinken 200 g', 'Schinkenwurst', 'Äpfel Elstar 1 kg', 'Apfelsaft 1 l', 'Gouda in Scheiben', 'Lachsfilet 500 g', 'Milchschokolade', 'Bananen', 'Spülmittel'];
  const c = (k, max) => L.offerCandidates(k, names, max).map(i => names[i]);
  assert.deepEqual(c('schinken').slice(0, 2), ['Kochschinken 200 g', 'Schinkenwurst']);
  assert.ok(c('äpfel').includes('Äpfel Elstar 1 kg'));
  assert.ok(c('apfel').includes('Apfelsaft 1 l'), 'Umlaut und Einzahl werden gefunden');
  assert.ok(c('lachs').includes('Lachsfilet 500 g'));
  assert.ok(!c('lachs').includes('Spülmittel'));
  assert.ok(c('gurke').includes('Bananen'), 'gleiche Abteilung als Kandidat');
  assert.ok(!c('gurke').includes('Gouda in Scheiben'));
  assert.ok(c('speck für feldsalat').length === 0 || !c('speck für feldsalat').includes('Äpfel Elstar 1 kg'));
  assert.equal(c('äpfel', 1).length, 1);
  assert.deepEqual(L.offerCandidates('xyzq', names), []);
});
console.log('Plan-Logik-Tests bestanden');
