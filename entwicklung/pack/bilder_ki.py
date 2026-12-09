# Erzeugt für jedes Paket-Rezept ein Foto des fertigen Gerichts mit Googles Bild-KI (Gemini).
# Einmalig von Hand starten (aus entwicklung/):  python3 pack/bilder_ki.py [--nur "Titel"] [--neu]
# Schlüssel: Umgebungsvariable GEMINI_API_KEY (oder vom Netzwerk-Proxy eingesetzt).
# Rohbilder landen in ROH (bleibt erhalten), fertige 800x600-WebP-Bilder in src/site/bilder/.
import base64, io, json, os, pathlib, sys, time, urllib.request, urllib.error
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from bilder import kurzname

API = 'https://generativelanguage.googleapis.com/v1beta'
KEY = os.environ.get('GEMINI_API_KEY', '')
ROH = pathlib.Path(os.environ.get('BILDER_ROH', '/mnt/project-files/rezeptbilder/roh'))
ZIEL = pathlib.Path('src/site/bilder')

def call(path, body=None):
    req = urllib.request.Request(f'{API}/{path}', data=json.dumps(body).encode() if body else None,
                                 headers={'Content-Type': 'application/json', **({'x-goog-api-key': KEY} if KEY else {})})
    with urllib.request.urlopen(req, timeout=180) as r: return json.load(r)

def modell():
    if os.environ.get('BILD_MODELL'): return os.environ['BILD_MODELL']
    ms = [m['name'] for m in call('models?pageSize=200')['models'] if 'image' in m['name'] and 'generateContent' in m.get('supportedGenerationMethods', [])]
    ms.sort(key=lambda n: ('preview' in n, n), reverse=False)
    print('Bildmodelle:', ', '.join(ms))
    return ms[-1] if ms else sys.exit('kein Bildmodell gefunden')

def prompt(r):
    zut = ', '.join(z.strip() for z in r['ingredients'].split('\n') if z.strip())
    return (f"Appetizing, realistic food photograph of the finished home-cooked dish \"{r['title']}\" "
            f"(a German family recipe). It is made from: {zut}. How it is prepared: {r['steps'][:600]} "
            "Show the dish exactly as described, ready to eat, served on a plate, in a bowl or in the pan/baking dish it was cooked in, "
            "on a light wooden table with a linen napkin. Soft natural daylight from the side, camera at about 45 degrees, "
            "shallow depth of field, warm and inviting colours, generous portion, fresh herbs as garnish only where they fit the recipe. "
            "Landscape 4:3. No text, no labels, no logos, no people, no hands.")

def erzeuge(m, r):
    body = {'contents': [{'parts': [{'text': prompt(r)}]}],
            'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '4:3'}}}
    for versuch in range(4):
        try:
            res = call(f'{m}:generateContent', body)
            for p in res['candidates'][0]['content']['parts']:
                d = p.get('inlineData') or p.get('inline_data')
                if d: return base64.b64decode(d['data'])
            raise RuntimeError('kein Bild in der Antwort: ' + json.dumps(res)[:300])
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            if e.code in (429, 500, 503) and versuch < 3: time.sleep(20 * (versuch + 1)); continue
            raise RuntimeError(f'{e.code} {msg}')
    raise RuntimeError('zu viele Versuche')

def webp(raw, ziel):
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    w, h = im.size; t = 4 / 3
    if w / h > t: nw = int(h * t); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = int(w / t); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im.resize((800, 600), Image.LANCZOS).save(ziel, 'WEBP', quality=78, method=6)

if __name__ == '__main__':
    L = json.load(open('src/site/rezepte-paket-1.json'))
    nur = sys.argv[sys.argv.index('--nur') + 1] if '--nur' in sys.argv else None
    neu = '--neu' in sys.argv
    ROH.mkdir(parents=True, exist_ok=True); ZIEL.mkdir(parents=True, exist_ok=True)
    m = modell(); print('Modell:', m)
    fehler = []
    for r in L:
        if nur and r['title'] != nur: continue
        n = kurzname(r['title']); roh = ROH / f'{n}.png'
        if neu or not roh.exists():
            try: roh.write_bytes(erzeuge(m, r)); print('neu  ', r['title'], flush=True)
            except Exception as e: fehler.append(r['title']); print('FEHLER', r['title'], e, flush=True); continue
        webp(roh.read_bytes(), ZIEL / f'{n}.webp')
    print('fertig,', len(fehler), 'Fehler', fehler)
