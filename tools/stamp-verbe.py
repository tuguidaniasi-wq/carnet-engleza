"""Pune un număr de versiune pe fișierele aplicației Verbe, ca browserul să încarce mereu varianta nouă.
Scrie verbe/version.js, verbe/version.json și înlocuiește ?v=... în verbe/index.html."""
import hashlib, json, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = os.path.join(root, 'verbe')
files = ['app.css', 'engine.js', 'oglinda.js', 'app.js', 'data/neregulate.js', 'data/regulate.js', 'data/dialoguri.js', 'data/timpuri.js']
h = hashlib.sha1()
for f in files:
    h.update(open(os.path.join(d, f), 'rb').read())
h.update(open(os.path.join(root, 'data', 'audio-index.js'), 'rb').read())
v = h.hexdigest()[:10]
open(os.path.join(d, 'version.js'), 'w').write('window.BUILD = "%s";\n' % v)
json.dump({'v': v}, open(os.path.join(d, 'version.json'), 'w'))
p = os.path.join(d, 'index.html')
s = open(p).read()
s = re.sub(r'\?v=[A-Za-z0-9_]+', '?v=' + v, s)
open(p, 'w').write(s)
print('versiune', v)
