"""Pune un număr de versiune pe fișierele ambelor aplicații (Vorbește și Verbe), ca browserul să încarce mereu varianta nouă.
Pentru fiecare aplicație scrie version.js și version.json și înlocuiește ?v=... în index.html.
Rulează-l după orice schimbare: python tools/stamp-verbe.py"""
import hashlib, json, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = {
    'verbe': ['verbe/app.css', 'verbe/engine.js', 'verbe/oglinda.js', 'verbe/app.js', 'verbe/data/neregulate.js', 'verbe/data/regulate.js',
              'verbe/data/dialoguri.js', 'verbe/data/timpuri.js', 'data/audio-index.js'],
    '': ['app.css', 'app.js', 'verbe/oglinda.js', 'data/zi.js', 'data/calatorii.js', 'data/medical.js', 'data/pronuntie.js', 'data/audio-index.js'],
}
for folder, files in APPS.items():
    h = hashlib.sha1()
    for f in files:
        h.update(open(os.path.join(root, f), 'rb').read())
    v = h.hexdigest()[:10]
    d = os.path.join(root, folder)
    open(os.path.join(d, 'version.js'), 'w').write('window.BUILD = "%s";\n' % v)
    json.dump({'v': v}, open(os.path.join(d, 'version.json'), 'w'))
    p = os.path.join(d, 'index.html')
    s = open(p).read()
    s = re.sub(r'\?v=[A-Za-z0-9_]+', '?v=' + v, s)
    s = re.sub(r'(src|href)="(version\.js)"', r'\1="\2?v=' + v + '"', s)
    open(p, 'w').write(s)
    print((folder or 'vorbeste'), v)
