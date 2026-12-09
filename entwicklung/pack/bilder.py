# Ordnet jedem Paket-Rezept sein Foto aus src/site/bilder/ zu (Datei <kurzname>.webp).
# Die Fotos selbst erzeugt pack/bilder_ki.py. Aus dem Ordner entwicklung/ starten.
import json, re, unicodedata

def kurzname(title):
    t = title.lower().replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'ss')
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:60]

if __name__ == '__main__':
    import pathlib
    p = 'src/site/rezepte-paket-1.json'
    L = json.load(open(p))
    names = [kurzname(r['title']) for r in L]
    assert len(set(names)) == len(names), 'doppelte Kurznamen'
    fehlt = []
    for r, n in zip(L, names):
        r.pop('img', None)
        r.pop('photo', None)
        if pathlib.Path('src/site/bilder', f'{n}.webp').exists(): r['photo'] = f'bilder/{n}.webp'
        else: fehlt.append(r['title'])  # behält vorerst sein altes Foto
    json.dump(L, open(p, 'w'), ensure_ascii=False)
    print(len(L), 'Rezepte,', len(L) - len(fehlt), 'mit Foto', ('– fehlt: ' + ', '.join(fehlt)) if fehlt else '')
