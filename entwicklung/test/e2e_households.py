"""Haushalte: Umzug des Altbestands, Beitreten mit Code, zweiter Haushalt (Nachbar), Trennung der Daten, Regeln.
Mehrere Konten gleichzeitig: jede Seite hat ihr eigenes Konto (sessionStorage), der Speicher ist gemeinsam."""
import pathlib, sys, subprocess, time, re, shutil
from playwright.sync_api import sync_playwright

src = pathlib.Path('site/index.html').read_text()
fake = pathlib.Path('test/fake_db.js').read_text() + '\n' + pathlib.Path('test/fake_ai.js').read_text()
fb = """<script>window.__noClaude = true;
Object.defineProperty(window, '__fakeLegacyOpen', { get: () => localStorage.getItem('fakeLegacyOpen') === '1' });
window.__fakeRules = true;
</script><script>""" + fake + """</script><script>
(() => {
  const subs = [];
  const users = () => JSON.parse(localStorage.getItem('fakeUsers') || '{}');
  let user = JSON.parse(sessionStorage.getItem('fakeUser') || 'null');
  window.__fakeUid = () => user && user.uid;
  const fire = () => subs.forEach(f => f(user));
  const setUser = u => { user = u; if (u) sessionStorage.setItem('fakeUser', JSON.stringify(u)); else sessionStorage.removeItem('fakeUser'); fire(); };
  const fail = code => { const e = new Error(code); e.code = code; throw e; };
  window.__fbResolve({ db: window.__fakeDb, user: () => user, onUser: cb => { subs.push(cb); setTimeout(() => cb(user), 50); },
    signIn: async (e, p) => { const u = users()[e]; if (!u || u.pw !== p) fail('auth/invalid-credential'); setUser({ email: e, uid: u.uid }); },
    signUp: async (e, p) => {
      if (localStorage.getItem('fakeSignupOff') === '1') fail('auth/operation-not-allowed');
      const all = users(); if (all[e]) fail('auth/email-already-in-use'); if (p.length < 6) fail('auth/weak-password');
      all[e] = { pw: p, uid: 'u_' + e.replace(/\\W/g, '') }; localStorage.setItem('fakeUsers', JSON.stringify(all)); setUser({ email: e, uid: all[e].uid });
    },
    signOut: async () => setUser(null), resetPassword: async () => {}, ai: { call: req => window.__aiSim(req) } });
})();
</script>"""
d = pathlib.Path('/tmp/hhtest'); shutil.rmtree(d, ignore_errors=True); d.mkdir()
(d / 'index.html').write_text(re.sub(r'<script type="module">.*?</script>', lambda m: fb, src, flags=re.S))
shutil.copy('site/rezepte-paket-1.json', d / 'rezepte-paket-1.json')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8768', '--directory', str(d)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
errors, fails = [], []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
def wait_for(pg, fn, t=6000):
    end = time.time() + t / 1000
    while time.time() < end:
        try:
            if fn(): return True
        except Exception: pass
        pg.wait_for_timeout(100)
    try: return fn()
    except Exception: return False
texts = lambda pg: pg.eval_on_selector_all('#open .row .txt', 'els => els.map(e => e.value)')
live_recipes = lambda pg: pg.evaluate('window.__app.state.recipes.filter(r => !r.deletedAt).length')
store_keys = lambda pg, pre: pg.evaluate(f"[...window.__fakeStore.keys()].filter(k => k.startsWith({pre!r}))")
def login(pg, email, pw='geheim'):
    pg.goto('http://localhost:8768/index.html')
    wait_for(pg, lambda: pg.locator('.login').count() == 1)
    pg.fill('#lgEmail', email); pg.fill('#lgPw', pw); pg.click('[data-act="login"]')
def register(pg, code, email, pw='geheim1'):
    pg.goto('http://localhost:8768/index.html')
    wait_for(pg, lambda: pg.locator('.login').count() == 1)
    pg.click('[data-act="lgmode"]')
    pg.fill('#lgCode', code); pg.fill('#lgEmail', email); pg.fill('#lgPw', pw); pg.click('[data-act="lgsignup"]')
def settings(pg):
    if pg.locator('.page').count(): pg.click('[aria-label="Zurück"]')
    pg.click('[data-tab="liste"]'); pg.click('[aria-label="Einstellungen"]')
def add_item(pg, text):
    pg.bring_to_front()
    if pg.locator('.page').count(): pg.click('[aria-label="Zurück"]')
    pg.click('[data-tab="liste"]'); pg.click('button.add'); pg.keyboard.type(text); pg.locator('.top h1').click()

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True)
        ctx.route('https://*.wikipedia.org/**', lambda r: r.fulfill(status=404, body=''))
        ctx.add_init_script("""if (!localStorage.getItem('fakeUsers')) {
          localStorage.setItem('fakeUsers', JSON.stringify({ 'marcus@example.com': { pw: 'geheim', uid: 'u_marcus' }, 'nicole@example.com': { pw: 'geheim', uid: 'u_nicole' } }));
          localStorage.setItem('fakeLegacyOpen', '1'); localStorage.setItem('fakeSignupOff', '1'); }""")
        pages = []
        def page():
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e))); pages.append(pg); return pg

        # --- Vorher: wie bisher ein gemeinsamer Bestand (alte Regeln) ---
        M = page(); login(M, 'marcus@example.com')
        check(wait_for(M, lambda: M.evaluate('window.__app.sync.legacy === true && window.__app.sync.ready')), 'Marcus: vor dem Umzug wie bisher')
        check(wait_for(M, lambda: live_recipes(M) > 120, 10000), 'Rezeptpaket im Altbestand')
        add_item(M, 'Milch'); add_item(M, 'Brot')
        N = page(); login(N, 'nicole@example.com')
        check(wait_for(N, lambda: texts(N) == ['Milch', 'Brot']), 'Nicole sieht dieselbe Liste (vor dem Umzug)')
        n_rec = live_recipes(M); n_all = M.evaluate('window.__app.state.recipes.length')

        # --- Umzug ---
        settings(M)
        check('haushalte einrichten' in M.inner_text('.page').lower(), 'Einstellungen bieten den Umzug an')
        M.click('[data-act="hhmigrate"]')
        check('Bitte einen Namen' in M.inner_text('.page'), 'Umzug ohne Namen: Hinweis')
        M.fill('#hhMigName', 'Familie Stemler')
        with M.expect_download(timeout=15000) as dl:
            M.click('[data-act="hhmigrate"]')
        check(dl.value.suggested_filename == 'einkauf-sicherung-vor-umzug.json', 'Sicherung wird vor dem Umzug heruntergeladen')
        check(wait_for(M, lambda: bool(M.evaluate('window.__app.sync.hid')) and M.evaluate('window.__app.sync.ready'), 15000), 'Nach dem Umzug: Marcus im eigenen Haushalt')
        hid_m = M.evaluate('window.__app.sync.hid')
        check(wait_for(M, lambda: texts(M) == ['Milch', 'Brot']), 'Liste nach dem Umzug unverändert')
        check(M.evaluate('window.__app.state.recipes.length') == n_all, f'Alle {n_all} Rezepte umgezogen')
        check(M.evaluate('window.__app.sync.isAdmin') is True, 'Marcus ist Verwalter')
        check(len(store_keys(M, 'rows/')) == 2, 'Alte Daten bleiben erhalten (nichts gelöscht)')
        settings(M)
        code_n = M.evaluate("localStorage.getItem('einkauf-umzug-code')")
        check(bool(code_n) and code_n in M.inner_text('.page') and 'familie stemler' in M.inner_text('.page').lower(), 'Code für den Partner wird angezeigt')

        # --- Nicole: App lädt neu, Code eingeben ---
        check(wait_for(N, lambda: N.locator('#joinCode').count() == 1, 8000), 'Nicole: nach dem Umzug Code-Abfrage')
        N.fill('#joinCode', 'FALSCH12'); N.click('[data-act="join"]')
        check(wait_for(N, lambda: 'gibt es nicht' in N.inner_text('.login')), 'Falscher Code wird abgelehnt')
        N.fill('#joinCode', code_n.lower()); N.press('#joinCode', 'Enter')
        check(wait_for(N, lambda: N.evaluate('window.__app.sync.hid') == hid_m and texts(N) == ['Milch', 'Brot'], 10000), 'Nicole ist im Haushalt und sieht die Liste (Code klein geschrieben geht auch)')
        check(N.evaluate('window.__app.sync.isAdmin') is False, 'Nicole ist kein Verwalter')

        # --- Neue Regeln veröffentlicht ---
        M.evaluate("localStorage.setItem('fakeLegacyOpen', '0')")
        for pg in (M, N): pg.reload()
        add_item(N, 'Eier')  # sofort nach dem Start tippen, noch bevor der gemeinsame Stand geladen ist
        check(wait_for(N, lambda: N.evaluate('window.__app.sync.ready')) and wait_for(N, lambda: texts(N) == ['Milch', 'Brot', 'Eier']), 'Eintrag direkt nach dem App-Start bleibt erhalten')
        check(wait_for(M, lambda: M.evaluate('window.__app.sync.ready')), 'Mit den neuen Regeln läuft alles weiter')
        check(wait_for(M, lambda: texts(M) == ['Milch', 'Brot', 'Eier']), 'Marcus und Nicole teilen weiter')

        # --- Zweiter Haushalt ---
        M.evaluate("localStorage.setItem('fakeSignupOff', '0')")  # Registrierung freigeschaltet
        settings(M); M.click('[data-act="hhload"]')
        check(wait_for(M, lambda: 'Familie Stemler' in M.inner_text('.hhlist') and 'nicole@example.com' in M.inner_text('.hhlist')), 'Verwalter sieht Haushalte und Mitglieder')
        M.click('[data-act="hhcreate"]')
        check('Bitte einen Namen' in M.inner_text('.page'), 'Haushalt ohne Namen: Hinweis')
        M.fill('#hhName', 'Familie Müller'); M.click('[data-act="hhcreate"]')
        check(wait_for(M, lambda: M.evaluate('!!window.__app.ui.hhNew'), 20000), 'Haushalt „Familie Müller“ angelegt')
        code_x = M.evaluate('window.__app.ui.hhNew.code')
        hid_x = [h for h in M.evaluate('window.__app.ui.hhList.map(h => h.id)') if h != hid_m][0]
        check(len(store_keys(M, f'households/{hid_x}/recipes/')) == n_rec, f'Rezeptbuch als Kopie ({n_rec} Rezepte)')
        check(len(store_keys(M, f'households/{hid_x}/rows/')) == 0, 'Liste des neuen Haushalts ist leer')

        X = page(); register(X, code_x, 'nachbar@example.com')
        check(wait_for(X, lambda: X.evaluate('window.__app.sync.hid') == hid_x and X.evaluate('window.__app.sync.ready'), 10000), 'Nachbar registriert sich mit Code und landet im eigenen Haushalt')
        check(texts(X) == [], 'Nachbar: leere Liste')
        check(wait_for(X, lambda: live_recipes(X) == n_rec), 'Nachbar: Rezeptbuch vorhanden')
        X.wait_for_timeout(2500)
        check(live_recipes(X) == n_rec, 'Nachbar: kein Rezept doppelt geladen')
        check(X.evaluate("window.__app.state.markets.length") == M.evaluate("window.__app.state.markets.length"), 'Nachbar: Supermärkte als Kopie')
        add_item(X, 'Bier')
        M.wait_for_timeout(1500)
        check(texts(M) == ['Milch', 'Brot', 'Eier'] and texts(X) == ['Bier'], 'Getrennte Listen: keiner sieht die des anderen')
        X.click('[data-tab="rezepte"]'); M.evaluate("window.__app.state.recipes.find(r => !r.deletedAt).title")
        settings(X)
        check('haushalte verwalten' not in X.inner_text('.page').lower() and 'familie müller' in X.inner_text('.page').lower(), 'Nachbar: kein Verwalter-Bereich, eigener Haushalt sichtbar')
        X.click('[data-act="hhinvite"]')
        check(wait_for(X, lambda: X.locator('.page .code').count() >= 1), 'Nachbar kann einen Code erzeugen')
        code_y = X.locator('.page .code').last.inner_text()
        Y = page(); register(Y, code_y, 'nachbarin@example.com')
        check(wait_for(Y, lambda: texts(Y) == ['Bier'], 10000), 'Nachbarin tritt mit seinem Code bei und sieht seine Liste')
        add_item(Y, 'Chips')
        check(wait_for(X, lambda: texts(X) == ['Bier', 'Chips']) and texts(M) == ['Milch', 'Brot', 'Eier'], 'Nachbarn teilen untereinander, Marcus bleibt getrennt')

        # --- Falsche und abgelaufene Codes, schon vorhandenes Konto ---
        Z = page(); register(Z, 'ABCDEFGH', 'fremd@example.com')
        check(wait_for(Z, lambda: Z.locator('#joinCode').count() == 1 and 'gibt es nicht' in Z.inner_text('.login')), 'Registrierung mit falschem Code: Konto ohne Zugriff, Hinweis')
        check(Z.evaluate('window.__app.sync.db') is None, 'Konto ohne Haushalt ist mit nichts verbunden')
        M.evaluate(f"(() => {{ window.__fakeRules = false; const k = 'invites/{code_y}'; const v = window.__fakeStore.get(k); v.expires = Date.now() - 1000; return window.__fakeDb.doc(k).set(v).finally(() => {{ window.__fakeRules = true; }}); }})()")
        Z.fill('#joinCode', code_y); Z.click('[data-act="join"]')
        check(wait_for(Z, lambda: 'abgelaufen' in Z.inner_text('.login')), 'Abgelaufener Code wird abgelehnt')
        W = page(); register(W, code_x, 'nachbar@example.com')
        check(wait_for(W, lambda: 'schon ein Konto' in W.inner_text('.login')), 'E-Mail schon vergeben: Hinweis zum Anmelden')

        # --- Regeln: direkte Zugriffe am Haushalt vorbei ---
        tries = X.evaluate(f"""async () => {{
          const db = window.__fakeDb, r = {{}};
          const t = async (k, f) => {{ try {{ await f(); r[k] = 'erlaubt'; }} catch (e) {{ r[k] = e.code; }} }};
          await t('fremdLesen', () => db.doc('households/{hid_m}/config/main').get());
          await t('fremdSchreiben', () => db.doc('households/{hid_m}/rows/x').set({{ text: 'Hack' }}));
          await t('altLesen', () => db.doc('config/main').get());
          await t('haushaltAnlegen', () => db.doc('households/boese').set({{ name: 'x' }}));
          await t('selbstVerwalter', () => db.doc('admins/' + window.__fakeUid()).set({{}}));
          await t('mitgliedWechseln', () => db.doc('members/' + window.__fakeUid()).set({{ hid: '{hid_m}', role: 'member', code: 'XXXXXXXX' }}));
          await t('codeFuerFremd', () => db.doc('invites/HACK1234').set({{ hid: '{hid_m}', createdBy: window.__fakeUid(), expires: Date.now() + 1e9 }}));
          await t('alleHaushalte', () => db.collection('households').getAll());
          return r; }}""")
        check(all(v == 'permission_denied' for v in tries.values()), f'Nachbar kommt nicht an fremde Daten: {tries}')
        ok_own = X.evaluate(f"window.__fakeDb.doc('households/{hid_x}/config/main').get().then(() => true, () => false)")
        check(ok_own, 'Eigener Haushalt bleibt erreichbar')
        # KI für den Nachbarn
        X.evaluate("window.__aiReply = '{\"plan\":[]}'"); r = X.evaluate("window.__app.aiRun('plan', { prompt: 'x', schema: { type: 'object', props: { plan: { type: 'array', items: { type: 'string' } } } } }).then(() => true, () => false)")
        check(r, 'KI funktioniert auch für den Nachbarn')
        # Abmelden/Anmelden
        settings(X); X.click('[data-act="logout"]')
        check(wait_for(X, lambda: X.locator('.login').count() == 1, 8000), 'Nachbar kann sich abmelden')
        login(X, 'nachbar@example.com', 'geheim1')
        check(wait_for(X, lambda: texts(X) == ['Bier', 'Chips'], 10000), 'Nach erneutem Anmelden: wieder im eigenen Haushalt')
        b.close()
finally:
    srv.terminate()
check(not errors, f'Keine JS-Fehler {errors[:3]}')
print(f'\n{len(fails)} Fehler'); sys.exit(1 if fails else 0)
