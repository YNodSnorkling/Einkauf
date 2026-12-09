// Reine Logik der Familien-App (ohne DOM) – testbar mit Node.
const Logic = (() => {
  const CATEGORIES = [
    { id: 'obst', name: 'Obst & Gemüse' },
    { id: 'brot', name: 'Brot & Backwaren' },
    { id: 'kuehl', name: 'Kühlregal & Milchprodukte' },
    { id: 'kaese', name: 'Käse' },
    { id: 'fleisch', name: 'Fleisch & Wurst' },
    { id: 'fisch', name: 'Fisch' },
    { id: 'tk', name: 'Tiefkühl' },
    { id: 'nudeln', name: 'Nudeln, Reis & Getreide' },
    { id: 'konserven', name: 'Konserven & Saucen' },
    { id: 'backen', name: 'Backen' },
    { id: 'gewuerze', name: 'Gewürze & Öl' },
    { id: 'fruehstueck', name: 'Müsli & Cerealien' },
    { id: 'aufstrich', name: 'Marmelade & Aufstriche' },
    { id: 'kaffee', name: 'Kaffee & Tee' },
    { id: 'suess', name: 'Schokolade & Süßes' },
    { id: 'snacks', name: 'Chips & Knabbereien' },
    { id: 'getraenke', name: 'Getränke' },
    { id: 'drogerie', name: 'Drogerie & Haushalt' },
    { id: 'sonstiges', name: 'Sonstiges' },
  ];

  // Wortstämme je Kategorie. "=x" = nur als ganzes Wort, "$x" = ganzes Wort oder Wortende.
  const DICT = {
    obst: 'apfel =chili chilis äpfel birne banane orange mandarine clementine zitrone limette traube weintraube erdbeer himbeer heidelbeer blaubeer johannisbeer kiwi mango ananas melone pfirsich nektarine pflaume zwetschge avocado tomate cherrytomate gurke paprika zucchini aubergine karotte möhre kartoffel süßkartoffel zwiebel frühlingszwiebel knoblauch lauch porree sellerie brokkoli blumenkohl rosenkohl rotkohl weißkohl wirsing $kohl kohlrabi spinat $salat rucola feldsalat eisbergsalat radieschen champignon pilz ingwer petersilie schnittlauch basilikum koriander dill minze kräuter kürbis =mais fenchel spargel obst gemüse $beeren granatapfel rhabarber chilischote pastinake rettich',
    brot: 'brot brötchen baguette toast toastbrot croissant laugen brezel breze semmel ciabatta wrap tortilla knäckebrot zwieback $kuchen hefezopf fladenbrot',
    kuehl: 'milch vollmilch hafermilch joghurt jogurt quark sahne schmand butter margarine =eier $eier =ei skyr kefir buttermilch pudding frischkäse tofu hummus milchreis schlagsahne mascarpone gnocchi spätzle frischhefe',
    kaese: 'käse taleggio gouda emmentaler mozzarella parmesan feta schafskäse camembert brie raclette halloumi ricotta cheddar bergkäse reibekäse',
    fleisch: 'fleisch gyros döner hack hackfleisch hähnchen huhn hühnchen pute putenbrust rind rinder schwein schnitzel steak wurst würstchen salami schinken lachsschinken speck bacon leberkäse aufschnitt roulade rouladen gulasch braten frikadelle chorizo bratwurst wiener mett lamm',
    fisch: 'fisch lachs forelle garnele shrimp scampi kabeljau seelachs hering matjes',
    tk: '=tk tiefkühl tiefgefroren =eis eiscreme pizza pommes fischstäbchen frühlingsrolle rahmspinat kroketten tk-',
    nudeln: 'nudel nudeln spaghetti penne fusilli farfalle lasagne lasagneplatten lasagneblätter tagliatelle makkaroni maccaroni reis basmati risotto couscous bulgur quinoa linsen polenta',
    konserven: 'dose gemüsefond geflügelfond rinderfond kalbsfond konserve halbtrockene_tomaten tomatenmark ketchup mayo mayonnaise senf soße sauce pesto brühe bouillon fond kokosmilch kichererbsen bohnen kidneybohnen oliven essiggurke gewürzgurke thunfisch sojasauce sojasoße suppe apfelmus',
    backen: 'mehl mohn mohnsamen dinkelmehl weizenmehl zucker puderzucker backpulver =hefe trockenhefe vanillezucker natron speisestärke stärke schokotropfen streusel kuvertüre mandeln nüsse haselnüsse walnüsse rosinen gelatine marzipan',
    gewuerze: 'salz pfeffer senfsamen $öl olivenöl rapsöl sonnenblumenöl paprikapulver curry zimt muskat oregano thymian rosmarin gewürz kreuzkümmel kurkuma lorbeer chiliflocken essig balsamico',
    fruehstueck: 'müsli haferflocken cornflakes cerealien porridge granola schokomüsli',
    aufstrich: 'marmelade konfitüre honig nutella aufstrich brotaufstrich erdnussbutter nuss-nougat gelee',
    kaffee: 'kaffee kaffeebohnen kaffeepads kapseln espresso =tee teebeutel früchtetee kräutertee kakao kakaopulver',
    suess: 'schokolade schoko nikolaus nikoläuse weihnachtsmann lebkuchen plätzchen keks kekse adventskalender süßigkeit süßigkeiten bonbon gummibär gummibärchen riegel praline pralinen',
    snacks: 'chips flips salzstangen cracker popcorn studentenfutter erdnüsse nachos brezeln knabber',
    getraenke: 'wasser mineralwasser sprudel $saft apfelsaft orangensaft schorle apfelschorle limo limonade cola bier wein sekt sirup eistee',
    drogerie: 'klopapier toilettenpapier zewa küchenrolle taschentuch taschentücher tempo zahnpasta zahncreme zahnbürste shampoo duschgel seife deo spülmittel spülmaschinentabs tabs waschmittel weichspüler müllbeutel schwamm windel windeln feuchttücher sonnencreme rasierer wattepads wattestäbchen alufolie frischhaltefolie backpapier gefrierbeutel batterie batterien kerze putzmittel reiniger glühbirne',
  };

  const EXTRA = {
  "obst": "aprikose feige dattel papaya maracuja physalis litschi kaki grapefruit pomelo kumquat stachelbeer brombeer cranberry holunder quitte mirabelle kirsche sauerkirsch blutorange salatgurke schlangengurke snackgurke romana lollo eichblatt chicorée endivie radicchio pak_choi chinakohl spitzkohl grünkohl wirsingkohl mangold rauke kresse sprossen bohnen grüne_bohnen zuckerschoten erbsenschoten okra artischocke topinambur schwarzwurzel petersilienwurzel steckrübe knollensellerie staudensellerie rote_zwiebel schalotte lauchzwiebel bärlauch thai-basilikum rosmarinzweig salbei estragon zitronengras galgant kurkumawurzel meerrettich jalapeño peperoni pfefferoni austernpilz shiitake pfifferling steinpilz kräuterseitling babyspinat suppengrün suppengemüse ofengemüse salatmix tafeläpfel clementinen beerenmix",
  "brot": "vollkornbrot roggenbrot mischbrot sauerteigbrot dinkelbrot bauernbrot weißbrot pumpernickel brotlaib kastenbrot sandwich burgerbrötchen hotdog aufbackbrötchen laugenbrezel laugenstange kaiserbrötchen körnerbrötchen milchbrötchen rosinenbrötchen berliner krapfen donut muffin plunder schnecke bienenstich brioche bagel pita naan focaccia blätterteig pizzateig flammkuchenteig quiche",
  "kuehl": "h-milch laktosefrei sojamilch mandelmilch kokosdrink haferdrink sahnejoghurt naturjoghurt fruchtjoghurt griechischer_joghurt magerquark speisequark kräuterquark sauerrahm creme_fraiche cremefine kochsahne sprühsahne frischmilch eiweiß rührei grießbrei dessert mousse milchschnitte fruchtzwerge actimel danone müller ehrmann alpro tzatziki aioli frischkäse philadelphia kräuterbutter weidebutter streichfett rama becel lätta feinkostsalat kartoffelsalat nudelsalat krautsalat heringssalat frische_pasta tortellini ravioli maultaschen schupfnudeln kloßteig knödel pizzaboden wraps-kühl",
  "kaese": "scheibenkäse hartkäse weichkäse schnittkäse butterkäse tilsiter edamer leerdammer maasdamer appenzeller gruyère pecorino grana_padano manchego gorgonzola roquefort ziegenkäse hüttenkäse körniger_frischkäse burrata mozzarella-kugel grillkäse ofenkäse babybel kiri geriebener_reibekäse streukäse",
  "fleisch": "rindfleisch schweinefleisch hähnchenbrust hähnchenschenkel hähnchenflügel chicken_nuggets putenschnitzel putenfleisch geflügel ente gans kaninchen wild reh hirsch kalb kalbfleisch filet lende rumpsteak entrecote tafelspitz suppenfleisch beinscheibe schweinebauch kotelett nacken schweinenacken spareribs rippchen braten-fleisch hackbraten cevapcici burger patties hamburger fleischkäse weißwurst bockwurst currywurst nürnberger rostbratwurst grillwurst merguez kassler leberwurst blutwurst teewurst mettwurst cervelat mortadella pastrami roastbeef kochschinken schwarzwälder parmaschinken serrano prosciutto putenaufschnitt geflügelwurst wiener_würstchen frankfurter_würstchen debrecziner landjäger kabanos speckwürfel schinkenwürfel bacon-streifen",
  "fisch": "lachsfilet räucherlachs graved_lachs fischfilet zander pangasius tilapia dorade wolfsbarsch makrele sardine sardellen anchovis rotbarsch scholle heilbutt tintenfisch calamari muscheln miesmuscheln krabben nordseekrabben shrimps garnelen surimi fischfrikadelle backfisch bismarckhering rollmops",
  "tk": "tiefkühlpetersilie tiefkühlkräuter tiefkühlpizza tk-pizza steinofenpizza tk-gemüse tiefkühlgemüse rahmgemüse kaisergemüse buttergemüse erbsen-tk spinat-tk beerenmischung tk-beeren eiswürfel speiseeis magnum langnese cornetto stieleis eisbecher tiefkühltorte schwarzwälder_kirschtorte baguettes-tk ofenfrites ofenpommes kartoffelpuffer rösti gemüsebratlinge chicken_wings tiefkühlfisch fischstäbchen schlemmerfilet garnelen-tk lasagne-tk tk-lasagne fertiggericht iglo frosta wagner",
  "nudeln": "nudeln spirelli rigatoni tortiglioni linguine bandnudeln eiernudeln vollkornnudeln glasnudeln reisnudeln mie-nudeln udon soba ramen cannelloni orecchiette gnocchi-trocken sushireis milchreis-trocken langkornreis jasminreis wildreis parboiled hirse amarant buchweizen graupen grieß hartweizengrieß weichweizengrieß semmelbrösel paniermehl panko rote_linsen berglinsen tellerlinsen kichererbsen-trocken getrocknete_bohnen kartoffelpüree püree kartoffelknödel kloßmehl instant-nudeln fertigpüree",
  "konserven": "dosentomaten stückige_tomaten pizzatomaten tomatenpassata passata tomatensoße tomatensauce nudelsoße pastasauce bolognese arrabiata maggi knorr fix würze würzsoße grillsoße barbecue bbq-sauce currysauce currypaste kokosnussmilch sahnesoße hollandaise bratensoße jägersoße rahmsoße salatdressing dressing salatsauce remoulade sauerkraut rotkraut rotkohl-glas gemüsebrühe hühnerbrühe rinderbrühe brühwürfel instant-suppe tütensuppe ravioli-dose eintopf linseneintopf erbseneintopf chili_con_carne thunfisch-dose sardinen-dose mais-dose champignons-dose erbsen-dose bohnen-dose weiße_bohnen baked_beans antipasti kapern sardellenfilets getrocknete_tomaten jalapeños-glas silberzwiebeln rote bete-glas apfelrotkohl obstkonserve pfirsiche-dose ananas-dose mandarinen-dose fruchtcocktail kompott",
  "backen": "backmischung kuchenmischung tortenguss puddingpulver sahnesteif vanillin vanilleschote zitronenschale orangeat zitronat kokosraspel kokosflocken haselnussgemahlen mandelgemahlen gemahlene_mandeln mandelstifte mandelblättchen pistazien cashew pinienkerne sonnenblumenkerne kürbiskerne leinsamen chiasamen sesam nusskerne zuckerguss fondant zuckerstreusel schokostreusel kuchenglasur kuvertüre-zartbitter backkakao rohrzucker brauner_zucker gelierzucker hagelzucker kandiszucker süßstoff agavendicksaft ahornsirup zuckerrübensirup weizenmehl-405 roggenmehl vollkornmehl maismehl stärkemehl mondamin dr._oetker oetker",
  "gewuerze": "meersalz jodsalz kräutersalz pfefferkörner cayennepfeffer edelsüß rosenpaprika chilipulver knoblauchpulver zwiebelpulver ingwerpulver nelken sternanis kardamom koriandersamen fenchelsamen kümmel majoran basilikum-getrocknet petersilie-getrocknet italienische_kräuter kräuter_der_provence garam_masala currypulver ras_el_hanout za'atar sumach brühpulver gemüsebrühpulver würzmischung grillgewürz steakgewürz hähnchengewürz gyrosgewürz salatkräuter tk-kräuter vanillezucker-gewürz zimtstange senfkörner wacholder piment kokosöl erdnussöl sesamöl walnussöl leinöl trüffelöl bratöl frittierfett butterschmalz schmalz essigessenz apfelessig weißweinessig balsamicocreme sojasauce-gewürz worcestershire tabasco sambal sriracha harissa wasabi mirin fischsauce austernsauce",
  "fruehstueck": "haferkleie dinkelflocken knuspermüsli früchtemüsli crunchy smacks choco_krispies frosties kölln seitenbacher porridge-mix overnight_oats frühstücksflocken",
  "aufstrich": "pflaumenmus apfelkraut zuckerrübensirup lemon_curd schokocreme haselnusscreme mandelmus cashewmus tahin sesampaste vegane_aufstriche frühstückshonig blütenhonig waldhonig ahornsirup-aufstrich",
  "kaffee": "kaffeepulver gemahlener_kaffee filterkaffee instantkaffee löskaffee nescafé tchibo jacobs dallmayr lavazza senseo tassimo nespresso dolce_gusto cappuccino-pulver latte_macchiato kaffeesahne kondensmilch kaffeeweißer milchpulver grüner_tee schwarzer_tee pfefferminztee kamillentee rooibos eistee-pulver teekanne meßmer chai matcha getreidekaffee caro ovomaltine nesquik kaba trinkschokolade",
  "suess": "milka ritter_sport lindt kinderschokolade kinder_riegel überraschungsei duplo hanuta knoppers raffaello ferrero_rocher toffifee merci schokoriegel snickers mars twix bounty kitkat lion balisto pick_up leibniz prinzen_rolle oreo butterkekse waffeln mannerschnitten spekulatius dominosteine printen stollen christstollen marzipankartoffeln schokoweihnachtsmann osterhase schokoeier fruchtgummi haribo lakritz kaugummi lutscher lolli marshmallows mäusespeck brausepulver traubenzucker müsliriegel schokokekse cookies amerikaner zuckerwatte nougat pralinés",
  "snacks": "kartoffelchips paprikachips tortillachips doritos pringles funny-frisch lorenz crunchips erdnussflocken erdnusslocken salzbrezeln knabbergebäck cracker tuc ritz reiswaffeln maiswaffeln nüsse-gesalzen cashewkerne pistazien-gesalzen macadamia trockenobst getrocknete_aprikosen datteln-getrocknet bananenchips beef_jerky dip salsa guacamole käsedip",
  "getraenke": "stilles_wasser medium sprudelwasser wasserkasten mineralwasserkasten orangensaft multivitaminsaft traubensaft kirschsaft grapefruitsaft tomatensaft gemüsesaft smoothie direktsaft nektar fruchtsaft apfelsaftschorle johannisbeerschorle rhabarberschorle spezi fanta sprite mezzo_mix coca-cola pepsi fritz-kola club-mate red_bull energydrink tonic_water ginger_ale bitter_lemon malzbier radler alkoholfreies_bier pils weizen hefeweizen kölsch helles export craft_bier rotwein weißwein rosé riesling grauburgunder dornfelder glühwein prosecco champagner cava schaumwein likör schnaps wodka gin rum whisky aperol campari ouzo vermouth hugo kinderpunsch apfelpunsch",
  "drogerie": "toilettenpapier-feucht feuchtes_toilettenpapier kosmetiktücher servietten pappteller pappbecher strohhalme zahnseide mundspülung zahnzwischenraum interdentalbürsten elmex dentagard colgate oral-b zahnbürstenköpfe aufsteckbürsten haarspülung conditioner haarkur haargel haarspray haargummi haarbürste bodylotion handcreme gesichtscreme lippenpflege labello nivea penaten babyöl wundschutzcreme feuchttücher-baby pampers babylove windeleinlagen schnuller tampons slipeinlagen damenbinden rasierklingen rasierschaum rasiergel aftershave deodorant duschbad schaumbad badezusatz flüssigseife seifenspender handseife desinfektionsmittel pflaster wundpflaster verband ibuprofen paracetamol nasenspray halstabletten vitamintabletten spülmaschinensalz klarspüler maschinenpfleger entkalker geschirrspülmittel spülschwamm spültuch mikrofasertuch putztuch allzweckreiniger glasreiniger badreiniger wc-reiniger wc-steine scheuermilch kalkreiniger backofenreiniger fleckentferner vollwaschmittel colorwaschmittel feinwaschmittel wollwaschmittel waschpulver waschgel waschpods trocknertücher wäscheklammern müllsäcke gelbe_säcke biomüllbeutel staubsaugerbeutel gefrierdosen brotdose zip-beutel butterbrotpapier muffinförmchen kerzen teelichter streichhölzer feuerzeug grillanzünder grillkohle batterien-aa glühbirnen leuchtmittel insektenspray mückenschutz katzenfutter hundefutter katzenstreu tierfutter vogelfutter blumenerde dünger"
};
  const STEMS = [];
  for (const [cat, words] of [...Object.entries(DICT), ...Object.entries(EXTRA)]) {
    // Mehrwortbegriffe stehen als einzelne Wörter in der Liste; zusammengehörige werden unten ergänzt.
    for (const w0 of words.split(/\s+/)) {
      if (!w0) continue;
      const w = w0.replace(/_/g, ' ');
      let mode = 'sub', stem = w;
      if (w[0] === '=') { mode = 'word'; stem = w.slice(1); }
      else if (w[0] === '$') { mode = 'end'; stem = w.slice(1); }
      STEMS.push({ cat, stem, mode });
    }
  }
  for (const [cat, phrase] of [['konserven', 'passierte tomaten'], ['kuehl', 'saure sahne'], ['kuehl', 'crème fraîche'], ['kuehl', 'creme fraiche'], ['obst', 'rote bete']]) {
    STEMS.push({ cat, stem: phrase, mode: 'sub' });
  }

  const QTY_RE = /^\s*(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?|\d+\/\d+|[½¼¾⅓])\s*(x|×|g|gr|kg|ml|l|el|tl|stk\.?|stück|pck\.?|packung(?:en)?|pkg|dose(?:n)?|becher|bund|glas|gläser|flasche(?:n)?|beutel|prise(?:n)?|scheibe(?:n)?|netz|kiste|tüte(?:n)?)?\.?\s+/i;

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  // Zerlegt eine Zeile: Art (Eintrag/Überschrift/Trenner), Anzeigetext, Artikel-Schlüssel, Menge
  function parseLine(text) {
    const raw = (text || '').trim();
    if (!raw) return { kind: 'sep', label: '', key: '', qty: '' };
    if (raw.endsWith(':') && raw.length > 1) {
      return { kind: 'heading', label: raw.slice(0, -1).trim(), key: '', qty: '' };
    }
    let rest = raw.replace(/\([^)]*\)/g, ' ');
    let qty = '';
    const m = rest.match(QTY_RE);
    if (m) { qty = m[0].trim(); rest = rest.slice(m[0].length); }
    const key = rest.toLowerCase().replace(/\s+/g, ' ').trim();
    return { kind: 'item', label: raw, key, qty };
  }

  function tokens(key) {
    return key.split(/[^a-zäöüß0-9]+/i).filter(Boolean);
  }

  // Kategorie per Lernspeicher, sonst Wörterbuch (längster Treffer gewinnt), sonst Sonstiges
  function categorize(key, overrides) {
    if (!key) return 'sonstiges';
    if (overrides && overrides[key]) return overrides[key];
    // „Speck für Feldsalat“: Was nach für/zum/mit … kommt, ist nur eine Notiz – das Produkt steht vorne
    const head = key.split(/\s+(?:für|fürs|zum|zur|zu|mit|ohne|als|aus|vom|von)\s+/)[0].trim();
    if (head && head !== key) return categorize(head, overrides);
    const toks = tokens(key);
    let best = null;
    for (const s of STEMS) {
      // Wertung: ganzes Wort > Wortende (deutsches Grundwort) > irgendwo im Wort; dann Länge
      let rank = 0;
      if (s.stem.includes(' ')) rank = key.includes(s.stem) ? 3 : 0;
      else if (toks.includes(s.stem)) rank = toks[toks.length - 1] === s.stem ? 3.5 : 3; // letztes Wort zählt mehr: „Tortilla Chips“
      else if (s.mode === 'word') rank = 0;
      else if (toks.some(t => t.endsWith(s.stem))) rank = 2;
      else if (s.mode === 'sub' && key.includes(s.stem)) rank = 1;
      if (!rank) continue;
      const score = rank * 100 + s.stem.length;
      if (!best || score > best.score) best = { cat: s.cat, score };
    }
    // Treffer als ganzes Wort oder Wortende ist eindeutig; ein Treffer mitten im Wort kann ein Tippfehler im Grundwort schlagen
    if (best && best.score >= 200) return best.cat;
    // Tippfehler: ein Buchstabe fehlt, zu viel, falsch oder zwei vertauscht (nur ab 5 Buchstaben)
    for (const t of toks) {
      if (t.length < 5) continue;
      for (const s of STEMS) {
        const L0 = s.stem.length;
        if (L0 < 5 || s.mode === 'word' || s.stem.includes(' ')) continue;
        // ganzes Wort oder Wortende (Grundwort) mit einem Fehler
        // auch ohne Plural-Endung (Kartofeln → Kartofel)
        const bases = [t, ...['en', 'n', 'e', 's'].filter(e => t.endsWith(e) && t.length - e.length >= 5).map(e => t.slice(0, -e.length))];
        const cands = [];
        for (const w of bases) {
          cands.push(w);
          // Grundwort mit Tippfehler nur bei langen Stämmen (sonst wird aus Gutschein „Schwein“)
          if (L0 >= 8) for (const n of [L0 - 1, L0, L0 + 1]) if (n < w.length) cands.push(w.slice(-n));
        }
        if (!cands.some(c => Math.abs(c.length - L0) <= 1 && dist1(c, s.stem))) continue;
        const score = 150 + L0;
        if (!best || score > best.score) best = { cat: s.cat, score };
      }
    }
    return best ? best.cat : 'sonstiges';
  }

  // true, wenn a und b höchstens eine Änderung auseinander liegen (inkl. Vertauschung)
  function dist1(a, b) {
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0;
    while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) {
      if (a.slice(i + 1) === b.slice(i + 1)) return true;
      return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
    }
    return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }

  function defaultMarkets() {
    const order = ['obst', 'brot', 'kuehl', 'kaese', 'fleisch', 'fisch', 'nudeln', 'konserven', 'backen', 'gewuerze', 'fruehstueck', 'aufstrich', 'kaffee', 'suess', 'snacks', 'getraenke', 'drogerie', 'tk', 'sonstiges'];
    return ['ALDI', 'LIDL', 'REWE', 'HIT', 'Wasgau', 'Globus'].map(name => ({
      id: name.toLowerCase(), name, order: order.slice(), hidden: [],
    }));
  }

  // Sortiert offene Zeilen für einen Markt.
  // Ergebnis: Kategorie-Gruppen in Laufweg-Reihenfolge, danach Überschrift-Blöcke unverändert.
  function sortForMarket(openRows, market, categories, overrides) {
    const loose = [];
    const blocks = [];
    let block = null;
    for (const row of openRows) {
      const p = parseLine(row.text);
      if (p.kind === 'heading') { block = { heading: row, rows: [] }; blocks.push(block); continue; }
      if (p.kind === 'sep') { block = null; continue; }
      if (block) block.rows.push(row); else loose.push({ row, cat: categorize(p.key, overrides) });
    }
    const known = new Set(categories.map(c => c.id));
    const hidden = new Set(market.hidden || []);
    const visibleOrder = (market.order || []).filter(id => known.has(id) && !hidden.has(id) && id !== 'sonstiges');
    const rest = categories.map(c => c.id).filter(id => !visibleOrder.includes(id) && id !== 'sonstiges');
    const order = [...visibleOrder, ...rest, 'sonstiges'];
    const groups = [];
    for (const catId of order) {
      const rows = loose.filter(x => (known.has(x.cat) ? x.cat : 'sonstiges') === catId).map(x => x.row);
      if (rows.length) groups.push({ cat: catId, name: (categories.find(c => c.id === catId) || { name: 'Sonstiges' }).name, rows });
    }
    return { groups, blocks };
  }

  // Einmaliger Import aus Google Notizen (Kopieren & Einfügen)
  function parseKeepPaste(text) {
    const out = [];
    for (let line of (text || '').split(/\r?\n/)) {
      let done = false;
      const t = line.trim();
      if (/^(☑|✅|\[x\])/i.test(t)) done = true;
      line = t.replace(/^(☐|☑|✅|□|■|\[ ?\]|\[x\]|[-*•])\s*/i, '');
      out.push({ text: line, done });
    }
    while (out.length && !out[out.length - 1].text) out.pop();
    while (out.length && !out[0].text) out.shift();
    return out;
  }

  // Vorschläge für die Autovervollständigung: Anfangstreffer zuerst, dann häufig genutzt
  function suggest(input, history, exclude) {
    const q = (input || '').trim().toLowerCase();
    if (!q) return [];
    const ex = new Set((exclude || []).map(s => s.toLowerCase()));
    const items = Object.entries(history || {})
      .filter(([label]) => label.toLowerCase().includes(q) && label.toLowerCase() !== q && !ex.has(label.toLowerCase()))
      .map(([label, h]) => ({ label, starts: label.toLowerCase().startsWith(q) || label.toLowerCase().split(/\s+/).some(w => w.startsWith(q)), count: h.count || 0, last: h.last || 0 }));
    items.sort((a, b) => (b.starts - a.starts) || (b.count - a.count) || (b.last - a.last) || a.label.localeCompare(b.label, 'de'));
    return items.slice(0, 5).map(i => i.label);
  }


  // ---------- Rezepte ----------
  const UNITS = ['kg', 'g', 'ml', 'cl', 'l', 'EL', 'TL', 'Msp', 'Prise', 'Prisen', 'Stück', 'Stk', 'Pck', 'Päckchen', 'Packung', 'Packungen', 'Dose', 'Dosen', 'Becher', 'Bund', 'Glas', 'Gläser', 'Zehe', 'Zehen', 'Scheibe', 'Scheiben', 'Tasse', 'Tassen', 'Handvoll', 'Würfel', 'Blatt', 'Blätter', 'Stange', 'Stangen', 'Zweig', 'Zweige', 'Kopf', 'Köpfe', 'Tüte', 'Tüten', 'Flasche', 'Flaschen', 'Beutel', 'Schuss', 'Netz'];
  const COUNT_UNITS = new Set(['', 'Stück', 'Stk', 'Pck', 'Päckchen', 'Packung', 'Packungen', 'Dose', 'Dosen', 'Becher', 'Bund', 'Glas', 'Gläser', 'Zehe', 'Zehen', 'Scheibe', 'Scheiben', 'Tasse', 'Tassen', 'Handvoll', 'Würfel', 'Blatt', 'Blätter', 'Stange', 'Stangen', 'Zweig', 'Zweige', 'Kopf', 'Köpfe', 'Tüte', 'Tüten', 'Flasche', 'Flaschen', 'Beutel', 'Netz', 'EL', 'TL', 'Msp', 'Schuss']);
  const FRAC = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
  const NUM = '(?:\\d+(?:[.,]\\d+)?(?:\\s*[½¼¾⅓⅔])?|\\d+\\/\\d+|[½¼¾⅓⅔])';
  const ING_RE = new RegExp('^(' + NUM + ')(?:\\s*[-–]\\s*(' + NUM + '))?\\s*(' + UNITS.map(u => u.replace('.', '\\.')).join('|') + ')?\\.?(?=\\s|$)\\s*', 'i');

  function toNum(t) {
    if (!t) return null;
    t = t.replace(/\s+/g, '');
    let v = 0;
    const f = t.match(/[½¼¾⅓⅔]$/);
    if (f) { v += FRAC[f[0]]; t = t.slice(0, -1); }
    if (!t) return v;
    if (t.includes('/')) { const [a, b] = t.split('/').map(Number); return v + a / b; }
    return v + parseFloat(t.replace(',', '.'));
  }

  function parseIngredient(line) {
    let raw = (line || '').trim().replace(/^[-*•]\s*/, '');
    if (!raw) return null;
    let optional = false;
    raw = raw.replace(/\(\s*optional\s*\)|,?\s*optional\s*$/i, () => { optional = true; return ''; }).trim();
    let qty = null, qtyMax = null, unit = '';
    const m = raw.match(ING_RE);
    let rest = raw;
    if (m) {
      qty = toNum(m[1]); qtyMax = m[2] ? toNum(m[2]) : null;
      unit = m[3] ? UNITS.find(u => u.toLowerCase() === m[3].toLowerCase()) : '';
      rest = raw.slice(m[0].length);
    }
    let note = '';
    rest = rest.replace(/\(([^)]*)\)/g, (_, n) => { note = note ? note + ', ' + n.trim() : n.trim(); return ' '; });
    const ci = rest.indexOf(',');
    if (ci > 0) { note = [rest.slice(ci + 1).trim(), note].filter(Boolean).join(', '); rest = rest.slice(0, ci); }
    const name = rest.replace(/\s+/g, ' ').trim();
    return { qty, qtyMax, unit, name: name || raw, note, optional, key: parseLine(name || raw).key };
  }

  function roundQty(v, unit) {
    if (v == null) return null;
    if (unit === 'g' || unit === 'ml') return v >= 20 ? Math.round(v / 5) * 5 : Math.round(v);
    if (unit === 'kg' || unit === 'l') return Math.round(v * 100) / 100;
    if (unit === 'Prise' || unit === 'Prisen') return Math.max(1, Math.round(v));
    if (COUNT_UNITS.has(unit)) return Math.max(.5, Math.round(v * 2) / 2);
    return Math.round(v * 10) / 10;
  }
  function fmtNum(v, unit) {
    if (v == null) return '';
    if (COUNT_UNITS.has(unit)) {
      const whole = Math.floor(v), frac = v - whole;
      if (Math.abs(frac - .5) < .01) return (whole ? whole : '') + '½';
    }
    return String(Math.round(v * 100) / 100).replace('.', ',');
  }
  const PLURAL = { Dose: 'Dosen', Flasche: 'Flaschen', Tüte: 'Tüten', Packung: 'Packungen', Zehe: 'Zehen', Scheibe: 'Scheiben', Stange: 'Stangen', Tasse: 'Tassen', Glas: 'Gläser', Kopf: 'Köpfe', Zweig: 'Zweige', Prise: 'Prisen' };
  // Was man nur ganz kaufen kann: beim Einkaufen aufrunden (1½ Dosen → 2 Dosen)
  const WHOLE = new Set(['', 'Stück', 'Stk', 'Pck', 'Päckchen', 'Packung', 'Packungen', 'Dose', 'Dosen', 'Becher', 'Bund', 'Glas', 'Gläser', 'Kopf', 'Köpfe', 'Tüte', 'Tüten', 'Flasche', 'Flaschen', 'Beutel', 'Netz', 'Stange', 'Stangen']);
  // Menge als Text, z. B. „500 g“, „1½“, „2–3 EL“; forShopping rundet Ganzes auf
  function fmtAmount(ing, factor = 1, forShopping = false) {
    if (ing.qty == null) return '';
    const up = forShopping && WHOLE.has(ing.unit);
    const val = v => up ? Math.max(1, Math.ceil(v * factor - 1e-9)) : roundQty(v * factor, ing.unit);
    const lo = val(ing.qty), hi = ing.qtyMax != null ? val(ing.qtyMax) : null;
    let a = fmtNum(lo, ing.unit);
    if (hi != null && hi !== lo) a += '–' + fmtNum(hi, ing.unit);
    const unit = ing.unit && (hi || lo) > 1 && PLURAL[ing.unit] ? PLURAL[ing.unit] : ing.unit;
    return unit ? a + ' ' + unit : a;
  }
  // Text für die Einkaufsliste im Stil „Hackfleisch (500 g)“
  function listText(ing, factor = 1) {
    const a = fmtAmount(ing, factor, true);
    return a ? `${ing.name} (${a})` : ing.name;
  }
  function parseIngredients(text) {
    // Zeilen mit Doppelpunkt am Ende sind Zwischenüberschriften („Soße:“), keine Zutaten
    return (text || '').split(/\r?\n/).filter(x => !/:\s*$/.test(x.trim())).map(parseIngredient).filter(Boolean);
  }
  function parseSteps(text) {
    return (text || '').split(/\n\s*\n/).map(s => s.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean);
  }


  // Mengen mehrerer Quellen zusammenfassen: gleiche Einheit addieren, sonst nebeneinander („1 Dose + 200 g“)
  function sumAmounts(parts) {
    const by = new Map();
    for (const { ing, factor } of parts) {
      if (ing.qty == null) continue;
      const u = PLURAL_BACK[ing.unit] || ing.unit;
      const cur = by.get(u) || { qty: 0, qtyMax: 0, ranged: false, unit: u };
      cur.qty += ing.qty * factor;
      cur.qtyMax += (ing.qtyMax != null ? ing.qtyMax : ing.qty) * factor;
      if (ing.qtyMax != null) cur.ranged = true;
      by.set(u, cur);
    }
    return [...by.values()].map(x => fmtAmount({ qty: x.qty, qtyMax: x.ranged ? x.qtyMax : null, unit: x.unit }, 1, true)).filter(Boolean).join(' + ');
  }
  const PLURAL_BACK = { Dosen: 'Dose', Flaschen: 'Flasche', Tüten: 'Tüte', Packungen: 'Packung', Zehen: 'Zehe', Scheiben: 'Scheibe', Stangen: 'Stange', Tassen: 'Tasse', Gläser: 'Glas', Köpfe: 'Kopf', Zweige: 'Zweig', Prisen: 'Prise' };

  // ---------- Datum ----------
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const mondayOf = s => { const d = fromIso(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return iso(d); };
  const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const DAYS_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  const weekday = s => (fromIso(s).getDay() + 6) % 7;
  function isoWeek(s) {
    const d = fromIso(s); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    const w1 = new Date(d.getFullYear(), 0, 4);
    return 1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7);
  }
  const shortDate = s => { const d = fromIso(s); return `${d.getDate()}.${d.getMonth() + 1}.`; };

  // Angebote, die zu einem Listeneintrag passen könnten (Vorauswahl für den Abgleich mit Gemini):
  // zuerst Wort-Treffer („schinken“ in „Kochschinken“), dann gleiche Kategorie – höchstens max Stück
  const normWord = w => w.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
  const stemWord = w => (w.length > 4 ? w.replace(/(en|er|n|e|s)$/, '') : w);
  function offerCandidates(key, names, max = 20) {
    const head = key.split(/\s+(?:für|fürs|zum|zur|zu|mit|ohne|als|aus|vom|von)\s+/)[0];
    const words = normWord(head).split(/[^a-z]+/).filter(w => w.length >= 3).map(stemWord);
    const cat = categorize(key);
    const byWord = [], byCat = [];
    names.forEach((n, i) => {
      const t = normWord(n);
      if (words.length && words.some(w => t.includes(w))) byWord.push(i);
      else if (cat !== 'sonstiges' && categorize(n.toLowerCase()) === cat) byCat.push(i);
    });
    return byWord.slice(0, max).concat(byCat.slice(0, Math.max(0, max - byWord.length)));
  }

  return { offerCandidates, sumAmounts, iso, fromIso, addDays, mondayOf, DAYS, DAYS_LONG, weekday, isoWeek, shortDate, parseIngredient, parseIngredients, parseSteps, fmtAmount, listText, CATEGORIES, parseLine, categorize, defaultMarkets, sortForMarket, parseKeepPaste, suggest, uid };
})();

if (typeof module !== 'undefined') module.exports = Logic;
