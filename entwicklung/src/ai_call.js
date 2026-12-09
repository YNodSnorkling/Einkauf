// Ein einzelner Gemini-Aufruf über Firebase AI Logic – ohne Wiederholung.
// Welche Aufgabe welches Modell, Zeitlimit und Wiederholung bekommt, entscheidet die App (app.js → AI_TASKS).
// Liegt in einer eigenen Datei, damit er sich mit einer nachgebauten Firebase-Bibliothek testen lässt.
window.__makeAiCall = function (aiBase) {
  // einfaches Schema der App ({type, props, optional, items, enum}) → Schema der Firebase-Bibliothek
  function toSchema(S, d) {
    switch (d.type) {
      case 'object': {
        const properties = {};
        for (const [k, v] of Object.entries(d.props)) properties[k] = toSchema(S, v);
        return S.object({ properties, optionalProperties: d.optional || [] });
      }
      case 'array': return S.array({ items: toSchema(S, d.items) });
      case 'integer': return S.integer();
      case 'number': return S.number();
      case 'boolean': return S.boolean();
      default: return d.enum ? S.enumString({ enum: d.enum }) : S.string();
    }
  }
  // Rückfall, falls die Bibliothek keinen Schema-Baukasten hat: das gleiche Schema als schlichtes Objekt
  function rawSchema(d) {
    switch (d.type) {
      case 'object': {
        const properties = {};
        for (const [k, v] of Object.entries(d.props)) properties[k] = rawSchema(v);
        return { type: 'OBJECT', properties, required: Object.keys(d.props).filter(k => !(d.optional || []).includes(k)) };
      }
      case 'array': return { type: 'ARRAY', items: rawSchema(d.items) };
      case 'integer': return { type: 'INTEGER' };
      case 'number': return { type: 'NUMBER' };
      case 'boolean': return { type: 'BOOLEAN' };
      default: return d.enum ? { type: 'STRING', format: 'enum', enum: d.enum } : { type: 'STRING' };
    }
  }
  return async function call({ model, prompt, images = [], schema = null, url = false, thinking = null, temperature, timeout = 45000 }) {
    const { m, ai } = await aiBase();
    const generationConfig = {};
    if (schema) {
      generationConfig.responseMimeType = 'application/json';
      try { generationConfig.responseSchema = toSchema(m.Schema, schema); } catch (e) { generationConfig.responseSchema = rawSchema(schema); }
    }
    if (typeof temperature === 'number') generationConfig.temperature = temperature;
    if (thinking) generationConfig.thinkingConfig = { thinkingLevel: (m.ThinkingLevel && m.ThinkingLevel[thinking]) || thinking };
    const params = { model, generationConfig };
    if (url) params.tools = [{ urlContext: {} }];
    const gm = m.getGenerativeModel(ai, params, { timeout });
    const parts = [prompt, ...images.map(i => ({ inlineData: { data: i.data, mimeType: i.mime } }))];
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    let timer;
    // eigene Zeitgrenze zusätzlich zur Bibliothek, falls die Verbindung einfach hängen bleibt
    const guard = new Promise((_, rej) => {
      timer = setTimeout(() => {
        if (ctl) ctl.abort();
        rej(Object.assign(new Error('timeout nach ' + Math.round(timeout / 1000) + ' s'), { code: 'timeout' }));
      }, timeout + 2000);
    });
    try {
      const r = await Promise.race([gm.generateContent(parts, ctl ? { signal: ctl.signal, timeout } : undefined), guard]);
      return r.response.text();
    } finally { clearTimeout(timer); }
  };
};
