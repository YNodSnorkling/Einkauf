// Nachgebauter Gemini-Aufruf (gleiche Schnittstelle wie ai_call.js → call()).
// Verhalten für die nächsten Aufrufe lässt sich über window.__aiQueue vorgeben:
//   { delay: ms, fail: 'Meldung', code: '…', raw: 'Antworttext', hidden: true (App geht währenddessen in den Hintergrund) }
window.__aiCalls = [];
window.__aiQueue = [];
window.__aiSim = async req => {
  window.__aiCalls.push({ model: req.model, prompt: req.prompt, n: (req.images || []).length, url: !!req.url, schema: req.schema ? JSON.stringify(req.schema) : '', thinking: req.thinking, timeout: req.timeout, at: Date.now() });
  const b = window.__aiQueue.length ? window.__aiQueue.shift() : {};
  if (b.hidden) {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  }
  await new Promise(r => setTimeout(r, b.delay != null ? b.delay : 150));
  if (b.hidden) {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  }
  if (b.fail) { const e = new Error(b.fail); if (b.code) e.code = b.code; throw e; }
  if (b.raw != null) return b.raw;
  if (window.__aiFail) throw new Error(window.__aiFail);
  const a = window.__aiAnswer(req);
  if (a == null) return window.__aiReply;
  return typeof a === 'string' ? a : JSON.stringify(a);
};
window.__aiAnswer = req => {
  const p = req.prompt;
  if (/Antworte nur mit: OK/.test(p)) return 'OK';
  if (/Ordne jedem Listeneintrag/.test(p)) {
    window.__matchPrompt = p;
    const items = p.split('(Nummer: Eintrag):\n')[1].split('\n\n')[0].split('\n').map(l => l.match(/^(\d+): (.+)$/)).filter(Boolean);
    const code = (m, name) => { const r = new RegExp('^(' + m + '\\d+): ' + name, 'm').exec(p); return r && r[1]; };
    const treffer = [];
    for (const [, e, label] of items) {
      if (/lachs/i.test(label)) { for (const m of ['aldi', 'globus']) { const c = code(m, 'Lachsfilet'); if (c) treffer.push({ e: +e, a: c, g: 'genau' }); } }
      if (/äpfel/i.test(label)) { const c = code('globus', 'Äpfel'); if (c) treffer.push({ e: +e, a: c, g: 'aehnlich' }); }
    }
    treffer.push({ e: 99, a: 'aldi1', g: 'genau' }, { e: 1, a: 'gibtsnicht7', g: 'genau' }); // Unsinn wird ignoriert
    return { treffer };
  }
  if (/„Zum Prospekt“/.test(p)) return { url: 'https://wasgau-dlog.1kcloud.com/abc123/' };
  if (/Angebote, die du dort findest/.test(p)) {
    window.__offerPrompts = (window.__offerPrompts || []).concat([p]);
    if (/rewe\.de/.test(p)) return { fehler: 'Seite nicht erreichbar' };
    return { gueltig: '7.12.–12.12.', angebote: [{ name: 'Lachsfilet 500 g', preis: '7,49 €' }, { name: 'Äpfel 1 kg', preis: '1,59 €' }] };
  }
  if (/Supermarkt-Kategorien/.test(p)) {
    window.__catPrompt = p;
    const items = p.split('Einträge:\n')[1].split('\n\n')[0].split('\n').filter(Boolean);
    return { items: items.map(it => ({ item: it, cat: it === 'wfzq brrk' ? 'drogerie' : 'gibtsnicht' })) };
  }
  if (/für jede Mahlzeit ein Gericht/.test(p)) {
    window.__fillPrompt = p;
    const slots = [...p.matchAll(/^- (\d{4}-\d\d-\d\d\|\w+):/gm)].map(m => m[1]);
    const own = p.split('★ = Favorit):\n')[1].split('\n\n')[0].split('\n').map(l => l.match(/^(\w+): (.+?)(?: \(\d+ Min\))?(?: ★)?$/)).filter(Boolean).map(m => ({ id: m[1], t: m[2] }));
    return { plan: slots.map((sl, i) => (i % 2 === 0 && own[i])
      ? { slot: sl, rid: own[i].id, title: own[i].t, time: 30, reason: 'Test ' + i }
      : { slot: sl, rid: '', title: 'Neues Gericht ' + i, time: 25, reason: 'Test ' + i }) };
  }
  if (/Schreibe ein alltagstaugliches/.test(p)) {
    const t = (p.match(/für „(.+?)“/) || [])[1];
    if (window.__dishFail && t === window.__dishFail) throw new Error('503 This model is currently experiencing high demand');
    return { title: t, time: 25, tags: ['Schnell'], ingredients: ['200 g Nudeln', '1 Zwiebel'], steps: ['Kochen.'] };
  }
  return null;
};
