import pathlib, sys, datetime, datetime
from playwright.sync_api import sync_playwright
URL = 'file://' + str(pathlib.Path('dist/index.html').resolve())
SHOTS = pathlib.Path('test/shots')
errors, fails = [], []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
texts = lambda page: page.eval_on_selector_all('#open .row .txt', 'els => els.map(e => e.value)')
labels = lambda page: page.eval_on_selector_all('#open .row', 'els => els.map(e => [e.querySelector(".txt").value, (e.querySelector(".plab")||{}).textContent||""])')
today = datetime.date(2026, 11, 27)
mon = today - datetime.timedelta(days=today.weekday())
sat = (mon + datetime.timedelta(days=5)).isoformat()
sun = (mon + datetime.timedelta(days=6)).isoformat()
fri = (mon + datetime.timedelta(days=4)).isoformat()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2).new_page()
    page.clock.install(time=datetime.datetime(2026, 11, 27, 12, 0))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    # Ausgangslage aus der Spezifikation
    page.evaluate('''() => { const s = JSON.parse(localStorage.getItem('familienapp.v1') || 'null') || window.__app.state;
      s.rows = ['Tomaten','Klopapier','Gurke','Bananen','Zahnpasta','Zewa','Rinderhackfleisch'].map((t,i)=>({id:'m'+i,text:t,done:false}));
      s.plan = []; localStorage.setItem('familienapp.v1', JSON.stringify(s)); }''')
    page.reload()
    base = texts(page)

    page.click('[data-tab="plan"]')
    check(page.locator('.day').count() == 7, 'Woche mit 7 Tagen')
    check(page.locator('.day.today').count() == 1, 'Heute markiert')
    check(page.locator(f'[data-pslot="{fri}|abend"]').count() == 1 and page.locator(f'[data-pslot="{fri}|mittag"].pempty').count() == 0, 'Werktags nur Abend')
    check(page.locator(f'[data-pslot="{sat}|mittag"]').count() == 1, 'Wochenende Mittag und Abend')
    page.screenshot(path=SHOTS / 'p01_woche.png')

    # Lasagne auf Samstag Abend
    page.click(f'[data-pslot="{sat}|abend"]')
    page.click('[data-ptab="all"]')
    page.fill('#pq', 'lasa')
    page.click('[data-prid]')
    page.screenshot(path=SHOTS / 'p02_einplanen.png')
    check('immer da' in page.inner_text('.sheet') and 'kommt dazu' in page.inner_text('.sheet'), 'Dialog: immer da / kommt dazu')
    page.click('[data-act="pgo"]')
    check('Lasagne' in page.inner_text(f'.day:has([data-pe]) .pm'), 'Lasagne steht im Plan')
    page.click('[data-tab="liste"]')
    t = texts(page)
    check('Lasagneplatten (250 g)' in t and 'passierte Tomaten (2 Packungen)' in t, f'Zutaten auf der Liste')
    check(t.count('Rinderhackfleisch (500 g)') == 1 and 'Rinderhackfleisch' not in t, 'Hackfleisch zusammengeführt (500 g)')
    lab = dict(labels(page))
    check(lab.get('Lasagneplatten (250 g)', '').startswith('Lasagne · Sa'), f'Label „Lasagne · Sa“ ({lab.get("Lasagneplatten (250 g)")})')
    check(lab.get('Rinderhackfleisch (500 g)', '').startswith('+ Lasagne'), 'Handeintrag zeigt „+ Lasagne“')
    check(not any(x.startswith(('Salz', 'Pfeffer', 'Olivenöl', 'Mehl')) for x in t), 'Basisvorrat nicht auf der Liste')
    page.screenshot(path=SHOTS / 'p03_liste.png', full_page=True)

    # Beilage dazu + Portionen ändern
    page.click('[data-tab="plan"]')
    page.click('[data-pe]')
    page.click('[data-act="padd"]')
    page.fill('#pq', 'rosen'); page.click('[data-prid]'); page.click('[data-act="pgo"]')
    check('+ Rosenkohl' in page.inner_text('.ps'), 'Beilage Rosenkohl im selben Slot')
    page.click('[data-pe]')
    page.fill('#eport', '6')
    page.click('.scrim', position={'x': 10, 'y': 10})
    check('×6' in page.inner_text('.pp'), 'Portionen 6 im Plan sichtbar')
    page.click('[data-tab="liste"]')
    t = texts(page)
    check('Rinderhackfleisch (750 g)' in t and 'Rosenkohl (900 g)' in t, 'Mengen auf 6 Portionen umgerechnet')
    lab = dict(labels(page))
    check('Rosenkohl · Sa' in lab.get('Rosenkohl (900 g)', ''), 'Rosenkohl mit eigenem Label')

    # Verschieben auf Sonntag Mittag
    page.click('[data-tab="plan"]')
    page.click('[data-pe]'); page.click('[data-act="pmove"]'); page.click(f'[data-ptarget="{sun}|mittag"]')
    check(page.locator(f'.day:nth-child(7) [data-pe]').count() == 1, 'Auf Sonntag verschoben')
    page.click('[data-tab="liste"]')
    lab = dict(labels(page))
    check(lab.get('Lasagneplatten (375 g)', '').startswith('Lasagne · So'), 'Label folgt dem neuen Tag')
    check('Lasagneplatten (375 g)' in texts(page), 'Liste sonst unverändert')

    # Abhaken (gekauft) und dann Lasagne entfernen
    page.locator('#open .row', has=page.locator('.txt[value="Lasagneplatten (375 g)"]')).locator('.cb').click()
    page.click('[data-tab="plan"]')
    page.click('[data-pe]')
    page.click('[data-rmitem]')  # erstes Item = Lasagne
    page.click('.scrim', position={'x': 10, 'y': 10})
    page.click('[data-tab="liste"]')
    t = texts(page)
    check('Rinderhackfleisch' in t and not any(x.startswith('Rinderhackfleisch (') for x in t), 'Hackfleisch zurück auf Handeintrag')
    check(not any(x.startswith('passierte Tomaten') for x in t), 'Lasagne-Zutaten entfernt')
    check('Rosenkohl (900 g)' in t, 'Rosenkohl bleibt (eigener Eintrag im Slot)')
    done = page.eval_on_selector_all('#done .txt', 'els => els.map(e => e.value)')
    check('Lasagneplatten (375 g)' in done, 'Gekaufte Lasagneplatten bleiben abgehakt')

    # Ganzen Slot entfernen → Ausgangslage
    page.click('[data-tab="plan"]'); page.click('[data-pe]'); page.click('[data-act="prm"]')
    page.click('[data-tab="liste"]')
    check(texts(page) == base, f'Zurück zur Ausgangslage ({texts(page)})')
    # Rückgängig
    page.click('[data-tab="plan"]')
    page.click(f'[data-pslot="{sat}|abend"]'); page.click('[data-ptab="all"]'); page.fill('#pq', 'dal'); page.click('[data-prid]'); page.click('[data-act="pgo"]')
    page.click('[data-pe]'); page.click('[data-act="prm"]'); page.click('.toast button')
    check(page.locator('[data-pe]').count() == 1, 'Entfernen rückgängig machen')

    # Handänderung löst Verbindung
    page.click('[data-tab="liste"]')
    row = page.locator('#open .row', has=page.locator('.txt[value="Gemüsebrühe (400 ml)"]'))
    row.locator('.txt').click(); page.keyboard.press('End'); page.keyboard.type(' bio'); page.locator('.top h1').click()
    page.click('[data-tab="plan"]'); page.click('[data-pe]'); page.click('[data-act="prm"]')
    page.click('[data-tab="liste"]')
    check('Gemüsebrühe (400 ml) bio' in texts(page), 'Von Hand geänderte Zeile bleibt nach Entfernen')

    # Freitext + als Rezept anlegen
    page.click('[data-tab="plan"]')
    page.click(f'[data-pslot="{sun}|abend"]'); page.fill('#pq', 'Omas Gulasch'); page.click('[data-act="pfree"]')
    check('Omas Gulasch' in page.inner_text('.pcard.free'), 'Freitext im Plan')
    # Freitext nachträglich ändern und ergänzen
    sunday = '.day:nth-child(7)'
    page.click('.pcard.free')
    check(page.input_value('#etext') == 'Omas Gulasch', 'Freitext steht änderbar im Feld')
    page.fill('#etext', 'Fondue mit Soßen\nFeldsalat'); page.screenshot(path=SHOTS / 'p05_freitext.png')
    page.click('.sheet [data-act="closeSheet"]')
    check('Fondue mit Soßen, Feldsalat' in page.inner_text('.pcard.free'), 'Freitext geändert und ergänzt')
    page.reload()
    check('Fondue mit Soßen, Feldsalat' in page.inner_text('.pcard.free'), 'Geänderter Freitext bleibt nach Neuladen')
    page.click('.pcard.free'); page.fill('#etext', ''); page.click('.sheet [data-act="closeSheet"]')
    check('Fondue mit Soßen, Feldsalat' in page.inner_text('.pcard.free'), 'Leeres Feld behält den alten Text')
    page.click('.pcard.free'); page.click('[data-act="padd"]'); page.fill('#pq', 'Baguette'); page.click('[data-act="pfree"]')
    check('Feldsalat, Baguette' in page.inner_text('.pcard.free'), 'Freitext über „dazu“ angehängt')
    page.click('.pcard.free'); page.click('[data-act="padd"]'); page.fill('#pq', 'rosen'); page.click('[data-prid]'); page.click('[data-act="pgo"]')
    if page.locator('.scrim').count(): page.click('.scrim', position={'x': 10, 'y': 10})
    check('Rosenkohl' in page.inner_text(f'{sunday} .pm') and '+ Fondue mit Soßen, Feldsalat, Baguette' in page.inner_text(f'{sunday} .ps'), 'Rezept dazu, Freitext bleibt')
    page.screenshot(path=SHOTS / 'p06_gemischt.png')
    page.click(f'{sunday} [data-pe]'); page.click('[data-rmitem]')
    check(page.input_value('#etext').startswith('Fondue'), 'Rezept entfernt, Freitext bleibt')
    page.fill('#etext', ''); check('Fondue' in page.evaluate("JSON.parse(localStorage.getItem('familienapp.v1')).plan.map(e => e.text).join()"), 'Eintrag ohne Rezept wird nie ganz leer gespeichert')
    page.fill('#etext', 'Omas Gulasch'); page.click('.sheet [data-act="closeSheet"]')
    page.click('.pcard.free'); page.click('[data-act="pconv"]')
    page.fill('#d_ingredients', '800 g Rindergulasch\n3 Zwiebeln'); page.click('[data-act="rsave"]')
    check(page.locator('.pcard:not(.free) .pm:has-text("Omas Gulasch")').count() == 1, 'Freitext in Rezept umgewandelt und eingeplant')
    check(page.locator(f'{sunday} .ps').count() == 0, 'Umgewandelter Freitext steht nicht doppelt da')
    page.click('[data-tab="liste"]')
    check('Rindergulasch (800 g)' in texts(page), 'Zutaten des neuen Rezepts auf der Liste')

    # Einplanen aus dem Rezept + Kombi-Vorschlag
    page.click('[data-tab="rezepte"]'); page.click('.tile:has-text("Rouladen")'); page.click('[data-act="rplan"]')
    page.click(f'[data-ptarget="{sat}|mittag"]'); page.click('[data-act="pgo"]')
    page.click('[aria-label="Zurück"]'); page.click('[data-tab="plan"]')
    page.click(f'.day:nth-child(6) [data-pe]'); page.click('[data-act="padd"]'); page.fill('#pq', 'kartoffelb'); page.click('[data-prid]'); page.click('[data-act="pgo"]')
    page.click('.scrim', position={'x': 10, 'y': 10}) if page.locator('.scrim').count() else None
    page.click(f'[data-pslot="{sun}|mittag"]'); page.click('[data-ptab="all"]'); page.fill('#pq', 'roul'); page.click('[data-prid]'); page.click('[data-act="pgo"]')
    check(page.locator('[data-combo]').count() >= 1 and 'Kartoffelbrei' in page.inner_text('.sheet'), 'Kombi-Vorschlag „Zuletzt dazu: Kartoffelbrei“')
    page.click('[data-combo]')
    check('+ Kartoffelbrei' in page.inner_text(f'.day:nth-child(7)'), 'Beilage per Vorschlag angehängt')
    page.screenshot(path=SHOTS / 'p04_woche_voll.png')

    # Woche weiter
    if page.locator('.scrim').count(): page.click('.scrim', position={'x': 10, 'y': 10})
    page.click('[aria-label="Woche danach"]')
    check(page.locator('[data-pe]').count() == 0, 'Nächste Woche leer')
    page.click('[data-act="pnow"]')
    page.reload()
    check(page.locator('[data-pe]').count() >= 3, 'Plan bleibt nach Neuladen')

    # Vergangene Mahlzeiten: kein Hinweis mehr auf der Liste (heute ist der 27.11.)
    page.evaluate('''() => { const s = JSON.parse(localStorage.getItem('familienapp.v1'));
      const meal = (id, date, title, snap) => ({ id, date, slot: 'abend', text: '', portions: 4, items: [{ id: id + 'i', rid: 'x' + id, title, snap, portions: 4, skip: [] }] });
      s.plan = [meal('alt', '2026-11-06', 'Kartoffelgratin', '200 g Schlagsahne\\n1 kg Kartoffeln\\n100 g Reibekäse'), meal('neu', '2026-11-27', 'Quiche', '100 g Reibekäse\\n1 Lauch')];
      const sh = (e, k) => ({ eid: e, iid: e + 'i', k });
      const row = (id, text, done, shares) => ({ id, text, auto: text, done, shares, ...(done ? { doneAt: 1 } : {}) });
      s.rows = [row('kart', 'Kartoffeln (1 kg)', false, [sh('alt', 1)]), row('lauch', 'Lauch (1)', false, [sh('neu', 1)]),
        row('sahne', 'Schlagsahne (200 g)', true, [sh('alt', 0)]), row('kaese', 'Reibekäse (200 g)', true, [sh('alt', 2), sh('neu', 0)]), row('weg', 'Muskat', true, [sh('geloescht', 0)])];
      s.history = { 'Schlagsahne (200 g)': { count: 1, last: 1 } }; s.tab = 'liste'; s.sortMarket = null; s.doneOpen = true;
      localStorage.setItem('familienapp.v1', JSON.stringify(s)); }''')
    page.reload()
    lab = dict(labels(page))
    check(lab.get('Kartoffeln (1 kg)') == '', f'Offener Eintrag bleibt, Hinweis auf vergangene Mahlzeit weg ({lab})')
    check(lab.get('Lauch (1)') == 'Quiche · Fr', 'Hinweis für heute bleibt')
    page.click('[data-act="addrow"]'); page.keyboard.type('Schlags'); page.click('[data-sugg="Schlagsahne (200 g)"]'); page.locator('.top h1').click()
    page.click('[data-id="kaese"] .cb'); page.click('[data-id="weg"] .cb')
    lab = dict(labels(page))
    check(lab.get('Schlagsahne (200 g)') == '', f'Zurückgeholte Schlagsahne ohne alten Hinweis ({lab})')
    check(lab.get('Reibekäse (100 g)') == 'Quiche · Fr', 'Zurückgeholt: nur Menge und Hinweis der aktuellen Mahlzeit')
    page.reload()
    check('Muskat' in texts(page) and 'Schlagsahne (200 g)' in texts(page), 'Zurückgeholte Einträge bleiben nach Neuladen')
    b.close()
check(not errors, f'Keine JS-Fehler {errors[:3]}')
print(f'\n{len(fails)} Fehler'); sys.exit(1 if fails else 0)
