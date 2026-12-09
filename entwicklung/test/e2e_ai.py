"""KI-Anbindung unter verschiedenen Bedingungen testen.
Teil 1: der einzelne Aufruf (src/ai_call.js) mit nachgebauter Firebase-Bibliothek.
Teil 2: die Regeln der App (aiRun: Modellwahl, Zeitlimit, Ausweichmodell, Hintergrund, Protokoll) mit simuliertem Gemini.
"""
import pathlib, sys, subprocess, time, re, shutil, json
from playwright.sync_api import sync_playwright

fails = []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)

# ---------- Teil 1: Testseite für ai_call.js ----------
call_js = pathlib.Path('src/ai_call.js').read_text()
unit_html = """<!DOCTYPE html><html><body><script>""" + call_js + """</script><script>
window.__log = [];
const S = { object: o => ({ k: 'object', ...o }), array: o => ({ k: 'array', ...o }), string: () => ({ k: 'string' }), integer: () => ({ k: 'integer' }),
  number: () => ({ k: 'number' }), boolean: () => ({ k: 'boolean' }), enumString: o => ({ k: 'enum', ...o }) };
window.__mode = {};
const m = { Schema: S, ThinkingLevel: { LOW: 'LOW', MINIMAL: 'MINIMAL' },
  getGenerativeModel: (ai, params, ro) => ({ generateContent: (parts, opts) => {
    window.__log.push({ params, ro, parts, opts });
    const md = window.__mode;
    if (md.hang) return new Promise(() => {});
    if (md.fail) return Promise.reject(new Error(md.fail));
    return Promise.resolve({ response: { text: () => md.text || '{"a":1}' } });
  } }) };
window.__call = window.__makeAiCall(async () => ({ m: window.__noSchema ? { ...m, Schema: undefined, ThinkingLevel: undefined } : m, ai: {} }));
</script></body></html>"""

# ---------- Teil 2: Website mit nachgebautem Firebase + Gemini ----------
src = pathlib.Path('site/index.html').read_text()
fake = pathlib.Path('test/fake_db.js').read_text() + '\n' + pathlib.Path('test/fake_ai.js').read_text()
fb = """<script>window.__noClaude = true;</script><script>""" + fake + """</script><script>
(() => {
  const user = { email: 'test@example.com', uid: 'u1' };
  window.__fbResolve({ db: window.__fakeDb, user: () => user, onUser: cb => setTimeout(() => cb(user), 30),
    signIn: async () => {}, signOut: async () => {}, resetPassword: async () => {}, ai: { call: req => window.__aiSim(req) } });
})();
</script>"""
d = pathlib.Path('/tmp/aitest'); shutil.rmtree(d, ignore_errors=True); d.mkdir()
(d / 'unit.html').write_text(unit_html)
(d / 'index.html').write_text(re.sub(r'<script type="module">.*?</script>', lambda m: fb, src, flags=re.S))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8767', '--directory', str(d)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
errors = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844})
        U = ctx.new_page(); U.on('pageerror', lambda e: errors.append(str(e)))
        U.goto('http://localhost:8767/unit.html')
        SCH = {'type': 'object', 'props': {'plan': {'type': 'array', 'items': {'type': 'object', 'props': {'slot': {'type': 'string', 'enum': ['a|abend']}, 'rid': {'type': 'string'}}, 'optional': ['rid']}}}}
        r = U.evaluate("s => window.__call({ model: 'gemini-3.5-flash-lite', prompt: 'x', schema: s, thinking: 'LOW', timeout: 30000 }).then(t => ({ t, l: window.__log.at(-1) }))", SCH)
        gc = r['l']['params']['generationConfig']
        check(r['t'] == '{"a":1}', 'Aufruf liefert den Antworttext')
        check(gc['responseMimeType'] == 'application/json' and gc['responseSchema']['k'] == 'object', 'Festes Antwortformat über den Schema-Baukasten')
        check(gc['responseSchema']['properties']['plan']['items']['properties']['slot']['k'] == 'enum', 'Auswahlliste (enum) wird übergeben')
        check(gc['responseSchema']['properties']['plan']['items']['optionalProperties'] == ['rid'], 'Optionale Felder werden übergeben')
        check(gc['thinkingConfig'] == {'thinkingLevel': 'LOW'}, 'Nachdenk-Stufe wird übergeben')
        check(r['l']['ro'] == {'timeout': 30000} and r['l']['opts']['timeout'] == 30000, 'Zeitlimit an die Bibliothek übergeben')
        check('tools' not in r['l']['params'], 'Ohne Link keine Werkzeuge')
        r = U.evaluate("() => window.__call({ model: 'm', prompt: 'x', url: true, images: [{ mime: 'image/jpeg', data: 'QUJD' }] }).then(() => window.__log.at(-1))")
        check(r['params']['tools'] == [{'urlContext': {}}], 'Link: Webseiten-Werkzeug eingeschaltet')
        check(r['parts'][1] == {'inlineData': {'data': 'QUJD', 'mimeType': 'image/jpeg'}}, 'Fotos werden als Bilddaten mitgeschickt')
        check(r['params']['generationConfig'] == {}, 'Ohne Format/Nachdenken: keine Extras')
        U.evaluate('window.__noSchema = true')
        r = U.evaluate("s => window.__call({ model: 'm', prompt: 'x', schema: s, thinking: 'LOW' }).then(() => window.__log.at(-1).params.generationConfig)", SCH)
        check(r['responseSchema']['type'] == 'OBJECT' and r['responseSchema']['required'] == ['plan'] and r['responseSchema']['properties']['plan']['items']['required'] == ['slot'], 'Rückfall ohne Schema-Baukasten: schlichtes Schema')
        check(r['thinkingConfig'] == {'thinkingLevel': 'LOW'}, 'Nachdenk-Stufe auch ohne Aufzählung der Bibliothek')
        U.evaluate('window.__noSchema = false; window.__mode = { hang: true }')
        t0 = time.time()
        r = U.evaluate("() => window.__call({ model: 'm', prompt: 'x', timeout: 300 }).then(() => 'ok', e => ({ code: e.code, msg: e.message, aborted: window.__log.at(-1).opts.signal.aborted }))")
        dt = time.time() - t0
        check(r['code'] == 'timeout' and r['aborted'] and dt < 4, f'Hängende Verbindung: eigenes Zeitlimit greift und bricht ab ({dt:.1f} s)')
        U.evaluate("window.__mode = { fail: 'Load failed' }")
        r = U.evaluate("() => window.__call({ model: 'm', prompt: 'x' }).then(() => 'ok', e => e.message)")
        check(r == 'Load failed', 'Netzfehler wird unverändert weitergegeben')

        # ---------- Teil 2 ----------
        A = ctx.new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
        A.goto('http://localhost:8767/index.html')
        ok = False
        for _ in range(80):
            if A.evaluate('!!(window.__app && window.__app.aiRun && window.__app.sync && window.__app.sync.ready)'): ok = True; break
            A.wait_for_timeout(100)
        check(ok, 'App mit simuliertem Gemini gestartet')
        PLAN = {'type': 'object', 'props': {'plan': {'type': 'array', 'items': {'type': 'object', 'props': {'slot': {'type': 'string'}}}}}}
        def run(queue, task='plan', prompt='Testaufgabe', schema=PLAN, reply='{"plan":[{"slot":"x"}]}'):
            return A.evaluate("""async ([q, task, prompt, schema, reply]) => {
              window.__aiCalls.length = 0; window.__aiQueue = q; window.__aiReply = reply;
              const t0 = Date.now();
              try { const r = await window.__app.aiRun(task, { prompt, schema }); return { ok: true, r, calls: window.__aiCalls, ms: Date.now() - t0 }; }
              catch (e) { return { ok: false, msg: e.message, text: window.__app.aiErrorText(e), calls: window.__aiCalls, ms: Date.now() - t0 }; }
            }""", [queue, task, prompt, schema, reply])
        models = lambda r: [c['model'] for c in r['calls']]

        r = run([])
        check(r['ok'] and models(r) == ['gemini-3.5-flash-lite'], 'Normalfall: ein Aufruf, schnelles Modell')
        r = run([{'fail': '[500 ] This model is currently experiencing high demand.'}])
        check(r['ok'] and models(r) == ['gemini-3.5-flash-lite', 'gemini-3.6-flash'], 'Überlastung: weicht einmal auf das zweite Modell aus')
        r = run([{'fail': '[503 ] Service Unavailable'}, {'fail': '[500 ] high demand'}])
        check(not r['ok'] and len(r['calls']) == 2 and 'überlastet' in r['text'], f'Beide überlastet: nach 2 Versuchen klare Meldung ({r["ms"] / 1000:.1f} s)')
        r = run([{'fail': '[400 ] INVALID_ARGUMENT: thinking_level is not supported for this model'}])
        c = r['calls']
        check(r['ok'] and len(c) == 2 and c[0]['model'] == c[1]['model'] and c[1]['thinking'] is None and c[1]['schema'] == '', 'Einstellung nicht unterstützt: gleiches Modell ohne Extras')
        r = run([{'fail': 'Firebase App Check token is invalid.', 'code': 'AI/fetch-error'}])
        check(not r['ok'] and len(r['calls']) == 1 and 'App Check' in r['text'], 'App-Check-Fehler: kein sinnloses Wiederholen')
        r = run([{'fail': 'AppCheck: Fetch failed (appCheck/fetch-network-error).', 'code': 'appCheck/fetch-network-error'}])
        check(r['ok'] and len(r['calls']) == 2, 'App Check kurz nicht erreichbar: zweiter Versuch klappt')
        r = run([{'fail': 'AppCheck: Requests throttled (appCheck/throttled).', 'code': 'appCheck/throttled'}] * 3)
        check(not r['ok'] and 'kurz gesperrt' in r['text'], f"App Check gedrosselt: verständliche Meldung ({r['text']})")
        r = run([{'raw': 'Hier ist leider nur Text ohne Daten'}])
        check(r['ok'] and len(r['calls']) == 2, 'Unlesbare Antwort: zweites Modell')
        r = run([{'raw': '{"plan":[{"slot":"a"},{"slot":"b"},{"sl'}])
        check(r['ok'] and len(r['r']['plan']) == 2 and len(r['calls']) == 1, 'Abgeschnittene Antwort: vollständiger Teil wird gerettet')
        r = run([{'fail': 'timeout nach 30 s', 'code': 'timeout'}, {'fail': 'timeout nach 30 s', 'code': 'timeout'}])
        check(not r['ok'] and 'zu lange' in r['text'], 'Zeitlimit: verständliche Meldung')
        r = run([{'fail': 'AI: Error fetching from … Load failed (AI/error)', 'hidden': True}])
        check(r['ok'] and models(r) == ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite'], 'App kurz im Hintergrund: gleiche Anfrage danach neu')
        r = run([{'fail': 'AI: Error fetching from … Load failed (AI/error)'}, {'fail': 'Load failed'}])
        check(not r['ok'] and 'Verbindung' in r['text'] and len(r['calls']) == 2, 'Verbindungsabbruch bei offener App: zweites Modell, dann klare Meldung')
        r = run([{'delay': 3000}])
        check(r['ok'] and r['ms'] >= 3000, 'Langsame Antwort (3 s) kommt an')
        # Anfrage direkt nach dem Zurückkehren in die App wartet kurz (iOS-Fehler)
        r = A.evaluate("""async () => {
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'));
          await new Promise(r => setTimeout(r, 100));
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange'));
          const tv = Date.now(); window.__aiCalls.length = 0; window.__aiQueue = []; window.__aiReply = '{"plan":[]}';
          await window.__app.aiRun('plan', { prompt: 'x', schema: { type: 'object', props: { plan: { type: 'array', items: { type: 'string' } } } } });
          return window.__aiCalls[0].at - tv; }""")
        check(r >= 1150, f'Nach Rückkehr in die App: {r} ms Wartezeit vor der Anfrage')
        # Hintergrund vor dem Start: wartet, bis die App wieder sichtbar ist
        r = A.evaluate("""async () => {
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'));
          window.__aiCalls.length = 0; window.__aiQueue = []; window.__aiReply = '{"plan":[]}';
          const p = window.__app.aiRun('plan', { prompt: 'x', schema: { type: 'object', props: { plan: { type: 'array', items: { type: 'string' } } } } });
          await new Promise(r => setTimeout(r, 800));
          const before = window.__aiCalls.length;
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange'));
          await p; return [before, window.__aiCalls.length]; }""")
        check(r == [0, 1], 'Im Hintergrund wird keine Anfrage gestartet, erst nach Rückkehr')
        # Zeitlimits und Modelle je Aufgabe
        tasks = A.evaluate('window.__app.AI_TASKS')
        check(all(len(t['models']) >= 2 for k, t in tasks.items() if k != 'test') and max(t['timeout'] for t in tasks.values()) <= 60000, 'Jede Aufgabe: Ausweichmodell und Zeitlimit höchstens 60 s')
        check(tasks['categorize']['thinking'] == 'MINIMAL' and tasks['plan']['thinking'] == 'LOW', 'Wenig Nachdenken für schnelle Aufgaben')
        worst = max(t['timeout'] * 2 + 2 * 2000 + 800 for k, t in tasks.items() if k != 'test')
        check(worst <= 125000, f'Schlimmster Fall begrenzt: höchstens {worst / 1000:.0f} s statt beliebig langer Kette')
        log = A.evaluate('window.__app.aiLogRead()')
        check(len(log) >= 10 and any(not x['ok'] for x in log) and all('task' in x and 'model' in x and 'ms' in x for x in log), 'Protokoll zeichnet Aufgabe, Modell, Dauer und Fehler auf')
        b.close()
finally:
    srv.terminate()
check(not errors, f'Keine JS-Fehler {errors[:3]}')
print(f'\n{len(fails)} Fehler'); sys.exit(1 if fails else 0)
