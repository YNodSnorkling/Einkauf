import pathlib, sys, subprocess, time, re, shutil
from playwright.sync_api import sync_playwright
# Testfassung der Website: Firebase durch einen Nachbau ersetzt (gleiche Schnittstelle wie der echte Baustein)
src = pathlib.Path('site/index.html').read_text()
fake = pathlib.Path('test/fake_db.js').read_text() + '\n' + pathlib.Path('test/fake_ai.js').read_text()
fb = """<script>window.__noClaude = true;</script><script>""" + fake + """</script><script>
(() => {
  const subs = [];
  let user = JSON.parse(localStorage.getItem('fakeUser') || 'null');
  const fire = () => subs.forEach(f => f(user));
  window.__fbResolve({ db: window.__fakeDb, user: () => user, onUser: cb => { subs.push(cb); setTimeout(() => cb(user), 50); },
    signIn: async (e, p) => { if (p !== 'geheim') { const err = new Error('x'); err.code = 'auth/invalid-credential'; throw err; } user = { email: e, uid: 'u1' }; localStorage.setItem('fakeUser', JSON.stringify(user)); fire(); },
    signOut: async () => { user = null; localStorage.removeItem('fakeUser'); fire(); }, resetPassword: async () => {},
    ai: { call: req => window.__aiSim(req) } });
})();
</script>"""
test_html = re.sub(r'<script type="module">.*?</script>', lambda m: fb, src, flags=re.S)
d = pathlib.Path('/tmp/sitetest'); shutil.rmtree(d, ignore_errors=True); d.mkdir()
(d / 'index.html').write_text(test_html)
shutil.copy('site/rezepte-paket-1.json', d / 'rezepte-paket-1.json')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766', '--directory', str(d)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
errors, fails = [], []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
def wait_for(pg, fn, t=5000):
    end = time.time() + t / 1000
    while time.time() < end:
        try:
            if fn(): return True
        except Exception: pass
        pg.wait_for_timeout(100)
    return fn()
texts = lambda pg: pg.eval_on_selector_all('#open .row .txt', 'els => els.map(e => e.value)')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844})
        # Tastatur-Simulation: visualViewport wie auf dem iPhone (Fenster bleibt gleich hoch, sichtbarer Bereich schrumpft)
        ctx.add_init_script('''(() => {
          const vv = new EventTarget(); vv.height = innerHeight; vv.offsetTop = 0; vv.width = innerWidth;
          Object.defineProperty(window, 'visualViewport', { get: () => vv });
          window.__kb = (h, top = 0) => {
            vv.height = innerHeight - h; vv.offsetTop = top; vv.dispatchEvent(new Event('resize'));
            let k = document.getElementById('__fakekb');
            if (!h) { if (k) k.remove(); return; }
            if (!k) { k = document.createElement('div'); k.id = '__fakekb'; k.style.cssText = 'position:fixed;left:0;right:0;bottom:0;background:#9aa0aa;z-index:9999;display:flex;align-items:center;justify-content:center;font:16px sans-serif;color:#222;pointer-events:none'; k.textContent = 'TASTATUR'; document.body.appendChild(k); }
            k.style.height = h + 'px';
          };
        })()''')
        wiki_calls = []
        def wiki(route):
            wiki_calls.append(route.request.url)
            route.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body='{"query":{"pages":{"1":{"index":1,"thumbnail":{"source":"https://upload.wikimedia.org/x/Test.jpg"}}}}}')
        ctx.route('https://*.wikipedia.org/**', wiki)
        ctx.route('https://upload.wikimedia.org/**', lambda r: r.fulfill(status=404, body=''))
        A = ctx.new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
        A.goto('http://localhost:8766/index.html')
        check(wait_for(A, lambda: A.locator('.login').count() == 1), 'Anmeldemaske erscheint')
        A.fill('#lgEmail', 'papa@example.com'); A.fill('#lgPw', 'falsch'); A.click('[data-act="login"]')
        check(wait_for(A, lambda: 'stimmen nicht' in A.inner_text('.login')), 'Falsches Passwort wird gemeldet')
        A.fill('#lgPw', 'geheim'); A.press('#lgPw', 'Enter')
        check(wait_for(A, lambda: A.locator('.login').count() == 0 and A.locator('.nav').count() == 1), 'Nach Anmeldung: App')
        check(wait_for(A, lambda: A.evaluate('window.__fakeStore.has("config/main")')), 'Gemeinsamer Stand angelegt')
        check(wait_for(A, lambda: A.evaluate('window.__app.state.recipes.length') > 120, 8000), 'Rezeptpaket geladen')
        n_after = A.evaluate('window.__app.state.recipes.length')
        check(A.evaluate("window.__app.state.recipes.filter(r => r.pack && /^bilder\\/[a-z0-9-]+\\.webp$/.test(r.photo)).length") == sum(1 for x in __import__('json').load(open('site/rezepte-paket-1.json')) if x.get('photo')), 'Paket-Rezepte haben eigene Gerichtsfotos')
        check(not wiki_calls, 'Für Paket-Rezepte keine Wikipedia-Suche mehr')
        # Altbestand: frühere Wikipedia-Fotos werden ersetzt, selbst gewählte Fotos bleiben
        A.evaluate('''() => { const rs = window.__app.state.recipes.filter(r => r.pack);
          rs[0].photo = 'https://upload.wikimedia.org/wikipedia/commons/thumb/x/Gruenkohl.jpg'; rs[1].photo = ''; rs[2].photo = 'data:image/jpeg;base64,AAAA';
          window.__ids = [rs[0].id, rs[1].id, rs[2].id]; }''')
        A.evaluate('window.__app.packPhotos()')
        ph = lambda: A.evaluate('window.__ids.map(id => window.__app.state.recipes.find(r => r.id === id).photo)')
        check(wait_for(A, lambda: ph()[0].startswith('bilder/') and ph()[1].startswith('bilder/'), 5000), 'Alte Wikipedia-Fotos und fehlende Fotos werden ersetzt')
        check(ph()[2] == 'data:image/jpeg;base64,AAAA', 'Eigenes Foto bleibt')
        A.click('button.add'); A.keyboard.type('Milch'); A.locator('.top h1').click()
        B = ctx.new_page(); B.on('pageerror', lambda e: errors.append(str(e)))
        B.goto('http://localhost:8766/index.html')
        check(wait_for(B, lambda: texts(B) == ['Milch']), 'Zweites Gerät (angemeldet) sieht Milch')
        B.wait_for_timeout(2500)
        check(B.evaluate('window.__app.state.recipes.length') == n_after and A.evaluate('window.__app.state.recipes.length') == n_after, 'Paket nicht doppelt geladen')
        # Import der Export-Datei
        exp = {'config': A.evaluate('JSON.parse(JSON.stringify((({markets,categories,overrides,marketOverrides,slots,defaultPortions,defaultMarket,v}) => ({markets,categories,overrides,marketOverrides,slots,defaultPortions,defaultMarket,v}))(window.__app.state)))'),
               'history': {'h': {}}, 'rows': [{'id': 'x1', 'data': {'text': 'Klopapier', 'done': False, 'pos': 1024}}], 'plan': [],
               'recipes': [{'id': 'rz', 'data': {'title': 'Importiertes Rezept', 'portions': 4, 'ingredients': '1 Kürbis', 'steps': '', 'tags': []}}], 'pantry': []}
        pathlib.Path('/tmp/export.json').write_text(__import__('json').dumps(exp))
        A.click('[aria-label="Einstellungen"]')
        check('Angemeldet als papa@example.com' in A.inner_text('.page'), 'Konto in den Einstellungen')
        A.set_input_files('#importJson', '/tmp/export.json')
        check(wait_for(A, lambda: A.evaluate('window.__app.state.recipes.map(r => r.title)') == ['Importiertes Rezept']), 'Import übernimmt Rezepte')
        check(wait_for(B, lambda: texts(B) == ['Klopapier']), 'Import kommt beim zweiten Gerät an')
        # KI-Import aus Text (zwei Rezepte nacheinander)
        A.click('[aria-label="Zurück"]'); A.click('[data-tab="rezepte"]')
        A.evaluate("""window.__aiReply = '```json\\n' + JSON.stringify({recipes: [
          {title: 'Rouladen', portions: 4, time: 120, tags: ['Fleisch'], ingredients: ['6 Rinderrouladen', '2 EL Senf', 'Salz', 'Soße:', '200 ml Rotwein (optional)'], steps: ['Rouladen bestreichen.', 'Schmoren.'], dishPhoto: -1},
          {title: 'Semmelknödel', portions: 4, time: 40, tags: ['Beilage'], ingredients: ['6 Brötchen', '250 ml Milch'], steps: ['Einweichen.'], dishPhoto: -1}], note: ''}) + '\\n```'""")
        A.click('.fab'); check(A.locator('[data-act="aitext"]').count() == 1, 'KI-Option im Rezept-Menü')
        A.click('[data-act="aitext"]'); A.click('#aiText'); A.evaluate('window.__kb(336, 0)'); A.wait_for_timeout(200)
        check(A.evaluate("document.querySelector('[data-act=aigo]').getBoundingClientRect().bottom <= innerHeight - 336"), 'Text/Link: Knopf über der Tastatur')
        A.fill('#aiText', 'Rouladen ... Zutaten ... Semmelknödel ...'); A.evaluate('window.__kb(0)'); A.click('[data-act="aigo"]')
        check(wait_for(A, lambda: A.locator('.aibusy').count() == 1, 1000), 'Wartehinweis während Gemini liest')
        check(wait_for(A, lambda: A.input_value('#d_title') == 'Rouladen'), 'Editor mit erkanntem Rezept')
        check(A.input_value('#d_ingredients').split('\n') == ['6 Rinderrouladen', '2 EL Senf', 'Salz', 'Soße:', '200 ml Rotwein (optional)'], 'Zutaten übernommen')
        check(A.input_value('#d_time') == '120' and A.input_value('#d_portions') == '4', 'Zeit und Portionen übernommen')
        check('Rouladen bestreichen.\n\nSchmoren.' == A.input_value('#d_steps'), 'Schritte übernommen')
        check('Lasagne' in A.evaluate('window.__aiCalls[0].prompt') or 'Tags' in A.evaluate('window.__aiCalls[0].prompt'), 'Prompt enthält vorhandene Tags')
        A.click('[data-act="rsave"]')
        check(wait_for(A, lambda: A.input_value('#d_title') == 'Semmelknödel'), 'Danach zweites Rezept im Editor')
        A.click('[data-act="rsave"]')
        check(wait_for(A, lambda: {'Rouladen', 'Semmelknödel'} <= set(A.evaluate('window.__app.state.recipes.map(r => r.title)'))), 'Beide Rezepte gespeichert')
        check(wait_for(B, lambda: 'Semmelknödel' in B.evaluate('window.__app.state.recipes.map(r => r.title)')), 'KI-Rezepte beim zweiten Gerät')
        # KI-Import aus Foto mit Gerichtsfoto
        from PIL import Image
        Image.new('RGB', (1200, 900), (200, 120, 60)).save('/tmp/dish.jpg')
        A.evaluate("""window.__aiReply = JSON.stringify({recipes: [{title: 'Kürbissuppe', portions: 2, time: 30, tags: ['Suppe'], ingredients: ['1 Hokkaido'], steps: [], dishPhoto: 0, dishBox: [0, 500, 500, 1000]}], note: 'Menge Ingwer unleserlich'})""")
        A.click('[data-act="back"]'); wait_for(A, lambda: A.locator('.page').count() == 0)
        A.click('.fab'); A.set_input_files('#aiCam', '/tmp/dish.jpg')
        check(wait_for(A, lambda: A.locator('.aithumb').count() == 1), 'Kamerafoto gesammelt')
        A.set_input_files('#aiPhotos', ['/tmp/dish.jpg', '/tmp/dish.jpg'])
        check(wait_for(A, lambda: A.locator('.aithumb').count() == 3), 'Weitere Seiten ergänzt')
        A.click('[data-aidel="2"]'); check(A.locator('.aithumb').count() == 2, 'Foto entfernen')
        A.click('[data-act="aiphotogo"]')
        check(wait_for(A, lambda: A.locator('#d_title').count() == 1 and A.input_value('#d_title') == 'Kürbissuppe'), 'Foto-Import öffnet Editor')
        check(A.evaluate('window.__aiCalls.filter(c => c.n).pop().n') == 2, 'Beide Fotos an Gemini geschickt')
        check(A.evaluate("(c => c.model === 'gemini-3.6-flash' && c.thinking === 'LOW' && c.schema.includes('recipes'))(window.__aiCalls.filter(c => c.n).pop())"), 'Fotos: großes Modell, wenig Nachdenken, festes Format')
        check(A.locator('.page img.hero').count() == 1, 'Gerichtsfoto übernommen')
        check(A.evaluate("new Promise(r => { const i = new Image(); i.onload = () => r(Math.abs(i.width / i.height - 600/450) < .05); i.src = document.querySelector('.page img.hero').src; })"), 'Gerichtsbild ausgeschnitten')
        check('unleserlich' in A.inner_text('.toast'), 'Hinweis von Gemini angezeigt')
        A.click('[data-act="back"]')
        check(wait_for(A, lambda: A.locator('#d_title').count() == 0), 'Abbrechen verwirft Entwurf')
        A.evaluate("window.__aiFail = 'Resource exhausted (429)'; window.__aiCalls.length = 0")
        A.click('.fab'); A.click('[data-act="aitext"]'); A.fill('#aiText', 'https://www.chefkoch.de/rezepte/123/x.html'); A.click('[data-act="aigo"]')
        check(wait_for(A, lambda: A.locator('.aierr').count() == 1 and 'Kontingent' in A.inner_text('.aierr') and '429' in A.inner_text('.aierr'), 8000), 'Fehler verständlich gemeldet (mit Details)')
        check(A.locator('#aiText').count() == 1 and 'chefkoch' in A.input_value('#aiText'), 'Text bleibt nach Fehler erhalten')
        check(A.evaluate("window.__aiCalls.length === 2 && window.__aiCalls.every(c => c.url && !c.schema)"), 'Link: als Webseite gelesen, genau ein Ausweichversuch')
        A.evaluate("window.__aiFail = false")
        A.mouse.click(195, 800); wait_for(A, lambda: A.locator('.scrim').count() == 0)
        # Unbekannte Artikel einsortieren
        A.click('[data-tab="liste"]'); A.evaluate("window.__app.state.overrides = {}")
        A.click('button.add'); A.keyboard.type('Wfzq Brrk'); A.keyboard.press('Enter'); A.keyboard.type('Qxqxq'); A.locator('.top h1').click()
        check(wait_for(A, lambda: A.evaluate("window.__app.state.overrides['wfzq brrk']") == 'drogerie', 8000), 'Unbekannter Artikel per KI einsortiert')
        check(A.evaluate("!window.__app.state.overrides['qxqxq']"), 'Ungültige Kategorie ignoriert')
        check('Drogerie' in (A.evaluate('window.__catPrompt') or B.evaluate('window.__catPrompt') or ''), 'Kategorien im Prompt')
        # Woche füllen
        A.click('[data-tab="plan"]'); A.click('[data-act="pfill"]')
        check(wait_for(A, lambda: A.locator('#fillWish').count() == 1), 'Woche füllen: Wunschfeld')
        check(A.evaluate("document.activeElement.id") != 'fillWish', 'Wunschfeld öffnet nicht sofort die Tastatur')
        A.click('#fillWish'); A.evaluate('window.__kb(336)'); A.wait_for_timeout(200)
        A.screenshot(path='/tmp/kb_fill.png')
        vis = A.evaluate("(() => { const lim = innerHeight - 336; const b = document.querySelector('[data-act=fillgo]').getBoundingClientRect(); const w = document.querySelector('#fillWish').getBoundingClientRect(); return b.bottom <= lim && w.top >= 0 && w.bottom <= lim; })()")
        check(vis, 'Woche füllen: Feld und Knopf über der Tastatur')
        check(A.locator('#fillPantry').count() == 0, 'Kein Vorrats-Abgleich mehr')
        A.evaluate("window.__aiCalls.length = 0")
        A.fill('#fillWish', 'einmal Fisch'); A.click('[data-act="fillgo"]'); A.evaluate('window.__kb(0)')
        check(wait_for(A, lambda: A.locator('[data-fillrow]').count() >= 2), 'Vorschläge erscheinen')
        nprops = A.locator('[data-fillrow]').count()
        fp = A.evaluate('window.__fillPrompt')
        check('einmal Fisch' in fp and 'Werktag' in fp and 'Personen' in fp and 'Vorrat' not in fp, 'Plan-Prompt: Tag, Werktag, Personen, Wunsch – ohne Vorrat')
        check(A.evaluate("(c => c.model === 'gemini-3.5-flash-lite' && c.thinking === 'LOW' && c.schema.includes('enum'))(window.__aiCalls[0])"), 'Plan: schnelles Modell, wenig Nachdenken, Format mit festen Mahlzeiten')
        check(A.locator('.newtag').count() >= 1 and A.locator('.fillwhy').first.inner_text().startswith('Test'), 'Neue Gerichte markiert, Begründung sichtbar')
        nplan = A.evaluate('window.__app.state.plan.length'); nrows = A.evaluate('window.__app.state.rows.length'); nrec = A.evaluate('window.__app.state.recipes.filter(r => !r.deletedAt).length')
        new_titles = A.evaluate("[...document.querySelectorAll('[data-fillrow]')].filter(li => li.querySelector('.newtag')).map(li => li.querySelector('.tl-txt > span').textContent.replace(' neu', '').trim())")
        A.evaluate(f"window.__dishFail = {repr(new_titles[-1])}")  # ein neues Rezept scheitert
        A.click('[data-act="filldo"]')
        check(wait_for(A, lambda: A.evaluate('window.__app.state.plan.length') == nplan + nprops - 1, 10000), f'{nprops - 1} von {nprops} Mahlzeiten eingeplant (eine neue scheitert)')
        check(A.evaluate('window.__app.state.recipes.filter(r => !r.deletedAt).length') == nrec + len(new_titles) - 1, 'Neue Gerichte als Rezepte gespeichert')
        check(A.evaluate('window.__app.state.rows.length') > nrows, 'Zutaten auf der Liste')
        check('hat nicht geklappt' in A.inner_text('.toast') and new_titles[-1] in A.inner_text('.toast'), 'Gescheitertes Gericht wird genannt')
        A.locator('.toast button').click()
        check(wait_for(A, lambda: A.evaluate('window.__app.state.plan.length') == nplan and A.evaluate('window.__app.state.recipes.filter(r => !r.deletedAt).length') == nrec), 'Rückgängig nimmt alles zurück (auch neue Rezepte)')
        A.evaluate("window.__dishFail = null")
        # Neue Ideen aus dem Vorrat
        A.evaluate("window.__aiReply = JSON.stringify({ideas: [{title: 'Linsen-Kokos-Suppe', desc: 'Cremige Suppe', uses: ['Linsen'], missing: ['Ingwer'], portions: 4, time: 35, tags: ['Suppe'], ingredients: ['200 g rote Linsen', '1 Dose Kokosmilch'], steps: ['Kochen.']}, {title: 'Ohne Zutaten', ingredients: []}]})")
        A.click('[data-tab="vorrat"]'); A.click('[data-vadd="now"]'); A.keyboard.type('rote Linsen'); A.keyboard.press('Enter')
        A.locator('[data-act="vsuggest"]').click()
        A.fill('#vaiWish', 'Suppe'); A.click('[data-act="vai"]')
        check(wait_for(A, lambda: A.locator('button[data-videa]').count() == 1), 'Vorrat: eine gültige KI-Idee')
        check('fehlt: Ingwer' in A.inner_text('.sheet') and '35 Min' in A.inner_text('.sheet'), 'Idee zeigt Fehlendes und Zeit')
        A.click('button[data-videa="0"]')
        check(wait_for(A, lambda: A.locator('#d_title').count() == 1 and A.input_value('#d_title') == 'Linsen-Kokos-Suppe'), 'Idee öffnet Rezept-Editor')
        A.click('[data-act="back"]'); wait_for(A, lambda: A.locator('.page').count() == 0)
        A.evaluate("window.__aiReply = 'OK'")
        A.click('[data-tab="liste"]'); A.click('[aria-label="Einstellungen"]'); A.click('[data-act="aitest"]')
        check(wait_for(A, lambda: A.inner_text('.page').count('OK (') == 4), 'KI-Test zeigt alle Modelle')
        check('Letzte KI-Anfragen' in A.inner_text('.page') and A.locator('.ailog li').count() >= 5 and 'dish' in A.inner_text('.ailog'), 'KI-Protokoll in den Einstellungen')
        A.click('[data-act="offertest"]')
        check(wait_for(A, lambda: A.locator('.offertest li').count() == 4 and 'liest' not in A.inner_text('.offertest'), 15000), 'Angebote-Test läuft für alle vier Märkte')
        ot = A.inner_text('.offertest')
        check('ALDI · 2 Angebote' in ot and 'Lachsfilet 500 g 7,49 €' in ot, f'Angebote-Test zeigt Treffer ({ot[:200]})')
        check('nichts gelesen (Seite nicht erreichbar)' in ot, 'Angebote-Test zeigt, wenn eine Seite nicht lesbar ist')
        pr = A.evaluate('window.__offerPrompts')
        check(any('abc123/epaper/pdf/page_2.pdf' in x for x in pr), 'Wasgau: Prospekt-Link aus der Marktseite verwendet')
        check(any('Faltblatt_KW' in x and '_Seite_1.pdf' in x for x in pr), 'Globus: Seiten der aktuellen Woche')
        A.screenshot(path='/tmp/ailog.png', full_page=True)
        # Angebote der Woche mit der Liste abgleichen
        A.click('[aria-label="Zurück"]')
        A.click('button.add'); A.keyboard.type('Lachs'); A.keyboard.press('Enter'); A.keyboard.type('Äpfel'); A.locator('.top h1').click()
        check(wait_for(A, lambda: A.locator('.top .offhead').count() == 1) and A.locator('.offdetail').count() == 0, 'Kleines „Angebote“ in der Kopfzeile, keine eigene Zeile')
        n0 = A.evaluate('window.__aiCalls.length')
        A.click('[data-act="offhead"]')
        check(wait_for(A, lambda: A.locator('.offhead b').count() == 1, 15000), 'Antippen prüft die Angebote, Kopfzeile zeigt besten Markt')
        calls = A.evaluate('window.__aiCalls.slice(%d)' % n0)
        check(len(calls) == 7 and sum(1 for c in calls if c['url']) == 6, f'6 Abrufe (ALDI 1, REWE 3, Globus 2) + 1 Abgleich ({len(calls)})')
        mp = A.evaluate('window.__matchPrompt')
        check('Eintrag 1: „Lachs“' in mp and '  aldi1: Lachsfilet 500 g – 7,49 €' in mp and 'globus2: Äpfel' in mp and 'rewe1' not in mp, 'Abgleich bekommt je Eintrag nur passende Angebote')
        check('Klopapier' not in mp and 'Qxqxq' not in mp, 'Einträge ohne passende Angebote gehen gar nicht an Gemini')
        check(A.inner_text('.offhead b') == '1½', f"Kopfzeile: Globus 1½ ({A.inner_text('.offhead')})")
        ms = A.eval_on_selector_all('.offdetail .offm', 'els => els.map(e => e.className + ":" + e.innerText)')
        check(len(ms) == 2 and 'best' in ms[0] and '1½' in ms[0] and ms[1].endswith('1'), f'Globus 1½ vorn und markiert, ALDI 1 ({ms})')
        check(A.locator('#open .row .olab').count() == 2 and '7,49 €' in A.inner_text('#open .row .olab >> nth=0'), 'Schilder mit Preis an Lachs und Äpfel')
        check(A.locator('#open .row .oitem.sim').count() == 1, 'ähnlicher Treffer ist abgeschwächt')
        A.click('#open .row .olab >> nth=0')
        check(wait_for(A, lambda: A.locator('.offsheet').count() == 1) and A.locator('.row.active').count() == 0, 'Schild antippen öffnet die Angebote, nicht den Eintrag')
        sh = A.inner_text('.offsheet')
        check('Angebote für „lachs“' in sh.lower() or 'Lachsfilet 500 g' in sh, f'Fenster zeigt Angebot ({sh[:120]})')
        check(sh.count('Lachsfilet 500 g') == 2 and '7,49 €' in sh and '7.12.–12.12.' in sh, 'beide Märkte mit Preis und Zeitraum')
        check('Lachsfilet ist Lachs' in sh, 'Begründung wird angezeigt')
        A.screenshot(path='/tmp/offsheet.png'); A.click('.offsheet [data-act="closeSheet"]')
        check(wait_for(A, lambda: A.locator('.offsheet').count() == 0), 'Fenster schließt')
        det = A.inner_text('.offdetail')
        check('Lachs → Lachsfilet 500 g · 7,49 €' in det and '(ähnlich)' in det and 'Ohne Online-Angebote' in det and 'Wasgau' in det, 'Aufgeklappt: Zuordnung je Markt')
        A.click('[data-act="offhead"]')
        check(wait_for(A, lambda: A.locator('.offdetail').count() == 0), 'Antippen klappt wieder zu')
        saved = A.evaluate("JSON.parse(localStorage.getItem('einkauf-angebote'))")
        check(saved['markets']['rewe']['err'] and len(saved['markets']['aldi']['items']) == 2 and saved['match']['rows'], 'Angebote und Abgleich gespeichert, REWE mit Fehlergrund')
        A.screenshot(path='/tmp/offers.png', full_page=True)
        A.click('button.add'); A.keyboard.type('Brot'); A.locator('.top h1').click()
        check(wait_for(A, lambda: A.locator('.offhead.stale').count() == 1), 'Liste geändert: Kopfzeile zeigt „neu prüfen“-Hinweis')
        A.click('[data-act="offhead"]'); check(wait_for(A, lambda: 'neue Einträge prüfen' in A.inner_text('.offdetail')), 'Aufgeklappt: Knopf „neue Einträge prüfen“')
        n1 = A.evaluate('window.__aiCalls.length')
        A.click('[data-act="offcheck"]')
        check(wait_for(A, lambda: A.locator('.offhead.stale').count() == 0 and A.locator('.offhead b').count() == 1, 15000), 'Neu prüfen klappt')
        check(A.evaluate('window.__aiCalls.length') - n1 == 0, 'Brot hat keine passenden Angebote: keine Anfrage nötig, Angebote nicht neu geholt')
        check(A.locator('#open .row .olab').count() == 2 and 'alles geprüft' in A.inner_text('.offdetail'), 'Bisherige Treffer bleiben, alles geprüft')
        A.click('button.add'); A.keyboard.type('Räucherlachs'); A.locator('.top h1').click()
        n2 = A.evaluate('window.__aiCalls.length'); A.click('[data-act="offcheck"]')
        check(wait_for(A, lambda: A.locator('#open .row .olab').count() == 3, 15000), 'Neuer Eintrag Räucherlachs bekommt seine Treffer')
        mp2 = A.evaluate('window.__matchPrompt')
        check(A.evaluate('window.__aiCalls.length') - n2 == 1 and 'Eintrag 1: „Räucherlachs“' in mp2 and 'Eintrag 2:' not in mp2, 'Nur der neue Eintrag wird geprüft')
        A.screenshot(path='/tmp/offers2.png', full_page=True)
        # in den Einstellungen abschalten
        A.click('[aria-label="Einstellungen"]'); A.click('[data-act="offonoff"]')
        check(A.evaluate('window.__app.state.offersOff') is True, 'Einstellungen: Angebote aus')
        A.click('[aria-label="Zurück"]')
        check(A.locator('.offhead').count() == 0 and A.locator('.olab').count() == 0 and A.locator('.offdetail').count() == 0, 'Ausgeschaltet: nichts von Angeboten in der Liste')
        A.click('[aria-label="Einstellungen"]'); A.click('[data-act="offonoff"]'); A.click('[aria-label="Zurück"]')
        check(A.locator('.offhead').count() == 1 and A.locator('.olab').count() >= 2, 'Wieder an: Angebote sind gleich wieder da')
        A.click('[aria-label="Einstellungen"]')
        A.click('[data-act="logout"]')
        check(wait_for(A, lambda: A.locator('.login').count() == 1, 8000), 'Abmelden zeigt wieder die Anmeldung')
        b.close()
finally:
    srv.terminate()
check(not errors, f'Keine JS-Fehler {errors[:3]}')
print(f'\n{len(fails)} Fehler'); sys.exit(1 if fails else 0)
