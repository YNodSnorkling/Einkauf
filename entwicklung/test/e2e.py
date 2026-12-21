import pathlib, sys
from playwright.sync_api import sync_playwright

URL = 'file://' + str(pathlib.Path('dist/index.html').resolve())
SHOTS = pathlib.Path('test/shots'); SHOTS.mkdir(parents=True, exist_ok=True)
errors, fails = [], []

def check(cond, msg):
    print(('OK   ' if cond else 'FAIL ') + msg)
    if not cond: fails.append(msg)

def open_texts(page):
    return page.eval_on_selector_all('#open .row .txt', 'els => els.map(e => e.value)')

def row(page, text):
    return page.locator('#open .row', has=page.locator(f'.txt[value="{text}"]')).first

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=False)
    ctx.route('https://upload.wikimedia.org/**', lambda r: r.fulfill(status=200, content_type='image/svg+xml', body='<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="#888"/></svg>'))  # Markt-Logos ohne Netz
    page = ctx.new_page()
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.screenshot(path=SHOTS / '01_start.png', full_page=True)

    texts = open_texts(page)
    check(texts[0] == 'Baumarkt' and 'Tomaten' in texts, 'Startliste mit Überschrift „Baumarkt“')
    check(page.locator('.row.heading').count() == 1, 'Baumarkt wird als Überschrift dargestellt')
    check(page.locator('.done-head').inner_text().startswith('10 abgeschlossene'), '10 abgeschlossene Einträge')

    # Neuer Eintrag mit Autovervollständigung aus abgeschlossenen
    page.click('button.add')
    page.keyboard.type('Mil')
    check(page.locator('.sugg button').first.inner_text().startswith('Milch'), 'Vorschlag „Milch“ nach drei Buchstaben')
    page.screenshot(path=SHOTS / '02_vorschlag.png')
    page.locator('.sugg button').first.click()
    texts = open_texts(page)
    check('Milch' in texts and 'Mil' not in texts, 'Milch aus abgeschlossenen zurückgeholt')
    check(page.locator('.done-head').inner_text().startswith('9 abgeschlossene'), 'Abgeschlossene jetzt 9')

    # Enter erzeugt neue Zeile, Backspace löscht leere
    page.keyboard.press('Enter')
    page.keyboard.type('Rouladen')
    page.keyboard.press('Enter')
    n = len(open_texts(page))
    page.keyboard.press('Backspace')
    check(len(open_texts(page)) == n - 1, 'Backspace in leerer Zeile löscht sie')
    check(open_texts(page)[-1] == 'Rouladen', 'Rouladen steht am Ende')

    # Abhaken
    row(page, 'Tomaten').locator('.cb').click()
    check('Tomaten' not in open_texts(page), 'Tomaten abgehakt')
    pos_before = None
    check('Rückgängig' in page.inner_text('.toast'), 'Hinweis mit Rückgängig nach dem Abhaken')
    page.click('.toast button')
    check(open_texts(page)[3] == 'Tomaten', f'Rückgängig: Tomaten wieder an ihrem Platz ({open_texts(page)[:5]})')
    row(page, 'Tomaten').locator('.cb').click()
    check(page.locator('#done .txt').first.input_value() == 'Tomaten', 'Tomaten oben bei den abgeschlossenen')

    # Löschen und Rückgängig
    row(page, 'Gurke').locator('.txt').click()
    row(page, 'Gurke').locator('.del').click()
    check('Gurke' not in open_texts(page), 'Gurke gelöscht')
    page.click('.toast button')
    check('Gurke' in open_texts(page), 'Rückgängig stellt Gurke wieder her')

    # Überschrift per Doppelpunkt
    page.click('button.add'); page.keyboard.type('Apotheke:'); page.keyboard.press('Enter'); page.keyboard.type('Pflaster')
    page.locator('.top h1').click()
    check(page.locator('.row.heading').count() == 2, 'Zweite Überschrift „Apotheke“')
    check('Apotheke' in open_texts(page), 'Doppelpunkt ausgeblendet')

    # Ziehen: Zewa nach oben an Position 1
    page.evaluate('window.scrollTo(0,0)')
    before = open_texts(page)
    src = row(page, 'Zewa').locator('.handle').bounding_box()
    dst = page.locator('#open .row').nth(0).bounding_box()
    page.mouse.move(src['x'] + 6, src['y'] + src['height'] / 2)
    page.mouse.down()
    steps = 25
    for i in range(1, steps + 1):
        page.mouse.move(src['x'] + 6, src['y'] + (dst['y'] + 4 - src['y']) * i / steps)
    page.mouse.up()
    after = open_texts(page)
    check(after[0] == 'Zewa' and sorted(after) == sorted(before), f'Zewa nach oben gezogen ({after[:3]})')
    page.screenshot(path=SHOTS / '03_manuell.png', full_page=True)

    # Sortieren für Aldi
    page.click('[aria-label="Sortieren"]')
    page.screenshot(path=SHOTS / '04_sortsheet.png')
    page.click('[data-market="aldi"]')
    grps = page.eval_on_selector_all('.grp', 'els => els.map(e => e.innerText)')
    check(grps[0].upper().startswith('OBST'), f'Erste Gruppe Obst & Gemüse ({grps[:3]})')
    check(grps[-1].upper() == 'SONSTIGES', 'Sonstiges am Ende der Gruppen')
    allrows = open_texts(page)
    check(allrows.index('Baumarkt') > allrows.index('Stern basteln'), 'Baumarkt-Block nach den Lebensmitteln')
    check(allrows[allrows.index('Baumarkt') + 1].startswith('Schrauben'), 'Schrauben bleiben unter Baumarkt')
    check(allrows[allrows.index('Apotheke') + 1] == 'Pflaster', 'Pflaster bleibt unter Apotheke')
    page.screenshot(path=SHOTS / '05_sortiert.png', full_page=True)

    # Neu eintragen im sortierten Modus reiht sich ein
    page.click('#addInput'); page.keyboard.type('Brokkoli'); page.keyboard.press('Enter')
    t2 = open_texts(page)
    print('   ', t2)
    check(t2.index('Brokkoli') < t2.index('Zewa'), 'Brokkoli landet bei Obst & Gemüse')

    # Kategorie ändern
    row(page, 'Stern basteln').locator('.txt').click()
    row(page, 'Stern basteln').locator('.catbtn').click()
    page.click('[data-setcat="drogerie"]')
    t3 = open_texts(page)
    check(t3.index('Stern basteln') < t3.index('Baumarkt') and abs(t3.index('Stern basteln') - t3.index('Zewa')) <= 3, 'Stern basteln jetzt unter Drogerie')

    # Ausnahme nur für Aldi: Joghurt zu Backen
    row(page, 'Joghurt').locator('.txt').click()
    row(page, 'Joghurt').locator('.catbtn').click()
    page.click('[data-scope="market"]')
    page.click('[data-setcat="backen"]')
    t5 = open_texts(page)
    check(abs(t5.index('Joghurt') - t5.index('Dinkelmehl')) == 1, 'Joghurt bei Aldi neben Dinkelmehl (Ausnahme)')
    page.click('[aria-label="Sortieren"]'); page.click('[data-market="lidl"]')
    grps = page.eval_on_selector_all('.grp', 'els => els.map(e => e.innerText)')
    t6 = open_texts(page)
    check(t6[t6.index('Joghurt') - 1] == 'Milch' or 'KÜHL' in grps[1].upper(), 'Bei Lidl bleibt Joghurt im Kühlregal')
    page.click('[aria-label="Sortieren"]'); page.click('[data-edit="aldi"]')
    check('joghurt → Backen' in page.inner_text('.page'), 'Ausnahme im Aldi-Editor sichtbar')
    page.click('[data-unex="joghurt"]')
    check('joghurt → Backen' not in page.inner_text('.page'), 'Ausnahme entfernbar')
    page.click('[aria-label="Zurück"]'); page.click('[aria-label="Zurück"]')
    page.click('[aria-label="Sortieren"]'); page.click('[data-market="aldi"]')
    page.screenshot(path=SHOTS / '08_aldi.png', full_page=True)
    grps = page.eval_on_selector_all('.grp', 'els => els.map(e => e.innerText.upper ? e.innerText : e.innerText)')
    check([g.upper() for g in grps[:3]] == ['OBST & GEMÜSE', 'BROT & BACKWAREN', 'BACKEN'] or [g.upper() for g in grps[:2]] == ['OBST & GEMÜSE', 'BACKEN'], f'Aldi: Obst, Brot, Backen vorne ({grps[:3]})')

    # Ziehen in der sortierten Ansicht: Zewa in Obst & Gemüse (nur bei Aldi)
    page.set_viewport_size({'width': 390, 'height': 1500})
    page.evaluate('window.scrollTo(0,0)')
    src = row(page, 'Zewa').locator('.handle').bounding_box()
    dst = row(page, 'Gurke').bounding_box()
    page.mouse.move(src['x'] + 6, src['y'] + src['height'] / 2); page.mouse.down()
    ty = dst['y'] + dst['height'] * 0.75
    for i in range(1, 31):
        page.mouse.move(src['x'] + 6, src['y'] + src['height'] / 2 + (ty - src['y'] - src['height'] / 2) * i / 30)
    page.mouse.up()
    t7 = open_texts(page)
    grp0 = page.locator('.grp').first.inner_text().upper()
    check(grp0.startswith('OBST') and t7.index('Zewa') <= 3, f'Zewa in Obst & Gemüse gezogen ({t7[:5]})')
    check('Nur bei ALDI' in page.inner_text('.toast'), 'Hinweis bietet „Nur bei ALDI“')
    page.click('.toast button')
    st = page.evaluate('window.__app.state')
    check(st['marketOverrides']['aldi'].get('zewa') == 'obst' and 'zewa' not in st['overrides'], 'Zewa-Ausnahme nur bei Aldi gespeichert')
    page.click('[aria-label="Sortieren"]'); page.click('[data-market="lidl"]')
    t8 = open_texts(page)
    check(abs(t8.index('Zewa') - t8.index('Klopapier')) <= 2, 'Bei Lidl bleibt Zewa bei Drogerie')
    page.click('[aria-label="Sortieren"]'); page.click('[data-market="aldi"]')
    page.screenshot(path=SHOTS / '09_gezogen.png', full_page=True)
    page.set_viewport_size({'width': 390, 'height': 844})

    page.click('#addInput')
    check(page.locator('.add .addbox .box').is_visible() and not page.locator('.add .plus').is_visible(), 'Sortiert: beim Schreiben Kästchen statt Plus')
    page.locator('.top h1').click()
    # Sortierung aufheben stellt Handreihenfolge her
    page.click('.chip .x')
    tt = open_texts(page); print('ORDER', tt)
    check(page.locator('.grp').count() == 0 and tt.index('Brokkoli') > 3, 'Eigene Reihenfolge wieder da (Neues unten, nicht im Baumarkt-Block)')

    # Einstellungen: Laufweg ändern, Kategorie ausblenden
    page.click('[aria-label="Einstellungen"]')
    page.click('[data-edit="aldi"]')
    page.screenshot(path=SHOTS / '06_markt.png', full_page=True)
    page.locator('#cats .mrow[data-cat="drogerie"]').scroll_into_view_if_needed()
    src = page.locator('#cats .mrow[data-cat="drogerie"]').locator('.handle').bounding_box()  # Drogerie
    page.mouse.move(src['x'] + 10, src['y'] + 20); page.mouse.down()
    for i in range(1, 31):
        page.mouse.move(src['x'] + 10, src['y'] + 20 + (80 - src['y'] - 20) * i / 30)
    page.wait_for_timeout(2500)  # automatisches Scrollen nach oben
    page.mouse.up()
    check(page.locator('#cats .mrow .name').first.inner_text() == 'Drogerie & Haushalt', 'Drogerie im Laufweg nach vorn gezogen')
    page.click('[aria-label="Zurück"]'); page.click('[aria-label="Zurück"]')
    page.click('[aria-label="Sortieren"]'); page.click('[data-market="aldi"]')
    check(page.locator('.grp').first.inner_text().upper().startswith('DROGERIE'), 'Sortierung folgt dem geänderten Laufweg')
    page.click('.chip .x')

    # Import aus Google Notizen
    page.click('[aria-label="Einstellungen"]')
    page.fill('#importText', '☐ Kaffee\n☐ Spülmittel\n☑ Honig\n')
    page.click('[data-act="import"]')
    t4 = open_texts(page)
    check('Kaffee' in t4 and 'Spülmittel' in t4, 'Import übernimmt offene Einträge')

    # Kategorien umbenennen und löschen
    page.click('[aria-label="Einstellungen"]')
    page.fill('[data-catname="fisch"]', 'Fisch & Meeresfrüchte')
    page.click('[data-catdel="kaese"]'); page.click('[data-catdel="kaese"]')
    names = page.eval_on_selector_all('.catname', 'els => els.map(e => e.value)')
    check('Fisch & Meeresfrüchte' in names and 'Käse' not in names, 'Kategorie umbenannt und gelöscht')
    check('Müsli & Cerealien' in names and 'Kaffee & Tee' in names and 'Marmelade & Aufstriche' in names and 'Chips & Knabbereien' in names and 'Schokolade & Süßes' in names, 'Snacks aufgeteilt, Frühstück eigene Kategorie')
    page.click('[aria-label="Zurück"]')

    # Speichern über Neuladen
    page.reload()
    check(open_texts(page) == t4, 'Liste bleibt nach Neuladen erhalten')

    # Neuer Eintrag: Kästchen sofort sichtbar, Überschrift erst nach Enter
    page.click('[data-act="addrow"]')
    act = page.locator('.row.active')
    check(act.locator('.cb').is_enabled() and act.locator('.cb .box').is_visible(), 'Leere neue Zeile zeigt Kästchen')
    page.keyboard.type('Drogeriemarkt:')
    check('heading' not in act.get_attribute('class'), 'Beim Tippen mit Doppelpunkt noch keine Überschrift')
    page.keyboard.press('Enter')
    check(page.locator('.row.heading .txt[value="Drogeriemarkt"]').count() == 1, 'Nach Enter wird es zur Überschrift')
    check(page.evaluate("getComputedStyle(document.querySelector('.row.active .txt')).caretColor") == 'rgb(255, 201, 100)', 'Cursor in Akzentfarbe')
    page.keyboard.press('Escape'); page.locator('.top h1').click()
    # Enter mitten im Eintrag teilt ihn (unsortiert und sortiert)
    def split_at(text, pos):
        t = row(page, text).locator('.txt'); t.click()
        t.evaluate('(e, p) => e.setSelectionRange(p, p)', pos); page.keyboard.press('Enter')
    page.click('[data-act="addrow"]'); page.keyboard.type('Brötchen Butterschmalz'); page.locator('.top h1').click(); page.wait_for_timeout(50)
    n = len(open_texts(page)); split_at('Brötchen Butterschmalz', 9)
    t5 = open_texts(page)
    check(len(t5) == n + 1 and t5[t5.index('Brötchen'):][:2] == ['Brötchen', 'Butterschmalz'], 'Enter mitten im Eintrag teilt ihn in zwei Zeilen')
    check(page.evaluate("[document.activeElement.value, document.activeElement.selectionStart]") == ['Butterschmalz', 0], 'Cursor steht am Anfang des neuen Eintrags')
    page.locator('.top h1').click(); page.wait_for_timeout(50)
    page.reload(); check(open_texts(page) == t5, 'Geteilter Eintrag bleibt nach Neuladen erhalten')
    split_at('Brötchen', 0); page.keyboard.press('Backspace')
    check(open_texts(page) == t5, 'Enter am Zeilenanfang teilt nichts')
    page.locator('.top h1').click(); page.wait_for_timeout(50)
    page.evaluate("() => { const a = window.__app; a.state.sortMarket = a.state.markets[0].id; const r = a.state.rows.find(x => x.text === 'Butterschmalz'); r.text = 'Butterschmalz Bananen'; localStorage.setItem('familienapp.v1', JSON.stringify(a.state)); }")
    page.reload(); split_at('Butterschmalz Bananen', 13)
    t6 = open_texts(page)
    check('Butterschmalz' in t6 and 'Bananen' in t6 and 'Butterschmalz Bananen' not in t6, 'Teilen klappt auch in der sortierten Ansicht')
    page.locator('.top h1').click(); page.wait_for_timeout(50); page.click('[data-act="unsort"]')
    # Umstellung eines alten Speicherstands (v1) auf die neuen Kategorien
    page.evaluate('''() => { const s = JSON.parse(localStorage.getItem('familienapp.v1'));
      s.v = 1; s.categories = s.categories.filter(c => !['fruehstueck','aufstrich','kaffee'].includes(c.id)).map(c => c.id === 'suess' ? {id:'suess', name:'Frühstück & Süßes'} : c.id === 'snacks' ? {id:'snacks', name:'Snacks'} : c);
      s.markets.forEach(m => m.order = m.order.filter(x => !['fruehstueck','aufstrich','kaffee'].includes(x))); delete s.marketOverrides;
      localStorage.setItem('familienapp.v1', JSON.stringify(s)); }''')
    page.reload()
    st = page.evaluate('window.__app.state')
    ids = [c['id'] for c in st['categories']]
    check(st['v'] >= 4 and ids.index('fruehstueck') < ids.index('aufstrich') < ids.index('kaffee') < ids.index('suess') and all('kaffee' in m['order'] for m in st['markets']) and all('fruehstueck' in m['order'] for m in st['markets']), 'Alter Speicherstand wird umgestellt')

    # Andere Reiter
    page.click('[data-tab="vorrat"]')
    check(page.locator('[data-vsec]').count() == 2, 'Reiter Vorrat da')
    page.click('[data-tab="liste"]')

    # Breiter Bildschirm
    page.set_viewport_size({'width': 1200, 'height': 900})
    page.screenshot(path=SHOTS / '07_desktop.png')
    b.close()

check(not errors, f'Keine JS-Fehler ({errors[:3]})')
print(f'\n{len(fails)} Fehler')
sys.exit(1 if fails else 0)
