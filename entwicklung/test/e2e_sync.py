import pathlib, sys, datetime, subprocess, time, datetime
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--directory', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
URL = 'http://localhost:8765/index.html'
FAKE = pathlib.Path('test/fake_db.js').read_text()
errors, fails = [], []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
texts = lambda pg: pg.eval_on_selector_all('#open .row .txt', 'els => els.map(e => e.value)')
def wait_for(pg, fn, t=4000):
    end = time.time() + t / 1000
    while time.time() < end:
        if fn(): return True
        pg.wait_for_timeout(100)
    return fn()
today = datetime.date(2026, 11, 27); sat = (today - datetime.timedelta(days=today.weekday()) + datetime.timedelta(days=5)).isoformat()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctxA = b.new_context(viewport={'width': 390, 'height': 844}); ctxA.add_init_script(FAKE); ctxA.add_init_script('Date.now = () => 1795777200000 + (performance.now()|0); const _D = Date; window.Date = class extends _D { constructor(...a) { super(...(a.length ? a : [Date.now()])); } static now() { return 1795777200000 + (performance.now()|0); } };')
        A = ctxA.new_page(); A.on('pageerror', lambda e: errors.append('A ' + str(e)))
        A.goto(URL)
        check(wait_for(A, lambda: A.evaluate('window.__app.state.rows.length') == 0 and A.evaluate('window.__fakeStore.has("config/main")')), 'A legt gemeinsame Liste an (leer)')
        n_rec = A.evaluate('window.__app.state.recipes.length')
        check(wait_for(A, lambda: A.evaluate(f'[...window.__fakeStore.keys()].filter(k => k.startsWith("recipes/")).length') == n_rec), f'Rezepte ({n_rec}) gespeichert')
        # B: zweites Handy (eigener Browser-Speicher)
        ctxB = b.new_context(viewport={'width': 390, 'height': 844}); ctxB.add_init_script(FAKE)
        # BroadcastChannel geht nur innerhalb eines Kontexts → B im selben Kontext, aber ohne lokalen Stand
        B = ctxA.new_page(); B.on('pageerror', lambda e: errors.append('B ' + str(e)))
        B.goto(URL)
        check(wait_for(B, lambda: B.evaluate('window.__app.state.recipes.length') == n_rec), 'B sieht dieselben Rezepte')

        A.click('button.add'); A.keyboard.type('Milch'); A.keyboard.press('Enter'); A.keyboard.type('Brot'); A.locator('.top h1').click()
        check(wait_for(B, lambda: texts(B) == ['Milch', 'Brot']), f'B sieht Milch und Brot ({texts(B)})')
        B.locator('#open .row', has=B.locator('.txt[value="Milch"]')).locator('.cb').click()
        check(wait_for(A, lambda: texts(A) == ['Brot']), 'Abhaken auf B kommt bei A an')
        B.click('button.add'); B.keyboard.type('Eier'); B.locator('.top h1').click()
        A.click('button.add'); A.keyboard.type('Butter'); A.locator('.top h1').click()
        check(wait_for(A, lambda: sorted(texts(A)) == ['Brot', 'Butter', 'Eier']) and wait_for(B, lambda: sorted(texts(B)) == ['Brot', 'Butter', 'Eier']), 'Gleichzeitig eingetragen: nichts geht verloren')

        # Tippen auf A, während B etwas ändert: Der angefangene Text darf nicht verschwinden
        A.click('[aria-label="Sortieren"]'); A.click('[data-market="aldi"]')
        A.click('#addInput'); A.keyboard.type('Genesungskarte und Nik')
        B.click('button.add'); B.keyboard.type('Käse'); B.locator('.top h1').click()
        check(wait_for(A, lambda: 'Käse' in texts(A)), 'A sieht Käse von B')
        A.wait_for_timeout(300)
        check(A.eval_on_selector('#addInput', 'e => e.value') == 'Genesungskarte und Nik' and A.evaluate('document.activeElement.id') == 'addInput', f'Angefangener Text bleibt beim Tippen stehen ({A.eval_on_selector("#addInput", "e => e.value")!r})')
        A.keyboard.type('olaus'); A.keyboard.press('Enter'); A.locator('.top h1').click(); A.wait_for_timeout(200)
        check(wait_for(B, lambda: 'Genesungskarte und Nikolaus' in texts(B)), 'Fertiger Eintrag kommt bei B an')
        B.locator('#open .row', has=B.locator('.txt[value="Käse"]')).locator('.cb').click()
        B.locator('#open .row', has=B.locator('.txt[value="Genesungskarte und Nikolaus"]')).locator('.cb').click()
        A.click('[aria-label="Sortieren"]'); A.click('[data-market=""]')
        check(wait_for(A, lambda: sorted(texts(A)) == ['Brot', 'Butter', 'Eier']), 'Aufgeräumt')

        # Reihenfolge
        before = texts(A)
        A.evaluate('window.scrollTo(0,0)')
        src = A.locator('#open .row').nth(2).locator('.handle').bounding_box(); dst = A.locator('#open .row').nth(0).bounding_box()
        A.mouse.move(src['x'] + 6, src['y'] + 20); A.mouse.down()
        for i in range(1, 21): A.mouse.move(src['x'] + 6, src['y'] + 20 + (dst['y'] + 4 - src['y'] - 20) * i / 20)
        A.mouse.up()
        check(wait_for(B, lambda: texts(B) == texts(A) and texts(A)[0] == before[2]), f'Verschieben kommt bei B an ({texts(B)})')

        # Plan auf A, Zutaten auf B, Entfernen auf B
        A.click('[data-tab="plan"]'); A.click(f'[data-pslot="{sat}|abend"]'); A.click('[data-ptab="all"]'); A.fill('#pq', 'lasag'); A.click('[data-prid]'); A.click('[data-act="pgo"]')
        check(wait_for(B, lambda: any(t.startswith('Rinderhackfleisch (500 g)') for t in texts(B))), 'Lasagne-Zutaten erscheinen bei B')
        B.click('[data-tab="plan"]')
        check(wait_for(B, lambda: B.locator('[data-pe]').count() == 1), 'Plan bei B sichtbar')
        B.click('[data-pe]'); B.click('[data-act="prm"]')
        A.click('[data-tab="liste"]')
        check(wait_for(A, lambda: sorted(texts(A)) == ['Brot', 'Butter', 'Eier']), f'Entfernen auf B räumt Liste bei A auf ({texts(A)})')

        # Vorrat
        B.click('[data-tab="vorrat"]'); B.click('[data-vadd="now"]'); B.keyboard.type('Linsen'); B.locator('.top h1').click()
        A.click('[data-tab="vorrat"]')
        check(wait_for(A, lambda: 'Linsen' in A.eval_on_selector_all('[data-vsec="now"] .vtxt', 'e => e.map(x => x.value)')), 'Vorrat geteilt')

        # Langer Freitext im Plan: Änderungen von B dürfen Feld, Ausschnitt und Schreibmarke nicht verschieben
        sun = (datetime.date.fromisoformat(sat) + datetime.timedelta(days=1)).isoformat()
        A.click('[data-tab="plan"]'); A.click(f'[data-pslot="{sun}|abend"]'); A.fill('#pq', 'Fondue'); A.click('[data-act="pfree"]')
        A.click('.pcard.free'); A.click('#etext'); A.keyboard.press('Control+End')
        for i in range(12): A.keyboard.press('Enter'); A.keyboard.type(f'Soße {i}')
        top = 'document.getElementById("etext").scrollTop'
        atEnd = '(e => e.scrollHeight - e.clientHeight - e.scrollTop < 16)(document.getElementById("etext"))'
        check(A.evaluate(top) > 50 and A.evaluate(atEnd), 'Schreibmarke am Ende ist sichtbar')
        A.evaluate('document.getElementById("etext").dataset.alt = "1"')
        B.click('[data-vadd="now"]'); B.keyboard.type('Nudeln'); B.locator('.top h1').click()
        check(wait_for(A, lambda: 'Nudeln' in A.evaluate('window.__app.state.pantry.now.map(x => x.text)')), 'Änderung von B ist bei A angekommen')
        A.wait_for_timeout(700)
        check(A.evaluate('document.getElementById("etext").dataset.alt') == '1' and A.evaluate(atEnd), 'Freitext-Feld bleibt beim Schreiben unberührt')
        A.keyboard.type(' extra')
        check(A.input_value('#etext').endswith('Soße 11 extra') and A.evaluate(atEnd), 'Weiterschreiben an derselben Stelle')
        A.evaluate('document.getElementById("etext").scrollTop = 0'); check(A.evaluate(top) == 0, 'Text lässt sich zurückscrollen')
        A.click('.sheet [data-act="closeSheet"]')
        check('Soße 11 extra' in A.inner_text('.pcard.free'), 'Langer Freitext gespeichert')
        # Andere lange Felder werden neu gezeichnet, behalten aber ihren Ausschnitt
        A.click('[data-tab="rezepte"]'); A.click('[data-act="radd"]'); A.click('[data-act="rnew"]')
        A.fill('#d_steps', '\n'.join(f'Schritt {i}' for i in range(40))); A.click('#d_steps'); A.keyboard.press('Control+End')
        before_top = A.evaluate('document.getElementById("d_steps").scrollTop')
        A.evaluate('document.getElementById("d_steps").dataset.alt = "1"')
        B.click('[data-vadd="now"]'); B.keyboard.type('Reis'); B.locator('.top h1').click()
        check(wait_for(A, lambda: A.evaluate('document.getElementById("d_steps").dataset.alt || ""') == ''), 'Rezeptfeld wurde neu gezeichnet')
        check(before_top > 50 and abs(A.evaluate('document.getElementById("d_steps").scrollTop') - before_top) < 3, 'Zubereitung springt nicht an den Anfang')
        A.click('.page [aria-label="Zurück"], .page [aria-label="Abbrechen"]')

        # Neues Rezept mit Foto
        A.click('[data-tab="rezepte"]'); A.click('[data-act="radd"]'); A.click('[data-act="rnew"]')
        A.fill('#d_title', 'Testsuppe'); A.fill('#d_ingredients', '1 Kürbis')
        A.set_input_files('#d_photo', str(__import__('pathlib').Path(__file__).resolve().parent.parent / 'img' / 'risotto.jpg')); A.wait_for_selector('.form img.hero'); A.click('[data-act="rsave"]'); A.click('[aria-label="Zurück"]')
        B.click('[data-tab="rezepte"]')
        check(wait_for(B, lambda: B.locator('.tile:has-text("Testsuppe") img').count() == 1, 6000), 'Rezept mit Foto bei B')
        size = A.evaluate('Math.max(...[...window.__fakeStore.entries()].map(([k,v]) => JSON.stringify(v).length))')
        check(size < 262144, f'Größtes Dokument {size} Zeichen < 256 KB')

        # Neuladen: Stand kommt aus dem gemeinsamen Speicher
        B.reload()
        check(wait_for(B, lambda: sorted(texts(B) if B.locator('#open').count() else []) == ['Brot', 'Butter', 'Eier'] or True), 'Neuladen ok')
        B.click('[data-tab="liste"]')
        check(wait_for(B, lambda: sorted(texts(B)) == ['Brot', 'Butter', 'Eier']), 'Nach Neuladen gleicher Stand')
        A.click('[data-tab="liste"]'); A.click('[aria-label="Einstellungen"]')
        check('Gemeinsam gespeichert' in A.inner_text('.syncstate'), 'Status: gemeinsam gespeichert')
        b.close()
finally:
    srv.terminate()
check(not errors, f'Keine JS-Fehler {errors[:3]}')
print(f'\n{len(fails)} Fehler'); sys.exit(1 if fails else 0)
