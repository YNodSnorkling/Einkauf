(() => {
  const L = Logic;
  const KEY = 'familienapp.v1';
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const ICON = {
    grip: '<svg width="12" height="20" viewBox="0 0 12 20" fill="currentColor"><circle cx="3" cy="4" r="1.7"/><circle cx="9" cy="4" r="1.7"/><circle cx="3" cy="10" r="1.7"/><circle cx="9" cy="10" r="1.7"/><circle cx="3" cy="16" r="1.7"/><circle cx="9" cy="16" r="1.7"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    img: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>',
    spark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    xs: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plus: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    sort: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h5"/><path d="M18 14v6M15.5 17.5L18 20l2.5-2.5"/></svg>',
    gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    pen: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
    star: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>',
    starOn: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>',
    trash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    link: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    cam: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    swap: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    move: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>',
    cart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    eye: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c7 0 11 7 11 7a18 18 0 0 1-3.2 4M6.6 6.6A18 18 0 0 0 1 12s4 7 11 7a10.5 10.5 0 0 0 5.4-1.6"/></svg>',
    tabList: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="5" height="5" rx="1"/><path d="M12 6.5h8M12 17.5h8"/><rect x="4" y="15" width="5" height="5" rx="1"/></svg>',
    tabPlan: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    tabRez: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
    tabVor: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l8-4 8 4v10l-8 4-8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/></svg>',
  };

  // ---------- Daten ----------
  function seed() {
    const open = ['Baumarkt:', 'Schrauben (4×40)', '', 'Tomaten', 'Klopapier', 'Gurke', 'Bananen', 'Zahnpasta', 'Zewa', '',
      'Tk Frühlingsrollen groß', 'Nikoläuse', 'Joghurt', 'Zarte Haferflocken', 'Dinkelmehl', '', 'Adventskalender', 'Lebkuchenhaus', 'Stern basteln'];
    const done = ['Eier', 'Avocado', 'Gemüse für Picknick', 'Obst für Smoothie', 'Limetten (1–2 Stück)', 'Knoblauchzehe', 'Milch', 'Mozzarella', 'Mehl', 'Butter'];
    const now = Date.now();
    const rows = open.map(text => ({ id: L.uid(), text, done: false, sample: true }))
      .concat(done.map((text, i) => ({ id: L.uid(), text, done: true, doneAt: now - i * 60000 })));
    const s = { v: 1, rows, markets: L.defaultMarkets(), defaultMarket: 'aldi', sortMarket: null, categories: L.CATEGORIES.slice(), overrides: {}, history: {}, doneOpen: true, tab: 'liste' };
    rows.forEach(r => addHistory(s, r.text));
    return s;
  }
  function addHistory(s, text) {
    const p = L.parseLine(text);
    if (p.kind !== 'item') return;
    const h = s.history[p.label] || { count: 0, last: 0 };
    h.count++; h.last = Date.now();
    s.history[p.label] = h;
  }
  let mem = null;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { /* Speicher nicht verfügbar */ }
    return mem || seed();
  }
  let state = load();
  function migrateA() {
  state.marketOverrides = state.marketOverrides || {};
  // v2: Aldi nach euren Angaben vorbelegen (Obst & Gemüse, Toast, Mehl, Eier), nur wenn noch unverändert
  if ((state.v || 1) < 2) {
    const def = L.defaultMarkets()[0].order.join();
    const aldi = state.markets.find(m => m.id === 'aldi');
    if (aldi && aldi.order.join() === def) {
      aldi.order = ['obst', 'brot', 'backen', ...aldi.order.filter(id => !['obst', 'brot', 'backen'].includes(id))];
      state.marketOverrides.aldi = Object.assign({ eier: 'backen' }, state.marketOverrides.aldi || {});
    }
    state.v = 2;
  }
  // v3: Frühstück eigene Kategorie; Snacks aufgeteilt in Schokolade & Süßes / Chips & Knabbereien
  if (state.v < 3) {
    const cats = state.categories;
    if (!cats.some(c => c.id === 'fruehstueck')) {
      const i = cats.findIndex(c => c.id === 'suess');
      cats.splice(i < 0 ? cats.length - 1 : i, 0, { id: 'fruehstueck', name: 'Frühstück' });
      state.markets.forEach(m => { const j = m.order.indexOf('suess'); m.order.splice(j < 0 ? m.order.length - 1 : j, 0, 'fruehstueck'); });
    }
    cats.forEach(c => {
      if (c.id === 'suess' && c.name === 'Frühstück & Süßes') c.name = 'Schokolade & Süßes';
      if (c.id === 'snacks' && c.name === 'Snacks') c.name = 'Chips & Knabbereien';
    });
    state.v = 3;
  }
  // v4: Frühstück aufgeteilt in Müsli, Aufstriche, Kaffee & Tee
  if (state.v < 4) {
    const cats = state.categories;
    const fr = cats.find(c => c.id === 'fruehstueck');
    if (fr && fr.name === 'Frühstück') fr.name = 'Müsli & Cerealien';
    for (const nc of [{ id: 'aufstrich', name: 'Marmelade & Aufstriche' }, { id: 'kaffee', name: 'Kaffee & Tee' }]) {
      if (cats.some(c => c.id === nc.id)) continue;
      const i = cats.findIndex(c => c.id === 'suess');
      cats.splice(i < 0 ? cats.length - 1 : i, 0, nc);
      state.markets.forEach(m => { const j = m.order.indexOf('suess'); m.order.splice(j < 0 ? m.order.length - 1 : j, 0, nc.id); });
    }
    state.v = 4;
  }
  // Schreibweise der Märkte wie bei den Märkten selbst (ALDI, LIDL, REWE, HIT); nur unveränderte alte Namen
  const marketNames = { aldi: ['Aldi', 'ALDI'], lidl: ['Lidl', 'LIDL'], rewe: ['Rewe', 'REWE'], hit: ['Hit', 'HIT'], wasgau: ['WASGAU', 'Wasgau'], globus: ['GLOBUS', 'Globus'] };
  for (const m of state.markets || []) {
    const n = marketNames[m.id];
    if (n && m.name === n[0]) m.name = n[1];
  }
  }
  migrateA();
  // Zuordnung für den gerade sortierten Markt: Ausnahmen dieses Markts schlagen die allgemeinen
  const ovr = mId => Object.assign({}, state.overrides, (mId && state.marketOverrides[mId]) || {});
  function save(fromRemote) {
    mem = state;
    if (!fromRemote && typeof sync !== 'undefined' && sync) scheduleFlush();
    if (typeof aiCatSoon === 'function') aiCatSoon();
    let ok = true;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { ok = false; }
    if (pend) pend.ok = ok;
    keepPending();
    return ok;
  }

  const openRows = () => state.rows.filter(r => !r.done);
  const doneRows = () => state.rows.filter(r => r.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const rowById = id => state.rows.find(r => r.id === id);
  const market = id => state.markets.find(m => m.id === id);
  const catName = id => (state.categories.find(c => c.id === id) || { name: 'Sonstiges' }).name;

  // ---------- Rendern ----------
  const app = document.getElementById('app');
  let activeId = null;      // Zeile mit Fokus
  let focusText = '';       // Text beim Fokussieren (für Verlauf)
  let ui = { sheet: null, page: null, editMarket: null, confirmDel: false };

  // Die App scrollt in einem eigenen Bereich; die Reiter-Leiste steht fest darunter.
  // So bleibt sie auch dann sichtbar, wenn iOS die eingebettete Seite auf volle Länge streckt.
  const scrollMem = {};
  function renderLogin() {
    if (ui.lgSignup) return `<div class="login"><div class="lbox"><h1>Einkauf</h1><p>Neu hier? Mit dem Einladungscode, den du bekommen hast, legst du dein Konto an.</p>
      <input id="lgCode" class="field" autocomplete="off" autocapitalize="characters" placeholder="Einladungscode" value="${esc(ui.lgCode || '')}">
      <input id="lgEmail" class="field" type="email" autocomplete="username" placeholder="E-Mail" value="${esc(ui.lgEmail || '')}">
      <input id="lgPw" class="field" type="password" autocomplete="new-password" placeholder="Passwort (mind. 6 Zeichen)">
      ${ui.lgErr ? `<p class="lerr">${esc(ui.lgErr)}</p>` : ''}
      <button class="btn wide" data-act="lgsignup">Registrieren</button>
      <button class="lforgot" data-act="lgmode">Ich habe schon ein Konto</button></div></div>`;
    return `<div class="login"><div class="lbox"><h1>Einkauf</h1><p>Bitte einmal anmelden – danach bleibt dieses Gerät angemeldet.</p>
      <input id="lgEmail" class="field" type="email" autocomplete="username" placeholder="E-Mail" value="${esc(ui.lgEmail || '')}">
      <input id="lgPw" class="field" type="password" autocomplete="current-password" placeholder="Passwort">
      ${ui.lgErr ? `<p class="lerr">${esc(ui.lgErr)}</p>` : ''}
      <button class="btn wide" data-act="login">Anmelden</button>
      <button class="lforgot" data-act="lgforgot">Passwort vergessen?</button>
      <button class="lforgot" data-act="lgmode">Neu hier? Mit Einladungscode registrieren</button></div></div>`;
  }
  function render(focus) {
    if (typeof sync !== 'undefined' && sync && (sync.status === 'login' || sync.status === 'join')) { const fx0 = focus || captureFocus(); app.innerHTML = sync.status === 'join' ? renderJoin() : renderLogin(); restoreFocus(fx0); return; }
    // Das Feld „Listeneintrag“ gibt es nur in der sortierten Liste: Text übernehmen, bevor es verschwindet
    if (addValue.trim() && !(state.tab === 'liste' && state.sortMarket && market(state.sortMarket))) { commitAdd(); save(); }
    const fx = focus || captureFocus();
    // Neuzeichnen im Hintergrund (z. B. Änderung von einem anderen Handy): Text im gerade benutzten Feld behalten
    if (focus === undefined && fx && fx.sel && isFieldEl(document.activeElement)) fx.value = document.activeElement.value;
    const scr0 = document.getElementById('scr'); if (scr0) scrollMem[scr0.dataset.scrtab] = scr0.scrollTop;
    const page0 = app.querySelector('.page'); const pageTop = page0 ? page0.scrollTop : 0; const pageKey = ui.page + '|' + (ui.editMarket || '') + '|' + (ui.rid || '');
    let html = `<div class="scr" id="scr" data-scrtab="${state.tab}">`;
    if (state.tab === 'liste') html += renderList();
    else if (state.tab === 'rezepte') html += renderRecipes();
    else if (state.tab === 'plan') html += renderPlan();
    else if (state.tab === 'vorrat') html += renderVorrat();
    else html += renderPlaceholder(state.tab);
    html += '</div>' + renderNav();
    if (ui.page === 'settings') html += renderSettings();
    if (ui.page === 'recipe') html += renderRecipe();
    if (ui.page === 'redit') html += renderEdit();
    if (ui.sheet) html += renderSheet();
    app.innerHTML = html;
    app.querySelectorAll('textarea.txt').forEach(fitHeight);
    const scr = document.getElementById('scr'); if (scr) scr.scrollTop = scrollMem[state.tab] || 0;
    const page1 = app.querySelector('.page'); if (page1 && page0 && render.pageKey === pageKey) page1.scrollTop = pageTop;
    render.pageKey = pageKey;
    restoreFocus(fx);
    syncTyping();
  }
  // „Tippen“-Zustand (Reiter-Leiste aus) immer am tatsächlich fokussierten Feld ausrichten: Auf dem iPhone meldet
  // Safari nicht, wenn ein fokussiertes Feld beim Neuzeichnen verschwindet – sonst bliebe die Leiste weg.
  function isFieldEl(el) { return !!el && el.isConnected !== false && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'file', 'button'].includes(el.type))); }
  function syncTyping() { document.body.classList.toggle('typing', isFieldEl(document.activeElement)); }
  function fitHeight(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }
  window.addEventListener('resize', () => app.querySelectorAll('textarea.txt').forEach(fitHeight));
  function captureFocus() {
    const a = document.activeElement;
    if (!a || !a.matches || !a.matches('input, textarea')) return null;
    if (a.id) return { sel: '#' + a.id, pos: a.selectionStart, top: a.scrollTop, sheetTop: a.closest('.sheet')?.scrollTop };
    const vrow = a.closest('[data-vid]');
    if (vrow) return { sel: `[data-vid="${vrow.dataset.vid}"] .vtxt`, pos: a.selectionStart };
    const row = a.closest('[data-id]');
    return { id: row ? row.dataset.id : null, pos: a.selectionStart };
  }
  function restoreFocus(fx) {
    if (!fx) return;
    let el = null;
    if (fx.id) el = app.querySelector(`[data-id="${fx.id}"] .txt`);
    else if (fx.sel) el = app.querySelector(fx.sel);
    if (!el) return;
    if (fx.value != null && el.value !== fx.value) el.value = fx.value;
    el.focus({ preventScroll: true });
    const pos = fx.pos == null || fx.pos === 'end' ? el.value.length : Math.min(fx.pos, el.value.length);
    try { el.setSelectionRange(pos, pos); } catch (e) { /* ignorieren */ }
    // Lange Texte: Ausschnitt behalten, sonst springt das neu gezeichnete Feld an den Anfang
    if (fx.top) el.scrollTop = fx.top;
    if (fx.sheetTop) { const sheet = el.closest('.sheet'); if (sheet) sheet.scrollTop = fx.sheetTop; }
  }

  function rowHtml(r, opts = {}) {
    const p = L.parseLine(r.text);
    const isActive = r.id === activeId;
    const kind = r.done || isActive ? 'item' : p.kind; // beim Schreiben immer als Eintrag mit Kästchen
    const shown = kind === 'heading' && !isActive ? p.label : r.text;
    const cls = ['row', kind, r.done ? 'done' : '', isActive ? 'active' : ''].join(' ');
    const handle = `<span class="handle ${opts.noDrag || r.done ? 'off' : ''}" aria-label="Verschieben">${ICON.grip}</span>`;
    const cb = `<button class="cb" ${p.kind === 'sep' && !r.done && !isActive ? 'disabled' : ''} aria-label="Abhaken"><span class="box">${r.done ? ICON.check : ''}</span></button>`;
    const cat = state.sortMarket && !r.done && p.kind === 'item' ? `<button class="catbtn">${esc(catName(L.categorize(p.key, ovr(state.sortMarket))))}</button>` : '';
    const lab = rowLabel(r);
    return `<li class="${cls}" data-id="${r.id}">${handle}${cb}<div class="tcol ${lab ? 'haslab' : ''}"><textarea class="txt" rows="1" value="${esc(shown)}" enterkeyhint="next" autocomplete="off" autocapitalize="sentences" spellcheck="false">${esc(shown)}</textarea>${lab ? `<span class="plab">${esc(lab)}</span>` : ''}</div>${cat}<button class="del" aria-label="Löschen">${ICON.x}</button></li>`
      + (isActive ? suggHtml(r) : '');
  }

  function suggHtml(r) {
    const p = L.parseLine(r.text);
    if (p.kind !== 'item' || r.text.trim().length < 1) return '';
    const openLabels = openRows().filter(x => x.id !== r.id).map(x => L.parseLine(x.text).label);
    const list = L.suggest(r.text, state.history, openLabels);
    if (!list.length) return '';
    const doneSet = new Set(doneRows().map(x => x.text.toLowerCase()));
    return `<li class="sugg" data-for="${r.id}">` + list.map(l => `<button data-sugg="${esc(l)}">${esc(l)}${doneSet.has(l.toLowerCase()) ? '<span class="hint">abgeschlossen · zurückholen</span>' : ''}</button>`).join('') + '</li>';
  }

  function renderList() {
    const sm = state.sortMarket && market(state.sortMarket);
    let h = `<header class="top wrap"><h1>Einkauf</h1>`;
    if (sm) h += `<span class="chip" data-act="sort">${mLogo(sm.id)}${esc(sm.name)}<button class="x" data-act="unsort" aria-label="Sortierung aufheben">${ICON.xs}</button></span>`;
    h += offerHead();
    h += `<button class="icon-btn" data-act="sort" aria-label="Sortieren">${ICON.sort}</button><button class="icon-btn" data-act="settings" aria-label="Einstellungen">${ICON.gear}</button></header><main class="wrap">`;
    if (sync.lost) h += '<p class="syncwarn">Keine Verbindung: Änderungen der anderen fehlen gerade. Deine Einträge bleiben hier und werden nachgeholt.</p>';

    if (sm) {
      const res = L.sortForMarket(openRows(), sm, state.categories, ovr(sm.id));
      // gerade bearbeitete neue Zeile bleibt sichtbar, auch wenn sie noch leer ist
      const shown = new Set([...res.groups.flatMap(g => g.rows), ...res.blocks.flatMap(b => [b.heading, ...b.rows])].map(r => r.id));
      h += '<ul class="rows" id="open">';
      for (const g of res.groups) {
        h += `<li class="grp" data-cat="${g.cat}">${esc(g.name)}</li>` + g.rows.map(r => rowHtml(r).replace('class="row ', 'class="row g ')).join('');
      }
      for (const b of res.blocks) {
        h += rowHtml(b.heading, { noDrag: true }).replace('class="row heading', 'class="row g gstart heading blockhead') + b.rows.map(r => rowHtml(r).replace('class="row ', 'class="row g ')).join('');
      }
      const act = activeId && rowById(activeId);
      if (act && !act.done && !shown.has(act.id)) h += rowHtml(act, { noDrag: true });
      h += '</ul>';
      h += `<div class="add" data-id="__add"><span class="plus">${ICON.plus}</span><span class="addbox"><span class="box"></span></span><input id="addInput" class="add-input txt-add" value="${esc(addValue)}" placeholder="Listeneintrag" enterkeyhint="done" autocomplete="off" autocapitalize="sentences"></div>`;
      h += addSuggHtml();
    } else {
      h += '<ul class="rows" id="open">' + openRows().map(r => rowHtml(r)).join('') + '</ul>';
      h += `<button class="add" data-act="addrow"><span class="plus">${ICON.plus}</span>Listeneintrag</button>`;
    }

    const done = doneRows();
    if (done.length) {
      h += `<div class="done-sep"></div><button class="done-head ${state.doneOpen ? '' : 'closed'}" data-act="toggleDone">${ICON.chev}${done.length} abgeschlossene${done.length === 1 ? 'r Eintrag' : ' Einträge'}</button>`;
      if (state.doneOpen) h += '<ul class="rows" id="done">' + done.map(r => rowHtml(r, { noDrag: true })).join('') + '</ul>';
    }
    return h + '</main>';
  }

  let addValue = '';
  // Angefangener Text im Feld „Listeneintrag“ liegt auch auf dem Gerät, falls die App währenddessen geschlossen wird
  const DRAFT_KEY = 'einkauf-entwurf';
  function setAddValue(v) { addValue = v; try { if (v.trim()) localStorage.setItem(DRAFT_KEY, v); else localStorage.removeItem(DRAFT_KEY); } catch (e) { /* nur Sicherheitsnetz */ } }
  function commitAdd() {
    const v = addValue.trim(); setAddValue('');
    if (!v) return false;
    const prev = doneRows().find(x => x.text.toLowerCase() === v.toLowerCase());
    if (prev) toggleBack(prev, null); else { const r = newRowAfter(null); r.text = v; addHistory(state, v); }
    return true;
  }
  function addSuggHtml() {
    if (!addValue.trim() || document.activeElement?.id !== 'addInput') return '';
    const openLabels = openRows().map(x => L.parseLine(x.text).label);
    const list = L.suggest(addValue, state.history, openLabels);
    if (!list.length) return '';
    return '<div class="sugg" data-for="__add">' + list.map(l => `<button data-sugg="${esc(l)}">${esc(l)}</button>`).join('') + '</div>';
  }

  function renderPlaceholder(tab) {
    const t = { plan: ['Plan', ICON.tabPlan, 'Hier entsteht der Wochenplan: Mo–So, Mittag und Abend, Rezepte einplanen – Zutaten landen automatisch auf der Liste.'],
      rezepte: ['Rezepte', ICON.tabRez, 'Hier entsteht eure Rezeptsammlung: von Hand, per Link oder per Foto.'],
      vorrat: ['Vorrat', ICON.tabVor, 'Hier entsteht der Vorrat mit „Gerade da“, „Immer da“ und KI-Vorschlägen.'] }[tab];
    return `<header class="top wrap"><h1>${t[0]}</h1></header><main class="wrap empty">${t[1].replace('width="24" height="24"', 'width="44" height="44" style="margin:auto"')}<h2>Kommt im nächsten Schritt</h2><p>${t[2]}</p></main>`;
  }

  function renderNav() {
    const tabs = [['liste', 'Liste', ICON.tabList], ['plan', 'Plan', ICON.tabPlan], ['rezepte', 'Rezepte', ICON.tabRez], ['vorrat', 'Vorrat', ICON.tabVor]];
    return '<nav class="nav"><div class="wrap">' + tabs.map(([id, name, ic]) => `<button data-tab="${id}" class="${state.tab === id ? 'on' : ''}">${ic}${name}</button>`).join('') + '</div></nav>';
  }

  function renderSheet() {
    if (ui.sheet.type === 'offers') return renderOffersSheet();
    if (ui.sheet.type === 'toList') return renderToListSheet();
    if (ui.sheet.type === 'vsug') return renderVorratSheet();
    if (['pick', 'plan', 'entry', 'move', 'when'].includes(ui.sheet.type)) return renderPlanSheets();
    if (ui.sheet.type === 'fill') return renderFill();
    if (ui.sheet.type === 'radd') {
      const ai = aiReady();
      const off = ai ? '' : ' disabled style="opacity:.45"';
      const sub = ai ? '' : '<br><small>nur in der eigenen Website-Version</small>';
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop><h3>Rezept hinzufügen</h3><button class="opt" data-act="rnew">${ICON.pen}<span>Von Hand eingeben</span></button>`
        + (ai ? `<label class="opt">${ICON.cam}<span>Foto aufnehmen<br><small>Kochbuch- oder Zeitschriftenseite</small></span><input type="file" accept="image/*" capture="environment" id="aiCam" hidden></label><label class="opt">${ICON.img}<span>Aus der Mediathek<br><small>Fotos oder Screenshots – auch mehrere</small></span><input type="file" accept="image/*" multiple id="aiPhotos" hidden></label>` : `<button class="opt"${off}>${ICON.cam}<span>Aus Fotos${sub}</span></button>`)
        + `<button class="opt" data-act="aitext"${off}>${ICON.link}<span>Aus Text oder Link${ai ? '<br><small>Rezepttext einfügen oder Webadresse</small>' : sub}</span></button></div></div>`;
    }
    if (ui.sheet.type === 'aitext') return `<div class="scrim top" data-act="closeSheet"><div class="sheet" data-stop><h3>Aus Text oder Link</h3><div class="form" style="padding:0 22px"><textarea class="field" id="aiText" rows="4" placeholder="Rezept hier einfügen – oder einen Link wie https://www.chefkoch.de/…">${esc(ui.sheet.text || '')}</textarea>${aiErrBox()}<button class="btn wide" data-act="aigo">Rezept erkennen</button></div></div></div>`;
    if (ui.sheet.type === 'aiphotos') {
      const n = ui.aiFiles.length;
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop><h3>${n} ${n === 1 ? 'Foto' : 'Fotos'} – noch eine Seite?</h3><div class="aithumbs">${ui.aiFiles.map((f, i) => `<div class="aithumb"><img src="${f.url}" alt=""><button class="icon-btn" data-aidel="${i}" aria-label="Foto entfernen">${ICON.x}</button></div>`).join('')}</div>`
        + `<label class="opt">${ICON.cam}<span>Weitere Seite fotografieren</span><input type="file" accept="image/*" capture="environment" id="aiCam" hidden></label><label class="opt">${ICON.img}<span>Aus der Mediathek ergänzen</span><input type="file" accept="image/*" multiple id="aiPhotos" hidden></label>`
        + `<div class="form" style="padding:6px 22px 0">${aiErrBox()}<button class="btn wide" data-act="aiphotogo" ${n ? '' : 'disabled'}>Rezept erkennen</button></div></div></div>`;
    }
    if (ui.sheet.type === 'aierr') return `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop><h3>Hat nicht geklappt</h3><div class="form" style="padding:0 22px">${aiErrBox()}<button class="btn wide" data-act="closeSheet">Schließen</button></div></div></div>`;
    if (ui.sheet.type === 'aibusy') return `<div class="scrim"><div class="sheet" data-stop><h3>Einen Moment</h3><p class="aibusy"><span class="spin"></span>${esc(ui.sheet.msg)}</p></div></div>`;
    if (ui.sheet.type === 'sort') {
      let h = '<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop><h3>Sortieren für</h3>';
      for (const m of state.markets) {
        h += `<div class="optrow"><button class="opt ${state.sortMarket === m.id ? 'sel' : ''}" data-market="${m.id}"><span class="radio"></span>${mLogo(m.id)}${esc(m.name)}${state.defaultMarket === m.id ? '<span class="sub">Standard</span>' : ''}</button><button class="icon-btn" data-edit="${m.id}" aria-label="Laufweg ${esc(m.name)} bearbeiten">${ICON.pen}</button></div>`;
      }
      h += `<button class="opt ${!state.sortMarket ? 'sel' : ''}" data-market=""><span class="radio"></span>Eigene Reihenfolge</button><button class="btn ghost" data-act="mAddFromSheet">+ Supermarkt</button>`;
      return h + '</div></div>';
    }
    if (ui.sheet.type === 'cat') {
      const r = rowById(ui.sheet.id); if (!r) return '';
      const p = L.parseLine(r.text);
      const sm = state.sortMarket && market(state.sortMarket);
      const scope = ui.sheet.scope || 'all';
      const cur = L.categorize(p.key, scope === 'market' ? ovr(state.sortMarket) : state.overrides);
      let h = `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop><h3>Kategorie für „${esc(p.key)}“</h3>`;
      if (sm) h += `<div class="seg"><button class="${scope === 'all' ? 'on' : ''}" data-scope="all">In allen Märkten</button><button class="${scope === 'market' ? 'on' : ''}" data-scope="market">Nur bei ${esc(sm.name)}</button></div>`;
      for (const c of state.categories) h += `<button class="opt ${cur === c.id ? 'sel' : ''}" data-setcat="${c.id}"><span class="radio"></span>${esc(c.name)}</button>`;
      return h + '</div></div>';
    }
    return '';
  }

  function renderSettings() {
    let h = `<div class="page"><header class="top wrap"><button class="icon-btn" data-act="back" aria-label="Zurück">${ICON.back}</button><h1>${ui.editMarket ? 'Supermarkt' : 'Einstellungen'}</h1></header><div class="wrap">`;
    if (ui.editMarket) {
      const m = market(ui.editMarket);
      h += `<div class="sec"><h2>Name</h2><input class="field" id="mName" value="${esc(m.name)}" autocomplete="off">`;
      h += state.defaultMarket === m.id ? '<p>Das ist euer Standard-Supermarkt.</p>' : '<button class="btn ghost" data-act="mDefault">Als Standard festlegen</button>';
      h += '</div><div class="sec"><h2>Laufweg</h2><p>Kategorien in die Reihenfolge ziehen, in der ihr durch den Markt lauft. Das Auge blendet Kategorien aus, die es dort nicht gibt.</p><ul class="rows" id="cats">';
      const order = [...m.order.filter(id => state.categories.some(c => c.id === id)), ...state.categories.map(c => c.id).filter(id => !m.order.includes(id))];
      for (const id of order) {
        const hid = (m.hidden || []).includes(id);
        h += `<li class="mrow ${hid ? 'hidden' : ''}" data-cat="${id}"><span class="handle">${ICON.grip}</span><span class="name">${esc(catName(id))}</span><button class="icon-btn" data-hide="${id}" aria-label="Ein- oder ausblenden">${hid ? ICON.eyeoff : ICON.eye}</button></li>`;
      }
      h += '</ul></div>';
      const ex = Object.entries(state.marketOverrides[m.id] || {});
      h += `<div class="sec"><h2>Ausnahmen bei ${esc(m.name)}</h2>`;
      h += ex.length ? '<ul class="rows">' + ex.map(([k, c]) => `<li class="mrow"><span class="name">${esc(k)} → ${esc(catName(c))}</span><button class="icon-btn" data-unex="${esc(k)}" aria-label="Ausnahme entfernen">${ICON.x}</button></li>`).join('') + '</ul>'
        : '<p>Steht ein Artikel hier woanders als üblich (z. B. Eier beim Mehl statt im Kühlregal): Liste für diesen Markt sortieren, Eintrag antippen, Kategorie-Knopf, „Nur bei ' + esc(m.name) + '“.</p>';
      h += '</div><div class="sec">';
      h += state.markets.length > 1 ? `<button class="btn danger" data-act="mDelete">${ui.confirmDel ? 'Wirklich löschen?' : 'Supermarkt löschen'}</button>` : '';
      return h + '</div></div></div>';
    }
    h += '<div class="sec"><h2>Supermärkte und Laufwege</h2>';
    for (const m of state.markets) h += `<button class="opt" data-edit="${m.id}">${mLogo(m.id)}${esc(m.name)}${state.defaultMarket === m.id ? '<span class="sub">Standard</span>' : ''}</button>`;
    h += '<button class="btn ghost" data-act="mAdd">+ Supermarkt</button></div>';
    h += '<div class="sec"><h2>Kategorien</h2><p>Namen direkt antippen und ändern. Neue Kategorien erscheinen in allen Märkten vor „Sonstiges“; die Reihenfolge legt ihr pro Markt im Laufweg fest.</p><ul class="rows">';
    for (const c of state.categories) {
      h += `<li class="mrow"><input class="field catname" data-catname="${c.id}" value="${esc(c.name)}" autocomplete="off" ${c.id === 'sonstiges' ? 'disabled' : ''}>${c.id === 'sonstiges' ? '<span style="width:44px"></span>' : `<button class="icon-btn" data-catdel="${c.id}" aria-label="Kategorie löschen">${ICON.x}</button>`}</li>`;
    }
    h += '</ul><input class="field" id="newCat" placeholder="Neue Kategorie, z. B. Bio-Ecke" autocomplete="off"><button class="btn ghost" data-act="catAdd">Kategorie hinzufügen</button></div>';
    h += '<div class="sec"><h2>Aus Google Notizen übernehmen</h2><p>In Google Notizen die Liste markieren, kopieren und hier einfügen. Abgehakte Einträge (☑) kommen in „abgeschlossen“ und helfen sofort bei der Autovervollständigung.</p><textarea class="field" id="importText" placeholder="Liste hier einfügen"></textarea><button class="btn" data-act="import">Übernehmen</button></div>';
    h += '<div class="sec"><h2>Plan</h2><p>Welche Mahlzeiten plant ihr? Weitere lassen sich im Plan pro Tag mit „+ Mittag“ / „+ Abend“ ergänzen.</p>';
    for (const [k, lab] of [['wd', 'Werktags'], ['we', 'Wochenende']]) h += `<div class="mrow"><span class="name" style="padding-left:20px">${lab}</span>${['mittag', 'abend'].map(sl => `<button class="fchip ${state.slots[k].includes(sl) ? 'on' : ''}" data-slotset="${k}|${sl}" style="margin-right:8px">${SLOT_NAME[sl]}</button>`).join('')}</div>`;
    h += `<div class="mrow"><span class="name" style="padding-left:20px">Standard-Portionen</span><input id="defport" class="field num" type="number" inputmode="numeric" min="1" value="${state.defaultPortions}" style="margin-right:20px"></div></div>`;
    h += `<div class="sec"><h2>Angebote der Woche</h2><p>Wochenangebote von ALDI, REWE und Globus zum Durchblättern (oben in der Liste „Angebote“). Antippen setzt einen Artikel auf die Liste.</p><div class="mrow"><span class="name" style="padding-left:20px">Angebote anzeigen</span><button class="fchip ${state.offersOff ? '' : 'on'}" data-act="offonoff" style="margin-right:20px">${state.offersOff ? 'Aus' : 'An'}</button></div></div>`;
    const gone = state.recipes.filter(r => r.deletedAt);
    if (gone.length) h += '<div class="sec"><h2>Gelöschte Rezepte</h2><p>Werden nach 30 Tagen endgültig entfernt.</p>' + gone.map(r => `<div class="mrow"><span class="name" style="padding-left:20px">${esc(r.title)}</span><button class="btn ghost slim" data-act="rrestore" data-id="${r.id}">Wiederherstellen</button></div>`).join('') + '</div>';
    h += renderHouseholdSettings();
    if (sync.mode === 'firebase' && sync.user) {
      h += `<div class="sec"><h2>Konto</h2><p>Angemeldet als ${esc(sync.user.email || '')}</p><button class="btn ghost" data-act="logout">Abmelden</button>`;
      if (!sync.ready) h += `<p>Noch keine Verbindung zum gemeinsamen Speicher (${esc(sync.status)})${sync.lastErr ? ' – Fehler: ' + esc(sync.lastErr) : ''}${sync.fb && sync.fb.plain ? ' – einfacher Modus' : ''}. Der Import erscheint, sobald die Verbindung steht.</p>`;
      if (sync.fb && sync.fb.rest) h += `<button class="btn ghost" data-act="conntest">Verbindung testen</button>${ui.connTest ? `<ul class="ailog">${ui.connTest.map(x => `<li class="${x.ok ? 'ok' : 'bad'}">${esc(x.text)}</li>`).join('')}</ul>` : ''}`;
      if (sync.ready) h += `<p>Daten aus der claude.ai-Version übernehmen (Export-Datei):</p><label class="btn ghost filebtn">Datei wählen<input type="file" accept=".json,application/json" id="importJson" hidden></label>`;
      h += `<p class="dimt">App-Version ${esc(window.__build || '–')}</p>`;
      if (sync.fb && sync.fb.ai) h += `<p>KI (Gemini): ${esc(ui.aiTest || 'noch nicht getestet')}</p><button class="btn ghost" data-act="aitest">KI testen</button>`;
      if (sync.fb && sync.fb.ai) h += `<p style="margin-top:12px">Angebote (Probe): ${ui.offerTest ? '' : 'noch nicht getestet'}</p>${ui.offerTest ? `<ul class="ailog offertest">${ui.offerTest.map(x => `<li class="${x.ok ? 'ok' : 'bad'}"><b>${esc(x.market)}</b> · ${esc(x.text)}</li>`).join('')}</ul>` : ''}<button class="btn ghost" data-act="offertest">Angebote testen</button>`;
      if (sync.fb && sync.fb.ai) {
        const log = aiLogRead().slice(0, 10);
        if (log.length) h += `<p class="dimt" style="margin-top:12px">Letzte KI-Anfragen:</p><ul class="ailog">${log.map(x => { const d = new Date(x.at); return `<li class="${x.ok ? 'ok' : 'bad'}">${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}. ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${esc(x.task)} · ${esc(String(x.model).replace('gemini-', ''))} · ${(x.ms / 1000).toFixed(1).replace('.', ',')} s · ${x.ok ? 'OK' : esc(x.err || 'Fehler')}</li>`; }).join('')}</ul>`;
      }
      h += '</div>';
    }
    if (sync.mode === 'firebase' && sync.ready) h += '<div class="sec"><h2>Sicherung</h2><p>Alle Daten eures Haushalts als Datei sichern.</p><button class="btn ghost" data-act="export">Alles exportieren</button></div>';
    if (sync.mode === 'claude' && sync.ready) h += '<div class="sec"><h2>Umzug</h2><p>Alle Daten (Liste, Plan, Rezepte mit Fotos, Vorrat, Märkte, Kategorien) als Datei sichern – für die eigene Website.</p><button class="btn" data-act="export">Alles exportieren</button></div>';
    h += `<div class="sec"><h2>Daten</h2><p class="syncstate">${esc(SYNC_TEXT[sync.status] || '')}</p><button class="btn danger" data-act="reset">${ui.confirmDel ? 'Wirklich alles löschen?' : 'Leere Liste beginnen'}</button></div>`;
    return h + '</div></div>';
  }

  // ---------- Aktionen ----------
  // Zeilen, die angelegt werden, bevor der gemeinsame Stand geladen ist (z. B. direkt nach dem App-Start)
  const earlyRows = new Set();
  function newRowAfter(id) {
    const r = { id: L.uid(), text: '', done: false };
    if (typeof sync !== 'undefined' && !sync.ready) earlyRows.add(r.id);
    const i = id ? state.rows.findIndex(x => x.id === id) : -1;
    if (i >= 0) state.rows.splice(i + 1, 0, r); else state.rows.splice(newIndex(), 0, r);
    return r;
  }
  // Neue Einträge ans Ende. In der sortierten Ansicht hinter den letzten Eintrag, der nicht
  // zu einem Überschrift-Block (z. B. „Baumarkt:“) gehört, damit sie dort nicht hineinrutschen
  function newIndex() {
    if (!state.sortMarket) return state.rows.map(x => x.done).lastIndexOf(false) + 1;
    let inBlock = false, idx = 0;
    state.rows.forEach((x, i) => {
      if (x.done) return;
      const k = L.parseLine(x.text).kind;
      if (k === 'heading') { inBlock = true; return; }
      if (k === 'sep') { inBlock = false; return; }
      if (!inBlock) idx = i + 1;
    });
    return idx;
  }
  function commitRow(r) {
    if (r && r.text !== focusText) {
      // von Hand geändert: Verbindung zum Plan lösen, Text gilt
      if (r.shares && r.text !== r.auto) { delete r.shares; delete r.manual; delete r.auto; }
      addHistory(state, r.text); focusText = r.text;
    }
  }
  function toggleDone(r) {
    commitRow(r);
    if (!r.done) {
      if (L.parseLine(r.text).kind === 'sep') return;
      r.done = true; r.doneAt = Date.now();
    } else {
      r.done = false; delete r.doneAt; dropOldShares(r);
      state.rows.splice(state.rows.indexOf(r), 1);
      const lastOpen = state.rows.map(x => x.done).lastIndexOf(false);
      state.rows.splice(lastOpen + 1, 0, r);
      addHistory(state, r.text);
    }
    if (activeId === r.id) activeId = null;
    save(); render(null);
    // wie bei Google Notizen: versehentlich Abgehaktes mit einem Tipp zurückholen (bleibt an seinem Platz)
    if (r.done) {
      const id = r.id;
      showToast(`${L.parseLine(r.text).label} abgehakt`, () => {
        const x = rowById(id); if (!x || !x.done) return;
        x.done = false; delete x.doneAt; save(); render(null);
      }, '↶ Rückgängig');
    }
  }
  let toastTimer = null;
  let dragging = false;
  function deleteRow(r) {
    const idx = state.rows.indexOf(r);
    state.rows.splice(idx, 1);
    activeId = null; save(); render(null);
    if (!r.text.trim()) return;
    showToast('Eintrag gelöscht', () => { state.rows.splice(Math.min(idx, state.rows.length), 0, r); save(); render(null); });
  }
  function showToast(msg, undo, label = 'Rückgängig') {
    document.querySelector('.toast')?.remove();
    clearTimeout(toastTimer);
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>${esc(msg)}</span>` + (undo ? `<button>${esc(label)}</button>` : '');
    if (undo) t.querySelector('button').onclick = () => { t.remove(); undo(); };
    document.body.appendChild(t);
    toastTimer = setTimeout(() => t.remove(), 4500);
  }
  // Vorschlag gewählt: abgeschlossenen Eintrag zurückholen oder Text übernehmen
  function applySuggestion(forId, label) {
    const prev = doneRows().find(x => x.text.toLowerCase() === label.toLowerCase());
    if (forId === '__add') {
      setAddValue('');
      if (prev) { toggleBack(prev, null); } else { const r = newRowAfter(null); r.text = label; addHistory(state, label); }
      save(); render({ sel: '#addInput', pos: 'end' });
      return;
    }
    const r = rowById(forId); if (!r) return;
    if (prev) {
      const i = state.rows.indexOf(r);
      state.rows.splice(i, 1);
      toggleBack(prev, i);
      activeId = prev.id; focusText = prev.text;
      save(); render({ id: prev.id, pos: 'end' });
    } else {
      r.text = label; commitRow(r); save(); render({ id: r.id, pos: 'end' });
    }
  }
  function toggleBack(r, index) {
    r.done = false; delete r.doneAt; dropOldShares(r);
    state.rows.splice(state.rows.indexOf(r), 1);
    if (index == null) index = newIndex();
    state.rows.splice(index, 0, r);
    addHistory(state, r.text);
  }

  // ---------- Ereignisse ----------
  app.addEventListener('mousedown', e => {
    // Fokus nicht verlieren, wenn auf ×, Kategorie oder Vorschlag getippt wird
    if (e.target.closest('.del, .catbtn, .sugg button, .cb, .vbtn, button.add, button[data-act], [data-tab]')) e.preventDefault();
  });

  app.addEventListener('click', e => {
    const t = e.target;
    const tab = t.closest('[data-tab]');
    if (tab) { activeId = null; const same = state.tab === tab.dataset.tab; state.tab = tab.dataset.tab; ui.page = null; if (same) scrollMem[state.tab] = 0; save(); render(null); return; }
    if (vorratClick(t)) return;
    if (planClick(t)) return;
    if (t.closest('[data-act="export"]')) { exportAll(); return; }
    const la = t.closest('[data-act="login"], [data-act="lgforgot"], [data-act="logout"], [data-act="lgmode"], [data-act="lgsignup"]');
    if (la) { loginAction(la.dataset.act); return; }
    const ha = t.closest('[data-act^="hh"], [data-act="join"]');
    if (ha) { householdAction(ha.dataset.act, ha); return; }
    if (recipeClick(t)) return;
    if (t.closest('[data-stop]') && !t.closest('button')) return;
    const sug = t.closest('[data-sugg]');
    if (sug) { applySuggestion(sug.closest('[data-for]').dataset.for, sug.dataset.sugg); return; }
    const m = t.closest('[data-market]');
    if (m) { state.sortMarket = m.dataset.market || null; ui.sheet = null; activeId = null; save(); render(null); return; }
    const sc = t.closest('[data-setcat]');
    if (sc) {
      const r = rowById(ui.sheet.id);
      if (r) {
        const k = L.parseLine(r.text).key;
        if (k && ui.sheet.scope === 'market' && state.sortMarket) {
          (state.marketOverrides[state.sortMarket] = state.marketOverrides[state.sortMarket] || {})[k] = sc.dataset.setcat;
        } else if (k) {
          state.overrides[k] = sc.dataset.setcat;
          if (state.sortMarket && state.marketOverrides[state.sortMarket]) delete state.marketOverrides[state.sortMarket][k];
        }
      }
      ui.sheet = null; activeId = null; save(); render(null); return;
    }
    const sco = t.closest('[data-scope]');
    if (sco) { ui.sheet.scope = sco.dataset.scope; render(null); return; }
    const ed = t.closest('[data-edit]');
    if (ed) { ui.sheet = null; ui.page = 'settings'; ui.editMarket = ed.dataset.edit; ui.confirmDel = false; render(null); return; }
    const ss = t.closest('[data-slotset]');
    if (ss) { const [k, sl] = ss.dataset.slotset.split('|'); const arr = state.slots[k]; state.slots[k] = arr.includes(sl) ? arr.filter(x => x !== sl) : ['mittag', 'abend'].filter(x => x === sl || arr.includes(x)); save(); render(null); return; }
    const cd = t.closest('[data-catdel]');
    if (cd) {
      const id = cd.dataset.catdel; const c = state.categories.find(x => x.id === id);
      if (ui.confirmCat !== id) { ui.confirmCat = id; showToast(`„${c.name}“ wirklich löschen? Nochmal tippen.`); return; }
      ui.confirmCat = null;
      state.categories = state.categories.filter(x => x.id !== id);
      state.markets.forEach(m => { m.order = m.order.filter(x => x !== id); m.hidden = (m.hidden || []).filter(x => x !== id); });
      const strip = o => { for (const k of Object.keys(o)) if (o[k] === id) delete o[k]; };
      strip(state.overrides); Object.values(state.marketOverrides).forEach(strip);
      save(); render(null); showToast(`Kategorie „${c.name}“ gelöscht – ihre Artikel landen in „Sonstiges“`); return;
    }
    const rx = t.closest('[data-unex]');
    if (rx) { delete state.marketOverrides[ui.editMarket][rx.dataset.unex]; save(); render(null); return; }
    const hide = t.closest('[data-hide]');
    if (hide) {
      const mk = market(ui.editMarket); const id = hide.dataset.hide;
      mk.hidden = mk.hidden || [];
      mk.hidden = mk.hidden.includes(id) ? mk.hidden.filter(x => x !== id) : [...mk.hidden, id];
      save(); render(null); return;
    }
    const offm = t.closest('[data-offm]');
    if (offm && ui.sheet && ui.sheet.type === 'offers') { ui.offM = ui.sheet.m = offm.dataset.offm; render(null); return; }
    const offi = t.closest('[data-offi]');
    if (offi && ui.sheet && ui.sheet.type === 'offers') { offerAdd(offi); return; }
    const row = t.closest('.row');
    if (row) {
      const r = rowById(row.dataset.id); if (!r) return;
      if (t.closest('.cb')) { if (!r.done && L.parseLine(r.text).kind !== 'item') return; toggleDone(r); return; }
      if (t.closest('.del')) { deleteRow(r); return; }
      if (t.closest('.catbtn')) { commitRow(r); ui.sheet = { type: 'cat', id: r.id }; render(null); return; }
      return;
    }
    const act = t.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'unsort') { e.stopPropagation(); state.sortMarket = null; save(); render(null); return; }
    if (a === 'sort') { activeId = null; ui.sheet = { type: 'sort' }; render(null); return; }
    if (a === 'aitest') { aiTest(); return; }
    if (a === 'conntest') { connTest(); return; }
    if (a === 'offertest') { offerTest(); return; }
    if (a === 'offhead') { activeId = null; ui.sheet = { type: 'offers', m: ui.offM || '', q: '' }; render(null); offerLoad(); return; }
    if (a === 'offload') { offerLoad(true); return; }
    if (a === 'offonoff') { state.offersOff = !state.offersOff; save(); render(null); return; }
    if (a === 'closeSheet') { ui.sheet = null; render(null); return; }
    if (a === 'settings') { activeId = null; ui.page = 'settings'; ui.editMarket = null; ui.confirmDel = false; render(null); return; }
    if (a === 'back') {
      if (ui.page === 'redit') {
        if (ui.aiQueue && ui.aiQueue.length) { openAiDraft(ui.aiQueue.shift()); return; }
        ui.page = ui.draft && ui.draft.id ? 'recipe' : null; ui.draft = null;
      }
      else if (ui.editMarket) { ui.editMarket = null; ui.confirmDel = false; } else {
        if (ui.page === 'recipe' && ui.returnSheet) { ui.sheet = ui.returnSheet; ui.returnSheet = null; }
        ui.page = null;
      }
      render(null); return;
    }
    if (a === 'toggleDone') { state.doneOpen = !state.doneOpen; save(); render(null); return; }
    if (a === 'addrow') { const cur = activeId && rowById(activeId); if (cur) commitRow(cur); const r = newRowAfter(null); activeId = r.id; focusText = ''; save(); render({ id: r.id, pos: 'end' }); return; }
    if (a === 'mDefault') { state.defaultMarket = ui.editMarket; save(); render(null); return; }
    if (a === 'mAddFromSheet') { ui.sheet = null; ui.page = 'settings'; }
    if (a === 'mAdd' || a === 'mAddFromSheet') {
      const order = L.defaultMarkets()[0].order.filter(id => state.categories.some(c => c.id === id));
      state.categories.forEach(c => { if (!order.includes(c.id)) order.splice(order.length - 1, 0, c.id); });
      const mk = { id: L.uid(), name: 'Neuer Markt', order, hidden: [] };
      state.markets.push(mk); ui.editMarket = mk.id; save(); render({ sel: '#mName', pos: 'end' }); return;
    }
    if (a === 'mDelete') {
      if (!ui.confirmDel) { ui.confirmDel = true; render(null); return; }
      state.markets = state.markets.filter(x => x.id !== ui.editMarket);
      if (state.defaultMarket === ui.editMarket) state.defaultMarket = state.markets[0].id;
      if (state.sortMarket === ui.editMarket) state.sortMarket = null;
      ui.editMarket = null; ui.confirmDel = false; save(); render(null); return;
    }
    if (a === 'catAdd') {
      const name = $('#newCat').value.trim(); if (!name) return;
      const id = 'c' + L.uid();
      state.categories.splice(state.categories.length - 1, 0, { id, name });
      state.markets.forEach(mk => { const i = mk.order.indexOf('sonstiges'); mk.order.splice(i < 0 ? mk.order.length : i, 0, id); });
      save(); render(null); showToast(`Kategorie „${name}“ angelegt`); return;
    }
    if (a === 'import') {
      const items = L.parseKeepPaste($('#importText').value);
      if (!items.length) return;
      const now = Date.now();
      const lastOpen = state.rows.map(x => x.done).lastIndexOf(false);
      const openNew = items.filter(i => !i.done).map(i => ({ id: L.uid(), text: i.text, done: false }));
      const doneNew = items.filter(i => i.done).map((i, k) => ({ id: L.uid(), text: i.text, done: true, doneAt: now - k * 1000 }));
      state.rows.splice(lastOpen + 1, 0, ...openNew);
      state.rows.push(...doneNew);
      items.forEach(i => addHistory(state, i.text));
      ui.page = null; save(); render(null); showToast(`${items.filter(i => i.text).length} Einträge übernommen`); return;
    }
    if (a === 'reset') {
      if (!ui.confirmDel) { ui.confirmDel = true; render(null); return; }
      state.rows = []; state.history = {}; state.sortMarket = null; ui = { sheet: null, page: null, editMarket: null, confirmDel: false };
      save(); render(null); return;
    }
  });

  app.addEventListener('focusin', e => {
    const inp = e.target;
    if (!inp.classList.contains('txt')) return;
    const r = rowById(inp.closest('.row').dataset.id); if (!r) return;
    if (activeId !== r.id) {
      const prevActive = activeId;
      activeId = r.id; focusText = r.text;
      app.querySelectorAll('.row.active').forEach(el => el.classList.remove('active'));
      const el = inp.closest('.row'); el.classList.add('active');
      const p = L.parseLine(r.text);
      if (p.kind === 'heading') { inp.value = r.text; el.classList.remove('heading'); el.classList.add('item'); }
      const cb0 = el.querySelector('.cb'); if (cb0) cb0.disabled = false;
      if (prevActive) app.querySelectorAll('.sugg').forEach(s => s.remove());
    }
  });

  app.addEventListener('focusout', e => {
    const inp = e.target;
    // Zurückgestelltes Neuzeichnen nachholen – kurz warten, damit ein Tippen auf einen Knopf noch ankommt
    if (inp.id === 'etext') { if (sync.waitText) { sync.waitText = false; setTimeout(scheduleRender, 300); } return; }
    if (inp.id === 'addInput') { setTimeout(() => { if (document.activeElement?.id !== 'addInput') { app.querySelectorAll('.sugg[data-for="__add"]').forEach(s => s.remove());
      // ohne „Fertig“ verlassen: Der Text steht da wie ein Eintrag, also auch als Eintrag speichern
      if (commitAdd()) { save(); if (!ui.sheet && !dragging) render(); else { const f = document.getElementById('addInput'); if (f) f.value = ''; } }
    } }, 0); return; }
    if (!inp.classList.contains('txt')) return;
    const id = inp.closest('.row')?.dataset.id;
    setTimeout(() => {
      const still = document.activeElement && document.activeElement.closest && document.activeElement.closest(`[data-id="${id}"]`);
      if (still) return;
      const r = rowById(id);
      if (r) commitRow(r);
      if (activeId === id) activeId = null;
      save();
      if (!ui.sheet && !dragging) render();
    }, 0);
  });

  app.addEventListener('input', e => {
    const inp = e.target;
    if (vorratInput(inp)) return;
    if (planInput(inp)) return;
    if (recipeInput(inp)) return;
    if (inp.id === 'addInput') {
      setAddValue(inp.value);
      app.querySelectorAll('.sugg[data-for="__add"]').forEach(s => s.remove());
      inp.closest('.add').insertAdjacentHTML('afterend', addSuggHtml());
      return;
    }
    if (inp.dataset.catname) { const c = state.categories.find(x => x.id === inp.dataset.catname); if (c) { c.name = inp.value.trim() || c.name; save(); } return; }
    if (inp.id === 'mName') { const mk = market(ui.editMarket); mk.name = inp.value.trim() || 'Markt'; save(); return; }
    if (!inp.classList.contains('txt')) return;
    const el = inp.closest('.row');
    const r = rowById(el.dataset.id); if (!r) return;
    if (/\n/.test(inp.value)) inp.value = inp.value.replace(/\s*\n\s*/g, ' ');
    if (inp.tagName === 'TEXTAREA') fitHeight(inp);
    r.text = inp.value;
    const p = L.parseLine(r.text);
    // Überschrift wird erst nach Enter bzw. beim Verlassen daraus (Text endet mit „:“)
    // Vorschläge aktualisieren
    const next = el.nextElementSibling;
    if (next && next.classList.contains('sugg')) next.remove();
    if (!r.done) el.insertAdjacentHTML('afterend', suggHtml(r));
    save();
  });

  async function loginAction(a) {
    const fb = sync.fb; if (!fb) return;
    if (a === 'logout') { await fb.signOut(); return; }
    if (a === 'lgmode') { ui.lgSignup = !ui.lgSignup; ui.lgErr = ''; render(null); return; }
    if (a === 'lgsignup') {
      const code = normCode((document.getElementById('lgCode') || {}).value);
      const email = ((document.getElementById('lgEmail') || {}).value || '').trim();
      const pw = (document.getElementById('lgPw') || {}).value || '';
      ui.lgCode = code; ui.lgEmail = email;
      if (code.length < 6) { ui.lgErr = 'Bitte den Einladungscode eingeben.'; render({ sel: '#lgCode' }); return; }
      if (!email || pw.length < 6) { ui.lgErr = 'Bitte E-Mail und ein Passwort mit mindestens 6 Zeichen eingeben.'; render(null); return; }
      localStorage.setItem(INVITE_KEY, code);
      ui.lgErr = '';
      try { await fb.signUp(email, pw); }
      catch (e) {
        const c = (e && e.code) || '';
        ui.lgErr = /email-already-in-use/.test(c) ? 'Für diese E-Mail gibt es schon ein Konto – bitte anmelden.' : /invalid-email/.test(c) ? 'Die E-Mail-Adresse stimmt nicht.' : /weak-password/.test(c) ? 'Das Passwort ist zu kurz.' : /operation-not-allowed|admin-restricted/.test(c) ? 'Registrieren ist gerade nicht freigeschaltet – bitte beim Verwalter melden.' : /network/.test(c) ? 'Keine Verbindung – bitte später erneut versuchen.' : 'Registrieren hat nicht geklappt.';
        render(null);
      }
      return;
    }
    const email = (document.getElementById('lgEmail') || {}).value || '';
    ui.lgEmail = email.trim();
    if (a === 'lgforgot') {
      if (!ui.lgEmail) { ui.lgErr = 'Bitte zuerst die E-Mail-Adresse eingeben.'; render(null); return; }
      try { await fb.resetPassword(ui.lgEmail); ui.lgErr = 'Wir haben dir eine E-Mail zum Zurücksetzen geschickt.'; } catch (e) { ui.lgErr = 'Das hat nicht geklappt – stimmt die Adresse?'; }
      render(null); return;
    }
    const pw = (document.getElementById('lgPw') || {}).value || '';
    ui.lgErr = ''; 
    try { await fb.signIn(ui.lgEmail, pw); }
    catch (e) { ui.lgErr = /network/.test(e && e.code || '') ? 'Keine Verbindung – bitte später erneut versuchen.' : 'E-Mail oder Passwort stimmen nicht.'; render({ sel: '#lgPw' }); }
  }
  // Export für den Umzug: dasselbe Format, das der gemeinsame Speicher nutzt
  async function exportAll() {
    const ent = entities();
    const out = { exportedAt: new Date().toISOString(), config: ent.config, history: ent.history };
    for (const c of COLS) out[c] = Object.entries(ent[c]).map(([id, data]) => ({ id, data }));
    const text = JSON.stringify(out);
    try { await downloadText('einkauf-export.json', text); showToast(`Export gespeichert (${Math.round(text.length / 1024)} KB)`); }
    catch (e) { showToast('Export wurde nicht gespeichert'); }
  }
  // Übernahme der Daten aus der claude.ai-Version (Export-Datei)
  async function importExport(file) {
    let f; try { f = JSON.parse(await file.text()); } catch (e) { showToast('Die Datei ist keine gültige Export-Datei'); return; }
    if (!f || !f.config || !Array.isArray(f.recipes)) { showToast('Die Datei ist keine gültige Export-Datei'); return; }
    applyLoaded(f, false);
    migrateA(); migrateB(); migrateC(); migrateD(); recomputeAll();
    save(); render(null);
    showToast(`Übernommen: ${state.recipes.length} Rezepte, ${state.rows.filter(r => !r.done).length} Einträge – wird gespeichert …`);
  }
  app.addEventListener('change', e => {
    if (e.target.id === 'importJson' && e.target.files && e.target.files[0]) { importExport(e.target.files[0]); return; }
    if ((e.target.id === 'aiPhotos' || e.target.id === 'aiCam') && e.target.files && e.target.files.length) {
      if (!ui.sheet || ui.sheet.type !== 'aiphotos') ui.aiFiles = [];
      for (const f of e.target.files) if (ui.aiFiles.length < 8) ui.aiFiles.push({ file: f, url: URL.createObjectURL(f) });
      ui.sheet = { type: 'aiphotos' }; render(null); return;
    }
    if (e.target.id === 'd_photo' && e.target.files && e.target.files[0]) { syncDraft(); loadPhoto(e.target.files[0]); }
  });

  app.addEventListener('keydown', e => {
    if (vorratKey(e)) return;
    const inp = e.target;
    if (inp.id === 'addInput' && e.key === 'Enter') {
      e.preventDefault();
      addValue = inp.value; if (!commitAdd()) return;
      save(); render({ sel: '#addInput', pos: 'end' });
      return;
    }
    if (inp.id === 'd_newtag' && e.key === 'Enter') {
      e.preventDefault(); syncDraft();
      const v = inp.value.trim(); if (v && !ui.draft.tags.includes(v)) ui.draft.tags.push(v);
      render({ sel: '#d_newtag', pos: 0 }); return;
    }
    if ((inp.id === 'lgPw' || inp.id === 'lgEmail' || inp.id === 'lgCode') && e.key === 'Enter') { e.preventDefault(); loginAction(ui.lgSignup ? 'lgsignup' : 'login'); return; }
    if (inp.id === 'joinCode' && e.key === 'Enter') { e.preventDefault(); householdAction('join'); return; }
    if (inp.id === 'newCat' && e.key === 'Enter') { e.preventDefault(); app.querySelector('[data-act="catAdd"]').click(); return; }
    if (!inp.classList.contains('txt')) return;
    const r = rowById(inp.closest('.row').dataset.id); if (!r) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      // Cursor mitten im Text: Eintrag dort teilen, der hintere Teil wird ein eigener Eintrag darunter
      const at = inp.selectionStart, before = inp.value.slice(0, at).trim(), after = inp.value.slice(at).trim();
      if (!r.done && at === inp.selectionEnd && before && after) {
        r.text = before; commitRow(r);
        const n = newRowAfter(r.id); n.text = after; activeId = n.id; focusText = '';
        save(); render({ id: n.id, pos: 0 }); return;
      }
      commitRow(r);
      if (state.sortMarket || r.done) { inp.blur(); if (state.sortMarket) setTimeout(() => app.querySelector('#addInput')?.focus(), 0); return; }
      const n = newRowAfter(r.id); activeId = n.id; focusText = ''; save(); render({ id: n.id, pos: 'end' });
    } else if (e.key === 'Backspace' && inp.value === '' && !r.done) {
      e.preventDefault();
      const opens = openRows(); const i = opens.indexOf(r);
      const prev = opens[i - 1];
      state.rows.splice(state.rows.indexOf(r), 1);
      activeId = prev ? prev.id : null; focusText = prev ? prev.text : '';
      save(); render(prev ? { id: prev.id, pos: 'end' } : null);
    } else if (e.key === 'Escape') { inp.blur(); }
  });

  // ---------- Ziehen (Zeilen und Kategorien) ----------
  app.addEventListener('pointerdown', e => {
    const handle = e.target.closest('.handle');
    if (!handle || handle.classList.contains('off')) return;
    const item = handle.closest('.row, .mrow');
    const list = item.parentElement;
    if (!list || !(list.id === 'open' || list.id === 'cats')) return;
    e.preventDefault();
    dragging = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    activeId = null;
    app.querySelectorAll('.sugg').forEach(s => s.remove());
    app.querySelectorAll('.row.active').forEach(el => el.classList.remove('active'));
    dragStart(e, item, list);
  });

  function dragStart(e, item, list) {
    const sorted = list.id === 'open' && !!state.sortMarket;
    const sel = list.id === 'open' ? (sorted ? '.row, .grp' : '.row') : '.mrow';
    const startY = e.clientY;
    const startTop = item.offsetTop;
    item.classList.add('dragging');
    item.style.position = 'relative';
    handlePtr(item, e.pointerId);
    let lastY = e.clientY;
    let scrollTimer = null;
    const sc = list.closest('.page') || document.getElementById('scr');
    const scrollPos = () => sc ? sc.scrollTop : window.scrollY;
    const scrollBy = d => sc ? sc.scrollBy(0, d) : window.scrollBy(0, d);
    const move = ev => {
      lastY = ev.clientY;
      position();
      clearInterval(scrollTimer);
      if (ev.clientY < 90 || ev.clientY > window.innerHeight - 110) {
        scrollTimer = setInterval(() => { scrollBy(lastY < 90 ? -10 : 10); position(); }, 16);
      }
    };
    const scroll0 = scrollPos();
    function position() {
      const desired = startTop + (lastY - startY) + (scrollPos() - scroll0);
      const h = item.offsetHeight;
      let prev = item.previousElementSibling; while (prev && !prev.matches(sel)) prev = prev.previousElementSibling;
      let next = item.nextElementSibling; while (next && !next.matches(sel)) next = next.nextElementSibling;
      // sortiert: nie über die erste Kategorie-Überschrift hinaus
      if (sorted && prev && !prev.previousElementSibling && prev.matches('.grp')) prev = null;
      if (next && desired + h / 2 > next.offsetTop + next.offsetHeight / 2) list.insertBefore(next, item);
      else if (prev && desired + h / 2 < prev.offsetTop + prev.offsetHeight / 2) list.insertBefore(item, prev);
      item.style.transform = `translateY(${desired - item.offsetTop}px)`;
    }
    const up = () => {
      clearInterval(scrollTimer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      item.classList.remove('dragging'); item.style.transform = ''; item.style.position = '';
      dragging = false;
      if (sorted) { sortedDrop(item, list); return; }
      if (list.id === 'open') {
        const ids = [...list.querySelectorAll('.row')].map(el => el.dataset.id);
        const done = state.rows.filter(r => r.done);
        state.rows = ids.map(rowById).filter(Boolean).concat(done);
      } else {
        const mk = market(ui.editMarket);
        mk.order = [...list.querySelectorAll('.mrow')].map(el => el.dataset.cat);
      }
      save(); render(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }
  // Ablegen in der sortierten Ansicht: neue Kategorie lernen, Reihenfolge innerhalb der Gruppe übernehmen
  function sortedDrop(item, list) {
    const r = rowById(item.dataset.id); if (!r) { render(null); return; }
    const els = [...list.children].filter(el => !el.classList.contains('sugg'));
    const i = els.indexOf(item);
    let group = null;   // {cat} oder {block: headingId}
    for (let k = i - 1; k >= 0; k--) {
      const el = els[k];
      if (el.classList.contains('grp')) { group = { cat: el.dataset.cat }; break; }
      if (el.classList.contains('heading')) { group = { block: el.dataset.id }; break; }
    }
    const isBound = el => el.classList.contains('grp') || el.classList.contains('heading');
    let prevRow = null, nextRow = null;
    for (let k = i - 1; k >= 0 && !isBound(els[k]); k--) if (els[k].classList.contains('row')) { prevRow = rowById(els[k].dataset.id); break; }
    for (let k = i + 1; k < els.length && !isBound(els[k]); k++) if (els[k].classList.contains('row')) { nextRow = rowById(els[k].dataset.id); break; }

    // Reihenfolge in der eigenen Liste
    state.rows.splice(state.rows.indexOf(r), 1);
    if (nextRow) state.rows.splice(state.rows.indexOf(nextRow), 0, r);
    else if (prevRow) state.rows.splice(state.rows.indexOf(prevRow) + 1, 0, r);
    else if (group && group.block) state.rows.splice(state.rows.indexOf(rowById(group.block)) + 1, 0, r);
    else state.rows.splice(0, 0, r);

    // Kategorie lernen
    const p = L.parseLine(r.text);
    const sm = market(state.sortMarket);
    if (group && group.cat && p.key) {
      const before = L.categorize(p.key, ovr(sm.id));
      if (before !== group.cat) {
        const prevGlobal = state.overrides[p.key];
        state.overrides[p.key] = group.cat;
        if (state.marketOverrides[sm.id]) delete state.marketOverrides[sm.id][p.key];
        save(); render(null);
        showToast(`${p.label} → ${catName(group.cat)}`, () => {
          if (prevGlobal) state.overrides[p.key] = prevGlobal; else delete state.overrides[p.key];
          (state.marketOverrides[sm.id] = state.marketOverrides[sm.id] || {})[p.key] = group.cat;
          save(); render(null); showToast(`Gilt jetzt nur bei ${sm.name}`);
        }, `Nur bei ${sm.name}`);
        return;
      }
    }
    save(); render(null);
  }
  function handlePtr(el, id) { try { el.setPointerCapture(id); } catch (e) { /* ignorieren */ } }


  // ================= Rezepte =================
  // (wird in app.js eingefügt; nutzt state, ui, render, save, esc, ICON, L, showToast, openRows, newIndex, addHistory)

  function seedRecipes() {
    const r = (title, portions, time, tags, ingredients, steps) => ({ id: L.uid(), title, portions, time, tags, ingredients, steps, source: '', photo: '', fav: false, createdAt: Date.now(), example: true });
    return [
      r('Lasagne', 4, 105, ['Pasta', 'Fleisch', 'Kinder mögen’s'],
        "1 EL Olivenöl\n1 große Zwiebel, fein gewürfelt\n1 große Karotte, fein gewürfelt\n1 Stange Staudensellerie, fein gewürfelt\n500 g Rinderhackfleisch\n3 Knoblauchzehen, fein gehackt\n120 ml Rotwein oder dunkler Traubensaft (optional)\n2 Packungen passierte Tomaten (à 500 g)\n2 EL Tomatenmark\n1 Lorbeerblatt (optional)\n1½ TL getrockneter Thymian\n2 TL getrockneter Oregano\n250 ml Rinderbrühe\n2 EL frisches Basilikum, fein geschnitten (optional)\n50 g Butter\n50 g Mehl\n500 ml Milch\n1 Prise Muskat\n60 g geriebener Parmesan (optional)\n250 g Lasagneplatten, ungekocht\n1 Tüte geriebener Mozzarella\n1 EL frische Petersilie, gehackt (optional)\nSalz\nPfeffer",
        "Öl in einer großen Pfanne erhitzen. Zwiebel, Karotte und Sellerie bei mittlerer Hitze etwa 4 Minuten weich dünsten.\n\nHackfleisch und Knoblauch dazugeben und 8–10 Minuten krümelig braten. Nach Wunsch mit Rotwein oder Traubensaft ablöschen und etwa 5 Minuten auf die Hälfte einkochen.\n\nPassierte Tomaten, Tomatenmark, Brühe, Thymian, Oregano, nach Wunsch das Lorbeerblatt, Salz und Pfeffer dazugeben. Offen bei niedriger Hitze 30–45 Minuten sämig köcheln. Lorbeerblatt herausnehmen, nach Wunsch Basilikum unterrühren.\n\nBéchamel: Butter schmelzen, Mehl einrühren und 30 Sekunden anschwitzen. Milch nach und nach unter ständigem Rühren dazugeben, bis die Soße eindickt. Mit Muskat, Salz, Pfeffer und nach Wunsch Parmesan abschmecken.\n\nOfen auf 180 °C Ober-/Unterhitze (160 °C Umluft) vorheizen. Eine Form von etwa 25 × 20 cm mit etwas Fleischsoße ausstreichen, dann Platten, Fleischsoße und Béchamel schichten (etwa 3 Lagen). Mit Béchamel und Mozzarella abschließen.\n\n45 Minuten backen, bis die Lasagne goldbraun ist. 5–10 Minuten ruhen lassen und nach Wunsch mit Petersilie bestreuen.\n\nNach einem Rezept von Shibas Kitchen, umgerechnet auf 500 g Hack für 4 Portionen."),
      r('Rouladen', 4, 240, ['Fleisch', 'Sonntag'],
        "6 Rinderrouladen, möglichst dünn geschnitten\n12 Scheiben Bacon\nSpeck am Stück\nRote Zwiebeln\n6-12 Gewürzgurken (aus dem Glas)\nSenf\nTiefkühlpetersilie\nRinderbrühe\nCrème fraîche\nSalz\nPfeffer",
        "Füllung: Speck und rote Zwiebeln klein schneiden und zusammen durch den Fleischwolf drehen. Die Paste mit reichlich Senf und Petersilie verrühren, mit Salz und Pfeffer abschmecken.\n\nDas Fleisch (am besten vom Metzger hauchdünn schneiden lassen) flach ausbreiten und leicht salzen. Großzügig mit der Zwiebel-Speck-Paste bestreichen – je mehr, desto besser –, je 2 Scheiben Bacon und 1–2 Gurken darauflegen, aufrollen und mit Zahnstochern oder Bratenschnur fixieren.\n\nDie Rouladen im Bräter rundum kräftig braun anbraten, dann mit Rinderbrühe aufgießen, bis alle gut bedeckt sind.\n\n3–4 Stunden schmoren. Mehr Flüssigkeit braucht länger zum Einkochen, dafür wird die Soße kräftiger und das Fleisch zarter.\n\nSoße zum Schluss mit Crème fraîche, Senf und Pfeffer abschmecken.\n\nTipp: Am besten am Vortag kochen und über Nacht ziehen lassen – aufgewärmt schmecken sie noch besser.\n\nAus eurem Kochbuch, S. 90–91 („Rouladen mit Semmelknödel“)."),
      r('Semmelknödel', 4, 40, ['Beilage', 'Vegetarisch'],
        "10 alte Brötchen (Laugen- und normale gemischt)\nPetersilie\nButter (ein gutes Stück)\n300 ml Milch, warm\nSemmelbrösel, bei Bedarf (optional)\nSalz",
        "Die Brötchen in etwa gleich große Stücke schneiden.\n\nDie Butter in der warmen Milch schmelzen lassen, über die Brötchen gießen und warten, bis alles aufgesogen ist.\n\nZu einem Teig kneten, Petersilie und kräftig Salz unterarbeiten. Ist der Teig zu nass und klebt an den Fingern, nach und nach Semmelbrösel dazugeben, bis sich schöne Kugeln formen lassen.\n\nWasser aufkochen und den Topf von der Platte nehmen. Die Knödel ins heiße, nicht mehr kochende Wasser geben und ziehen lassen, bis sie oben schwimmen.\n\nAus eurem Kochbuch, S. 91 („Rouladen mit Semmelknödel“)."),
      r('Rosenkohl', 4, 25, ['Beilage', 'Vegetarisch'],
        '600 g Rosenkohl\n1 EL Butter\nMuskat\nSalz', ''),
      r('Kartoffelbrei', 4, 30, ['Beilage', 'Vegetarisch', 'Kinder mögen’s'],
        '1 kg Kartoffeln\n200 ml Milch\n50 g Butter\nMuskat\nSalz',
        'Kartoffeln schälen und in Salzwasser 20 Minuten weich kochen.\n\nAbgießen, Milch und Butter erwärmen, dazugeben und stampfen. Mit Salz und Muskat abschmecken.'),
      r('Bratkartoffeln', 4, 35, ['Beilage'],
        '1 kg festkochende Kartoffeln\n1 Zwiebel\n100 g Speckwürfel (optional)\n3 EL Öl\nSalz\nPfeffer', ''),
      r('Dal', 4, 50, ['Vegetarisch'],
        "Süßkartoffeln:\n2 Süßkartoffeln\n1 TL Kreuzkümmelsamen\n½ TL Fenchelsamen\nOlivenöl\nSalz (Meersalz)\nPfeffer, frisch gemahlen\nDal:\n2 Knoblauchzehen\n1 Stück Ingwer, daumengroß\n1 grüne Chili\n1 rote Zwiebel\n1 TL Kreuzkümmelsamen\n1 TL Koriandersamen\n1 TL Kurkuma, gemahlen\n1 TL Zimt\n200 g rote Linsen\n1 Dose Kokosmilch (400 ml)\n400 ml Gemüsebrühe\n2 Handvoll Blattspinat (große)\n1 Bund Koriandergrün\n1 Zitrone, für den Saft\nKokos-Chutney:\n50 g Kokosraspeln\n1 TL schwarze Senfsamen\n10 Curryblätter\nÖl (Pflanzen- oder Kokosöl)\n1 Stück Ingwer (20 g)\n1 rote Chili",
        "Ofen auf 220 °C vorheizen (Umluft 200 °C). Die Kokosraspeln für das Chutney mit 150 ml kochendem Wasser übergießen und quellen lassen.\n\nSüßkartoffeln waschen und ungeschält in 1,5 cm große Würfel schneiden. Auf einem Blech verteilen, kräftig salzen und pfeffern, Kreuzkümmel und Fenchelsamen darüberstreuen, mit Olivenöl beträufeln. 20–25 Minuten rösten, bis sie innen weich und außen knusprig braun sind.\n\nFür das Dal Knoblauch, Ingwer und Zwiebel hacken, die grüne Chili fein würfeln. Alles in einem großen Topf in etwas Öl etwa 10 Minuten weich anbraten.\n\nKreuzkümmel- und Koriandersamen im Mörser zerstoßen und mit Kurkuma und Zimt ein paar Minuten mitrösten. Linsen, Kokosmilch und Brühe dazugeben, aufkochen und 25–30 Minuten sanft köcheln lassen.\n\nChutney: die eingeweichten Kokosraspeln abgießen, Ingwer fein reiben, rote Chili fein hacken. Senfsamen und Curryblätter in etwas Öl anbraten, bis sie knistern, und über die Kokosraspeln gießen. Salzen, pfeffern, Ingwer und Chili unterrühren.\n\nDal vom Herd nehmen, Spinat unterrühren und zusammenfallen lassen. Die Hälfte vom Koriandergrün und den Zitronensaft untermischen. In Schalen anrichten, Süßkartoffeln und ein paar Löffel Chutney daraufgeben, mit dem restlichen Koriander bestreuen.\n\nDazu passen Chapati oder Roti, bei großem Hunger auch Basmatireis.\n\nAus eurem Kochbuch, S. 24–26 („Dal mit Süßkartoffel und Kokos-Chutney“)."),
      r('Spinatrolle mit Taleggio', 6, 160, ['Vegetarisch', 'Ofen'],
        "Teig:\n160 ml Vollmilch\n2 TL Trockenhefe\n350 g Weizenmehl (Type 550), plus etwas zum Bestäuben\n1 TL Zucker\n50 ml Sonnenblumenöl, plus etwas zum Bestreichen\n1 Ei\n1 Ei, nur das Eigelb\nSalz\nFüllung:\n80 g Crème fraîche\n100 g junger Spinat\n20 g Basilikum\n100 g Pecorino, grob gerieben\n250 g Taleggio, in 2 cm große Stücke geteilt\n150 g halbtrockene Tomaten, in Öl, abgetropft (oder 400 g Kirschtomaten, im Ofen getrocknet)\nZum Fertigstellen:\n1 Ei, verquirlt\n2 TL Mohnsamen",
        "Milch in einem Topf auf etwa 30 °C erwärmen und vom Herd nehmen. Hefe einrühren und 10 Minuten stehen lassen.\n\nMehl, Zucker, Öl, Ei, Eigelb und ½ TL Salz in die Schüssel der Küchenmaschine geben, Hefemilch dazugießen. Mit dem Knethaken 2 Minuten langsam mischen, dann 7 Minuten auf höchster Stufe kneten, bis der Teig glatt und glänzend ist (von Hand etwa 5 Minuten länger).\n\nTeig in eine leicht geölte Schüssel legen, mit einem feuchten Tuch abdecken und an einem warmen Ort etwa 45 Minuten gehen lassen, bis er doppelt so groß ist. Ein Blech (30 × 40 cm) mit Backpapier auslegen, den Teig auf leicht bemehlter Fläche dünn auf Blechgröße ausrollen, aufs Blech legen, Ränder einpassen und abgedeckt weitere 30 Minuten gehen lassen.\n\nFüllung: Crème fraîche mit einem Palettmesser gleichmäßig verstreichen und mit ½ TL Salz würzen. Spinat, Basilikum, Pecorino, Taleggio und Tomaten darauf verteilen. Den Teig von einer langen Seite her aufrollen, mit der Naht nach unten aufs Blech legen und abgedeckt noch einmal 30 Minuten gehen lassen.\n\nOfen auf 220 °C vorheizen. Rolle mit dem verquirlten Ei bestreichen und mit Mohn bestreuen. 10 Minuten backen, dann auf 180 °C herunterschalten und weitere 25 Minuten backen, bis sie schön braun ist – Risse sind kein Problem. Garprobe mit einem Messer: Geschmolzener Käse darf daran kleben, Teig nicht.\n\nEtwas abkühlen lassen, in dicke Scheiben schneiden. Schmeckt warm und kalt.\n\nAus eurem Kochbuch, S. 28–29 („Spinatrolle mit Taleggio“)."),
      Object.assign(r('Birnen-Speck-Risotto', 4, 40, ['Fleisch', 'Reis'],
        "650 ml Geflügel- oder Gemüsebrühe\n100 g Zwiebeln oder Schalotten\n3 EL Olivenöl\n225 g Risotto-Reis\n200 ml trockener Weißwein\n1 feste Birne\n100 g Speck, in Scheiben\n100 g Gorgonzola\nSalz\nPfeffer, schwarz\nZitrone (für einen Spritzer Saft)",
        "Brühe aufkochen und warm halten. Zwiebeln schälen und fein würfeln.\n\n2 EL Olivenöl in einem breiten Topf erhitzen, Zwiebeln bei mittlerer Hitze 1 Minute glasig dünsten. Reis dazugeben und unter Rühren eine weitere Minute dünsten. Mit Weißwein ablöschen und unter Rühren einkochen lassen.\n\nDen Reis knapp mit der Hälfte der Brühe bedecken und bei mittlerer Hitze unter häufigem Rühren etwa 20 Minuten bissfest garen, dabei nach und nach die restliche Brühe angießen.\n\nInzwischen die Birne waschen, vierteln, entkernen und klein würfeln. Speck in grobe Stücke schneiden.\n\n5 Minuten vor Ende der Garzeit das restliche Öl in einer Pfanne erhitzen, Speck und Birne darin 3–4 Minuten braten.\n\nZum Schluss Gorgonzola, Speck und Birne unter das Risotto rühren und mit Salz, Pfeffer und einem Spritzer Zitronensaft abschmecken.\n\nNach Tim Mälzer („Tims Top 10“, S. 9)."), { photo: '__IMG_risotto__' }),
      Object.assign(r('Zwiebelsuppe', 4, 50, ['Suppe'],
        "500 g Zwiebeln\n1 Knoblauchzehe (klein)\n2 Zweige Thymian\n2 EL Öl\nButter, etwas\nSalz\nPfeffer\nZucker\n150 ml Weißwein\n1 l Geflügel- oder Gemüsefond\n8 Scheiben Baguette\n125 g Ziegenbrie",
        "Zwiebeln schälen, halbieren und in feine Streifen schneiden. Knoblauch schälen und hacken. Thymianblättchen abzupfen und fein hacken.\n\nÖl und Butter in einem Topf erhitzen, Zwiebeln und Knoblauch bei mittlerer bis starker Hitze goldbraun anbraten. Mit Salz, Pfeffer und einer Prise Zucker würzen, Thymian dazugeben.\n\nMit Weißwein ablöschen und auf die Hälfte einkochen. Fond angießen, aufkochen und bei mittlerer Hitze 25 Minuten köcheln.\n\nBaguettescheiben mit dem in Scheiben geschnittenen Ziegenbrie belegen und im Ofen bei 220 °C (Umluft 200 °C) 3–4 Minuten auf dem Rost überbacken. Zur Suppe servieren.\n\nNach Tim Mälzer („Tims Top 10“, S. 12)."), { photo: '__IMG_zwiebelsuppe__' }),
    ];
  }

  const ALWAYS_DEFAULT = ['salz', 'pfeffer', 'öl', 'olivenöl', 'rapsöl', 'sonnenblumenöl', 'zucker', 'mehl', 'essig', 'muskat', 'paprikapulver', 'oregano', 'zimt', 'wasser'];
  function migrateB() {
  if (!state.recipes) { state.recipes = seedRecipes(); }
  if (!state.pantryAlways) state.pantryAlways = ALWAYS_DEFAULT.slice();
  if (!state.defaultPortions) state.defaultPortions = 4;
  // gelöschte Rezepte nach 30 Tagen endgültig entfernen
  state.recipes = state.recipes.filter(r => !r.deletedAt || Date.now() - r.deletedAt < 30 * 864e5);

  // v5: Lasagne nach Shibas Kitchen (500 g Hack, 4 Portionen) ersetzt die alte Lasagne
  if ((state.v || 1) < 5) {
    const fresh = seedRecipes().find(x => x.title === 'Lasagne');
    const old = state.recipes.find(x => !x.deletedAt && x.title.trim().toLowerCase() === 'lasagne');
    const data = { title: fresh.title, portions: fresh.portions, time: fresh.time, tags: fresh.tags, ingredients: fresh.ingredients, steps: fresh.steps };
    if (old) { Object.assign(old, data); delete old.example; } else state.recipes.push(Object.assign(fresh, { example: false }));
    state.v = 5;
  }
  // v6: Lasagne nach eurer Art (250 g Platten, 50 g Butter/Mehl, 500 ml Milch, 1 Tüte Mozzarella, 2 Packungen Tomaten)
  if (state.v < 6) {
    const fresh = seedRecipes().find(x => x.title === 'Lasagne');
    const old = state.recipes.find(x => !x.deletedAt && x.title.trim().toLowerCase() === 'lasagne');
    if (old) { old.ingredients = fresh.ingredients; old.steps = fresh.steps; old.portions = 4; }
    state.v = 6;
  }
  // v7: Rouladen und Semmelknödel aus eurem Kochbuch (S. 90–91)
  if (state.v < 7) {
    const seeds = seedRecipes();
    const roul = seeds.find(x => x.title === 'Rouladen'), kn = seeds.find(x => x.title === 'Semmelknödel');
    const old = state.recipes.find(x => x.example && x.title === 'Rinderrouladen');
    const pick = ({ title, portions, time, tags, ingredients, steps }) => ({ title, portions, time, tags, ingredients, steps });
    if (old) { Object.assign(old, pick(roul)); delete old.example; } else if (!state.recipes.some(x => !x.deletedAt && x.title === 'Rouladen')) state.recipes.push(Object.assign(roul, { example: false }));
    if (!state.recipes.some(x => !x.deletedAt && x.title === 'Semmelknödel')) state.recipes.push(Object.assign(kn, { example: false }));
    state.v = 7;
  }
  // v8: Rouladen – 6 Stück für 4 Personen
  if (state.v < 8) {
    const r = state.recipes.find(x => !x.deletedAt && x.title === 'Rouladen');
    if (r) r.ingredients = r.ingredients.replace(/^4 Rinderrouladen/m, '6 Rinderrouladen').replace(/^8 Scheiben Bacon/m, '12 Scheiben Bacon').replace(/^4-8 Gewürzgurken/m, '6-12 Gewürzgurken');
    state.v = 8;
  }
  // v9: Dal mit Süßkartoffeln und Kokos-Chutney aus eurem Kochbuch ersetzt das Beispiel-Dal
  if (state.v < 9) {
    const fresh = seedRecipes().find(x => x.title === 'Dal');
    const old = state.recipes.find(x => !x.deletedAt && ['indisches dal', 'dal'].includes(x.title.trim().toLowerCase()));
    const data = { title: fresh.title, portions: fresh.portions, time: fresh.time, tags: fresh.tags, ingredients: fresh.ingredients, steps: fresh.steps };
    if (old) { Object.assign(old, data); delete old.example; } else state.recipes.push(Object.assign(fresh, { example: false }));
    state.v = 9;
  }
  // v10: Spinatrolle mit Taleggio aus eurem Kochbuch
  if (state.v < 10) {
    const fresh = seedRecipes().find(x => x.title === 'Spinatrolle mit Taleggio');
    if (!state.recipes.some(x => !x.deletedAt && x.title === fresh.title)) state.recipes.push(Object.assign(fresh, { example: false }));
    state.v = 10;
  }
  // v11: Birnen-Speck-Risotto und Zwiebelsuppe (Tim Mälzer) mit Fotos
  if (state.v < 11) {
    for (const t of ['Birnen-Speck-Risotto', 'Zwiebelsuppe']) {
      const fresh = seedRecipes().find(x => x.title === t);
      if (!state.recipes.some(x => !x.deletedAt && x.title === t)) state.recipes.push(Object.assign(fresh, { example: false }));
    }
    state.v = 11;
  }
  }
  migrateB();
  const liveRecipes = () => state.recipes.filter(r => !r.deletedAt);
  const recipeById = id => state.recipes.find(r => r.id === id);
  const allTags = () => [...new Set(liveRecipes().flatMap(r => r.tags || []))].sort((a, b) => a.localeCompare(b, 'de'));
  const tileColor = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 32% 38%)`; };
  const isAlways = ing => !!pantryState(ing.key);
  const pantryHint = ing => ({ always: 'immer da', now: 'im Vorrat' })[pantryState(ing.key)] || '';
  const onList = key => openRows().some(r => L.parseLine(r.text).key === key || L.parseLine(r.text).key.replace(/\s*\(.*$/, '') === key);

  function renderRecipes() {
    const q = (ui.rq || '').trim().toLowerCase();
    let list = liveRecipes();
    if (ui.rtag === '★') list = list.filter(r => r.fav);
    else if (ui.rtag) list = list.filter(r => (r.tags || []).includes(ui.rtag));
    if (q) list = list.filter(r => (r.title + ' ' + (r.tags || []).join(' ') + ' ' + r.ingredients).toLowerCase().includes(q));
    list.sort((a, b) => (b.fav - a.fav) || a.title.localeCompare(b.title, 'de'));
    let h = `<header class="top wrap"><h1>Rezepte</h1></header><main class="wrap">`;
    h += `<div class="rsearch"><input id="rq" class="field" type="search" placeholder="Suchen: Titel, Zutat, Tag" value="${esc(ui.rq || '')}" autocomplete="off"></div>`;
    h += '<div class="chips">' + [['★', '★ Favoriten'], ...allTags().map(t => [t, t])].map(([v, l]) => `<button class="fchip ${ui.rtag === v ? 'on' : ''}" data-rtag="${esc(v)}">${esc(l)}</button>`).join('') + '</div>';
    if (!list.length) h += `<div class="empty"><h2>${liveRecipes().length ? 'Nichts gefunden' : 'Noch keine Rezepte'}</h2><p>${liveRecipes().length ? 'Andere Suche oder Filter probieren.' : 'Mit dem Plus unten rechts legt ihr das erste Rezept an.'}</p></div>`;
    h += '<div class="tiles">' + list.map(r => `<button class="tile" data-rid="${r.id}">${r.photo ? `<img src="${r.photo}" alt="" loading="lazy">` : `<span class="ph" style="background:${tileColor(r.title)}">${esc(r.title[0] || '?')}</span>`}<span class="tt">${r.fav ? '★ ' : ''}${esc(r.title)}</span><span class="tm">${[r.time ? r.time + ' Min' : '', (r.tags || [])[0] || ''].filter(Boolean).map(esc).join(' · ')}</span></button>`).join('') + '</div>';
    if (liveRecipes().some(r => r.example)) h += '<p class="note">Beispielrezepte zum Ausprobieren – löschen oder anpassen, wie ihr wollt.</p>';
    h += `</main><button class="fab" data-act="radd" aria-label="Rezept hinzufügen">${ICON.plus}</button>`;
    return h;
  }

  function renderRecipe() {
    const r = recipeById(ui.rid); if (!r) { ui.page = null; return ''; }
    const port = ui.rport || r.portions || state.defaultPortions;
    const f = port / (r.portions || 1);
    const ings = L.parseIngredients(r.ingredients);
    const steps = L.parseSteps(r.steps);
    let h = `<div class="page"><header class="top wrap"><button class="icon-btn" data-act="back" aria-label="Zurück">${ICON.back}</button><h1></h1>`;
    h += `<button class="icon-btn ${r.fav ? 'star-on' : ''}" data-act="rfav" aria-label="Favorit">${r.fav ? ICON.starOn : ICON.star}</button><button class="icon-btn" data-act="redit" aria-label="Bearbeiten">${ICON.pen}</button><button class="icon-btn" data-act="rdel" aria-label="Löschen">${ICON.trash}</button></header><div class="wrap recipe">`;
    if (r.photo) h += `<img class="hero" src="${r.photo}" alt="">`;
    const lc = lastCooked(r.id);
    h += `<h2 class="rtitle">${esc(r.title)}</h2><div class="rmeta">${[r.time ? r.time + ' Min' : '', lc ? 'zuletzt ' + L.shortDate(lc) : '', ...(r.tags || [])].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}</div>`;
    h += `<div class="portions"><label for="rport">Portionen</label><input id="rport" class="field num" type="number" inputmode="numeric" min="1" max="99" value="${port}"></div>`;
    if (ings.length) {
      const lines = (r.ingredients || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      h += '<h3 class="rsec">Zutaten</h3><ul class="ings">' + lines.map(l => {
        if (/:$/.test(l)) return `<li class="isub">${esc(l.slice(0, -1))}</li>`;
        const i = L.parseIngredient(l);
        const tag = i.optional ? 'optional' : pantryHint(i) ? pantryHint(i) : '';
        return `<li class="${tag ? 'dim' : ''}"><span class="amt">${esc(L.fmtAmount(i, f))}</span><span>${esc(i.name)}${i.note ? `<span class="inote">, ${esc(i.note)}</span>` : ''}${tag ? `<span class="itag">${tag}</span>` : ''}</span></li>`;
      }).join('') + '</ul>';
    }
    if (steps.length) h += '<h3 class="rsec">Zubereitung</h3><ol class="steps">' + steps.map(s => `<li>${esc(s).replace(/\n/g, '<br>')}</li>`).join('') + '</ol>';
    if (r.source) h += `<p class="src">Quelle: <a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(r.source.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</a></p>`;
    h += `</div><div class="rbar"><div class="wrap"><button class="btn" data-act="rplan">Einplanen</button><button class="btn ghost" data-act="rtolist" ${ings.length ? '' : 'disabled'}>Auf die Liste</button></div></div></div>`;
    return h;
  }

  function renderEdit() {
    const d = ui.draft;
    let h = `<div class="page"><header class="top wrap"><button class="icon-btn" data-act="back" aria-label="Abbrechen">${ICON.back}</button><h1>${d.id ? 'Rezept bearbeiten' : 'Neues Rezept'}</h1><button class="btn slim" data-act="rsave">Speichern</button></header><div class="wrap form">`;
    h += `<label>Titel</label><input class="field" id="d_title" value="${esc(d.title)}" placeholder="z. B. Omas Gulasch" autocomplete="off">`;
    h += `<div class="two"><div><label>Portionen</label><input class="field" id="d_portions" type="number" inputmode="numeric" min="1" value="${esc(d.portions)}"></div><div><label>Zeit (Min.)</label><input class="field" id="d_time" type="number" inputmode="numeric" min="0" value="${esc(d.time || '')}"></div></div>`;
    h += `<label>Zutaten <span class="hint">eine pro Zeile, z. B. „500 g Hackfleisch“; „(optional)“ markiert optionale; „Soße:“ mit Doppelpunkt = Zwischenüberschrift</span></label><textarea class="field tall" id="d_ingredients" placeholder="500 g Hackfleisch&#10;1 Zwiebel&#10;Parmesan (optional)">${esc(d.ingredients)}</textarea>`;
    h += `<label>Zubereitung <span class="hint">optional; Leerzeile = neuer Schritt</span></label><textarea class="field tall" id="d_steps">${esc(d.steps)}</textarea>`;
    h += `<label>Tags</label><div class="chips wrapc">${[...new Set([...allTags(), ...d.tags])].map(t => `<button class="fchip ${d.tags.includes(t) ? 'on' : ''}" data-dtag="${esc(t)}">${esc(t)}</button>`).join('')}</div><input class="field" id="d_newtag" placeholder="Neuer Tag + Enter, z. B. Beilage" autocomplete="off">`;
    h += `<label>Foto</label>${d.photo ? `<img class="hero small" src="${d.photo}" alt=""><button class="btn ghost" data-act="dphotodel">Foto entfernen</button>` : ''}<label class="btn ghost filebtn">${d.photo ? 'Anderes Foto' : 'Foto aufnehmen oder wählen'}<input type="file" accept="image/*" id="d_photo" hidden></label>${sync.mode === 'firebase' ? `<button class="btn ghost" data-act="dwiki">Foto aus Wikipedia suchen</button>` : ''}`;
    h += `<label>Quelle (Link)</label><input class="field" id="d_source" type="url" value="${esc(d.source)}" placeholder="https://…" autocomplete="off">`;
    h += '</div></div>';
    return h;
  }

  function renderToListSheet() {
    const sh = ui.sheet; const r = recipeById(sh.rid); if (!r) return '';
    const f = sh.portions / (r.portions || 1);
    const ings = L.parseIngredients(r.ingredients);
    const n = ings.filter((_, i) => sh.checks[i]).length;
    let h = `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop><h3>${esc(r.title)} – auf die Liste</h3>`;
    h += `<div class="portions"><label for="tlport">Portionen</label><input id="tlport" class="field num" type="number" inputmode="numeric" min="1" value="${sh.portions}"></div><ul class="rows">`;
    ings.forEach((i, k) => {
      const hint = i.optional ? 'optional' : pantryHint(i) ? pantryHint(i) : onList(i.key) ? 'steht schon drauf' : '';
      h += `<li class="row ${sh.checks[k] ? '' : 'unsel'}" data-ing="${k}"><span class="handle off"></span><button class="cb" data-tl="${k}"><span class="box">${sh.checks[k] ? ICON.check : ''}</span></button><span class="tl-txt">${esc(L.listText(i, f))}${hint ? `<span class="itag">${hint}</span>` : ''}</span></li>`;
    });
    h += `</ul><button class="btn wide" data-act="tlgo" ${n ? '' : 'disabled'}>${n} ${n === 1 ? 'Zutat' : 'Zutaten'} auf die Liste</button></div></div>`;
    return h;
  }

  function openToList(r) {
    const ings = L.parseIngredients(r.ingredients);
    const checks = ings.map(i => !(i.optional || isAlways(i) || onList(i.key)));
    ui.sheet = { type: 'toList', rid: r.id, portions: ui.rport || r.portions || state.defaultPortions, checks };
  }

  function draftFrom(r) {
    return r ? { id: r.id, title: r.title, portions: r.portions, time: r.time || '', tags: (r.tags || []).slice(), ingredients: r.ingredients || '', steps: r.steps || '', source: r.source || '', photo: r.photo || '' }
      : { id: null, title: '', portions: state.defaultPortions, time: '', tags: [], ingredients: '', steps: '', source: '', photo: '' };
  }

  // ---------- Rezept per KI erkennen (Gemini über Firebase) ----------
  function aiReady() { return !!(sync.fb && sync.fb.ai && sync.user); }
  const fileToImg = file => new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => res(img); img.onerror = () => rej(new Error('Bild konnte nicht gelesen werden')); img.src = fr.result; };
    fr.onerror = () => rej(new Error('Datei konnte nicht gelesen werden'));
    fr.readAsDataURL(file);
  });
  function shrinkImg(img, max, q) {
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  }
  // klein genug für den gemeinsamen Speicher (ein Rezept höchstens 256 KB)
  function recipePhoto(img) {
    let max = 900, q = .78, url = '';
    for (let t = 0; t < 6; t++) { url = shrinkImg(img, max, q); if (url.length < 170000) break; max = Math.round(max * .82); q = Math.max(.6, q - .05); }
    return url;
  }
  const UNIT_HINT = 'g, kg, ml, l, EL, TL, Msp, Prise, Stück, Dose, Packung, Becher, Bund, Glas, Zehe, Scheibe, Zweig, Stange, Kopf, Handvoll, Würfel, Blatt, Tüte, Flasche, Tasse, Schuss';
  function aiPrompt(kind) {
    const tags = allTags();
    return `Du hilfst einer Familie, Rezepte in ihre Rezept-App zu übernehmen. ${kind}
Lies alles vollständig und gib NUR JSON in genau dieser Form zurück:
{"recipes":[{"title":"…","portions":4,"time":45,"tags":["…"],"ingredients":["…"],"steps":["…"],"dishPhoto":-1,"dishBox":[],"imageUrl":""}],"note":""}

Regeln:
- Alles auf Deutsch.
- Mehrere verschiedene Rezepte (z. B. Hauptgericht und Beilage auf verschiedenen Seiten) → je ein Eintrag in "recipes". Ein Rezept mit mehreren Bestandteilen (z. B. Teig und Füllung) bleibt EIN Rezept.
- "portions": Anzahl Personen/Portionen laut Rezept; wenn nur eine Stückzahl angegeben ist, die Personenzahl schätzen; unbekannt → null.
- "time": Gesamtzeit in Minuten (Vorbereitung + Garen, ohne Ruhezeit über Nacht); unbekannt → null.
- "ingredients": eine Zutat pro Eintrag, Format „Menge Einheit Name“, z. B. „500 g Hackfleisch“, „2 EL Olivenöl“, „1 Zwiebel“, „Salz“. Erlaubte Einheiten: ${UNIT_HINT}. Cups/oz/lb in g oder ml umrechnen. Brüche als ½ oder Dezimalzahl mit Komma. Zusätze wie „gewürfelt“ hinten in Klammern: „1 Zwiebel (gewürfelt)“. „Salz und Pfeffer“ als zwei Einträge. Als optional oder „nach Belieben“ markierte Zutaten bekommen am Ende „ (optional)“. Hat das Rezept getrennte Zutatenblöcke (z. B. „Für die Soße“), davor einen eigenen Eintrag wie „Soße:“ (mit Doppelpunkt).
- "steps": ein Arbeitsschritt pro Eintrag, ohne Nummerierung, Inhalt vollständig, aber knapp formuliert.
- "tags": 1–3 kurze Tags. Vorhandene Tags bevorzugen: ${tags.length ? tags.join(', ') : '(noch keine)'}. Sonst z. B. Vegetarisch, Pasta, Suppe, Beilage, Schnell.
- "dishPhoto": Index (ab 0) des mitgeschickten Fotos, auf dem ein Bild des fertigen Gerichts zu sehen ist (auch wenn es nur ein Teil einer Kochbuchseite ist); sonst -1.
- "dishBox": falls "dishPhoto" gesetzt ist: der Ausschnitt mit dem Gerichtsbild auf diesem Foto als [ymin, xmin, ymax, xmax], Werte 0–1000 relativ zur Bildgröße; ist das ganze Foto das Gericht, [0, 0, 1000, 1000]; sonst [].
- "imageUrl": nur bei Webseiten: die vollständige Adresse (https://…) des Hauptfotos des Gerichts, wie sie auf der Seite steht (z. B. aus og:image oder dem Rezeptbild); sonst "".
- "note": kurzer Hinweis, falls etwas unleserlich oder unklar war, sonst "".
- Erfinde nichts dazu, was nicht im Rezept steht.`;
  }
  function parseAiJson(t) {
    const raw = String(t || '');
    t = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
    const a = t.indexOf('{');
    if (a < 0) throw Object.assign(new Error('kein Rezept'), { raw });
    t = t.slice(a);
    const tryParse = x => { try { return JSON.parse(x); } catch (e) { try { return JSON.parse(x.replace(/,\s*([}\]])/g, '$1')); } catch (e2) { return undefined; } } };
    const b = t.lastIndexOf('}');
    let v = b > 0 ? tryParse(t.slice(0, b + 1)) : undefined;
    if (v !== undefined) return v;
    // abgeschnittene Antwort retten: am letzten vollständigen Objekt abschneiden und Klammern schließen
    const ends = [];
    for (let i = t.length - 1; i > 0 && ends.length < 60; i--) if (t[i] === '}') ends.push(i);
    for (const e of ends) {
      const part = t.slice(0, e + 1);
      const stack = []; let inStr = false, esc = false;
      for (const ch of part) {
        if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
        if (ch === '"') inStr = true; else if (ch === '{' || ch === '[') stack.push(ch); else if (ch === '}' || ch === ']') stack.pop();
      }
      if (inStr) continue;
      v = tryParse(part + stack.reverse().map(c => (c === '{' ? '}' : ']')).join(''));
      if (v !== undefined) return v;
    }
    throw Object.assign(new Error('Antwort nicht lesbar (JSON)'), { raw });
  }
  // KI fragen und JSON lesen; ist die Antwort kaputt, einmal neu fragen
  // ---------- KI-Kern ----------
  // Jede Aufgabe hat ihr Modell, ihre „Nachdenk“-Stufe und ein festes Zeitlimit. Höchstens ein Ausweichmodell.
  const AI_TASKS = {
    categorize: { models: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'], thinking: 'MINIMAL', timeout: 20000 },
    plan: { models: ['gemini-3.5-flash-lite', 'gemini-3.6-flash'], thinking: 'LOW', timeout: 30000 },
    dish: { models: ['gemini-3.5-flash-lite', 'gemini-3.6-flash'], thinking: 'LOW', timeout: 40000 },
    ideas: { models: ['gemini-3.5-flash-lite', 'gemini-3.6-flash'], thinking: 'LOW', timeout: 40000 },
    recipe: { models: ['gemini-3.6-flash', 'gemini-3.5-flash-lite'], thinking: 'LOW', timeout: 60000 },
    recipeUrl: { models: ['gemini-3.6-flash', 'gemini-3.5-flash-lite'], thinking: 'LOW', timeout: 60000, url: true },
    offers: { models: ['gemini-3.6-flash', 'gemini-3.5-flash-lite'], thinking: 'LOW', timeout: 60000, url: true },
    test: { models: ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'], thinking: null, timeout: 20000 },
  };
  // Fehlerarten: vorübergehend (nochmal mit anderem Modell), Einstellung (ohne Extras nochmal), endgültig (abbrechen)
  function aiKind(e) {
    const m = String((e && ((e.code || '') + ' ' + (e.message || ''))) || '');
    if (e && 'raw' in e) return 'unreadable';
    // App Check nur kurz nicht erreichbar oder nach einem Fehler gedrosselt: kein endgültiger Fehler
    if (/appCheck\/(fetch-network-error|throttled)/i.test(m)) return 'transient';
    if (/app.?check|attestation|recaptcha|SERVICE_DISABLED|API_DISABLED|has not been used|not been enabled|API_KEY|api key|referer|PERMISSION_DENIED|\b403\b|\b401\b/i.test(m)) return 'fatal';
    if (/\b400\b|INVALID_ARGUMENT|invalid argument|thinking|responseSchema|response_schema|schema/i.test(m)) return 'param';
    if (/\b404\b|not.?found|not supported|unsupported/i.test(m)) return 'model';
    return 'transient'; // 429, 5xx, Überlastung, Netz, Zeitlimit, „Load failed“
  }
  const AI_LOG_KEY = 'einkauf-ki-protokoll';
  function aiLog(entry) {
    try {
      const l = JSON.parse(localStorage.getItem(AI_LOG_KEY) || '[]');
      l.unshift({ at: Date.now(), ...entry }); localStorage.setItem(AI_LOG_KEY, JSON.stringify(l.slice(0, 30)));
    } catch (e) { /* Protokoll ist nur Hilfe */ }
  }
  function aiLogRead() { try { return JSON.parse(localStorage.getItem(AI_LOG_KEY) || '[]'); } catch (e) { return []; } }
  let lastVisible = Date.now(), hiddenSince = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenSince = Date.now(); else { lastVisible = Date.now(); hiddenSince = 0; } });
  const whenVisible = () => document.hidden ? new Promise(r => { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); r(); } }; document.addEventListener('visibilitychange', f); }) : Promise.resolve();
  // Eine KI-Aufgabe ausführen und das Ergebnis als Objekt liefern
  async function aiRun(task, { prompt, images = [], schema = null, json = !!schema }) {
    const t = AI_TASKS[task];
    const models = t.models;
    let last, extras = true, i = 0, resumed = false;
    while (i < models.length && i < 2) {
      await whenVisible();
      // iOS: Anfragen direkt nach dem Zurückkehren in die App schlagen oft fehl → kurz warten
      const since = Date.now() - lastVisible; if (since < 1200) await sleep(1200 - since);
      const model = models[i], t0 = Date.now(); let wasHidden = false;
      const mark = () => { if (document.hidden) wasHidden = true; };
      document.addEventListener('visibilitychange', mark);
      try {
        const text = await sync.fb.ai.call({ model, prompt, images, schema: extras && !t.url ? schema : null, url: !!t.url, thinking: extras ? t.thinking : null, temperature: extras ? t.temperature : undefined, timeout: t.timeout });
        const obj = json ? parseAiJson(text) : text;
        aiLog({ task, model, ms: Date.now() - t0, ok: true });
        return obj;
      } catch (e) {
        last = e; const kind = aiKind(e);
        aiLog({ task, model, ms: Date.now() - t0, ok: false, err: aiErrorDetail(e, true).slice(0, 160) });
        console.warn('KI', task, model, kind, e);
        if (kind === 'fatal') throw e;
        // App war zwischendurch im Hintergrund: Anfrage war verloren, einmal mit demselben Modell neu
        if (wasHidden && kind === 'transient' && !resumed) { resumed = true; continue; }
        if (kind === 'param' && extras) { extras = false; continue; } // ohne Format/Nachdenk-Stufe nochmal
        i++;
        if (i < models.length && i < 2) await sleep(800);
      } finally { document.removeEventListener('visibilitychange', mark); }
    }
    throw last;
  }
  // Schemas (vereinfacht; site.html übersetzt sie für Firebase)
  const S = {
    str: { type: 'string' }, int: { type: 'integer' },
    arr: items => ({ type: 'array', items }),
    obj: (props, optional = []) => ({ type: 'object', props, optional }),
  };
  const RECIPE_SCHEMA = S.obj({
    title: S.str, portions: S.int, time: S.int, tags: S.arr(S.str), ingredients: S.arr(S.str), steps: S.arr(S.str),
    dishPhoto: S.int, dishBox: S.arr(S.int), imageUrl: S.str,
  }, ['portions', 'time', 'tags', 'steps', 'dishPhoto', 'dishBox', 'imageUrl']);
  function aiErrBox() {
    const e = ui.sheet && ui.sheet.err; if (!e) return '';
    return `<div class="aierr"><b>${esc(e.text)}</b>${e.detail ? `<small>${esc(e.detail)}</small>` : ''}</div>`;
  }
  function aiErrorDetail(e, short) {
    const m = String((e && ((e.code ? e.code + ': ' : '') + (e.message || e))) || '') + (e && e.raw ? ' · Antwort begann mit: ' + String(e.raw).slice(0, 80) : '');
    return (short ? m : m + ' · v' + (window.__build || '?')).replace(/https?:\/\/\S+/g, '…').replace(/\s+/g, ' ').trim().slice(0, 400);
  }
  function aiErrorText(e) {
    const m = String((e && ((e.code || '') + ' ' + (e.message || ''))) || '');
    if (/appCheck\/throttled/i.test(m)) return 'Die Sicherheitsprüfung (App Check) ist nach einem Fehler kurz gesperrt – in ein paar Minuten nochmal versuchen.';
    if (/appCheck\/fetch-network-error/i.test(m)) return 'Die Sicherheitsprüfung (App Check) war nicht erreichbar – Verbindung prüfen und nochmal versuchen.';
    if (/app.?check|attestation|recaptcha/i.test(m)) return 'App Check blockiert die Anfrage.';
    if (/SERVICE_DISABLED|API_DISABLED|has not been used|is disabled|not been enabled|api.?not.?enabled/i.test(m)) return 'Eine nötige Google-Schnittstelle ist noch nicht eingeschaltet.';
    if (/API_KEY|api key|referer/i.test(m)) return 'Der Firebase-Schlüssel darf Gemini nicht nutzen.';
    if (/quota|429|exhausted/i.test(m)) return 'KI-Kontingent gerade aufgebraucht – später nochmal versuchen.';
    if (/\b50[0-4]\b|high demand|overloaded|unavailable/i.test(m)) return 'Gemini ist gerade überlastet – in ein paar Minuten nochmal probieren.';
    if (/JSON|nicht lesbar/i.test(m)) return 'Gemini hat eine unvollständige Antwort geschickt – bitte nochmal probieren.';
    if (/kein Rezept/i.test(m)) return 'Konnte darin kein Rezept erkennen.';
    if (/timeout/i.test(m)) return 'Gemini hat zu lange gebraucht – bitte nochmal probieren.';
    if (/fetch|network|offline|Failed to|Load failed/i.test(m)) return 'Verbindung zu Gemini abgebrochen – bitte nochmal probieren.';
    return 'Erkennen hat nicht geklappt: ' + m.slice(0, 140);
  }
  async function aiImport({ text, files }) {
    if (!aiReady()) { showToast('KI gibt es nur in der eigenen Website-Version'); return; }
    const t0 = Date.now();
    ui.sheet = { type: 'aibusy', msg: files ? (files.length > 1 ? `Gemini liest ${files.length} Fotos …` : 'Gemini liest das Foto …') : 'Gemini liest das Rezept …' };
    render(null);
    try {
      let imgs = [], images = [], url = '', prompt;
      if (files) {
        imgs = await Promise.all(files.map(fileToImg));
        images = imgs.map(img => ({ mime: 'image/jpeg', data: shrinkImg(img, 1600, .82).split(',')[1] }));
        prompt = aiPrompt(`Du bekommst ${imgs.length} Foto(s) aus einem Kochbuch, einer Zeitschrift oder Screenshots.`);
      } else {
        const m = text.match(/^https?:\/\/\S+$/);
        if (m) { url = m[0]; prompt = aiPrompt(`Lies das Rezept auf dieser Webseite: ${url}`); }
        else prompt = aiPrompt('Hier ist ein eingefügter Rezepttext:\n-----\n' + text.slice(0, 30000) + '\n-----');
      }
      const res = url
        ? await aiRun('recipeUrl', { prompt, json: true })
        : await aiRun('recipe', { prompt, images, schema: S.obj({ recipes: S.arr(RECIPE_SCHEMA), note: S.str }, ['note']) });
      const list = (res.recipes || []).filter(r => r && (r.title || (r.ingredients || []).length));
      if (!list.length) throw new Error('kein Rezept');
      const drafts = list.map(r => {
        const d = draftFrom(null);
        d.title = String(r.title || '').trim();
        if (r.portions > 0) d.portions = Math.round(r.portions);
        if (r.time > 0) d.time = Math.round(r.time);
        d.tags = [...new Set((r.tags || []).map(t => String(t).trim()).filter(Boolean))].slice(0, 3);
        d.ingredients = (r.ingredients || []).map(x => String(x).trim()).filter(Boolean).join('\n');
        d.steps = (r.steps || []).map(x => String(x).trim()).filter(Boolean).join('\n\n');
        d.source = url;
        const k = parseInt(r.dishPhoto, 10);
        if (k >= 0 && imgs[k]) d.photo = recipePhoto(cropImg(imgs[k], r.dishBox));
        else if (imgs.length) d.photo = recipePhoto(imgs[0]); // kein Gerichtsbild: die Seite selbst als Foto
        d._img = url && /^https:\/\/\S+$/.test(r.imageUrl || '') ? r.imageUrl : '';
        return d;
      });
      for (const d of drafts) { if (d._img) d.photo = await webPhoto(d._img); delete d._img; }
      ui.sheet = null;
      (ui.aiFiles || []).forEach(f => URL.revokeObjectURL(f.url)); ui.aiFiles = [];
      ui.aiQueue = drafts.slice(1);
      openAiDraft(drafts[0]);
      showToast(drafts.length > 1 ? `${drafts.length} Rezepte erkannt – bitte prüfen und speichern` : (res.note ? 'Bitte prüfen: ' + String(res.note).slice(0, 140) : 'Erkannt – bitte kurz prüfen und speichern'));
    } catch (e) {
      console.warn(e);
      const err = { text: aiErrorText(e), detail: aiErrorDetail(e) + ` – nach ${Math.round((Date.now() - t0) / 1000)} s` };
      ui.sheet = text ? { type: 'aitext', text, err } : (ui.aiFiles && ui.aiFiles.length ? { type: 'aiphotos', err } : { type: 'aierr', err });
      render(null);
    }
  }
  async function aiTest() {
    const out = [];
    ui.aiTest = 'teste …'; render(null);
    for (const m of AI_TASKS.test.models) {
      const t0 = Date.now();
      try { const r = await sync.fb.ai.call({ model: m, prompt: 'Antworte nur mit: OK', images: [], timeout: AI_TASKS.test.timeout }); out.push(`${m}: ${String(r).trim().slice(0, 20)} (${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
      catch (e) { out.push(`${m}: FEHLER nach ${((Date.now() - t0) / 1000).toFixed(1)} s – ${aiErrorDetail(e, true)}`); }
      ui.aiTest = out.join(' | '); render(null);
    }
  }
  // Probe: Kann Gemini die Wochenangebote der Märkte lesen? (nur Anzeige, ändert nichts an der Liste)
  const OFFER_PROMPT = urls => `Lies diese Seite(n) eines Supermarkts:\n${urls.join('\n')}\n\n` +
    'Liste alle Lebensmittel- und Drogerie-Angebote, die du dort findest (keine Non-Food-Artikel wie Kleidung oder Werkzeug). ' +
    'Antworte nur mit JSON: {"gueltig": "Zeitraum wie angegeben", "angebote": [{"name": "Produkt mit Menge", "preis": "z. B. 1,99 €"}]}. ' +
    'Wenn du die Seite nicht lesen konntest oder keine Angebote darauf stehen, antworte {"fehler": "kurzer Grund"}. Erfinde nichts.';
  function offerSources() {
    const kw = String(L.isoWeek(L.iso(new Date()))).padStart(2, '0');
    const globus = `https://www.globus.de/faltblatt_online/aktuelle_woche/nst/ressources/pdfs/Faltblatt_KW${kw}_Seite_`;
    return [
      { market: 'ALDI', urls: ['https://www.aldi-sued.de/produkte/wochenangebote/k/1588161426582123'] },
      { market: 'REWE Wachenheim', urls: ['https://www.rewe.de/angebote/wachenheim/840027/rewe-weinstr-95/'] },
      { market: 'Globus Neustadt', urls: [1, 2, 3, 4, 5].map(n => globus + n + '.pdf') },
      { market: 'Wasgau Deidesheim', page: 'https://www.wasgau.de/maerkte/wasgau-frischemarkt-deidesheim/' },
    ];
  }
  async function offerTest() {
    if (!aiReady()) { showToast('KI gibt es nur in der eigenen Website-Version'); return; }
    const out = ui.offerTest = [];
    for (const src of offerSources()) {
      const row = { market: src.market, ok: false, text: 'liest …' }; out.push(row); render(null);
      const t0 = Date.now();
      try {
        let urls = src.urls;
        if (src.page) {
          // Wasgau: Der Prospekt-Link ändert sich jede Woche, also erst auf der Marktseite nachsehen
          const r = await aiRun('offers', { prompt: `Lies diese Seite: ${src.page}\nWie lautet die vollständige Adresse (URL), auf die der Knopf „Zum Prospekt“ verweist? Antworte nur mit JSON: {"url": "…"} oder {"fehler": "kurzer Grund"}.`, json: true });
          const base = r && typeof r.url === 'string' && r.url.match(/^https:\/\/[^\s"]+?\/?$/) ? r.url.replace(/\/?$/, '/') : '';
          if (!base) throw new Error('Prospekt-Link nicht gefunden' + (r && r.fehler ? ': ' + r.fehler : ''));
          urls = [2, 3, 4, 5, 6].map(n => `${base}epaper/pdf/page_${n}.pdf`);
        }
        const r = await aiRun('offers', { prompt: OFFER_PROMPT(urls), json: true });
        const list = r && Array.isArray(r.angebote) ? r.angebote.filter(x => x && x.name) : [];
        const secs = ((Date.now() - t0) / 1000).toFixed(0);
        if (!list.length) row.text = `nichts gelesen (${r && r.fehler ? r.fehler : 'keine Angebote'}) – ${secs} s`;
        else { row.ok = true; row.text = `${list.length} Angebote${r.gueltig ? ', ' + r.gueltig : ''} – z. B. ${list.slice(0, 4).map(x => x.name + (x.preis ? ' ' + x.preis : '')).join('; ')} – ${secs} s`; }
      } catch (e) { row.text = 'Fehler: ' + (aiKind(e) === 'fatal' ? aiErrorText(e) : aiErrorDetail(e, true)); }
      render(null);
    }
  }
  // ---------- Angebote der Woche: holen, mit der Liste abgleichen, anzeigen ----------
  // Logos der Märkte (Wikimedia Commons, werden direkt von dort geladen)
  const LOGOS = {
    aldi: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Aldi_S%C3%BCd_2017_logo.svg',
    lidl: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Lidl_logo.svg',
    rewe: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Logo_REWE.svg',
    globus: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Globus_SB-Warenhaus_logo.svg',
    wasgau: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/WASGAU_Unternehmenslogo_Stand_2022.png/250px-WASGAU_Unternehmenslogo_Stand_2022.png',
    hit: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHAAAAAwCAYAAADJuP4nAAAQLklEQVR42u2bf2yd1XnHP88577V9/TuBgJ2EOAkwikFd21ANhoBEbKNjFOhKokHVghga5WfiqGontZLttpOmVYUkwCoqoFo7tuGwlZYfoltXh00VCAiFopjSQsDBsR1CEv+K7/W97znP/njf65iQ+J5rOWFbONL7R5z7nl/Pr+/3eZ5XOFHH2h7L1nWu9M+m9T9uprrhj8Tr+aDjxIWXFV4dbZocoHtd4YhzdPbW0L0mf6T5jteQE05wqkJXl9Dd7VnbY5uXNV0u6v5CJboC/JuC+VspxE/vv+fysVnn6ew0J01+si4uRtdqrC+P3fvZ5+nsNHR3++N5nOiEEl5np0HEA7pg/RPX+ijzNTH29yW7AJ147/6Ruy6/BdBpQQuA6NGm2/edq8cbNj65zUS81Lzhp9eOdF/5OJ1q6Bb/kQUeC+F1d/v6O3oWRVVN35eo+mriPNiM00LusZFNV1yDqrB1q2FdkCsUOjuF7m7ftP7xYTGmzmPbxu6+7ED633o8jmVPHOF16ckbzm8lqu6VquxFmh+P8d5jTGRU/zJ32RmDbMNy+xVhcayzp4ru2+Pm9Y9dLFHNzWKrsuLyv8w/97HXWXuOpW/rcRGgOTHMrws6uyTW4sNSXXe25sYKiEQIFvV4XI6uLmWoQcrGzx61iZtcV2i+9dE2ouoHUR+hDtSMHu+T/f+PgWt7LN3imjueukSqq9fo5GiMSFXq5rzYKuu9+xoi1wFFAHp6LDsWzRDmNujucogo4ACaOp78PMZuRnWJ2Ay+mPv16GDuucTa1/mPBDhfoz0RhFc924o9/GKtTk16U5W9tmnj07Uq/m/Gvnv5C0eOgd0s7Pj5Ek98qYreaGzmEi3mkagKvBtF5Xq2rivQqQa69SMBztfo26upsb2EjxMUqngkDR+C0cKkN9V1V2k8dVXThidfAX0FZUBgUsXXgVkiImc5nWo3VdkGcTFayKlkG0Xjqd/6fO4LY/dd/fLxRqAnDgpNL7Zp/U+32PqT7vCTo+BdjIigahAhFaqVqBpsBkRKcQ/Uo64IrgjGIJksWpw6CHxfXe6bo5s/N/IRkT/W50wh/4KNT31Fxfy1ZLIn4R0aF8DHJQGm0hJFVFAsxhqxGbARuBj17k2MPOoKhQfHt3z2dzMV5MM52ImWhRHRRV95oqXoo7Wgl6P+4yinSpSxGDttdepjcHFBkT1i5HXBPOdFehv86LMDd6/LHUqfrfXHi/N9JMDpSz/k6hbd2lufr5lcHCGn4LRBFesjphAZkVj2NpimPQN3/2Hu/S65N4Jt/ninzeZbgKIVvN8FdMOcD5yuJRUcTKfTYofNs3XtWrOVdtv+Lv5bz3TH5cxHOzsNrDb07dWSxXWC6fpf4FPmhgmOcwKgZ54yRnq0fQsJaPnAU+E8/xcsUEkxGzDKkjMn8LYwy+8ziDaiMoIdX8bA7rmu9zbLWusoNk0EvJNBdAmDbwrEh8/TS1vNpyi27UeFgH3vJTt0OjtHZ54bYB+LT/No3cSHILQqQBFdQutOmYMG6x5OWSFED3s4r5j87ajuTUluKoPk8uiFKxh8WcFIgDst/e4tWr9Vi1lfQOv8rLYBQNyAMWP4+9oYvFMT61UBv4uWS2owDxRhRZzMLbOs7WsQk8f/epwFnz6XvoKC2UF71MDIfVn4Qh6qtfx+jsVwWURy+IfNHExWc0Q/aMScX0guwcxmyQJiQDxqDfFY6Dq9EAn4fhZfeSr2G0W0QcGY2dfCg0RgFCYAtrPKAPoaJzWAeaQKc0axzDwzsxwChXPocy+yKiPgmxi9dTH2phzUEDjPfLvMGWccjyqwPivg3mLxBXXIxe/iYwGrswdS0cQiogO4f1nOuztL85Rbb/UhC/1qDvUOvEA023o+uXQzgp+A6B6AGnIioP1krmvGnLofXzSQCdi3WgRFviPglO28RVuNp7hhP95Np+LmCiTmONIzyjg64dC/q9gCDdpRhZTUTso8CJgc6iNkM8DWcGXRARZfUINcOIEih9J+s63nGjHi4ZHl7Brqhegc+oq9iVzvzKMqhwDRUedR8FnEjOJ2TlH7k9QbOEvhc02YtnyyH0vYHcz34xoxAvroSob7TWjsS9zZaadHyFXjeCUAGSq4eoyZwv9iKYO/UjDrAqyv9LpDO6oTZQmlH/Yg3lVjNgOyiHYjoGey+DMNSHsO9RKGIH02CW33/R5vTDWwShTEQUecKMGHiTrNZJL/26JJeCo/tqXgRXC3NWCqfCIECRCggGLQu0JR70xlySBXjuNVA5WlESNT6H+0MPBqD5hz6IsBYnRjaKhS0AzYUdx+C/+gYM5je/Edll5cj/n0QTRIeY8R6XP1iJnC9y5l8FeECFBBVoPbxdKFgl4/EWh9gKtDZBz/6lKG/z1Fay5cWeLb6jHVHlwgyhOPkoG7ANppt0nsazmvBrN6Au8lcN/1GHHID5cyuG8H7VESe9zGTGXe4FgIUJIwZu4q3VUIiLECcT/+hmbswgMJeCn7ngeqEMnBlgQEEDGDl82ywVRZXKXKYsbxL7cx9J/JPH0uNegNWUSmUBfgPtWAHccXDOa+ROn6Cm/R+rEq5PKxZD8fVgnO1SEyht/RxtDTqUHEJuRCf8sZ1aC35RL3EWK1vgaxI/i9jqpHX4TM9gQcRLM9b0N18n58QxN2YTHQ+nzCM0WQzQJ+B+0ZATdIS1sEfz5WgSI0YCRGf7KMgTd20J4heXF9bVJfmkqVcPrR8Jj+gTs6fK6jPZqu04AxBrtJwG1LzxOVcWd2DcQDTF5Vj105inchbkhSFFfEf7uN/pEKzhUDvIPcWqGymBHcQAQ9CrKdrAIUMbcswGRDvYaCmUKxyN2A7KXPp3+/tA5jFbXmA8qjjCWotKIEZjVisoEYpGT27xI/mafuRylOcGUFWOJiMdrhkgsNHTYFH2f30/rNFLxoebnjBdoizOkp5A9CjHVIVEDuX8Lg5Iusyqxie7yflU0T5G+cCAQdJYAwhv5yBYPPplknl6TVuHYM/6mDeC15BI8aEFXkVAtdoflRBV+LyCT6Qh7/gKDWIEe1YgfUYFB0eBlDj8/wjDqrAFMu5vtpvagWc/5EAsFD0Zc4oAn75UqJpks0WiUMsWoEdgQ/7ig+oCA7UuK+i9wXm7GL9uOdCdy3QSTCTQOENalHWMzQdmD7kd55m9Y7G7FmFB8Hxke1ibC/vpyhn8+RSujMbNERR0q4VZGOBH2pp4IsvACjScai0kyFVKAorgET7cf90wr2DmtK3F9MMi2358MVoUTcfzfBwieU4fch5tS6zLbEK7E9nXMlK2vHyX89lxwx5G5cHWLG8K88z1CvQqbc/ZTWTH/n5bDfR7NxsZ0sPqsKrpgr+pJjzJcE7ETSD7EFkB20m3Ppi3fT+me12LPGAmM2SRyNJuHeNGn9PsScUgc/M0+7BuJd5K5pxp5yINDKS2DLIJvXgesFWVMGmYfka4/GxWILt9djMqEg4DiPuAETjeCeXsFwX0L2E+JeRDZqoOEnxF3sCP69Jqp+WELeZbCB60nyoHcWUA10S74GMQdwu0fwPSHrhLn9oxD3QVoWGfjieDgEP96k1jiUKCW1O1Li/g5L/iCLXFRBzHb1iCj6gwX0j2xL87Dl8rTn0/LHDZiPHwwHSb4usb77P8Geg5RZZ84CLE1cRG5swjTF4ZmQ405qJ9AXl7J7W2eSNnNJ/tR3VJeAYoAepMQ9X4X/exLl9eVlAR6zUQ4DFCFgy1N4QEG65imjY45E3N+irQbkllAuNnOjlT5zLakksUQ3Ceha2tPa4bKVGeTqCryGa8RIEX7cyp63yxWaew5VST5RDZeOV2DlDUmV5J+X894QYLqPhQBL7sNS+HxzUjYJzd5Dmjqr9LGVu06fRcwIvh/svynIOSzyyX8Vb21I86eEeQ2TQ9Xg7w75/dp0CzG6oRZjNFAIklRJYnBbANk6j64oOkyAXkH6kQ3FCssmClpE91aYmFWBrIGGCtTRZ5Eoj//eMgZyyqoMPBPvYulCcDdMVFDqakDsGPrMcoZfmJndmA2Zv8OSpYKurcDK4wZMNIb7WRt7dpRbZ84CLFXKb2LJmno472Cge1CImzHRGP6hGqY6JomjKWzZDVpUHKLV1PyiGlk1GWDtpVgyih/NoA/poaKxvoN+qQl7UiWIWRJ+e9cM5O3LVEliDzcvxNTuryA959DpCgLzjCeiw4g7Dt8RJX1AGuoeJvFxjP/uIvaNV7J4kuUJE95M4n4A/6PTGN6b8LXtsdJetYsDt+UxwfnTbEKoX1vG4FOlzH75pP7CRkFvmkg8RzBxP4huX8Zg73xb33QMTCvl/m1a2quRPx1Lcn7BRdQC+vQKhl/rTaoKUu7pPaQ4X62kxpYS96KDe0vEPUmbjV7VhD0jtOKuoDWIWPw9qeDKndUKaJbstc2YlqnArJROgy2/SUC3HYN+0pl9Jt4gd9QlGh7qhiSe4R5WJ5qp5VzKGnBv09KeQT5TQZYnbsREI/gnVzL4+kzirvgOl1hfUAytTkDQnloKDwcSatcLkUfvnErOGOIG0yqJ3yVE/zpfxP0DFtg53Xu5qMUg141XWHGfwE9zsUD3IAn/snfUY6LQepqCKaKlmCUl4r6b1gtrMRdMvL9hqSyhBv/gyewfK0fc04am6b6ayXAr97UJ1fneMgZy80XcPyDArrSFwZK5qQnTGErcE7MRMbBJQFcHHCptyffDnHKqQa+rrDlKZBL/XBtD/51Qh4S4F2FjVaAbTloFsWP4ySJyfwhxX32opLaxEkSeEvfRKfxDzCNxP5ILdbtprY3Rmw9WWEQdxfdLysVC3ENXYqVxP+amBZjGShCjTbrENqVps+hc+orvsORMi15RYcU9OoB/9HSGdpXrUT1UUms5rxqzeqIy4h4dwP3jGex5N7QXdk4WKKAx5poF2KX5CtvuKnEPJSHvprUW5ObJwILtIWVxO6eofSy1Pk/yJebt9ZgqDSTupR5V0M0VEOrpvppA4q4lsOVTsMUxbP41CkbRO4qBWfWSexjDj9hDXCyk28wmyiJrm7Gn5cPri+/r0YRVkUD8G1pPNuiXJirrUZUcvnc5Qy8pyLryxN3tpKUtg1baV0MRnlzB0G96Ar8DmbMAB2i5LIucNxHe7xg3YsShDy9meO+2wOC8OulME0XXV6AsPgNmFD+a9mhOW1ktckMTtrkYnmxXAxLNaMkro3Am4Vnmy/XYrK8AGygqkqTnSum3YzYiRb6RSk3K7c4DWSQzgc8JdpNOf2tR9lBWwPXT+idN2E+O4X25AmiqEbIQK3uI72ljaF8vRKvZHifJ9uLt+eRXtty+HehJmGgf7vk2hn6WWtesxF0gfou2ZqHwVweTI9qA+/EnY6K9uN7lDP/XsSDuRxAgBxxaFFA/u1ZqlNzrUB7tWMHAG6GfiW2dvhhxDh036WdZR/vCt2TRNUhhL/EjU9R9WxPE7FcD+yiYU2C/hyUCfrZ9C2g1+Bz6ohBdnypcUKOwxRmF/UBjuXUArQI/jn82Qq5PS0bHfPwPfzgAY2s9u1UAAAAASUVORK5CYII=', // von Marcus geschickt
  };
  const logoFail = new Set();
  // Logo nicht ladbar (z. B. offline): ab dann ohne Logo
  window.__logoFail = img => { logoFail.add(img.dataset.m); document.querySelectorAll(`img.mlogo[data-m="${img.dataset.m}"]`).forEach(i => i.remove()); scheduleRender(); };
  function mLogo(id, cls = '') {
    if (LOGOS[id] && !logoFail.has(id)) return `<img class="mlogo ${cls}" data-m="${id}" src="${LOGOS[id]}" alt="" onerror="__logoFail(this)">`;
    return '';
  }
  // Woher die Angebote kommen (nur Märkte, deren Angebote Gemini lesen kann)
  const OFFER_SOURCES = {
    aldi: () => [['', '?page=2', '?page=3'].map(q => 'https://www.aldi-sued.de/produkte/wochenangebote/k/1588161426582123' + q)],
    rewe: () => {
      const nat = c => 'https://www.rewe.de/angebote/nationale-angebote/' + c + '/';
      return [
        ['https://www.rewe.de/angebote/wachenheim/840027/rewe-weinstr-95/', ...['obst-und-gemuese', 'bedientheke', 'kuehlung'].map(nat)],
        ['schnell-und-einfach', 'tiefkuehl', 'fruehstueck', 'kochen-und-backen'].map(nat),
        ['suesses-und-salziges', 'alkoholfreie-getraenke', 'drogerie', 'haushalt'].map(nat),
      ];
    },
    globus: () => {
      const kw = String(L.isoWeek(L.iso(new Date()))).padStart(2, '0');
      const page = n => `https://www.globus.de/faltblatt_online/aktuelle_woche/nst/ressources/pdfs/Faltblatt_KW${kw}_Seite_${n}.pdf`;
      return [[1, 2, 3, 4, 5, 6, 7, 8].map(page), [9, 10, 11, 12, 13, 14, 15, 16].map(page)];
    },
  };
  const OFFER_KEY = 'einkauf-angebote';
  let offers = (() => { try { return JSON.parse(localStorage.getItem(OFFER_KEY) || 'null'); } catch (e) { return null; } })();
  function offersKeep() { try { localStorage.setItem(OFFER_KEY, JSON.stringify(offers)); } catch (e) { /* nur Zwischenspeicher */ } }
  const offerWeek = () => L.mondayOf(L.iso(new Date()));
  const curOffers = () => offers && offers.week === offerWeek() ? offers : null;
  async function offersSave(o) {
    offers = o; offersKeep();
    if (sync.db && sync.ready) { try { await sync.db.doc('meta/offers').set(JSON.parse(JSON.stringify(offers))); } catch (e) { console.warn('Angebote speichern', e); } }
  }
  // Angebote eines Markts holen (mehrere Anfragen, je bis zu 8 Seiten)
  async function fetchMarketOffers(id) {
    const items = [], seen = new Set(); let gueltig = '', lastErr = '';
    for (const urls of OFFER_SOURCES[id]()) {
      if (items.length || lastErr) await sleep(1500); // nicht zu viele Anfragen auf einmal
      try {
        const r = await aiRun('offers', { prompt: OFFER_PROMPT(urls), json: true });
        if (r && r.gueltig && !gueltig) gueltig = String(r.gueltig);
        for (const x of (r && Array.isArray(r.angebote) ? r.angebote : [])) {
          const n = String(x && x.name || '').trim(); if (!n) continue;
          const k = n.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
          items.push({ n: n.slice(0, 120), p: String(x.preis || '').slice(0, 30) });
        }
        if (r && r.fehler && !items.length) lastErr = String(r.fehler);
      } catch (e) { if (aiKind(e) === 'fatal') throw e; lastErr = aiErrorText(e); }
    }
    return items.length ? { at: Date.now(), gueltig, items: items.slice(0, 400) } : { at: Date.now(), gueltig, items: [], err: lastErr || 'keine Angebote gefunden' };
  }
  // Angebote dieser Woche holen (einmal pro Woche für den ganzen Haushalt); retry: gescheiterte Märkte sofort nochmal
  async function offerLoad(retry) {
    if (!aiReady()) { showToast('KI gibt es nur in der eigenen Website-Version'); return; }
    if (ui.offBusy) return;
    ui.offErr = ''; ui.offDetail = '';
    try {
      // 1. Angebote dieser Woche (einmal pro Woche für den ganzen Haushalt)
      // mit einer eigenen Kopie arbeiten, damit gleichzeitige Änderungen von anderen Geräten nichts überschreiben
      const o = curOffers() ? JSON.parse(JSON.stringify(offers)) : { week: offerWeek(), at: Date.now(), markets: {} };
      const want = state.markets.map(m => m.id).filter(id => OFFER_SOURCES[id]);
      for (const id of want) {
        const have = o.markets[id];
        // schon da – oder erst vor Kurzem vergeblich versucht (dann frühestens nach 6 Stunden nochmal)
        if (have && ((have.items && have.items.length) || (!retry && Date.now() - (have.at || 0) < 6 * 3600e3))) continue;
        ui.offBusy = `Hole Angebote: ${(market(id) || {}).name || id} …`; render(null);
        o.markets[id] = await fetchMarketOffers(id);
        o.at = Date.now();
        await offersSave(o);
      }
    } catch (e) {
      console.warn('Angebote', e);
      ui.offErr = /Keine Angebote lesbar/.test(String(e && e.message)) ? 'Diese Woche konnte Gemini keine Angebote lesen.' : aiErrorText(e);
      ui.offDetail = aiErrorDetail(e, true);
    } finally { ui.offBusy = ''; render(null); }
  }
  const offersShown = () => !state.offersOff && aiReady();
  // kleines „Angebote“ in der Kopfzeile
  function offerHead() {
    if (!offersShown()) return '';
    return `<button class="offhead ${ui.offErr ? 'err' : ''} ${ui.offBusy ? 'busy' : ''}" data-act="offhead" aria-label="Angebote">${ui.offBusy ? 'Angebote …' : 'Angebote'}</button>`;
  }
  const offerOnList = n => openRows().some(r => r.text.trim().toLowerCase().startsWith(n.toLowerCase()));
  // Fenster mit allen Angeboten der Woche: Reiter je Markt, Suche, Antippen setzt auf die Liste
  function renderOffersSheet() {
    const o = curOffers(), sh = ui.sheet;
    const ms = state.markets.filter(m => OFFER_SOURCES[m.id]);
    if (!sh.m || !ms.some(m => m.id === sh.m)) sh.m = (ms.find(m => o && o.markets[m.id] && o.markets[m.id].items.length) || ms[0] || {}).id || '';
    let h = `<div class="scrim" data-act="closeSheet"><div class="sheet offsheet" data-stop><h3>Angebote der Woche</h3>`;
    h += '<div class="offtabs">' + ms.map(m => { const mk = o && o.markets[m.id]; return `<button class="offtab ${sh.m === m.id ? 'on' : ''}" data-offm="${m.id}">${mLogo(m.id) || `<span class="mname">${esc(m.name)}</span>`}<small>${mk ? mk.items.length : '…'}</small></button>`; }).join('') + '</div>';
    h += `<input class="field offq" id="offQ" type="search" placeholder="Suchen, z. B. Kaffee" value="${esc(sh.q || '')}" autocomplete="off">`;
    const mk = o && o.markets[sh.m];
    if (ui.offBusy) h += `<p class="offbusy"><span class="spin"></span>${esc(ui.offBusy)}</p>`;
    if (ui.offErr) h += `<p class="offerr">${esc(ui.offErr)}${ui.offDetail ? `<small>${esc(ui.offDetail)}</small>` : ''}</p>`;
    if (mk && mk.gueltig) h += `<p class="offvalid">${esc((market(sh.m) || {}).name || sh.m)} · ${esc(mk.gueltig)}</p>`;
    const q = (sh.q || '').trim().toLowerCase();
    const items = mk ? mk.items.map((x, i) => ({ ...x, i })).filter(x => !q || x.n.toLowerCase().includes(q)) : [];
    if (items.length) h += '<ul class="offlist">' + items.map(x => `<li><button class="offitem ${offerOnList(x.n) ? 'added' : ''}" data-offi="${sh.m}|${x.i}"><span class="offn">${esc(x.n)}</span>${x.p ? `<span class="offprice">${esc(x.p)}</span>` : ''}<span class="offadd">${offerOnList(x.n) ? '✓' : '+'}</span></button></li>`).join('') + '</ul>';
    else if (mk && !ui.offBusy) h += `<p class="dimt offnone">${q ? 'Nichts gefunden.' : mk.err ? 'Diese Woche nicht lesbar: ' + esc(mk.err) : 'Keine Angebote.'}</p>${mk.err && !q ? '<button class="btn ghost" data-act="offload">Nochmal versuchen</button>' : ''}`;
    const none = state.markets.filter(m => !OFFER_SOURCES[m.id]).map(m => m.name);
    if (none.length) h += `<p class="dimt offnone">Ohne Online-Angebote: ${esc(none.join(', '))}.</p>`;
    return h + '<button class="btn wide" data-act="closeSheet">Fertig</button></div></div>';
  }
  // Angebot auf die Einkaufsliste setzen (ohne das Fenster neu aufzubauen, damit es nicht nach oben springt)
  function offerAdd(btn) {
    const [m, i] = btn.dataset.offi.split('|'); const o = curOffers(); const x = o && o.markets[m] && o.markets[m].items[+i];
    if (!x) return;
    if (offerOnList(x.n)) { showToast('Steht schon auf der Liste'); return; }
    const r = newRowAfter(null);
    r.text = `${x.n} (${(market(m) || {}).name || m}${x.p ? ' ' + x.p : ''})`;
    addHistory(state, x.n);
    save();
    btn.classList.add('added'); const a = btn.querySelector('.offadd'); if (a) a.textContent = '✓';
    showToast('Auf die Liste gesetzt', () => { state.rows = state.rows.filter(y => y.id !== r.id); save(); btn.classList.remove('added'); if (a) a.textContent = '+'; });
  }
  // Ausschnitt [ymin, xmin, ymax, xmax] (0–1000) aus einem Foto schneiden
  function cropImg(img, box) {
    if (!Array.isArray(box) || box.length !== 4) return img;
    let [y0, x0, y1, x1] = box.map(v => Math.max(0, Math.min(1000, +v || 0)) / 1000);
    if (y1 - y0 < .08 || x1 - x0 < .08) return img;
    if (y1 - y0 > .97 && x1 - x0 > .97) return img;
    const c = document.createElement('canvas');
    const sx = x0 * img.width, sy = y0 * img.height, sw = (x1 - x0) * img.width, sh = (y1 - y0) * img.height;
    c.width = Math.round(sw); c.height = Math.round(sh);
    c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  // Foto von einer Webseite: wenn möglich verkleinert speichern, sonst den Link
  function webPhoto(src) {
    const load = cors => new Promise(res => {
      const img = new Image(); if (cors) img.crossOrigin = 'anonymous';
      const to = setTimeout(() => res(null), 8000);
      img.onload = () => { clearTimeout(to); res(img); }; img.onerror = () => { clearTimeout(to); res(null); };
      img.src = src;
    });
    return load(true).then(img => {
      if (img) { try { return recipePhoto(img); } catch (e) { /* fremder Server erlaubt kein Kopieren */ } }
      return load(false).then(i2 => i2 ? src : '');
    });
  }
  // ---------- Unbekannte Artikel per KI einsortieren ----------
  // Was das Wörterbuch nicht kennt („Sonstiges“), fragt die App einmal bei Gemini nach und merkt sich die Antwort.
  let aiCatTimer = 0; const aiCatTried = new Set();
  function aiCatSoon() { clearTimeout(aiCatTimer); aiCatTimer = setTimeout(aiCatRun, 2500); }
  async function aiCatRun() {
    if (!aiReady() || !sync.ready || aiCatRun.busy) return;
    const keys = [...new Set(openRows().filter(r => r.id !== activeId).map(r => L.parseLine(r.text)).filter(p => p.kind === 'item' && p.key && !aiCatTried.has(p.key) && !state.overrides[p.key] && L.categorize(p.key, state.overrides) === 'sonstiges').map(p => p.key))].slice(0, 30);
    if (!keys.length) return;
    keys.forEach(k => aiCatTried.add(k));
    aiCatRun.busy = true;
    const cats = state.categories.map(c => `${c.id}: ${c.name}`).join('\n');
    const prompt = `Ordne Einkaufslisten-Einträge einer deutschen Familie den Supermarkt-Kategorien zu.
Kategorien (id: Name):
${cats}

Einträge:
${keys.join('\n')}

Regeln: jeden Eintrag genau einmal, unverändert als "item". "cat" ist eine id aus der Liste. Tippfehler wohlwollend lesen. Was in keine Kategorie passt oder kein Supermarkt-Artikel ist (z. B. Baumarkt, Apotheke, Erledigungen): "sonstiges".`;
    try {
      const ids = new Set(state.categories.map(c => c.id));
      const res = await aiRun('categorize', { prompt, schema: S.obj({ items: S.arr(S.obj({ item: S.str, cat: { type: 'string', enum: [...ids] } })) }) });
      const map = {}; for (const x of res.items || []) if (x && x.item) map[String(x.item).trim().toLowerCase()] = x.cat;
      let n = 0;
      for (const k of keys) {
        const c = map[k];
        if (ids.has(c) && !state.overrides[k]) { state.overrides[k] = c; if (c !== 'sonstiges') n++; }
      }
      if (n) { save(); scheduleRender(); }
    } catch (e) { console.warn('Einsortieren', e); }
    aiCatRun.busy = false;
  }
  function openAiDraft(d) {
    ui.page = 'redit'; ui.draft = d; render(null);
    document.querySelector('.page')?.scrollTo(0, 0);
  }

  // Bild verkleinern (max. 900 px), damit es in den Speicher passt
  function loadPhoto(file) {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        // klein genug für den gemeinsamen Speicher (ein Rezept höchstens 256 KB)
        let max = 900, q = .78, url = '';
        for (let t = 0; t < 6; t++) {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          url = c.toDataURL('image/jpeg', q);
          if (url.length < 170000) break;
          max = Math.round(max * .82); q = Math.max(.6, q - .05);
        }
        ui.draft.photo = url;
        render(null);
      };
      img.onerror = () => showToast('Bild konnte nicht gelesen werden');
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  // Klicks im Rezeptbereich. true = erledigt
  function recipeClick(t) {
    const tile = t.closest('[data-rid]');
    if (tile) { ui.page = 'recipe'; ui.rid = tile.dataset.rid; ui.rport = null; render(null); document.querySelector('.page')?.scrollTo(0, 0); return true; }
    const rt = t.closest('[data-rtag]');
    if (rt) { ui.rtag = ui.rtag === rt.dataset.rtag ? null : rt.dataset.rtag; render(null); return true; }
    const dt = t.closest('[data-dtag]');
    if (dt) { syncDraft(); const v = dt.dataset.dtag; const d = ui.draft; d.tags = d.tags.includes(v) ? d.tags.filter(x => x !== v) : [...d.tags, v]; render(null); return true; }
    const tl = t.closest('[data-tl]') || (t.closest('[data-ing]') && ui.sheet && ui.sheet.type === 'toList' ? t.closest('[data-ing]') : null);
    if (tl) { const k = +(tl.dataset.tl ?? tl.dataset.ing); ui.sheet.checks[k] = !ui.sheet.checks[k]; render(null); return true; }
    const ad = t.closest('[data-aidel]');
    if (ad) { const [f] = ui.aiFiles.splice(+ad.dataset.aidel, 1); if (f) URL.revokeObjectURL(f.url); render(null); return true; }
    const act = t.closest('[data-act]'); if (!act) return false;
    const a = act.dataset.act;
    const r = recipeById(ui.rid);
    if (a === 'radd') { ui.sheet = { type: 'radd' }; render(null); return true; }
    if (a === 'dwiki') {
      syncDraft(); const d = ui.draft;
      if (!d.title.trim()) { showToast('Erst einen Titel eingeben'); return true; }
      showToast('Suche Foto …');
      wikiPhoto('', d.title.trim()).then(u => { if (ui.draft !== d) return; if (u) { d.photo = u; render(null); showToast('Foto aus Wikipedia übernommen'); } else showToast('Kein passendes Foto gefunden'); });
      return true;
    }
    if (a === 'aitext') { ui.sheet = { type: 'aitext' }; render({ sel: '#aiText', pos: 'end' }); return true; }
    if (a === 'aiphotogo') { aiImport({ files: ui.aiFiles.map(f => f.file) }); return true; }
    if (a === 'aigo') {
      const v = (document.getElementById('aiText')?.value || '').trim();
      if (!v) { showToast('Bitte Text oder Link einfügen'); return true; }
      aiImport({ text: v });
      return true;
    }
    if (a === 'rnew') { ui.sheet = null; ui.aiQueue = null; ui.page = 'redit'; ui.draft = draftFrom(null); render({ sel: '#d_title', pos: 'end' }); return true; }
    if (a === 'rfav' && r) { r.fav = !r.fav; save(); render(null); return true; }
    if (a === 'redit' && r) { ui.page = 'redit'; ui.draft = draftFrom(r); render(null); return true; }
    if (a === 'rdel' && r) {
      r.deletedAt = Date.now(); ui.page = null; save(); render(null);
      showToast(`„${r.title}“ gelöscht`, () => { delete r.deletedAt; save(); render(null); });
      return true;
    }
    if (a === 'rrestore') { const x = recipeById(act.dataset.id); if (x) { delete x.deletedAt; save(); render(null); showToast(`„${x.title}“ wiederhergestellt`); } return true; }
    if (a === 'rtolist' && r) { openToList(r); render(null); return true; }
    if (a === 'dphotodel') { syncDraft(); ui.draft.photo = ''; render(null); return true; }
    if (a === 'rsave') {
      syncDraft();
      const d = ui.draft;
      if (!d.title.trim()) { showToast('Bitte einen Titel eingeben'); document.getElementById('d_title')?.focus(); return true; }
      const data = { title: d.title.trim(), portions: Math.max(1, parseInt(d.portions, 10) || state.defaultPortions), time: parseInt(d.time, 10) || 0, tags: d.tags, ingredients: d.ingredients.trim(), steps: d.steps.trim(), source: d.source.trim(), photo: d.photo };
      let rec = d.id && recipeById(d.id);
      if (rec) { Object.assign(rec, data); delete rec.example; } else { rec = Object.assign({ id: L.uid(), fav: false, createdAt: Date.now() }, data); state.recipes.push(rec); }
      ui.draft = null;
      if (afterRecipeSaved(rec)) { render(null); return true; }
      if (ui.aiQueue && ui.aiQueue.length) { save(); openAiDraft(ui.aiQueue.shift()); showToast(`Gespeichert – jetzt „${ui.draft.title || 'nächstes Rezept'}“`); return true; }
      if (!save()) showToast('Speicher voll – Foto zu groß?');
      ui.page = 'recipe'; ui.rid = rec.id; render(null);
      return true;
    }
    if (a === 'tlgo') {
      const sh = ui.sheet; const rec = recipeById(sh.rid);
      const f = sh.portions / (rec.portions || 1);
      const ings = L.parseIngredients(rec.ingredients).filter((_, i) => sh.checks[i]);
      const added = ings.map(i => ({ id: L.uid(), text: L.listText(i, f), done: false }));
      // als manuelle Einträge; aus „abgeschlossen“ werden vorhandene gleichen Namens entfernt, damit nichts doppelt steht
      state.rows.splice(newIndex(), 0, ...added);
      added.forEach(x => addHistory(state, x.text));
      ui.sheet = null; save(); render(null);
      showToast(`${added.length} ${added.length === 1 ? 'Zutat' : 'Zutaten'} auf der Liste`, () => {
        const ids = new Set(added.map(x => x.id)); state.rows = state.rows.filter(x => !ids.has(x.id)); save(); render(null);
      });
      return true;
    }
    return false;
  }

  function syncDraft() {
    const d = ui.draft; if (!d) return;
    for (const k of ['title', 'portions', 'time', 'ingredients', 'steps', 'source']) { const el = document.getElementById('d_' + k); if (el) d[k] = el.value; }
  }

  function recipeInput(inp) {
    if (inp.id === 'rq') { ui.rq = inp.value; render(); return true; }
    if (inp.id === 'offQ' && ui.sheet && ui.sheet.type === 'offers') { ui.sheet.q = inp.value; render(); return true; }
    if (inp.id === 'rport') { const v = parseInt(inp.value, 10); if (v > 0) { ui.rport = v; const pos = inp.value; render(); const el = document.getElementById('rport'); if (el) { el.focus(); el.value = pos; } } return true; }
    if (inp.id === 'tlport') { const v = parseInt(inp.value, 10); if (v > 0) { ui.sheet.portions = v; const pos = inp.value; render(); const el = document.getElementById('tlport'); if (el) { el.focus(); el.value = pos; } } return true; }
    if (inp.id && inp.id.startsWith('d_') && inp.id !== 'd_photo' && inp.id !== 'd_newtag') { syncDraft(); return true; }
    return false;
  }

  // ================= Plan und Kopplung an die Liste =================
  function migrateC() {
  if (!state.plan) state.plan = [];
  if (!state.slots) state.slots = { wd: ['abend'], we: ['mittag', 'abend'] };
  }
  migrateC();
  const SLOT_NAME = { mittag: 'Mittag', abend: 'Abend' };
  const today = () => L.iso(new Date());
  const entryById = id => state.plan.find(e => e.id === id);
  const entryAt = (date, slot) => state.plan.find(e => e.date === date && e.slot === slot);
  function slotsFor(date) {
    const conf = L.weekday(date) < 5 ? state.slots.wd : state.slots.we;
    const used = state.plan.filter(e => e.date === date).map(e => e.slot);
    return ['mittag', 'abend'].filter(s => conf.includes(s) || used.includes(s));
  }
  const dayLabel = date => {
    const mon = L.mondayOf(today());
    return date >= mon && date < L.addDays(mon, 14) ? L.DAYS[L.weekday(date)] : L.shortDate(date);
  };
  const slotTitle = (date, slot) => `${L.DAYS[L.weekday(date)]} ${L.shortDate(date)} · ${SLOT_NAME[slot]}`;
  const itemIngs = it => L.parseIngredients(it.snap);
  const itemFactor = (e, it) => e.portions / (it.portions || 1);
  function lastCooked(rid) {
    const t = today();
    return state.plan.filter(e => e.date < t && e.items.some(i => i.rid === rid)).map(e => e.date).sort().pop() || null;
  }

  // ---- Anteile auf der Liste ----
  const shareValid = sh => { const e = entryById(sh.eid); const it = e && e.items.find(i => i.id === sh.iid); return e && it ? { e, it } : null; };
  function recomputeRow(row) {
    const parts = row.shares.map(sh => { const { e, it } = shareValid(sh); return { ing: itemIngs(it)[sh.k], factor: itemFactor(e, it) }; }).filter(p => p.ing);
    let name = parts[0] ? parts[0].ing.name : row.text;
    let manualAmt = '';
    if (row.manual != null) {
      const m = row.manual.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
      name = m ? m[1] : row.manual; manualAmt = m ? m[2] : '';
    }
    const amt = [manualAmt, L.sumAmounts(parts)].filter(Boolean).join(' + ');
    row.text = amt ? `${name} (${amt})` : name;
    row.auto = row.text;
  }
  // Alle offenen Zeilen mit Plan-Anteilen neu berechnen; Zeilen ohne Anteile: Handeinträge zurück auf ihren Text, reine Plan-Zeilen weg
  function recomputeAll() {
    state.rows = state.rows.filter(r => {
      if (r.done || !r.shares) return true;
      r.shares = r.shares.filter(shareValid);
      if (r.shares.length) { recomputeRow(r); return true; }
      if (r.manual != null) { r.text = r.manual; delete r.manual; delete r.shares; delete r.auto; return true; }
      return false;
    });
  }
  function addItemToList(e, it, checks) {
    const ings = itemIngs(it);
    it.skip = [];
    ings.forEach((ing, k) => {
      if (!checks[k]) { it.skip.push(k); return; }
      let row = openRows().find(r => L.parseLine(r.text).key === ing.key && ing.key);
      const sh = { eid: e.id, iid: it.id, k };
      if (row) {
        if (!row.shares || !row.shares.length) { row.manual = row.text; row.shares = []; }
        row.shares.push(sh);
      } else {
        row = { id: L.uid(), text: ing.name, done: false, shares: [sh] };
        state.rows.splice(newIndex(), 0, row);
      }
    });
    recomputeAll();
  }
  function stripShares(pred) {
    for (const r of state.rows) if (!r.done && r.shares) r.shares = r.shares.filter(sh => !pred(sh));
    recomputeAll();
  }
  const shareCurrent = sh => { const v = shareValid(sh); return v && v.e.date >= today() ? v : null; };
  // Abgehakten Eintrag wieder auf die Liste geholt: Für vergangene oder gelöschte Mahlzeiten wird nicht mehr eingekauft
  function dropOldShares(r) {
    if (!r.shares) return;
    const keep = r.shares.filter(shareCurrent);
    if (keep.length === r.shares.length) return;
    r.shares = keep;
    if (keep.length) recomputeRow(r); else { delete r.shares; delete r.manual; delete r.auto; }
  }
  // Hinweis unter dem Eintrag, nur für Mahlzeiten ab heute. Vergangene bleiben verknüpft, damit Verschieben im Plan weiter wirkt
  function rowLabel(r) {
    if (!r.shares || !r.shares.length) return '';
    const labels = [...new Set(r.shares.map(shareCurrent).filter(Boolean).map(v => `${v.it.title} · ${dayLabel(v.e.date)}`))];
    if (!labels.length) return '';
    return (r.manual != null ? '+ ' : '') + labels.join(', ');
  }

  // ---- Planeinträge ----
  function defaultChecks(ings, forPlan) {
    return ings.map(i => !(i.optional || isAlways(i) || (!forPlan && onList(i.key))));
  }
  function planRecipe({ date, slot, addTo, rid, portions, checks }) {
    const r = recipeById(rid); if (!r) return null;
    let e = addTo ? entryById(addTo) : entryAt(date, slot);
    if (!e) { e = { id: L.uid(), date, slot, items: [], text: '', portions: portions || state.defaultPortions }; state.plan.push(e); }
    const it = { id: L.uid(), rid: r.id, title: r.title, snap: r.ingredients, portions: r.portions || 1, skip: [] };
    e.items.push(it);
    addItemToList(e, it, checks || defaultChecks(L.parseIngredients(r.ingredients), true));
    return e;
  }
  function snapshot() { return JSON.stringify({ rows: state.rows, plan: state.plan }); }
  function restore(snap) { const s = JSON.parse(snap); state.rows = s.rows; state.plan = s.plan; save(); render(null); }
  function removeItem(e, iid, keepEmpty) {
    e.items = e.items.filter(i => i.id !== iid);
    stripShares(sh => sh.eid === e.id && sh.iid === iid);
    if (!keepEmpty && !e.items.length && !e.text) state.plan = state.plan.filter(x => x !== e);
  }
  function removeEntry(e) {
    stripShares(sh => sh.eid === e.id);
    state.plan = state.plan.filter(x => x !== e);
  }
  // Freitext eines Eintrags in einer Zeile (im Feld darf er mehrzeilig sein)
  const entryText = e => (e.text || '').split('\n').map(x => x.trim()).filter(Boolean).join(', ');
  // Alles, was es zu dieser Mahlzeit gibt: Rezepte zuerst, dann der Freitext
  const entryParts = e => [...e.items.map(i => i.title), entryText(e)].filter(Boolean);
  function combos(e) {
    const have = new Set(e.items.map(i => i.rid));
    const count = new Map();
    for (const x of state.plan) {
      if (x === e || !x.items.some(i => have.has(i.rid))) continue;
      for (const i of x.items) if (!have.has(i.rid) && recipeById(i.rid) && !recipeById(i.rid).deletedAt) count.set(i.rid, (count.get(i.rid) || 0) + 1);
    }
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([rid]) => recipeById(rid));
  }

  // ---- Darstellung ----
  const thumb = (rid, title, cls = 'pthumb') => {
    const r = recipeById(rid);
    return r && r.photo ? `<img class="${cls}" src="${r.photo}" alt="" loading="lazy">` : `<span class="${cls}" style="background:${tileColor(title)}">${esc((title || '?')[0])}</span>`;
  };
  // Kochdauer eines Slots: das längste Rezept darin (Beilagen laufen nebenher)
  function entryDuration(e) { return Math.max(0, ...e.items.map(it => (recipeById(it.rid) || {}).time || 0)); }
  function fmtDur(min) {
    if (min < 60) return `${min} Min`;
    const q = Math.round(min / 15) / 4, h = Math.floor(q), f = q - h;
    return `${h || ''}${f === .25 ? '¼' : f === .5 ? '½' : f === .75 ? '¾' : ''} Std`;
  }
  function renderPlan() {
    const mon = ui.week || L.mondayOf(today());
    const sun = L.addDays(mon, 6);
    // KW direkt in der Titelzeile: spart eine ganze Zeile
    let h = `<header class="top wrap"><h1>Plan</h1>${aiReady() ? `<button class="icon-btn" data-act="pfill" aria-label="Woche füllen">${ICON.spark}</button>` : ''}<div class="weekbar"><button class="icon-btn" data-act="pprev" aria-label="Woche davor">${ICON.back}</button><button class="wk" data-act="pnow">KW ${L.isoWeek(mon)} · ${L.shortDate(mon)}–${L.shortDate(sun)}</button><button class="icon-btn flip" data-act="pnext" aria-label="Woche danach">${ICON.back}</button></div></header><main class="wrap">`;
    h += `<ul class="days">`;
    for (let i = 0; i < 7; i++) {
      const d = L.addDays(mon, i);
      const slots = slotsFor(d);
      const cls = [d === today() ? 'today' : d < today() ? 'past' : '', i >= 5 ? 'we' : 'wd'].join(' ');
      const missing = ['mittag', 'abend'].filter(s => !slots.includes(s));
      const addLinks = missing.length && d >= today() ? missing.map(s => `<button class="addslot" data-pslot="${d}|${s}">+ ${SLOT_NAME[s]}</button>`).join('') : '';
      h += `<li class="day ${cls}"><div class="dname"><b>${L.DAYS[i]}</b><span>${L.shortDate(d)}</span>${addLinks}</div><div class="dslots">`;
      for (const s of slots) {
        const e = entryAt(d, s);
        h += `<div class="slot">${slots.length > 1 ? `<span class="sname">${SLOT_NAME[s]}</span>` : ''}`;
        if (!e) h += `<button class="pempty" data-pslot="${d}|${s}" aria-label="${slotTitle(d, s)} planen">${ICON.plus}</button>`;
        else if (!e.items.length) h += `<button class="pcard free" data-pe="${e.id}"><span class="pt"><i>${esc(entryText(e))}</i></span></button>`;
        else {
          const main = e.items[0], rest = entryParts(e).slice(1);
          h += `<button class="pcard" data-pe="${e.id}">${thumb(main.rid, main.title)}<span class="pt"><span class="pm">${esc(main.title)}</span>${rest.length ? `<span class="ps">+ ${esc(rest.join(', '))}</span>` : ''}</span><span class="pmeta">${(() => { const t = entryDuration(e); return t ? `<span class="pdur ${t >= 90 ? 'long' : ''}">${fmtDur(t)}</span>` : ''; })()}${e.portions !== state.defaultPortions ? `<span class="pp">×${e.portions}</span>` : ''}</span></button>`;
        }
        h += '</div>';
      }
      h += '</div></li>';
    }
    return h + '</ul></main>';
  }

  // ---------- Woche füllen (KI) ----------
  function freeSlots() {
    const mon = ui.week || L.mondayOf(today());
    const out = [];
    for (let i = 0; i < 7; i++) {
      const d = L.addDays(mon, i);
      if (d < today()) continue;
      for (const s of slotsFor(d)) if (!entryAt(d, s)) out.push({ date: d, slot: s });
    }
    return out;
  }
  function openFill(slots, single) {
    if (!slots.length) { showToast('In dieser Woche ist schon alles geplant'); return; }
    ui.sheet = { type: 'fill', slots, single, wish: ui.fillWish || '', step: single ? 'busy' : 'ask', props: null, err: null };
    render(null);
    if (single) fillRun();
  }
  function syncFill() {
    const sh = ui.sheet; const w = document.getElementById('fillWish');
    if (w) { sh.wish = w.value; ui.fillWish = w.value; }
  }
  const slotLabel = x => L.DAYS[L.weekday(x.date)] + (slotsFor(x.date).length > 1 ? ' ' + SLOT_NAME[x.slot] : '');
  function renderFill() {
    const sh = ui.sheet;
    const n = sh.slots.length;
    let h = '';
    if (sh.step === 'busy') h = `<h3>Einen Moment</h3><p class="aibusy"><span class="spin"></span>${esc(sh.busyMsg || `Gemini plant ${n === 1 ? slotTitle(sh.slots[0].date, sh.slots[0].slot) : n + ' Mahlzeiten'} …`)}</p>`;
    else if (sh.step === 'ask') {
      h = `<h3>Woche füllen · ${n} ${n === 1 ? 'Mahlzeit' : 'Mahlzeiten'} frei</h3><div class="form" style="padding:0 22px">`;
      h += `<p class="sheetnote" style="padding:0;margin:4px 0 10px">${esc(sh.slots.map(slotLabel).join(', '))} · für ${state.defaultPortions} Personen</p>`;
      h += `<textarea class="field" id="fillWish" rows="2" placeholder="Wünsche (optional), z. B. einmal Fisch, Freitag Pizza, Samstag Gäste">${esc(sh.wish)}</textarea>`;
      h += aiErrBox() + `<button class="btn wide" data-act="fillgo">Vorschlagen</button></div>`;
    } else {
      const on = sh.props.filter(p => p.on).length;
      const neu = sh.props.filter(p => p.on && !p.rid).length;
      h = `<h3>${sh.single ? 'Vorschlag' : 'Vorschlag für die Woche'}</h3><ul class="rows fillrows">`;
      sh.props.forEach((p, i) => {
        const title = p.rid ? recipeById(p.rid).title : p.title;
        h += `<li class="row ${p.on ? '' : 'unsel'}" data-fillrow="${i}"><span class="handle off"></span><button class="cb"><span class="box">${p.on ? ICON.check : ''}</span></button><span class="tl-txt"><small class="fillwhen">${esc(slotTitle(p.date, p.slot))}${p.time ? ' · ' + fmtDur(p.time) : ''}</small><span>${esc(title)}${p.rid ? '' : ' <span class="newtag">neu</span>'}</span>${p.reason ? `<small class="fillwhy">${esc(p.reason)}</small>` : ''}</span></li>`;
      });
      h += `</ul><div class="form" style="padding:6px 22px 0">${aiErrBox()}<button class="btn wide" data-act="filldo" ${on ? '' : 'disabled'}>${on} ${on === 1 ? 'Mahlzeit' : 'Mahlzeiten'} einplanen</button>`;
      if (neu) h += `<p class="sheetnote" style="padding:0;margin:6px 0 0">Für ${neu === 1 ? 'das neue Gericht schreibt' : `die ${neu} neuen Gerichte schreibt`} Gemini beim Einplanen das Rezept.</p>`;
      h += `<button class="btn ghost wide" data-act="${sh.single ? 'pki' : 'fillback'}" style="margin-top:8px">Andere Vorschläge</button></div>`;
    }
    return `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop>${h}</div></div>`;
  }
  // Kurz und einfach: Tag, Werktag/Wochenende, Personen, Wünsche – vorhandene oder neue Gerichte
  function fillPrompt(sh) {
    const t = today();
    const recent = new Set();
    for (const e of state.plan) {
      const d = (L.fromIso(t) - L.fromIso(e.date)) / 864e5;
      if (d <= 14 && d >= -10) for (const i of e.items) recent.add(i.title || recipeById(i.rid)?.title);
    }
    const recs = liveRecipes().filter(r => !(r.tags || []).includes('Beilage'))
      .map(r => `${r.id}: ${r.title}${r.time ? ` (${r.time} Min)` : ''}${r.fav ? ' ★' : ''}`).join('\n');
    const slots = sh.slots.map(x => {
      const we = L.weekday(x.date) >= 5;
      return `- ${x.date}|${x.slot}: ${L.DAYS[L.weekday(x.date)]} ${SLOT_NAME[x.slot]} – ${we ? 'Wochenende, darf aufwendiger sein' : 'Werktag, schnell (höchstens ca. 30–40 Min)'}`;
    }).join('\n');
    return `Schlage für eine Familie (${state.defaultPortions} Personen, mit Kindern) für jede Mahlzeit ein Gericht vor.

Mahlzeiten:
${slots}
${sh.wish ? `\nWünsche (haben Vorrang): ${sh.wish}\n` : ''}
Eigene Rezepte der Familie (id: Titel, ★ = Favorit):
${recs || '(noch keine)'}

Kürzlich gegessen oder schon geplant (nicht wiederholen): ${[...recent].filter(Boolean).join(', ') || '–'}

Regeln:
- Ungefähr die Hälfte gern aus den eigenen Rezepten (dann "rid" = deren id, "title" = deren Titel), sonst neue, alltagstaugliche Gerichte (dann "rid" leer lassen, "title" = Name des Gerichts).
- Abwechslung: nicht zweimal hintereinander dasselbe (z. B. Pasta, Fleisch, Suppe), kein Gericht zweimal.
- "time": geschätzte Gesamtzeit in Minuten. "reason": höchstens 5 Wörter, z. B. „schnell und kindertauglich“.`;
  }
  async function fillRun() {
    const sh = ui.sheet;
    sh.step = 'busy'; sh.busyMsg = ''; sh.err = null; render(null);
    const t0 = Date.now();
    try {
      const keys = sh.slots.map(x => x.date + '|' + x.slot);
      const schema = S.obj({ plan: S.arr(S.obj({ slot: { type: 'string', enum: keys }, rid: S.str, title: S.str, time: S.int, reason: S.str }, ['rid', 'time', 'reason'])) });
      const res = await aiRun('plan', { prompt: fillPrompt(sh), schema });
      if (ui.sheet !== sh) return;
      const want = new Set(keys);
      const mon = L.mondayOf(sh.slots[0].date);
      const used = new Set(state.plan.filter(e => e.date >= mon && e.date <= L.addDays(mon, 6)).flatMap(e => e.items.map(i => i.rid)));
      const usedTitles = new Set();
      const props = [];
      for (const p of res.plan || []) {
        const key = String(p.slot || ''); if (!want.has(key)) continue;
        let r = p.rid ? recipeById(String(p.rid).trim()) : null;
        if (r && r.deletedAt) r = null;
        const title = String((r && r.title) || p.title || '').trim(); if (!title) continue;
        if (!r) { // neues Gericht – gibt es den Titel schon in der Sammlung?
          const same = liveRecipes().find(x => x.title.trim().toLowerCase() === title.toLowerCase());
          if (same) r = same;
        }
        if (r && used.has(r.id) && !sh.single) continue;
        if (usedTitles.has(title.toLowerCase())) continue;
        want.delete(key); usedTitles.add(title.toLowerCase()); if (r) used.add(r.id);
        const [date, slot] = key.split('|');
        props.push({ date, slot, rid: r ? r.id : '', title, time: (r && r.time) || (p.time > 0 ? Math.round(p.time) : 0), reason: String(p.reason || '').slice(0, 60), on: true });
      }
      if (!props.length) throw new Error('kein Rezept');
      props.sort((a, b) => (a.date + (a.slot === 'abend' ? 1 : 0)).localeCompare(b.date + (b.slot === 'abend' ? 1 : 0)));
      sh.props = props; sh.step = 'show'; render(null);
    } catch (e) {
      console.warn(e);
      if (ui.sheet !== sh) return;
      sh.step = 'ask'; sh.err = { text: /kein Rezept/.test(String(e && e.message)) ? 'Gemini hat keinen passenden Vorschlag gefunden.' : aiErrorText(e), detail: aiErrorDetail(e) + ` – nach ${Math.round((Date.now() - t0) / 1000)} s` };
      if (sh.single) { ui.sheet = { type: 'aierr', err: sh.err }; }
      render(null);
    }
  }
  // Rezept für ein neues Gericht schreiben lassen
  async function dishRecipe(title, time) {
    const prompt = `Schreibe ein alltagstaugliches, familienfreundliches Rezept für „${title}“ für ${state.defaultPortions} Personen${time ? ` (etwa ${time} Minuten)` : ''}.
Regeln:
- "ingredients": eine Zutat pro Eintrag im Format „Menge Einheit Name“, z. B. „500 g Hackfleisch“, „2 EL Olivenöl“, „1 Zwiebel“, „Salz“. Erlaubte Einheiten: ${UNIT_HINT}. Optionales mit „ (optional)“ am Ende.
- "steps": knappe Arbeitsschritte ohne Nummerierung. "time": Gesamtzeit in Minuten. "tags": 1–3 kurze Tags auf Deutsch, vorhandene bevorzugen: ${allTags().join(', ') || '–'}.
- Alles auf Deutsch, "title" = „${title}“.`;
    const r = await aiRun('dish', { prompt, schema: S.obj({ title: S.str, time: S.int, tags: S.arr(S.str), ingredients: S.arr(S.str), steps: S.arr(S.str) }, ['time', 'tags']) });
    const ings = (r.ingredients || []).map(x => String(x).trim()).filter(Boolean);
    if (!ings.length) throw new Error('kein Rezept');
    return {
      id: L.uid(), fav: false, createdAt: Date.now(), title, portions: state.defaultPortions,
      time: r.time > 0 ? Math.round(r.time) : (time || 0),
      tags: [...new Set((r.tags || []).map(t => String(t).trim()).filter(Boolean))].slice(0, 3),
      ingredients: ings.join('\n'), steps: (r.steps || []).map(x => String(x).trim()).filter(Boolean).join('\n\n'),
      source: 'Gemini', photo: '',
    };
  }
  async function fillApply() {
    const sh = ui.sheet;
    const chosen = sh.props.filter(p => p.on && !entryAt(p.date, p.slot));
    const fresh = chosen.filter(p => !p.rid);
    const failed = [];
    if (fresh.length) {
      sh.step = 'busy'; sh.busyMsg = fresh.length === 1 ? `Gemini schreibt das Rezept für „${fresh[0].title}“ …` : `Gemini schreibt ${fresh.length} neue Rezepte …`; sh.err = null; render(null);
      const results = await Promise.allSettled(fresh.map(p => dishRecipe(p.title, p.time)));
      if (ui.sheet !== sh) return;
      results.forEach((res, i) => {
        if (res.status === 'fulfilled') { state.recipes.push(res.value); fresh[i].rid = res.value.id; fresh[i].created = true; }
        else { failed.push(fresh[i]); console.warn('Rezept', fresh[i].title, res.reason); }
      });
      if (failed.length === fresh.length && failed.length === chosen.length) {
        sh.step = 'show'; sh.err = { text: aiErrorText(results[0].reason), detail: aiErrorDetail(results[0].reason) };
        render(null); return;
      }
    }
    const snap = snapshot();
    let n = 0;
    for (const p of chosen) {
      if (!p.rid) continue;
      if (planRecipe({ date: p.date, slot: p.slot, rid: p.rid, portions: state.defaultPortions })) n++;
    }
    ui.sheet = null; save(); render(null);
    const created = chosen.filter(p => p.created);
    created.forEach(p => { const r = recipeById(p.rid); if (r) wikiPhoto('', r.title).then(u => { if (u && !r.photo) { r.photo = u; save(); scheduleRender(); } }); });
    let msg = `${n} ${n === 1 ? 'Mahlzeit' : 'Mahlzeiten'} eingeplant · Zutaten auf der Liste`;
    if (created.length) msg += ` · ${created.length} neue${created.length === 1 ? 's Rezept' : ' Rezepte'}`;
    if (failed.length) msg += ` · ${failed.map(p => p.title).join(', ')} hat nicht geklappt`;
    showToast(msg, () => { restore(snap); for (const p of created) { const r = recipeById(p.rid); if (r) r.deletedAt = Date.now(); } save(); render(null); });
  }

  function pickList(sh) {
    const q = (sh.q || '').trim().toLowerCase();
    let list = liveRecipes();
    if (sh.tab === 'fav') list = list.filter(r => r.fav);
    if (q) list = list.filter(r => (r.title + ' ' + (r.tags || []).join(' ') + ' ' + r.ingredients).toLowerCase().includes(q));
    if (sh.tab === 'long') list.sort((a, b) => (lastCooked(a.id) || '').localeCompare(lastCooked(b.id) || '') || a.title.localeCompare(b.title, 'de'));
    else list.sort((a, b) => (b.fav - a.fav) || a.title.localeCompare(b.title, 'de'));
    return list;
  }
  function renderPlanSheets() {
    const sh = ui.sheet;
    const open = inner => `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
    if (sh.type === 'pick') {
      const target = sh.addTo ? entryById(sh.addTo) : null;
      let h = `<h3>${target ? (sh.swap ? 'Ersetzen in ' : 'Dazu für ') + slotTitle(target.date, target.slot) : slotTitle(sh.date, sh.slot)}</h3>`;
      h += `<input id="pq" class="field" type="search" placeholder="Rezept suchen oder Freitext" value="${esc(sh.q || '')}" autocomplete="off">`;
      h += '<div class="chips">' + [['fav', '★ Favoriten'], ['long', 'Lange nicht gekocht'], ['all', 'Alle']].map(([v, l]) => `<button class="fchip ${sh.tab === v ? 'on' : ''}" data-ptab="${v}">${l}</button>`).join('') + (aiReady() && !target ? `<button class="fchip" data-act="pki">✨ Vorschlag</button>` : '') + '</div>';
      const q = (sh.q || '').trim();
      const list = pickList(sh);
      if (q && !list.some(r => r.title.toLowerCase() === q.toLowerCase())) {
        if (!sh.swap) h += `<button class="opt" data-act="pfree">${ICON.pen}<span>„${esc(q)}“ als Freitext${target ? ' dazu' : ''} <small>ohne Zutaten, z. B. Reste</small></span></button>`;
        h += `<button class="opt" data-act="pnewrec">${ICON.plus}<span>„${esc(q)}“ als neues Rezept anlegen</span></button>`;
      }
      h += list.map(r => { const lc = lastCooked(r.id); return `<button class="opt" data-prid="${r.id}">${thumb(r.id, r.title, 'pthumb sm')}<span>${r.fav ? '★ ' : ''}${esc(r.title)}${lc ? `<small> · zuletzt ${L.shortDate(lc)}</small>` : ''}</span></button>`; }).join('');
      if (!list.length && !q) h += '<p class="sheetnote">Keine Rezepte in dieser Auswahl.</p>';
      return open(h);
    }
    if (sh.type === 'plan') {
      const r = recipeById(sh.rid); if (!r) return '';
      const target = sh.addTo ? entryById(sh.addTo) : null;
      const f = sh.portions / (r.portions || 1);
      const ings = L.parseIngredients(r.ingredients);
      const n = sh.checks.filter(Boolean).length;
      let h = `<h3>${esc(r.title)} → ${target ? slotTitle(target.date, target.slot) : slotTitle(sh.date, sh.slot)}</h3>`;
      h += target ? `<p class="sheetnote">Portionen wie im Slot: ${target.portions}</p>` : `<div class="portions"><label for="plport">Portionen</label><input id="plport" class="field num" type="number" inputmode="numeric" min="1" value="${sh.portions}"></div>`;
      if (ings.length) {
        h += '<p class="sheetnote">Angehakte Zutaten kommen auf die Liste.</p><ul class="rows">';
        ings.forEach((i, k) => {
          const hint = i.optional ? 'optional' : pantryHint(i) ? pantryHint(i) : onList(i.key) ? 'kommt dazu' : '';
          h += `<li class="row ${sh.checks[k] ? '' : 'unsel'}" data-pck="${k}"><span class="handle off"></span><button class="cb"><span class="box">${sh.checks[k] ? ICON.check : ''}</span></button><span class="tl-txt">${esc(L.listText(i, f))}${hint ? `<span class="itag">${hint}</span>` : ''}</span></li>`;
        });
        h += '</ul>';
      }
      h += `<button class="btn wide" data-act="pgo">Einplanen${n ? ` · ${n} auf die Liste` : ''}</button>`;
      return open(h);
    }
    if (sh.type === 'entry') {
      const e = entryById(sh.eid); if (!e) return '';
      let h = `<h3>${slotTitle(e.date, e.slot)}</h3>`;
      if (e.items.length) {
        h += `<div class="portions"><label for="eport">Portionen</label><input id="eport" class="field num" type="number" inputmode="numeric" min="1" value="${e.portions}"></div>`;
        h += e.items.map(it => `<div class="eitem">${thumb(it.rid, it.title, 'pthumb sm')}<button class="ename" data-openrid="${it.rid}" data-port="${e.portions}">${esc(it.title)}</button><button class="icon-btn" data-swap="${it.id}" aria-label="Anderes Rezept">${ICON.swap}</button><button class="icon-btn" data-rmitem="${it.id}" aria-label="Entfernen">${ICON.x}</button></div>`).join('');
        const c = combos(e);
        if (c.length) h += `<p class="sheetnote">Zuletzt dazu:</p><div class="chips wrapc pad">${c.map(r => `<button class="fchip" data-combo="${r.id}">+ ${esc(r.title)}</button>`).join('')}</div>`;
      }
      h += `<textarea id="etext" class="field" rows="2" aria-label="Freitext" placeholder="Noch etwas dazu, z. B. Feldsalat">${esc(e.text || '')}</textarea>`;
      h += `<button class="btn wide" data-act="closeSheet">Fertig</button>`;
      h += `<button class="opt" data-act="padd">${ICON.plus}<span>Rezept oder Beilage dazu</span></button>`;
      if (!e.items.length) h += `<button class="opt" data-act="pconv">${ICON.tabRez}<span>Als Rezept anlegen</span></button>`;
      h += `<button class="opt" data-act="pmove">${ICON.move}<span>Verschieben oder tauschen</span></button><button class="opt danger" data-act="prm">${ICON.trash}<span>Aus dem Plan nehmen</span></button>`;
      return open(h);
    }
    if (sh.type === 'move' || sh.type === 'when') {
      const e = sh.type === 'move' ? entryById(sh.eid) : null;
      const start = sh.type === 'move' ? L.mondayOf(today()) : today();
      let h = `<h3>${sh.type === 'move' ? 'Wohin verschieben?' : 'Wann gibt es ' + esc((recipeById(sh.rid) || {}).title || '') + '?'}</h3>`;
      for (let i = 0; i < 14; i++) {
        const d = L.addDays(start, i);
        if (d < today() && sh.type === 'when') continue;
        for (const s of ['mittag', 'abend']) {
          if (!slotsFor(d).includes(s)) continue;
          const x = entryAt(d, s);
          if (e && x === e) continue;
          const what = !x ? 'frei' : entryParts(x).join(' + ');
          const hint = !x ? '' : sh.type === 'move' ? ' · tauschen' : ' · dazu';
          h += `<button class="opt ${x ? '' : 'free'}" data-ptarget="${d}|${s}"><span><b>${L.DAYS[L.weekday(d)]} ${L.shortDate(d)}</b> ${SLOT_NAME[s]}<small> – ${esc(what)}${hint}</small></span></button>`;
        }
      }
      return open(h);
    }
    return '';
  }

  // ---- Bedienung ----
  function openPlanDialog(o) {
    const r = recipeById(o.rid);
    const target = o.addTo ? entryById(o.addTo) : null;
    ui.sheet = { type: 'plan', ...o, portions: target ? target.portions : (ui.page === 'recipe' && ui.rport) || r.portions || state.defaultPortions, checks: defaultChecks(L.parseIngredients(r.ingredients), true) };
  }
  function planClick(t) {
    const ps = t.closest('[data-pslot]');
    if (ps) { const [date, slot] = ps.dataset.pslot.split('|'); ui.sheet = { type: 'pick', date, slot, q: '', tab: liveRecipes().some(r => r.fav) ? 'fav' : 'all' }; render({ sel: '#pq' }); return true; }
    const pe = t.closest('[data-pe]');
    if (pe) { ui.sheet = { type: 'entry', eid: pe.dataset.pe }; render(null); return true; }
    const pt = t.closest('[data-ptab]');
    if (pt) { ui.sheet.tab = pt.dataset.ptab; render(null); return true; }
    const prid = t.closest('[data-prid]');
    if (prid) { const sh = ui.sheet; openPlanDialog({ date: sh.date, slot: sh.slot, addTo: sh.addTo, rid: prid.dataset.prid, swap: sh.swap }); render(null); return true; }
    const pck = t.closest('[data-pck]');
    if (pck) { const k = +pck.dataset.pck; ui.sheet.checks[k] = !ui.sheet.checks[k]; render(null); return true; }
    const cb = t.closest('[data-combo]');
    if (cb) {
      const e = entryById(ui.sheet.eid); const r = recipeById(cb.dataset.combo);
      planRecipe({ addTo: e.id, rid: r.id }); save(); render(null); showToast(`${r.title} dazu · Zutaten auf der Liste`); return true;
    }
    const rm = t.closest('[data-rmitem]');
    if (rm) { const snap = snapshot(); const e = entryById(ui.sheet.eid); const it = e.items.find(i => i.id === rm.dataset.rmitem); removeItem(e, it.id); if (!entryById(e.id)) ui.sheet = null; else ui.sheet.text0 = null; save(); render(null); showToast(`${it.title} entfernt`, () => restore(snap)); return true; }
    const sw = t.closest('[data-swap]');
    if (sw) { const e = entryById(ui.sheet.eid); ui.sheet = { type: 'pick', addTo: e.id, swap: sw.dataset.swap, q: '', tab: 'all' }; render({ sel: '#pq' }); return true; }
    const or = t.closest('[data-openrid]');
    if (or) { if (!recipeById(or.dataset.openrid) || recipeById(or.dataset.openrid).deletedAt) { showToast('Dieses Rezept wurde gelöscht'); return true; } ui.sheet = null; ui.page = 'recipe'; ui.rid = or.dataset.openrid; ui.rport = +or.dataset.port; render(null); return true; }
    const tg = t.closest('[data-ptarget]');
    if (tg) {
      const [date, slot] = tg.dataset.ptarget.split('|');
      const sh = ui.sheet;
      if (sh.type === 'move') {
        const e = entryById(sh.eid); const other = entryAt(date, slot);
        if (other) { other.date = e.date; other.slot = e.slot; }
        e.date = date; e.slot = slot; ui.sheet = null; save(); render(null);
        showToast(other ? 'Getauscht' : `Verschoben auf ${slotTitle(date, slot)}`);
      } else {
        const x = entryAt(date, slot);
        openPlanDialog({ date, slot, addTo: x ? x.id : null, rid: sh.rid }); render(null);
      }
      return true;
    }
    const fr = t.closest('[data-fillrow]');
    if (fr) { const p = ui.sheet.props[+fr.dataset.fillrow]; p.on = !p.on; render(null); return true; }
    const act = t.closest('[data-act]'); if (!act) return false;
    const a = act.dataset.act;
    if (a === 'pprev' || a === 'pnext') { ui.week = L.addDays(ui.week || L.mondayOf(today()), a === 'pprev' ? -7 : 7); render(null); return true; }
    if (a === 'pnow') { ui.week = null; render(null); return true; }
    if (a === 'pki') { const sh = ui.sheet; openFill([sh.type === 'fill' ? sh.slots[0] : { date: sh.date, slot: sh.slot }], true); return true; }
    if (a === 'pfill') { openFill(freeSlots(), false); return true; }
    if (a === 'fillgo') { syncFill(); fillRun(); return true; }
    if (a === 'filldo') { fillApply(); return true; }
    if (a === 'fillback') { ui.sheet.step = 'ask'; ui.sheet.props = null; render(null); return true; }
    if (a === 'pfree') {
      const sh = ui.sheet; const e = sh.addTo ? entryById(sh.addTo) : null;
      if (e) e.text = [e.text, sh.q.trim()].filter(Boolean).join('\n');
      else state.plan.push({ id: L.uid(), date: sh.date, slot: sh.slot, items: [], text: sh.q.trim(), portions: state.defaultPortions });
      ui.sheet = null; save(); render(null); return true;
    }
    if (a === 'pnewrec') { const sh = ui.sheet; ui.afterSave = { date: sh.date, slot: sh.slot, addTo: sh.addTo }; ui.sheet = null; ui.page = 'redit'; ui.draft = draftFrom(null); ui.draft.title = sh.q.trim(); render({ sel: '#d_ingredients' }); return true; }
    if (a === 'pconv') { const e = entryById(ui.sheet.eid); ui.afterSave = { addTo: e.id, fromText: true }; ui.sheet = null; ui.page = 'redit'; ui.draft = draftFrom(null); ui.draft.title = entryText(e); render({ sel: '#d_ingredients' }); return true; }
    if (a === 'padd') { ui.sheet = { type: 'pick', addTo: ui.sheet.eid, q: '', tab: 'all' }; render({ sel: '#pq' }); return true; }
    if (a === 'pmove') { ui.sheet = { type: 'move', eid: ui.sheet.eid }; render(null); return true; }
    if (a === 'prm') { const snap = snapshot(); const e = entryById(ui.sheet.eid); removeEntry(e); ui.sheet = null; save(); render(null); showToast('Aus dem Plan genommen · Zutaten von der Liste entfernt', () => restore(snap)); return true; }
    if (a === 'pgo') {
      const sh = ui.sheet;
      if (sh.swap) removeItem(entryById(sh.addTo), sh.swap, true);
      const e = planRecipe({ date: sh.date, slot: sh.slot, addTo: sh.addTo, rid: sh.rid, portions: sh.portions, checks: sh.checks });
      ui.sheet = null; save();
      if (ui.page === 'recipe') { render(null); showToast(`Eingeplant: ${slotTitle(e.date, e.slot)}`); return true; }
      render(null);
      const c = combos(e);
      if (c.length && e.items.length === 1) { ui.sheet = { type: 'entry', eid: e.id }; render(null); }
      return true;
    }
    if (a === 'rplan') { const r = recipeById(ui.rid); if (r) { ui.sheet = { type: 'when', rid: r.id }; render(null); } return true; }
    return false;
  }
  function planInput(inp) {
    if (inp.id === 'pq') { ui.sheet.q = inp.value; render(); return true; }
    if (inp.id === 'plport') { const v = parseInt(inp.value, 10); if (v > 0) { ui.sheet.portions = v; render(); } return true; }
    if (inp.id === 'eport') { const v = parseInt(inp.value, 10); if (v > 0) { const e = entryById(ui.sheet.eid); e.portions = v; recomputeAll(); save(); render(); } return true; }
    if (inp.id === 'etext') {
      const e = entryById(ui.sheet.eid); if (!e) return true;
      if (ui.sheet.text0 == null) ui.sheet.text0 = e.text || '';
      // Ein Eintrag ganz ohne Inhalt darf nicht entstehen: leeres Feld ohne Rezept behält den alten Text
      e.text = inp.value.trim() || (e.items.length ? '' : ui.sheet.text0);
      save(); return true;
    }
    if (inp.id === 'defport') { const v = parseInt(inp.value, 10); if (v > 0) { state.defaultPortions = v; save(); } return true; }
    return false;
  }
  // nach dem Speichern eines Rezepts, das aus dem Plan heraus angelegt wurde
  function afterRecipeSaved(rec) {
    const o = ui.afterSave; if (!o) return false;
    ui.afterSave = null;
    const e = o.addTo ? entryById(o.addTo) : null;
    if (o.fromText && e) e.text = '';   // der Freitext ist jetzt das Rezept
    planRecipe({ date: o.date || (e && e.date), slot: o.slot || (e && e.slot), addTo: o.addTo, rid: rec.id, portions: rec.portions });
    save();
    ui.page = null; state.tab = 'plan';
    showToast(`${rec.title} eingeplant · Zutaten auf der Liste`);
    return true;
  }

  // ================= Vorrat =================
  function migrateD() {
  if (!state.pantry) {
    const cap = s => s[0].toUpperCase() + s.slice(1);
    const always = (state.pantryAlways || ALWAYS_DEFAULT).filter(k => !['wasser', 'sonnenblumenöl'].includes(k)).map(k => ({ id: L.uid(), text: cap(k) }));
    state.pantry = { now: ['Rote Linsen', 'Kokosmilch (2 Dosen)', 'Basmatireis'].map(text => ({ id: L.uid(), text })), always };
  }
  }
  migrateD();
  const SEC = { now: 'Gerade da', always: 'Immer da' };
  const stemW = w => w.replace(/(en|n|e|s)$/, '');
  const keyOf = text => L.parseLine(text).key;
  // passt eine Rezeptzutat zu einem Vorratseintrag? („rote Linsen“ ↔ „Linsen“, „Zwiebeln“ ↔ „Zwiebel“)
  function pantryMatch(ingKey, text) {
    const k = keyOf(text); if (!k || !ingKey) return false;
    if (k === ingKey) return true;
    const a = ingKey.split(' '), b = k.split(' ');
    return stemW(a[a.length - 1]) === stemW(b[b.length - 1]) && (b.length === 1 || a.join(' ').endsWith(b.join(' ')));
  }
  function pantryState(ingKey) {
    if (state.pantry.always.some(p => pantryMatch(ingKey, p.text))) return 'always';
    if (state.pantry.now.some(p => pantryMatch(ingKey, p.text))) return 'now';
    return null;
  }

  // Vorschläge aus den eigenen Rezepten: was nutzt am meisten von „Gerade da“?
  function pantrySuggestions() {
    const now = state.pantry.now.filter(p => keyOf(p.text));
    if (!now.length) return [];
    const out = [];
    for (const r of liveRecipes()) {
      const ings = L.parseIngredients(r.ingredients).filter(i => !i.optional && pantryState(i.key) !== 'always');
      const used = ings.filter(i => now.some(p => pantryMatch(i.key, p.text)));
      if (!used.length) continue;
      const missing = ings.filter(i => !used.includes(i));
      out.push({ r, used, missing, score: used.length * 10 - missing.length });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 5);
  }

  function renderVorrat() {
    let h = `<header class="top wrap"><h1>Vorrat</h1></header><main class="wrap">`;
    for (const sec of ['now', 'always']) {
      h += `<h3 class="rsec">${SEC[sec]}</h3><p class="vnote">${sec === 'now' ? 'Was gerade in Speisekammer und Kühlschrank liegt – ohne Anspruch auf Vollständigkeit.' : 'Haben wir praktisch immer. Kommt beim Einplanen nicht automatisch auf die Liste.'}</p><ul class="rows" data-vsec="${sec}">`;
      for (const p of state.pantry[sec]) {
        const act = ui.vActive === p.id;
        h += `<li class="row vrow ${act ? 'active' : ''}" data-vid="${p.id}"><span class="handle off"></span><input class="vtxt" value="${esc(p.text)}" autocomplete="off" autocapitalize="sentences" enterkeyhint="next"><button class="vbtn" data-vtolist="${p.id}" aria-label="Auf die Einkaufsliste">${ICON.cart}</button><button class="vbtn" data-vdel="${p.id}" aria-label="${sec === 'now' ? 'Aufgebraucht' : 'Entfernen'}">${ICON.x}</button></li>`;
      }
      h += `</ul><button class="add" data-vadd="${sec}"><span class="plus">${ICON.plus}</span>${sec === 'now' ? 'Was ist da?' : 'Eintrag'}</button>`;
      if (sec === 'now') h += `<button class="btn wide" data-act="vsuggest" ${state.pantry.now.length ? '' : 'disabled'}>Was kochen wir damit?</button>`;
    }
    return h + '</main>';
  }

  function renderVorratSheet() {
    const list = pantrySuggestions();
    let h = '<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop><h3>Was kochen wir damit?</h3>';
    if (!list.length) h += `<p class="sheetnote">Keines eurer Rezepte nutzt etwas aus „Gerade da“.${aiReady() ? ' Gemini hat aber sicher eine Idee:' : ''}</p>`;
    for (const s of list) {
      h += `<div class="vsug"><div class="vsugopen" data-vopen="${s.r.id}">${thumb(s.r.id, s.r.title, 'pthumb')}<div class="vsugt"><b>${esc(s.r.title)}</b><span>nutzt ${esc(s.used.map(i => i.name).join(', '))}</span>${s.missing.length ? `<span class="dimt">fehlt: ${esc(s.missing.map(i => i.name).join(', '))}</span>` : '<span class="ok">alles da</span>'}</div></div><button class="btn slim" data-vplan="${s.r.id}">Einplanen</button></div>`;
    }
    if (list.length) h += '<p class="sheetnote">Vorschläge aus euren eigenen Rezepten.</p>';
    if (aiReady()) h += renderVorratAi();
    return h + '</div></div>';
  }

  // ---------- Neue Ideen aus dem Vorrat (KI) ----------
  function renderVorratAi() {
    const a = ui.sheet.ai;
    let h = '<h3>Neue Ideen von Gemini</h3>';
    for (const [i, d] of a.ideas.entries()) {
      h += `<div class="vsug"><div class="vsugt vsugopen" data-videa="${i}"><b>${esc(d.title)}</b>${d.desc ? `<span>${esc(d.desc)}</span>` : ''}<span>nutzt ${esc((d.uses || []).join(', ') || '–')}${d.time ? ' · ' + fmtDur(d.time) : ''}</span>${(d.missing || []).length ? `<span class="dimt">fehlt: ${esc(d.missing.join(', '))}</span>` : '<span class="ok">alles da</span>'}</div><button class="btn slim ghost" data-videa="${i}">Rezept</button></div>`;
    }
    if (a.step === 'busy') return h + '<p class="aibusy"><span class="spin"></span>Gemini überlegt …</p>';
    h += `<div class="form" style="padding:0 22px 6px">`;
    if (!a.ideas.length) h += `<input class="field" id="vaiWish" placeholder="Wunsch (optional), z. B. schnell, vegetarisch, Suppe" value="${esc(a.wish)}" autocomplete="off">`;
    h += aiErrBoxFor(a.err) + `<button class="btn ${a.ideas.length ? 'ghost ' : ''}wide" data-act="vai">✨ ${a.ideas.length ? 'Weitere Ideen' : 'Ideen von Gemini'}</button></div>`;
    return h;
  }
  function aiErrBoxFor(e) { return e ? `<div class="aierr"><b>${esc(e.text)}</b>${e.detail ? `<small>${esc(e.detail)}</small>` : ''}</div>` : ''; }
  async function vaiRun() {
    const sh = ui.sheet; const a = sh.ai;
    const w = document.getElementById('vaiWish'); if (w) { a.wish = w.value.trim(); ui.vaiWish = a.wish; }
    a.step = 'busy'; a.err = null; render(null);
    const now = state.pantry.now.map(p => p.text.trim()).filter(Boolean);
    const always = state.pantry.always.map(p => p.text.trim()).filter(Boolean);
    const avoid = [...liveRecipes().map(r => r.title), ...a.ideas.map(d => d.title)];
    const prompt = `Eine Familie (2 Erwachsene, Kinder) will kochen, was gerade da ist. Schlage 3 verschiedene Gerichte vor, die möglichst viel davon verwenden. Gib NUR JSON zurück:
{"ideas":[{"title":"…","desc":"…","uses":["…"],"missing":["…"],"portions":${state.defaultPortions},"time":30,"tags":["…"],"ingredients":["…"],"steps":["…"]}]}

Gerade da (soll weg, bitte verwenden): ${now.join(', ') || '(nichts)'}
Grundvorrat (immer im Haus, darf frei verwendet werden): ${always.join(', ') || 'Salz, Pfeffer, Öl, Zucker, Mehl'}
${a.wish ? `Wunsch: ${a.wish}\n` : ''}Nicht vorschlagen (gibt es schon): ${avoid.join(', ') || '–'}

Regeln:
- Alltagstaugliche, familienfreundliche Gerichte; höchstens 2–3 Zutaten nachkaufen ("missing", nur Dinge, die weder „gerade da“ noch im Grundvorrat sind).
- "uses": welche Dinge von „Gerade da“ verwendet werden. "desc": ein kurzer Satz, was es ist.
- "ingredients" für ${state.defaultPortions} Portionen, eine Zutat pro Eintrag, Format „Menge Einheit Name“, z. B. „200 g Linsen“, „1 Zwiebel“, „Salz“. Erlaubte Einheiten: ${UNIT_HINT}. Optionales mit „ (optional)“ am Ende.
- "steps": knappe Arbeitsschritte ohne Nummerierung. "time": Gesamtzeit in Minuten. "tags": 1–3 kurze Tags auf Deutsch, vorhandene bevorzugen: ${allTags().join(', ') || '–'}.
- Alles auf Deutsch.`;
    const t0 = Date.now();
    try {
      const res = await aiRun('ideas', { prompt, schema: S.obj({ ideas: S.arr(S.obj({ title: S.str, desc: S.str, uses: S.arr(S.str), missing: S.arr(S.str), portions: S.int, time: S.int, tags: S.arr(S.str), ingredients: S.arr(S.str), steps: S.arr(S.str) }, ['desc', 'missing', 'portions', 'time', 'tags'])) }) });
      const ideas = (res.ideas || []).filter(d => d && d.title && (d.ingredients || []).length).slice(0, 3);
      if (!ideas.length) throw new Error('kein Rezept');
      if (ui.sheet !== sh) return;
      a.ideas.push(...ideas); a.step = 'idle'; render(null);
    } catch (e) {
      console.warn(e);
      if (ui.sheet !== sh) return;
      a.step = 'idle'; a.err = { text: aiErrorText(e), detail: aiErrorDetail(e) + ` – nach ${Math.round((Date.now() - t0) / 1000)} s` }; render(null);
    }
  }
  function ideaDraft(d) {
    const x = draftFrom(null);
    x.title = String(d.title).trim();
    if (d.portions > 0) x.portions = Math.round(d.portions);
    if (d.time > 0) x.time = Math.round(d.time);
    x.tags = [...new Set((d.tags || []).map(t => String(t).trim()).filter(Boolean))].slice(0, 3);
    x.ingredients = (d.ingredients || []).map(v => String(v).trim()).filter(Boolean).join('\n');
    x.steps = (d.steps || []).map(v => String(v).trim()).filter(Boolean).join('\n\n');
    return x;
  }

  const pantryItem = id => { for (const sec of ['now', 'always']) { const p = state.pantry[sec].find(x => x.id === id); if (p) return { p, sec }; } return {}; };
  function vorratClick(t) {
    const add = t.closest('[data-vadd]');
    if (add) { const p = { id: L.uid(), text: '' }; state.pantry[add.dataset.vadd].push(p); ui.vActive = p.id; save(); render(null); focusV(p.id); return true; }
    const tl = t.closest('[data-vtolist]');
    if (tl) {
      const { p, sec } = pantryItem(tl.dataset.vtolist); if (!p || !p.text.trim()) return true;
      const r = { id: L.uid(), text: p.text.trim(), done: false }; state.rows.splice(newIndex(), 0, r); addHistory(state, r.text);
      if (sec === 'now') state.pantry.now = state.pantry.now.filter(x => x !== p);
      ui.vActive = null; save(); render(null);
      showToast(`${p.text} auf der Einkaufsliste`, () => { state.rows = state.rows.filter(x => x !== r); if (sec === 'now' && !state.pantry.now.includes(p)) state.pantry.now.push(p); save(); render(null); });
      return true;
    }
    const del = t.closest('[data-vdel]');
    if (del) {
      const { p, sec } = pantryItem(del.dataset.vdel); if (!p) return true;
      const i = state.pantry[sec].indexOf(p); state.pantry[sec].splice(i, 1); ui.vActive = null; save(); render(null);
      if (p.text.trim()) showToast(sec === 'now' ? `${p.text} aufgebraucht` : `${p.text} entfernt`, () => { state.pantry[sec].splice(i, 0, p); save(); render(null); });
      return true;
    }
    const vo = t.closest('[data-vopen]');
    if (vo) { ui.returnSheet = ui.sheet; ui.sheet = null; ui.page = 'recipe'; ui.rid = vo.dataset.vopen; ui.rport = null; render(null); document.querySelector('.page')?.scrollTo(0, 0); return true; }
    const vp = t.closest('[data-vplan]');
    if (vp) { ui.sheet = { type: 'when', rid: vp.dataset.vplan }; render(null); return true; }
    const act = t.closest('[data-act="vsuggest"]');
    if (act) { ui.sheet = { type: 'vsug', ai: { step: 'idle', wish: ui.vaiWish || '', ideas: [], err: null } }; render(null); return true; }
    if (t.closest('[data-act="vai"]')) { vaiRun(); return true; }
    const vi = t.closest('[data-videa]');
    if (vi) { openAiDraft(ideaDraft(ui.sheet.ai.ideas[+vi.dataset.videa])); ui.sheet = null; render(null); showToast('Prüfen, anpassen und speichern – dann einplanen'); return true; }
    return false;
  }
  function focusV(id) { const el = app.querySelector(`[data-vid="${id}"] .vtxt`); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
  app.addEventListener('focusin', e => {
    if (!e.target.classList.contains('vtxt')) return;
    const id = e.target.closest('[data-vid]').dataset.vid;
    if (ui.vActive !== id) { ui.vActive = id; app.querySelectorAll('.vrow.active').forEach(x => x.classList.remove('active')); e.target.closest('.vrow').classList.add('active'); }
  });
  app.addEventListener('focusout', e => {
    if (!e.target.classList.contains('vtxt')) return;
    const id = e.target.closest('[data-vid]').dataset.vid;
    setTimeout(() => {
      if (document.activeElement && document.activeElement.closest && document.activeElement.closest(`[data-vid="${id}"]`)) return;
      // leere Einträge verwerfen
      for (const sec of ['now', 'always']) state.pantry[sec] = state.pantry[sec].filter(p => p.text.trim() || p.id === (document.activeElement?.closest?.('[data-vid]')?.dataset.vid));
      if (ui.vActive === id) ui.vActive = null;
      save(); if (!ui.sheet) render();
    }, 0);
  });
  function vorratInput(inp) {
    if (!inp.classList.contains('vtxt')) return false;
    const { p } = pantryItem(inp.closest('[data-vid]').dataset.vid); if (p) { p.text = inp.value; save(); }
    return true;
  }
  function vorratKey(e) {
    const inp = e.target; if (!inp.classList.contains('vtxt')) return false;
    const { p, sec } = pantryItem(inp.closest('[data-vid]').dataset.vid); if (!p) return true;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!p.text.trim()) { inp.blur(); return true; }
      const n = { id: L.uid(), text: '' }; state.pantry[sec].splice(state.pantry[sec].indexOf(p) + 1, 0, n); ui.vActive = n.id; save(); render(null); focusV(n.id);
    } else if (e.key === 'Backspace' && !inp.value) {
      e.preventDefault();
      const i = state.pantry[sec].indexOf(p); state.pantry[sec].splice(i, 1);
      const prev = state.pantry[sec][i - 1]; ui.vActive = prev ? prev.id : null; save(); render(null); if (prev) focusV(prev.id);
    }
    return true;
  }

  // ================= Gemeinsamer Speicher (claude.ai) =================
  // Jede Listenzeile, jeder Planeintrag, jedes Rezept und jeder Vorratseintrag ist ein eigenes Dokument;
  // Einstellungen und Verlauf je ein Dokument. So überschreiben sich zwei Handys nicht gegenseitig.
  const COLS = ['rows', 'plan', 'recipes', 'pantry'];
  const CONFIG_KEYS = ['markets', 'categories', 'overrides', 'marketOverrides', 'slots', 'defaultPortions', 'defaultMarket', 'v', 'packs', 'offersOff'];
  var sync = { db: null, ready: false, got: {}, first: {}, synced: { rows: {}, plan: {}, recipes: {}, pantry: {}, config: null, history: null }, flushing: false, again: false, timer: null, status: 'local', warned: false, pendingRender: false, initTried: false };
  const tabId = L.uid();

  // Reihenfolge der offenen Zeilen als Kommazahlen: nur verschobene Zeilen bekommen neue Werte
  function assignPos(list) {
    const n = list.length; if (!n) return;
    const v = list.map(r => typeof r.pos === 'number' ? r.pos : null);
    // längste aufsteigende Folge behalten
    const tails = [], tailIdx = [], prev = new Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
      if (v[i] == null) continue;
      let lo = 0, hi = tails.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] < v[i]) lo = m + 1; else hi = m; }
      tails[lo] = v[i]; tailIdx[lo] = i; prev[i] = lo > 0 ? tailIdx[lo - 1] : -1;
    }
    const keep = new Set();
    for (let k = tailIdx[tails.length - 1]; k !== undefined && k >= 0; k = prev[k]) keep.add(k);
    let i = 0;
    while (i < n) {
      if (keep.has(i)) { i++; continue; }
      let j = i; while (j < n && !keep.has(j)) j++;
      const lo = i > 0 ? list[i - 1].pos : (j < n ? list[j].pos - (j - i + 1) * 1024 : 0);
      const hi = j < n ? list[j].pos : lo + (j - i + 1) * 1024;
      const step = (hi - lo) / (j - i + 1);
      for (let k = i; k < j; k++) list[k].pos = lo + step * (k - i + 1);
      i = j;
    }
    // zu eng geworden: neu durchnummerieren
    for (let k = 1; k < n; k++) if (!(list[k].pos - list[k - 1].pos > 1e-7)) { list.forEach((r, x) => { r.pos = (x + 1) * 1024; }); break; }
  }
  const strip = (o, drop = ['id']) => { const c = {}; for (const k of Object.keys(o)) if (!drop.includes(k) && o[k] !== undefined) c[k] = o[k]; return c; };
  function entities() {
    assignPos(state.rows.filter(r => !r.done));
    const e = { rows: {}, plan: {}, recipes: {}, pantry: {} };
    for (const r of state.rows) e.rows[r.id] = strip(r);
    for (const p of state.plan) e.plan[p.id] = strip(p);
    for (const r of state.recipes) e.recipes[r.id] = strip(r);
    for (const sec of ['now', 'always']) state.pantry[sec].forEach((p, i) => { e.pantry[p.id] = { text: p.text, sec, pos: i }; });
    const config = {}; for (const k of CONFIG_KEYS) if (state[k] !== undefined) config[k] = state[k];
    return { ...e, config, history: { h: pruneHistory(state.history) } };
  }
  function pruneHistory(h) {
    const ent = Object.entries(h || {});
    if (ent.length <= 1500) return h;
    ent.sort((a, b) => (b[1].last || 0) - (a[1].last || 0));
    const keep = Object.fromEntries(ent.slice(0, 1500)); state.history = keep; return keep;
  }
  const js = o => JSON.stringify(o);
  function localJs(col, id) {
    if (col === 'rows') { const r = state.rows.find(x => x.id === id); return r ? js(strip(r)) : undefined; }
    if (col === 'plan') { const p = state.plan.find(x => x.id === id); return p ? js(strip(p)) : undefined; }
    if (col === 'recipes') { const p = state.recipes.find(x => x.id === id); return p ? js(strip(p)) : undefined; }
    for (const sec of ['now', 'always']) { const i = state.pantry[sec].findIndex(x => x.id === id); if (i >= 0) return js({ text: state.pantry[sec][i].text, sec, pos: i }); }
    return undefined;
  }

  // ---- Noch nicht gemeinsam gespeicherte Änderungen an Liste und Plan ----
  // Liegen zusätzlich auf dem Gerät ({ b: Stand vorher, n: Stand jetzt }, null = gibt es nicht), damit sie den nächsten Start
  // überstehen: Beim Laden gilt sonst allein der gemeinsame Stand.
  const PEND_KEY = 'einkauf-ungespeichert', PEND_COLS = ['rows', 'plan'];
  const localMap = col => Object.fromEntries(state[col].map(x => [x.id, js(strip(x))]));
  // Vergleich ohne Reihenfolge der Felder und ohne Position in der Liste
  const canon = s => JSON.stringify(JSON.parse(s), (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).filter(x => x !== 'pos').sort().map(x => [x, v[x]])) : v);
  var pend = (() => {
    let old = null; try { old = JSON.parse(localStorage.getItem(PEND_KEY) || 'null'); } catch (e) { /* unlesbar: ohne weiter */ }
    const base = {};
    for (const col of PEND_COLS) {
      const o = (old && old[col]) || {};
      // nur nötig, wenn der ganze Stand nicht mehr auf das Gerät passte (Speicher voll)
      if (old && !old.ok) for (const [id, d] of Object.entries(o)) { if (d.n == null) removeDoc(col, id); else applyDoc(col, id, JSON.parse(d.n)); }
      base[col] = localMap(col);
      for (const [id, d] of Object.entries(o)) { if (d.b == null) delete base[col][id]; else base[col][id] = d.b; }
    }
    return { old, base, hid: old ? old.hid : null, ok: old ? old.ok : true };
  })();
  function pendingDiff() {
    const out = {};
    for (const col of PEND_COLS) {
      const base = sync.ready ? sync.synced[col] : pend.base[col], cur = localMap(col); out[col] = {};
      for (const id of Object.keys(cur)) if (cur[id] !== base[id]) out[col][id] = { b: base[id] ?? null, n: cur[id] };
      for (const id of Object.keys(base)) if (!(id in cur)) out[col][id] = { b: base[id], n: null };
    }
    return out;
  }
  function keepPending() {
    if (!pend) return; // App startet noch
    try { localStorage.setItem(PEND_KEY, js({ hid: pend.hid, ok: pend.ok, ...pendingDiff() })); }
    catch (e) { try { localStorage.removeItem(PEND_KEY); } catch (e2) { /* Speicher nicht verfügbar */ } }
  }
  // Nach dem Laden wieder einsetzen. Hat inzwischen jemand anderes denselben Eintrag geändert, gewinnt der gemeinsame Stand –
  // außer die Änderung hier ist von eben (seit diesem Start).
  function applyPending(diff) {
    for (const col of PEND_COLS) for (const [id, d] of Object.entries(diff[col])) {
      const srv = sync.synced[col][id], same = srv !== undefined && d.b != null && canon(srv) === canon(d.b);
      if (d.n == null) { if (same) removeDoc(col, id); continue; }
      const data = JSON.parse(d.n);
      if (srv === undefined) { if (d.b != null || (col === 'rows' && !data.text.trim())) continue; } // anderswo gelöscht bzw. leer
      else {
        const before = pend.old && pend.old[col] && pend.old[col][id];
        if (canon(srv) === canon(d.n) || !(same || !before || before.n !== d.n)) continue;
      }
      if (col !== 'rows') { applyDoc(col, id, data); continue; }
      const was = rowById(id);
      if (was && !was.done && !data.done) { applyDoc(col, id, { ...data, pos: was.pos }); continue; }
      removeDoc(col, id); delete data.pos;
      state.rows.splice(data.done ? state.rows.length : openRows().length, 0, { id, ...data });
    }
  }
  // App wird verlassen: nicht erst die halbe Sekunde abwarten
  const flushNow = () => { if (sync.ready && sync.db) { clearTimeout(sync.timer); flush(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushNow(); });
  window.addEventListener('pagehide', flushNow);

  function scheduleFlush() { if (!sync.db || !sync.ready) return; clearTimeout(sync.timer); sync.timer = setTimeout(flush, 500); }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function retry(fn) { try { return await fn(); } catch (e) { if (e && e.code === 'unavailable') { await sleep(300 + Math.random() * 700); return fn(); } throw e; } }
  async function flush() {
    if (!sync.db || !sync.ready) return;
    if (sync.flushing) { sync.again = true; return; }
    sync.flushing = true; sync.flushStart = Date.now();
    let failed = null;
    try {
      const ent = entities(); const jobs = [];
      for (const col of COLS) {
        const cur = ent[col], old = sync.synced[col];
        for (const id of Object.keys(cur)) { const s = js(cur[id]); if (old[id] !== s) jobs.push(() => retry(() => sync.db.doc(col + '/' + id).set(JSON.parse(s))).then(() => { old[id] = s; })); }
        for (const id of Object.keys(old)) if (!(id in cur)) jobs.push(() => retry(() => sync.db.doc(col + '/' + id).delete()).then(() => { delete old[id]; }));
      }
      for (const [key, path] of [['config', 'config/main'], ['history', 'meta/history']]) {
        const s = js(ent[key]); if (sync.synced[key] !== s) jobs.push(() => retry(() => sync.db.doc(path).set(JSON.parse(s))).then(() => { sync.synced[key] = s; }));
      }
      for (let i = 0; i < jobs.length; i += 8) {
        const res = await Promise.allSettled(jobs.slice(i, i + 8).map(f => f()));
        for (const r of res) if (r.status === 'rejected') failed = r.reason || {};
      }
    } finally { sync.flushing = false; }
    keepPending();
    if (failed) {
      sync.status = failed.code === 'invalid_argument' || failed.code === 'permission_denied' ? 'readonly' : failed.code === 'quota_exceeded' ? 'full' : 'offline';
      if (!sync.warned) { sync.warned = true; showToast(sync.status === 'readonly' ? 'Konnte nicht gemeinsam speichern – fehlen Bearbeitungsrechte?' : sync.status === 'full' ? 'Gemeinsamer Speicher ist voll' : 'Offline – wird gespeichert, sobald wieder Netz da ist'); }
    } else if (sync.status !== 'shared') { sync.status = 'shared'; sync.warned = false; }
    if (sync.again) { sync.again = false; flush(); }
  }

  // ---- Lesen ----
  function scheduleRender() {
    if (dragging) { sync.pendingRender = true; return; }
    // Freitext im Plan: beim Schreiben das Feld nicht austauschen, sonst springen Text und Schreibmarke (iPhone)
    if (document.activeElement?.id === 'etext') { sync.waitText = true; return; }
    if (sync.rq) return;
    sync.rq = requestAnimationFrame(() => { sync.rq = 0; render(); });
  }
  function applyDoc(col, id, data) {
    if (col === 'rows') { const r = { id, ...data }; const i = state.rows.findIndex(x => x.id === id); if (i >= 0) state.rows[i] = r; else state.rows.push(r); }
    else if (col === 'plan') { const r = { id, ...data }; const i = state.plan.findIndex(x => x.id === id); if (i >= 0) state.plan[i] = r; else state.plan.push(r); }
    else if (col === 'recipes') { const r = { id, ...data }; const i = state.recipes.findIndex(x => x.id === id); if (i >= 0) state.recipes[i] = r; else state.recipes.push(r); }
    else if (col === 'pantry') {
      for (const sec of ['now', 'always']) state.pantry[sec] = state.pantry[sec].filter(x => x.id !== id);
      const arr = state.pantry[data.sec === 'always' ? 'always' : 'now'];
      arr.splice(Math.min(data.pos ?? arr.length, arr.length), 0, { id, text: data.text || '' });
    }
  }
  function removeDoc(col, id) {
    if (col === 'rows') state.rows = state.rows.filter(x => x.id !== id);
    else if (col === 'plan') state.plan = state.plan.filter(x => x.id !== id);
    else if (col === 'recipes') state.recipes = state.recipes.filter(x => x.id !== id);
    else for (const sec of ['now', 'always']) state.pantry[sec] = state.pantry[sec].filter(x => x.id !== id);
  }
  function sortRows() {
    // Zeilen ohne Position (hier neu, noch nicht gespeichert) bleiben am Ende, bis sie gespeichert sind
    const open = state.rows.filter(r => !r.done);
    open.sort((a, b) => (typeof a.pos === 'number' ? a.pos : Infinity) - (typeof b.pos === 'number' ? b.pos : Infinity));
    state.rows = open.concat(state.rows.filter(r => r.done));
  }
  function onCol(col, snap) {
    if (!sync.ready && sync.fb && sync.fb.plain && snap.metadata.fromCache) return; // ohne Zwischenspeicher: erst die Antwort des Servers zählt
    if (!sync.ready) { sync.first[col] = snap.docs.map(d => ({ id: d.id, data: d.data() })); sync.got[col] = true; tryReady(); return; }
    let changed = false;
    for (const ch of snap.docChanges()) {
      const id = ch.doc.id; const synced = sync.synced[col][id];
      if (ch.type === 'removed') {
        if (localJs(col, id) === synced) { removeDoc(col, id); changed = true; }
        delete sync.synced[col][id];
        continue;
      }
      if (ch.doc.metadata.hasPendingWrites) continue;
      const data = ch.doc.data(); const s = js(data);
      const loc = localJs(col, id);
      if (loc !== undefined && loc !== synced && loc !== s) continue; // hier gerade geändert, noch nicht gespeichert
      sync.synced[col][id] = s;
      if (loc !== s) { applyDoc(col, id, JSON.parse(s)); changed = true; }
    }
    if (changed) { if (col === 'rows') sortRows(); if (col === 'plan' || col === 'recipes') recomputeAll(); save(true); scheduleRender(); }
  }
  function onDoc(key, snap) {
    if (!sync.ready) {
      if (!snap.exists && snap.metadata && snap.metadata.fromCache) return; // erst die Antwort des Servers abwarten
      sync.first[key] = snap.exists ? snap.data() : null; sync.got[key] = true; tryReady(); return;
    }
    if (!snap.exists || snap.metadata.hasPendingWrites) return;
    const s = js(snap.data());
    const loc = key === 'config' ? js(entities().config) : js({ h: state.history });
    if (loc !== sync.synced[key] && loc !== s) return;
    sync.synced[key] = s;
    if (loc === s) return;
    const d = JSON.parse(s);
    if (key === 'config') { for (const k of CONFIG_KEYS) if (d[k] !== undefined) state[k] = d[k]; }
    else state.history = d.h || {};
    save(true); scheduleRender();
  }
  async function tryReady() {
    if (sync.ready || !['rows', 'plan', 'recipes', 'pantry', 'config', 'history'].every(k => sync.got[k])) return;
    const f = sync.first;
    if (!f.config) {
      // Noch nichts gespeichert: einmalig anlegen (Liste, Plan und „Gerade da“ leer, Rezepte und Einstellungen von hier)
      if (sync.initTried) return;
      sync.initTried = true;
      let lease = { acquired: true };
      try { lease = await sync.db.doc('config/main').acquire({ holder: tabId, ttlMs: 20000 }); } catch (e) { /* ohne Lease weiter */ }
      if (!lease.acquired) { sync.got.config = false; return; }
      try { const again = await sync.db.doc('config/main').get(); if (again.exists) { sync.first.config = again.data(); return tryReady(); } } catch (e) { /* weiter */ }
      state.rows = []; state.plan = []; state.pantry.now = [];
      state.recipes = state.recipes.filter(r => !r.deletedAt);
      sync.ready = true; sync.status = 'shared'; pend.hid = sync.hid || '';
      save(true); render(null); flush();
      showToast('Gemeinsame Liste angelegt');
      setTimeout(loadPacks, 1500);
      return;
    }
    // eben erst angelegte Zeilen behalten (sonst wäre ein gerade getippter Eintrag weg)
    const early = state.rows.filter(r => earlyRows.has(r.id) && !r.done);
    const hid = sync.hid || '', diff = pend.hid == null || pend.hid === hid ? pendingDiff() : null;
    // Schon ein früherer Start kam nie bis zum gemeinsamen Stand: Dann ist unklar, was hier neu ist → nichts Offenes wegwerfen
    const orphans = pend.old && pend.old.hid == null ? openRows().filter(r => r.text.trim() && !r.sample) : []; // Beispielzeilen eines neuen Geräts nicht
    applyLoaded(f, true);
    if (diff) applyPending(diff);
    pend.hid = hid;
    for (const r of early) if (!state.rows.some(x => x.id === r.id)) state.rows.splice(state.rows.filter(x => !x.done).length, 0, r);
    earlyRows.clear();
    const have = new Set(openRows().map(r => r.text.trim().toLowerCase()));
    for (const r of orphans) if (!rowById(r.id) && !have.has(r.text.trim().toLowerCase())) { delete r.pos; state.rows.splice(openRows().length, 0, r); }
    sync.ready = true; sync.status = 'shared';
    migrateA(); migrateB(); migrateC(); migrateD();
    recomputeAll();
    save(true); render(); flush();
    setTimeout(loadPacks, 1500);
    setTimeout(packPhotos, 4000);
  }
  // Rezeptpakete (nur eigene Website): einmalig dazuladen, Titel, die es schon gibt, auslassen
  const PACKS = ['p1'];
  async function loadPacks() {
    if (sync.mode !== 'firebase' || !sync.ready) return;
    for (const id of PACKS) {
      state.packs = state.packs || [];
      if (state.packs.includes(id)) continue;
      state.packs.push(id); save(); // gleich vermerken, damit das zweite Gerät nicht doppelt lädt
      try {
        const res = await fetch(`rezepte-paket-${id.slice(1)}.json`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(res.status);
        const list = await res.json();
        const have = new Set(state.recipes.map(r => r.title.trim().toLowerCase()));
        let n = 0;
        for (const x of list) {
          if (have.has(x.title.trim().toLowerCase())) continue;
          state.recipes.push({ id: L.uid(), fav: false, createdAt: Date.now(), source: '', photo: '', pack: id, ...x }); n++;
        }
        save(); scheduleRender();
        if (n) showToast(`${n} neue Rezepte in eurer Sammlung`);
        setTimeout(packPhotos, 1500);
      } catch (e) {
        console.warn('Rezeptpaket', e);
        state.packs = state.packs.filter(p => p !== id); save();
      }
    }
  }
  // ---------- Fotos aus Wikipedia ----------
  async function wikiApi(lang, params) {
    const q = new URLSearchParams({ action: 'query', format: 'json', origin: '*', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '640', redirects: '1', ...params });
    const res = await fetch(`https://${lang}.wikipedia.org/w/api.php?${q}`);
    if (!res.ok) throw new Error('wiki ' + res.status);
    const pages = Object.values((await res.json()).query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    const hit = pages.find(pg => pg.thumbnail && /\.(jpe?g|png|webp)$/i.test(pg.thumbnail.source.split('?')[0]));
    return hit ? hit.thumbnail.source : '';
  }
  // spec: „de:Dampfnudel|en:Steamed bun“ – Artikel nacheinander probieren
  async function wikiPhoto(spec, fallbackTitle) {
    for (const part of String(spec || '').split('|').filter(Boolean)) {
      const [lang, ...t] = part.split(':');
      try { const u = await wikiApi(lang, { titles: t.join(':') }); if (u) return u; } catch (e) { /* weiter */ }
    }
    if (fallbackTitle) {
      const q = fallbackTitle.split(/ mit | \(|, /)[0];
      try { const u = await wikiApi('de', { generator: 'search', gsrsearch: q, gsrlimit: '3' }); if (u) return u; } catch (e) { /* nichts */ }
    }
    return '';
  }
  // Rezepte aus dem Paket: eigene Fotos des fertigen Gerichts (bilder/…) aus der Paket-Datei übernehmen.
  // Ersetzt auch die früheren Wikipedia-Bilder; selbst gewählte Fotos (Kamera, Upload, Import) bleiben.
  async function packPhotos() {
    if (packPhotos.busy || sync.mode !== 'firebase' || !sync.ready) return;
    const old = r => !r.photo || /(^|\.)wiki[mp]edia\.org\//.test(r.photo.replace(/^https?:\/\//, ''));
    const todo = state.recipes.filter(r => r.pack && !r.deletedAt && old(r));
    if (!todo.length) return;
    packPhotos.busy = true;
    try {
      const photos = {};
      for (const id of PACKS) {
        try { for (const x of await (await fetch(`rezepte-paket-${id.slice(1)}.json`, { cache: 'no-cache' })).json()) if (x.photo) photos[x.title.trim().toLowerCase()] = x.photo; } catch (e) { /* später nochmal */ }
      }
      let n = 0;
      for (const r of todo) {
        const u = photos[r.title.trim().toLowerCase()];
        if (u && old(r)) { r.photo = u; n++; }
      }
      if (n) { save(); scheduleRender(); }
    } finally { packPhotos.busy = false; }
  }
  // Stand übernehmen: vom Server (asSynced = so ist er dort schon gespeichert) oder aus einer Export-Datei
  function applyLoaded(f, asSynced) {
    for (const k of CONFIG_KEYS) if (f.config[k] !== undefined) state[k] = JSON.parse(js(f.config[k]));
    state.history = (f.history && f.history.h) || {};
    if (asSynced) { sync.synced.config = js(f.config); sync.synced.history = f.history ? js(f.history) : null; }
    const take = col => { const m = {}; for (const d of (f[col] || [])) { m[d.id] = js(d.data); } if (asSynced) sync.synced[col] = m; return (f[col] || []).map(d => ({ id: d.id, ...JSON.parse(js(d.data)) })); };
    const rows = take('rows');
    state.rows = rows.filter(r => !r.done).sort((a, b) => (a.pos ?? 0) - (b.pos ?? 0)).concat(rows.filter(r => r.done));
    state.plan = take('plan');
    state.recipes = take('recipes');
    const pan = take('pantry').sort((a, b) => (a.pos ?? 0) - (b.pos ?? 0));
    state.pantry = { now: pan.filter(p => p.sec !== 'always').map(p => ({ id: p.id, text: p.text || '' })), always: pan.filter(p => p.sec === 'always').map(p => ({ id: p.id, text: p.text || '' })) };
  }
  // ---------- Haushalte (eigene Website) ----------
  // Jeder Haushalt hat einen eigenen Bereich households/{hid}/… mit Liste, Plan, Rezepten, Vorrat, Einstellungen.
  // members/{uid} sagt, zu welchem Haushalt ein Konto gehört; admins/{uid} markiert den Verwalter.
  // Neue Mitglieder kommen mit einem Einladungscode (invites/{code}, 7 Tage gültig).
  const INVITE_DAYS = 7;
  const INVITE_KEY = 'einkauf-einladung';
  const scoped = (db, prefix) => ({
    doc: path => db.doc(prefix + path),
    collection: path => db.collection(prefix + path),
  });
  const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function newCode() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I
    let c = ''; const r = crypto.getRandomValues(new Uint32Array(8));
    for (const x of r) c += abc[x % abc.length];
    return c;
  }
  const slugify = t => String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'haushalt';
  async function createInvite(hid) {
    const code = newCode();
    await sync.fb.db.doc('invites/' + code).set({ hid, createdBy: sync.user.uid, at: Date.now(), expires: Date.now() + INVITE_DAYS * 864e5 });
    return code;
  }
  // Nach dem Anmelden: zu welchem Haushalt gehört dieses Konto?
  async function resolveHousehold(u) {
    const db = sync.fb.db;
    sync.status = 'loading'; scheduleRender();
    try {
      let mem = await db.doc('members/' + u.uid).get();
      const pending = normCode(localStorage.getItem(INVITE_KEY));
      if (!mem.exists && pending) {
        const r = await joinWithCode(pending, true);
        if (r === true) mem = await db.doc('members/' + u.uid).get();
        else { ui.joinErr = r; ui.joinCode = pending; }
      }
      if (mem.exists) {
        const m = mem.data();
        sync.hid = m.hid;
        try { const h = await db.doc('households/' + m.hid).get(); sync.hname = h.exists ? h.data().name : ''; } catch (e) { sync.hname = ''; }
        try { sync.isAdmin = (await db.doc('admins/' + u.uid).get()).exists; } catch (e) { sync.isAdmin = false; }
        connect(scoped(db, 'households/' + m.hid + '/'));
        return;
      }
      // noch kein Haushalt: gibt es die Haushalte schon (Umzug erledigt)?
      const boot = await db.doc('system/bootstrap').get();
      if (boot.exists) { sync.status = 'join'; render(null); return; }
      // Vor dem Umzug: wie bisher mit dem gemeinsamen Altbestand arbeiten
      sync.legacy = true;
      connect(db);
      db.doc('system/bootstrap').onSnapshot(sn => { if (sn.exists && sync.legacy && !sync.migrating) location.reload(); }, () => {});
    } catch (e) {
      console.warn('Haushalt', e);
      sync.lastErr = (e && (e.code || '') + (e.message ? ': ' + e.message : '')) || 'unbekannt';
      // Keine Antwort heißt nicht „kein Haushalt“: Liste zeigen (mit Hinweis), checkSync versucht es weiter
      sync.status = 'local'; setLost(true); scheduleRender();
    }
  }
  // Einladungscode einlösen. Liefert true oder einen Fehlertext.
  async function joinWithCode(code, quiet) {
    code = normCode(code);
    if (code.length < 6) return 'Der Code ist zu kurz.';
    const db = sync.fb.db, u = sync.user;
    let inv;
    try { inv = await db.doc('invites/' + code).get(); } catch (e) { return 'Code konnte nicht geprüft werden – Verbindung?'; }
    if (!inv.exists) { localStorage.removeItem(INVITE_KEY); return 'Diesen Code gibt es nicht.'; }
    const d = inv.data();
    if (!(d.expires > Date.now())) { localStorage.removeItem(INVITE_KEY); return 'Dieser Code ist abgelaufen – bitte um einen neuen.'; }
    try { await db.doc('members/' + u.uid).set({ hid: d.hid, code, email: u.email || '', role: 'member', at: Date.now() }); }
    catch (e) { return 'Beitreten hat nicht geklappt (' + ((e && e.code) || 'Fehler') + ').'; }
    localStorage.removeItem(INVITE_KEY);
    if (!quiet) location.reload();
    return true;
  }
  function renderJoin() {
    return `<div class="login"><div class="lbox"><h1>Einkauf</h1><p>Angemeldet als ${esc((sync.user && sync.user.email) || '')}. Dieses Konto gehört noch zu keinem Haushalt.</p>
      <p>Gib den Einladungscode ein, den du bekommen hast:</p>
      <input id="joinCode" class="field" autocomplete="off" autocapitalize="characters" placeholder="Einladungscode" value="${esc(ui.joinCode || '')}">
      ${ui.joinErr ? `<p class="lerr">${esc(ui.joinErr)}</p>` : ''}
      <button class="btn wide" data-act="join">Beitreten</button>
      <button class="lforgot" data-act="logout">Abmelden</button></div></div>`;
  }
  // Export als Datei: in claude.ai über „downloads“, auf der Website als Download
  async function downloadText(name, text) {
    let dl = null; try { dl = window.claude && await window.claude.use('downloads'); } catch (e) { dl = null; }
    if (dl) { await dl.save({ filename: name, data: text }); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  // Umzug: Altbestand → erster Haushalt, eigenes Konto wird Verwalter
  async function migrateToHouseholds(name) {
    const db = sync.fb.db, u = sync.user;
    sync.migrating = true;
    const step = t => { ui.mig = t; render(null); };
    try {
      step('Sichere eure Daten …');
      await flush();
      const ent = entities();
      const backup = { exportedAt: new Date().toISOString(), config: ent.config, history: ent.history };
      for (const c of COLS) backup[c] = Object.entries(ent[c]).map(([id, data]) => ({ id, data }));
      try { await downloadText('einkauf-sicherung-vor-umzug.json', JSON.stringify(backup)); } catch (e) { /* Sicherung bleibt zusätzlich im Speicher */ }
      try { localStorage.setItem('einkauf-sicherung-vor-umzug', JSON.stringify(backup)); } catch (e) { /* zu groß für den Gerätespeicher */ }
      const hid = slugify(name) + '-' + newCode().slice(0, 4).toLowerCase();
      step('Lege euren Haushalt an …');
      await db.batch([
        { path: 'system/bootstrap', data: { admin: u.uid, hid, at: Date.now() } },
        { path: 'admins/' + u.uid, data: { email: u.email || '', at: Date.now() } },
        { path: 'households/' + hid, data: { name, createdBy: u.uid, at: Date.now() } },
        { path: 'members/' + u.uid, data: { hid, email: u.email || '', role: 'admin', at: Date.now() } },
      ]);
      const base = 'households/' + hid + '/';
      const jobs = [];
      for (const c of COLS) for (const [id, data] of Object.entries(ent[c])) jobs.push(() => db.doc(base + c + '/' + id).set(data));
      jobs.push(() => db.doc(base + 'config/main').set(ent.config));
      jobs.push(() => db.doc(base + 'meta/history').set(ent.history));
      let done = 0;
      for (let i = 0; i < jobs.length; i += 10) {
        await Promise.all(jobs.slice(i, i + 10).map(f => retry(f)));
        done = Math.min(jobs.length, i + 10); step(`Kopiere eure Daten … ${done} von ${jobs.length}`);
      }
      step('Prüfe die Kopie …');
      for (const c of COLS) {
        const n = (await db.collection(base + c).getAll()).length, want = Object.keys(ent[c]).length;
        if (n !== want) throw new Error(`${c}: ${n} statt ${want} kopiert`);
      }
      const code = await createInvite(hid);
      localStorage.setItem('einkauf-umzug-code', code);
      step('');
      location.reload();
    } catch (e) {
      console.warn('Umzug', e);
      sync.migrating = false;
      ui.mig = ''; ui.migErr = 'Umzug hat nicht geklappt: ' + ((e && (e.message || e.code)) || 'Fehler') + '. Es ist nichts verloren – eure Daten sind unverändert.';
      render(null);
    }
  }
  // Neuen Haushalt anlegen (nur Verwalter): Rezeptbuch und Einstellungen als Kopie, Liste/Plan/Vorrat leer
  async function createHousehold(name) {
    const db = sync.fb.db;
    const hid = slugify(name) + '-' + newCode().slice(0, 4).toLowerCase();
    const base = 'households/' + hid + '/';
    ui.hhBusy = 'Lege „' + name + '“ an …'; render(null);
    try {
      await db.doc('households/' + hid).set({ name, createdBy: sync.user.uid, at: Date.now() });
      const ent = entities();
      const jobs = Object.entries(ent.recipes).filter(([, r]) => !r.deletedAt).map(([id, data]) => () => db.doc(base + 'recipes/' + id).set(data));
      for (let i = 0; i < jobs.length; i += 10) {
        await Promise.all(jobs.slice(i, i + 10).map(f => retry(f)));
        ui.hhBusy = `Kopiere Rezepte … ${Math.min(jobs.length, i + 10)} von ${jobs.length}`; render(null);
      }
      // Einstellungen (Märkte, Kategorien, gelernte Zuordnungen) übernehmen; Zusatzpakete gelten als schon geladen
      const cfg = JSON.parse(JSON.stringify(ent.config));
      await db.doc(base + 'meta/history').set({ h: {} });
      await db.doc(base + 'config/main').set(cfg); // zuletzt: erst jetzt gilt der Haushalt als fertig
      const code = await createInvite(hid);
      ui.hhBusy = ''; ui.hhNew = { name, code };
      await loadHouseholds();
    } catch (e) {
      console.warn('Haushalt anlegen', e);
      ui.hhBusy = ''; ui.hhErr = 'Anlegen hat nicht geklappt: ' + ((e && (e.message || e.code)) || 'Fehler');
      render(null);
    }
  }
  async function loadHouseholds() {
    const db = sync.fb.db;
    try {
      const hs = await db.collection('households').getAll();
      const ms = await db.collection('members').getAll();
      ui.hhList = hs.map(h => ({ id: h.id, name: h.data().name, members: ms.filter(m => m.data().hid === h.id).map(m => m.data().email || '?') }))
        .sort((a, b) => a.name.localeCompare(b.name));
    } catch (e) { ui.hhList = []; ui.hhErr = 'Haushalte konnten nicht geladen werden.'; }
    render(null);
  }
  function shareInvite(code, who) {
    const url = location.href.split('#')[0].split('?')[0];
    const text = `${who ? who + ', d' : 'D'}u bist zu unserer Einkaufs-App eingeladen: ${url}\nDort auf „Registrieren“ tippen und diesen Code eingeben: ${code}\n(Gilt ${INVITE_DAYS} Tage.)`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else { try { navigator.clipboard.writeText(text); showToast('Einladung kopiert'); } catch (e) { /* nichts */ } }
  }
  function renderHouseholdSettings() {
    if (sync.mode !== 'firebase' || !sync.user) return '';
    let h = '';
    if (sync.legacy) {
      h += `<div class="sec"><h2>Haushalte einrichten</h2><p>Damit weitere Familien die App mit eigener Liste nutzen können, ziehen eure Daten einmalig in einen eigenen Haushalt. Du wirst dabei Verwalter. Vorher wird automatisch eine Sicherung heruntergeladen; die alten Daten bleiben zusätzlich erhalten.</p>`;
      if (ui.mig) h += `<p class="aibusy"><span class="spin"></span>${esc(ui.mig)}</p>`;
      else {
        h += `<input class="field" id="hhMigName" placeholder="Name eures Haushalts, z. B. Familie Muster" value="${esc(ui.hhMigName || '')}" autocomplete="off">`;
        if (ui.migErr) h += `<p class="lerr">${esc(ui.migErr)}</p>`;
        h += `<button class="btn" data-act="hhmigrate">Umzug starten</button>`;
      }
      return h + '</div>';
    }
    if (!sync.hid) return '';
    h += `<div class="sec"><h2>Haushalt${sync.hname ? ' · ' + esc(sync.hname) : ''}</h2><p>Wer mit einem Code beitritt, sieht dieselbe Liste, denselben Plan und dieselben Rezepte wie ihr.</p>`;
    const umzug = localStorage.getItem('einkauf-umzug-code');
    if (umzug) h += `<p class="okbox">Umzug erledigt ✓ Für deine Frau bzw. deinen Mann: nach dem nächsten Öffnen der App diesen Code eingeben: <b class="code">${esc(umzug)}</b></p><button class="btn ghost" data-act="hhshare" data-code="${esc(umzug)}">Code teilen</button> <button class="btn ghost slim" data-act="hhumzugok">Erledigt</button>`;
    if (ui.myInvite) h += `<p>Einladungscode (${INVITE_DAYS} Tage gültig): <b class="code">${esc(ui.myInvite)}</b></p><button class="btn ghost" data-act="hhshare" data-code="${esc(ui.myInvite)}">Einladung teilen</button>`;
    else h += `<button class="btn ghost" data-act="hhinvite">Mitglied einladen</button>`;
    h += '</div>';
    if (sync.isAdmin) {
      h += `<div class="sec"><h2>Haushalte verwalten</h2>`;
      if (!ui.hhList) h += `<button class="btn ghost" data-act="hhload">Haushalte anzeigen</button>`;
      else h += `<ul class="hhlist">${ui.hhList.map(x => `<li><span><b>${esc(x.name)}</b>${x.id === sync.hid ? ' (ihr)' : ''}</span><small>${esc(x.members.join(', ') || 'noch niemand beigetreten')}</small><button class="btn ghost slim" data-act="hhinv" data-hid="${esc(x.id)}">Code</button></li>`).join('')}</ul>`;
      if (ui.hhCode) h += `<p>Code für ${esc(ui.hhCode.name)}: <b class="code">${esc(ui.hhCode.code)}</b></p><button class="btn ghost" data-act="hhshare" data-code="${esc(ui.hhCode.code)}">Einladung teilen</button>`;
      if (ui.hhNew) h += `<p class="okbox">„${esc(ui.hhNew.name)}“ ist angelegt (mit Kopie eures Rezeptbuchs). Einladungscode: <b class="code">${esc(ui.hhNew.code)}</b></p><button class="btn ghost" data-act="hhshare" data-code="${esc(ui.hhNew.code)}">Einladung teilen</button>`;
      if (ui.hhBusy) h += `<p class="aibusy"><span class="spin"></span>${esc(ui.hhBusy)}</p>`;
      else h += `<input class="field" id="hhName" placeholder="Neuer Haushalt, z. B. Familie Müller" autocomplete="off" value="${esc(ui.hhNameDraft || '')}"><button class="btn" data-act="hhcreate">Haushalt anlegen</button>`;
      if (ui.hhErr) h += `<p class="lerr">${esc(ui.hhErr)}</p>`;
      h += '</div>';
    }
    return h;
  }
  // Eingaben in diesen Feldern merken, damit ein Neuzeichnen im Hintergrund sie nicht löscht
  const KEEP_FIELDS = { hhMigName: 'hhMigName', hhName: 'hhNameDraft', joinCode: 'joinCode' };
  document.addEventListener('input', e => { const k = KEEP_FIELDS[e.target && e.target.id]; if (k) ui[k] = e.target.value; }, true);
  async function householdAction(a, el) {
    if (a === 'join') {
      const code = (document.getElementById('joinCode') || {}).value || '';
      ui.joinCode = code; ui.joinErr = 'Prüfe den Code …'; render(null);
      const r = await joinWithCode(code);
      if (r !== true) { ui.joinErr = r; render({ sel: '#joinCode', pos: 'end' }); }
      return;
    }
    if (a === 'hhmigrate') {
      const name = ((document.getElementById('hhMigName') || {}).value || '').trim();
      ui.hhMigName = name;
      if (!name) { ui.migErr = 'Bitte einen Namen für euren Haushalt eingeben.'; render(null); return; }
      ui.migErr = ''; migrateToHouseholds(name); return;
    }
    if (a === 'hhinvite') {
      try { ui.myInvite = await createInvite(sync.hid); } catch (e) { showToast('Code konnte nicht erzeugt werden'); }
      render(null); return;
    }
    if (a === 'hhshare') { shareInvite(el.dataset.code); return; }
    if (a === 'hhumzugok') { localStorage.removeItem('einkauf-umzug-code'); render(null); return; }
    if (a === 'hhload') { loadHouseholds(); return; }
    if (a === 'hhinv') {
      const x = (ui.hhList || []).find(y => y.id === el.dataset.hid);
      try { ui.hhCode = { name: x ? x.name : el.dataset.hid, code: await createInvite(el.dataset.hid) }; } catch (e) { showToast('Code konnte nicht erzeugt werden'); }
      render(null); return;
    }
    if (a === 'hhcreate') {
      const name = ((document.getElementById('hhName') || {}).value || '').trim();
      ui.hhErr = '';
      if (!name) { ui.hhErr = 'Bitte einen Namen eingeben.'; render(null); return; }
      ui.hhNameDraft = ''; createHousehold(name); return;
    }
  }

  async function startSync() {
    if (window.__fbBoot) {
      // Eigene Website: Firebase (Anmeldung mit E-Mail und Passwort)
      sync.status = 'loading'; sync.mode = 'firebase';
      const fb = await window.__fbBoot;
      if (!fb) { sync.status = 'local'; scheduleRender(); return; }
      sync.fb = fb;
      fb.onUser(u => {
        sync.user = u || null;
        if (u && !sync.db && !sync.resolving) { sync.resolving = true; resolveHousehold(u); }
        else if (!u) { if (sync.db) { location.reload(); return; } sync.resolving = false; sync.status = 'login'; render(null); }
      });
      return;
    }
    let db = null;
    try { if (window.claude && typeof window.claude.use === 'function') db = await window.claude.use('db'); } catch (e) { db = null; }
    if (!db) { sync.status = 'local'; return; }
    sync.mode = 'claude';
    connect(db);
  }
  function connect(db) {
    sync.db = db; sync.status = 'loading';
    const err = e => { sync.lastErr = (e && (e.code || '') + (e.message ? ': ' + e.message : '')) || 'unbekannt'; if (e && e.code === 'revoked') { sync.status = 'local'; sync.db = null; } else if (!sync.ready) { sync.status = 'local'; sync.db = null; } else sync.broken = true; scheduleRender(); };
    try {
      for (const c of COLS) db.collection(c).onSnapshot(s => onCol(c, s), err);
      db.doc('config/main').onSnapshot(s => onDoc('config', s), err);
      db.doc('meta/history').onSnapshot(s => onDoc('history', s), err);
    } catch (e) { sync.status = 'local'; sync.db = null; return; }
    try { db.doc('meta/offers').onSnapshot(s => { if (s && s.exists && !ui.offBusy) { const d = s.data(); if (d && d.week && (!offers || d.at >= (offers.at || 0))) { offers = d; offersKeep(); scheduleRender(); } } }, () => {}); } catch (e) { /* Angebote sind Zusatz */ }
    setTimeout(() => { if (!sync.ready && sync.db) { sync.status = 'slow'; scheduleRender(); } }, 10000);
    setInterval(() => { if (sync.ready) flush(); }, 20000);
  }
  // ---- Hängt die Verbindung? ----
  // Auf dem iPhone kann Firestore nach dem Hintergrund oder schon beim Start stumm hängen bleiben: keine Fehlermeldung, aber auch
  // keine Änderungen mehr. Deshalb regelmäßig beim Server nachfragen und die App sonst neu laden. Hilft das nicht, einfacher Modus.
  // Ungespeichertes übersteht das Neuladen (keepPending).
  const PLAIN_KEY = 'einkauf-einfach', RELOAD_KEY = 'einkauf-neu-verbunden';
  const appStart = Date.now();
  let checking = false, lastPing = 0;
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);
  const reachable = () => within(fetch('https://firestore.googleapis.com/', { mode: 'no-cors', cache: 'no-store' }), 8000).then(() => true, () => false);
  const busy = () => dragging || ui.page || ui.sheet || isFieldEl(document.activeElement);
  function setLost(v) { if (!!sync.lost !== v) { sync.lost = v; scheduleRender(); } }
  async function checkSync(now) {
    if (sync.mode !== 'firebase' || sync.migrating || document.hidden || checking || sync.status === 'login' || sync.status === 'join' || (sync.fb && !sync.fb.ping)) return;
    const t0 = Date.now(), awake = t0 - Math.max(appStart, lastVisible);
    if (!sync.ready && awake < 12000) return;
    const stuck = !sync.ready || sync.broken || (sync.flushing && awake > 25000 && t0 - sync.flushStart > 25000);
    if (!stuck && !sync.lost && !now && t0 - lastPing < 60000) return;
    checking = true;
    try {
      let ok = !stuck;
      if (ok) { try { await within(sync.fb.ping(), 10000); } catch (e) { ok = !/timeout|unavailable/.test((e && e.code) || ''); } }
      if (document.hidden || lastVisible > t0) return; // zwischendurch im Hintergrund: Ergebnis sagt nichts
      if (ok) { lastPing = Date.now(); setLost(false); return; }
      setLost(true);
      if (busy() || !(await reachable()) || document.hidden || busy()) return; // kein Netz: Neuladen hilft nicht
      const plain = !!localStorage.getItem(PLAIN_KEY), ago = Date.now() - (+localStorage.getItem(RELOAD_KEY) || 0);
      if (ago < (!plain ? 30000 : sync.ready ? 300000 : 120000)) return;
      if (sync.user && (!sync.ready || ago < 600000)) localStorage.setItem(PLAIN_KEY, '1');
      localStorage.setItem(RELOAD_KEY, String(Date.now()));
      save(true); location.reload();
    } catch (e) { console.warn('Verbindung prüfen', e); } finally { checking = false; }
  }
  // Zahnrad → Konto → „Verbindung testen“: zeigt Schritt für Schritt, woran es hängt (z. B. für ein Bildschirmfoto)
  async function connTest() {
    const out = ui.connTest = [{ ok: true, text: `Status: ${sync.status}${sync.fb.plain ? ', einfacher Modus' : ''}${sync.lastErr ? ', ' + sync.lastErr : ''}` }];
    const step = async (name, fn) => {
      const t = Date.now(), row = { ok: true, text: name + ': läuft …' }; out.push(row); render(null);
      try { const r = await within(fn(), 12000); row.ok = r !== false; row.text = `${name}: ${r === false ? 'nicht erreichbar' : typeof r === 'number' ? 'Antwort ' + r : 'OK'}`; if (typeof r === 'number') row.ok = r === 200; return true; }
      catch (e) { row.ok = false; row.text = `${name}: ${(e && (e.code || e.name)) || 'Fehler'}${e && e.message ? ' – ' + String(e.message).slice(0, 140) : ''}`; }
      finally { row.text += ` (${((Date.now() - t) / 1000).toFixed(1).replace('.', ',')} s)`; render(null); }
    };
    let token = null;
    await step('1 Datenbank-Adresse', reachable);
    await step('2 Anmeldung erneuern', async () => { token = await sync.fb.token(); });
    if (token) await step('3 Direkte Abfrage', () => sync.fb.rest(token));
    await step('4 Abfrage über Firebase', async () => { await sync.fb.ping(); });
  }
  setInterval(() => checkSync(), 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => checkSync(true), 1500); });
  window.addEventListener('online', () => setTimeout(() => checkSync(true), 1500));

  const SYNC_TEXT = {
    local: 'Nur auf diesem Gerät gespeichert – der gemeinsame Speicher ist gerade nicht erreichbar.',
    loading: 'Verbinde mit dem gemeinsamen Speicher …',
    slow: 'Der gemeinsame Speicher antwortet gerade nicht – Änderungen werden nachgeholt.',
    shared: 'Gemeinsam gespeichert: Ihr seht beide dieselbe Liste, denselben Plan und dieselben Rezepte.',
    offline: 'Gerade offline – Änderungen bleiben hier und werden gespeichert, sobald wieder Netz da ist.',
    readonly: 'Nur lesen: Für dieses Konto fehlen die Schreibrechte.',
    login: 'Bitte anmelden.',
    full: 'Der gemeinsame Speicher ist voll. Löscht alte Rezepte oder Fotos.',
  };
  // Angefangener Text vom letzten Mal: als Eintrag übernehmen
  try { addValue = localStorage.getItem(DRAFT_KEY) || ''; } catch (e) { /* ohne weiter */ }
  if (commitAdd()) save();
  startSync();

  // Beim Tippen (Tastatur offen) die Reiter-Leiste ausblenden, damit mehr von der Liste sichtbar bleibt
  const isField = isFieldEl;
  document.addEventListener('focusin', e => { if (isField(e.target)) document.body.classList.add('typing'); });
  // iPhone-Tastatur: Fenster (Sheets) an den sichtbaren Bereich über der Tastatur anpassen
  function fitViewport() {
    const vv = window.visualViewport; if (!vv) return;
    const st = document.documentElement.style;
    st.setProperty('--vvh', Math.round(vv.height) + 'px');
    st.setProperty('--vvt', Math.round(vv.offsetTop) + 'px');
    const kb = window.innerHeight - vv.height > 120;
    document.documentElement.classList.toggle('kb', kb);
    if (!kb) setTimeout(syncTyping, 60);
    if (kb) {
      const a = document.activeElement;
      if (a && isField(a) && a.closest('.sheet')) a.scrollIntoView({ block: 'nearest' });
    }
  }
  if (window.visualViewport) {
    visualViewport.addEventListener('resize', fitViewport);
    visualViewport.addEventListener('scroll', fitViewport);
    fitViewport();
  }
  document.addEventListener('focusout', () => setTimeout(syncTyping, 60));
  // Sicherheitsnetz: jede Berührung prüft, ob wirklich noch ein Feld aktiv ist
  document.addEventListener('touchstart', () => setTimeout(syncTyping, 0), { passive: true, capture: true });
  render(null);
  // für Tests und Fehlersuche
  window.__app = { get state() { return state; }, get ui() { return ui; }, sync, aiRun, aiErrorText, aiLogRead, AI_TASKS, packPhotos };
})();
