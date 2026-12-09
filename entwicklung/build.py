import pathlib
s = pathlib.Path('src')
html = (s/'index.html').read_text()
html = html.replace('/*CSS*/', (s/'app.css').read_text()).replace('/*LOGIC*/', (s/'logic.js').read_text()).replace('/*APP*/', (s/'app.js').read_text())
import base64
for img in pathlib.Path('img').glob('*.jpg'):
    html = html.replace(f'__IMG_{img.stem}__', 'data:image/jpeg;base64,' + base64.b64encode(img.read_bytes()).decode())
pathlib.Path('dist').mkdir(exist_ok=True)
pathlib.Path('dist/index.html').write_text(html)
print('dist/index.html', len(html), 'Zeichen')

# Zweites Ziel: eigene Website (GitHub Pages + Firebase)
import json, shutil
site = pathlib.Path('site'); site.mkdir(exist_ok=True)
cfgp = pathlib.Path('firebase-config.json')
cfg = cfgp.read_text().strip() if cfgp.exists() else 'null'
h2 = (s/'site.html').read_text()
import datetime
BUILD = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1))).strftime('%d.%m. %H:%M')
h2 = h2.replace('/*BUILD*/', BUILD).replace('/*AICALL*/', (s/'ai_call.js').read_text())
h2 = h2.replace('/*CSS*/', (s/'app.css').read_text()).replace('/*LOGIC*/', (s/'logic.js').read_text()).replace('/*APP*/', (s/'app.js').read_text()).replace('/*FIREBASE_CONFIG*/null', cfg)
for img in pathlib.Path('img').glob('*.jpg'):
    h2 = h2.replace(f'__IMG_{img.stem}__', 'data:image/jpeg;base64,' + base64.b64encode(img.read_bytes()).decode())
(site/'index.html').write_text(h2)
for f in (s/'site').iterdir():
    if f.is_dir(): shutil.copytree(f, site/f.name, dirs_exist_ok=True)  # z. B. bilder/
    else: shutil.copy(f, site/f.name)
(site/'.nojekyll').write_text('')
print('site/index.html', len(h2), 'Zeichen, Firebase-Konfiguration:', 'ja' if cfg != 'null' else 'noch nicht')
