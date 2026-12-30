# Einträge dürfen nicht verschwinden: App-Start, schnelles Schließen, „Fertig“ vergessen, zweites Handy ändert dasselbe
import sys, time, subprocess, pathlib
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8769', '--directory', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
URL = 'http://localhost:8769/index.html'
FAKE = pathlib.Path('test/fake_db.js').read_text()
SLOW = FAKE.replace('}, 250);', '}, 2500);'); assert SLOW != FAKE   # gemeinsamer Stand kommt erst nach 2,5 s
errors, fails = [], []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
texts = lambda pg: sorted(t for t in pg.eval_on_selector_all('#open .row .txt', 'e => e.map(x => x.value)') if t)
WORDS = ['Parmesan', 'Zarte Haferflocken']
DONE = [(f'd{i}', {'text': w, 'done': True, 'doneAt': 1}) for i, w in enumerate(WORDS)]
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        def world(rows=()):
            c = b.new_context(viewport={'width': 390, 'height': 844}); c.on('page', lambda pg: pg.on('pageerror', lambda e: errors.append(str(e))))
            k = c.new_page(); k.add_init_script(FAKE); k.goto(URL)
            k.wait_for_function('window.__fakeStore.has("config/main") && window.__app.sync.ready')
            for r in rows: put(k, *r)
            k.wait_for_timeout(300); return c, k
        def put(k, i, d): k.evaluate('([i, d]) => window.__fakeDb.doc("rows/" + i).set(d)', [i, d])
        def store(k): return sorted(k.evaluate('[...window.__fakeStore.entries()].filter(([k, v]) => k.startsWith("rows/") && !v.done && v.text).map(([k, v]) => v.text)'))
        def phone(c, slow=False, sort=False):
            a = c.new_page(); a.add_init_script(SLOW if slow else FAKE); a.goto(URL)
            if not slow: a.wait_for_function('window.__app.sync.ready'); a.wait_for_timeout(200)
            if sort: a.click('[aria-label="Sortieren"]'); a.click('[data-market="aldi"]')
            return a
        def write(a, sel='#addInput'):
            a.click(sel)
            for w in WORDS: a.keyboard.type(w); a.keyboard.press('Enter')
        def offline(a): a.evaluate('() => { const n = () => new Promise(() => {}); window.__app.sync.db = { doc: () => ({ set: n, delete: n }) }; }')
        def result(c, k, name, want=WORDS):
            n = phone(c); n.wait_for_timeout(900)
            check(texts(n) == store(k) == want, f'{name} (Handy {texts(n)}, gemeinsam {store(k)})'); c.close()

        for rows, art in ((), 'neue Einträge'), (DONE, 'früher Abgehaktes'):
            c, k = world(rows); phone(c, sort=True).close()
            a = phone(c, slow=True); write(a); vorher = a.evaluate('window.__app.sync.ready')
            a.wait_for_function('window.__app.sync.ready'); a.wait_for_timeout(200)
            check(not vorher and texts(a) == WORDS, f'Vor dem Laden getippt, {art}: bleibt stehen')
            a.wait_for_timeout(700); a.close(); result(c, k, f'Vor dem Laden getippt, {art}: gespeichert')
            c, k = world(rows); phone(c, sort=True).close()
            a = phone(c, slow=True); write(a); check(not a.evaluate('window.__app.sync.ready'), 'Schließt vor dem Laden'); a.close()
            result(c, k, f'Vor dem Laden geschlossen, {art}')

        for sort in (False, True):
            c, k = world(); a = phone(c, sort=sort); offline(a); write(a, '#addInput' if sort else 'button.add'); a.close()
            check(store(k) == [], 'Nichts gemeinsam gespeichert'); result(c, k, f'Sofort geschlossen, sortiert={sort}')

        c, k = world(); a = phone(c, sort=True); a.click('#addInput'); a.keyboard.type('Parmesan'); a.locator('.top h1').click(); a.wait_for_timeout(100)
        check(texts(a) == ['Parmesan'] and a.input_value('#addInput') == '', 'Ohne „Fertig“ verlassen: wird ein Eintrag')
        a.wait_for_timeout(700); a.close(); result(c, k, 'Ohne „Fertig“ verlassen: gespeichert', ['Parmesan'])
        c, k = world(); a = phone(c, sort=True); a.click('#addInput'); a.keyboard.type('Parmesan'); a.click('[data-act="unsort"]')
        check(texts(a) == ['Parmesan'], 'Ohne „Fertig“ die Sortierung aufgehoben'); a.wait_for_timeout(700); a.close(); result(c, k, 'Sortierung aufgehoben: genau einmal gespeichert', ['Parmesan'])
        c, k = world(); a = phone(c, sort=True); a.click('#addInput'); a.keyboard.type('Parmesan'); a.close(); result(c, k, 'Mitten im Tippen geschlossen', ['Parmesan'])

        # Zweites Handy: Neuere Änderungen von dort dürfen nicht überschrieben werden
        ROW = [('m', {'text': 'Milch', 'done': False, 'pos': 1024})]
        c, k = world(ROW); a = phone(c); offline(a); a.locator('#open .txt').first.fill('Milch 2 l'); a.locator('.top h1').click(); a.close()
        put(k, 'm', {'text': 'Milch', 'done': True, 'doneAt': 5}); result(c, k, 'Inzwischen woanders abgehakt: bleibt abgehakt', [])
        c, k = world(ROW); a = phone(c); offline(a); a.locator('#open .txt').first.fill('Milch 2 l'); a.locator('.top h1').click(); a.close()
        k.evaluate('window.__fakeDb.doc("rows/m").delete()'); result(c, k, 'Inzwischen woanders gelöscht: kommt nicht zurück', [])
        c, k = world(ROW); a = phone(c); offline(a); a.locator('#open .cb').first.click(); a.close(); result(c, k, 'Abgehakt und sofort geschlossen: bleibt abgehakt', [])
        c, k = world(ROW); a = phone(c); offline(a); a.locator('#open .txt').first.click(); a.locator('#open .del').first.click(); a.close(); result(c, k, 'Gelöscht und sofort geschlossen: bleibt gelöscht', [])

        # Gerätespeicher voll: Der ganze Stand passt nicht mehr hinein, die neuen Einträge trotzdem behalten
        c, k = world(ROW); a = phone(c); offline(a)
        a.evaluate('() => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (key, v) { if (key === "familienapp.v1") throw new Error("voll"); return f.call(this, key, v); }; }')
        write(a, 'button.add'); a.close(); result(c, k, 'Gerätespeicher voll', ['Milch', *WORDS])

        # Reste eines anderen Haushalts dürfen nicht hier landen
        c, k = world(); a = phone(c); offline(a); write(a, 'button.add')
        # Kennung ändern und festhalten: ein spätes Speichern der App würde sie sonst wieder überschreiben
        a.evaluate('() => { const f = Storage.prototype.setItem; const o = JSON.parse(localStorage.getItem("einkauf-ungespeichert")); o.hid = "anderer"; localStorage.setItem("einkauf-ungespeichert", JSON.stringify(o)); Storage.prototype.setItem = function (key, v) { if (key !== "einkauf-ungespeichert") return f.call(this, key, v); }; }')
        a.close(); result(c, k, 'Anderer Haushalt: nichts übernommen', [])
        b.close()
finally:
    srv.terminate()
check(not errors, f'Keine JS-Fehler {errors[:3]}')
print(f'\n{len(fails)} Fehler'); sys.exit(1 if fails else 0)
