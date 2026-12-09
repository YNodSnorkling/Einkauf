import pathlib, sys, datetime, datetime
from playwright.sync_api import sync_playwright
URL = 'file://' + str(pathlib.Path('dist/index.html').resolve())
SHOTS = pathlib.Path('test/shots')
errors, fails = [], []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
vals = lambda page, sec: page.eval_on_selector_all(f'[data-vsec="{sec}"] .vtxt', 'els => els.map(e => e.value)')
texts = lambda page: page.eval_on_selector_all('#open .row .txt', 'els => els.map(e => e.value)')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2).new_page()
    page.clock.install(time=datetime.datetime(2026, 11, 27, 12, 0))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.click('[data-tab="plan"]')
    check(page.locator('.day.we').count() == 2 and page.locator('.day.wd').count() == 5, 'Wochenende hervorgehoben, Werktage dezent')
    page.screenshot(path=SHOTS / 'v00_plan_we.png')
    page.click('[data-tab="vorrat"]')
    check(vals(page, 'now') == ['Rote Linsen', 'Kokosmilch (2 Dosen)', 'Basmatireis'], 'Gerade da: Beispiele')
    check('Salz' in vals(page, 'always') and 'Olivenöl' in vals(page, 'always'), 'Immer da aus dem früheren Basisvorrat')
    page.screenshot(path=SHOTS / 'v01_vorrat.png', full_page=True)

    # Eintragen per Plus und Enter
    page.click('[data-vadd="now"]'); page.keyboard.type('Zwiebeln'); page.keyboard.press('Enter'); page.keyboard.type('Ingwer'); page.keyboard.press('Enter')
    page.locator('.top h1').click(); page.wait_for_timeout(100)
    check(vals(page, 'now')[-2:] == ['Zwiebeln', 'Ingwer'], 'Neue Einträge, leere Zeile verworfen')

    # Vorschläge
    page.click('[data-act="vsuggest"]')
    txt = page.inner_text('.sheet')
    check(txt.find('Dal') >= 0 and txt.find('Dal') < txt.find('Lasagne') if 'Lasagne' in txt else 'Dal' in txt, 'Dal steht oben bei den Vorschlägen')
    check('nutzt' in txt and 'rote Linsen' in txt and 'Kokosmilch' in txt, 'Vorschlag nennt genutzte Zutaten')
    page.screenshot(path=SHOTS / 'v02_vorschlaege.png')
    page.click('.vsug:has-text("Dal") .vsugt')
    check(page.locator('.page h1:has-text("Dal"), .page :text("Dal")').count() > 0 and page.locator('.sheet').count() == 0, 'Vorschlag öffnet das Rezept')
    page.click('[data-act="back"]')
    check(page.locator('.sheet [data-vplan]').count() > 0, 'Zurück führt wieder zu den Vorschlägen')
    page.click('.vsug:has-text("Dal") [data-vplan]')
    today = datetime.date(2026, 11, 27)
    page.click('[data-ptarget]:not(:has-text("tauschen"))  >> nth=0')
    sheet = page.inner_text('.sheet')
    check('im Vorrat' in sheet and 'immer da' in sheet, 'Einplan-Dialog: „im Vorrat“ und „immer da“ abgewählt')
    page.click('[data-act="pgo"]')
    page.click('[data-tab="liste"]')
    t = texts(page)
    bad = [x for x in t if x.lower().startswith(('rote linsen', 'kokosmilch', 'zwiebel', 'ingwer', 'salz', 'öl'))]
    check(not bad and any(x.startswith('Süßkartoffeln') for x in t), f'Nur Fehlendes auf der Liste {bad}')

    # Aufgebraucht → auf die Liste
    page.click('[data-tab="vorrat"]')
    row = page.locator('[data-vsec="now"] .vrow', has=page.locator('input[value="Basmatireis"]'))
    row.locator('.vtxt').click(); row.locator('[data-vtolist]').click()
    check('Basmatireis' not in vals(page, 'now'), 'Aufgebraucht: aus Gerade da entfernt')
    page.click('[data-tab="liste"]')
    check('Basmatireis' in texts(page), 'Basmatireis auf der Einkaufsliste')
    page.click('[data-tab="vorrat"]')
    row = page.locator('[data-vsec="always"] .vrow', has=page.locator('input[value="Salz"]'))
    row.locator('.vtxt').click(); row.locator('[data-vtolist]').click()
    check('Salz' in vals(page, 'always'), 'Immer da bleibt nach „auf die Liste“')
    print('   jetzt:', vals(page, 'now'), page.eval_on_selector_all('[data-vsec="now"] .vtxt', 'els => els.map(e => e.getAttribute("value"))'))
    row = page.locator('[data-vsec="now"] .vrow', has=page.locator('input[value="Ingwer"]'))
    row.locator('.vtxt').click(); row.locator('[data-vdel]').click()
    check('Ingwer' not in vals(page, 'now'), 'Aufgebraucht ohne Liste')
    page.click('.toast button')
    check('Ingwer' in vals(page, 'now'), 'Rückgängig')
    # iPhone: Tippen auf einen Knopf nimmt dem Eingabefeld nicht den Fokus, und wenn das fokussierte Feld
    # verschwindet, meldet Safari kein „focusout“. Danach muss die Reiter-Leiste trotzdem wieder da sein.
    page.evaluate("""() => {
      window.__iosFocus = true;
      document.addEventListener('mousedown', e => { if (window.__iosFocus && e.target.closest('button')) e.preventDefault(); }, true);
      window.addEventListener('focusout', e => { if (window.__iosFocus && e.target.closest && e.target.closest('.vrow')) e.stopImmediatePropagation(); }, true);
    }""")
    for sec, btn in [('always', 'data-vdel'), ('now', 'data-vtolist'), ('now', 'data-vdel')]:
        row = page.locator(f'[data-vsec="{sec}"] .vrow').first
        row.locator('.vtxt').click(); page.wait_for_timeout(100)
        check(page.locator('.nav').is_hidden(), f'Beim Tippen Reiter-Leiste ausgeblendet ({btn})')
        row.locator(f'[{btn}]').click(); page.wait_for_timeout(200)
        check(page.locator('.nav').is_visible(), f'Reiter-Leiste wieder da, nachdem das Feld verschwunden ist ({sec}, {btn})')
        page.locator('.toast button').click() if page.locator('.toast button').count() else None
    page.click('[data-tab="liste"]'); check(page.locator('#open').count() > 0, 'Wechsel zur Liste klappt danach')
    page.click('[data-tab="vorrat"]'); page.evaluate('window.__iosFocus = false')
    page.reload(); page.click('[data-tab="vorrat"]') if page.locator('[data-vsec]').count() == 0 else None
    check('Ingwer' in vals(page, 'now'), 'Vorrat bleibt nach Neuladen')
    b.close()
check(not errors, f'Keine JS-Fehler {errors[:3]}')
print(f'\n{len(fails)} Fehler'); sys.exit(1 if fails else 0)
