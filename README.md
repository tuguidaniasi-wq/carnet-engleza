# Vorbește: engleză vorbită, 12 minute pe zi

O aplicație web care antrenează vorbitul, nu doar înțelegerea. Nu are server și nu cere cont. Progresul stă în browser.

## Cum se deschide
- Online: activează GitHub Pages (Settings > Pages > Deploy from branch > `main` / root) și deschide adresa primită în Chrome (Android, PC) sau Safari (iPhone).
- Local: `python3 -m http.server` în acest folder, apoi http://localhost:8000. Microfonul cere HTTPS sau localhost.

## Sesiunea zilnică (~12 min)
1. Încălzire: repeți replicile unui dialog după vorbitor, întâi lent (0,8x), apoi normal.
2. Recapitulare vorbită: vezi româna și spui engleza. Nota ține cont de corectitudine și de viteză.
3. Fraze noi: 5 pe zi (setabil 3/5/7). Asculți, repeți de 3 ori.
4. Construiește fraza: un tipar cu 6 variații.
5. Pronunție: două perechi minimale pentru greșelile tipice vorbitorilor de română.
6. Pe rând, o zi vorbire liberă 4/3/2 (90/60/45 s, cu cuvinte pe minut) și o zi joc de rol.
7. Fixare: frazele noi de azi, încă o dată din memorie.

Repetiția spațiată: intervalele cresc la 1, 3, 7, 16, 35 și 80 de zile. Dacă ai 40 de fraze scadente sau mai multe, ziua aceea nu aduce fraze noi.

## Verbe (tabul Verbe)
93 de verbe pentru nivel începător, în 12 familii grupate după sunet, nu alfabetic: 9 familii neregulate (Neschimbații, Rebelii, Corul -OUGHT, Clopotul i-a-u etc.) și 3 regulate, după cum se aude -ed (/d/, /t/, /ɪd/). Conținutul e în `data/verbe.js`, iar logica în `verbe.js`.

Formele au mereu aceeași culoare: Azi (prezent) verde, Ieri (trecut) portocaliu, Deja (have + participiu) violet. Fiecare verb are o imagine mentală cu un cuvânt-cheie din română și două propoziții.

O lecție (~6 min, 3/4/6 verbe noi, din aceeași familie):
1. Familia nouă: tiparul, înaintea exemplelor.
2. Cunoaște: trenul celor trei forme, audio, imaginea mentală, propoziții, seria spusă cu voce tare.
3. Recunoaște: alegi forma corectă dintre variante cu capcane tipice (goed). La regulate alegi sunetul lui -ed.
4. Construiește: formezi cuvântul din litere.
5. În propoziție: alegi forma cerută de context, apoi spui propoziția.
6. Recapitulare: scrii formele din memorie. După ce un verb se consolidează, primești doar româna. Verbele greșite revin la final.
7. Fixare: autotestare pe verbele noi.

Trei jocuri scurte: Perechi (Azi ↔ Ieri pe timp), Fulger (60 s, corect sau greșit) și Urechea -ed. Recordurile se salvează. Progresul la verbe intră în codul de mutare între dispozitive.

## Conținut
`data/zi.js`, `data/calatorii.js`, `data/medical.js`: câte 8 unități, nivelurile 1-4, în total 486 de fraze-bloc, 48 de tipare, 48 de dialoguri și 72 de subiecte de vorbire. `data/pronuntie.js` conține 12 sunete problematice. Programul alternează cele trei domenii.

## Voce naturală
Toate frazele, dialogurile și exercițiile au înregistrări gata făcute în `audio/`, generate cu modelul neural gratuit Kokoro. Vocea principală e Emma (britanică), iar personajul B din dialoguri e George. Butonul Lent redă aceeași înregistrare la 70% din viteză. Dacă o înregistrare lipsește, aplicația folosește vocea telefonului. Din Progres > Setări poți opri vocea naturală.

Ca să regenerezi după ce schimbi conținutul din `data/`:
1. `node tools/collect-texts.js`
2. `python tools/generate-audio.py <folder_model>`. Ai nevoie de `pip install kokoro-onnx soundfile` și de ffmpeg. Modelul e `onnx-community/Kokoro-82M-v1.0-ONNX` de pe Hugging Face: `onnx/model_quantized.onnx` redenumit `model.onnx`, plus vocile `bf_emma` și `bm_george` salvate în `voices.npz`.
3. `python tools/build-dist.py`

## Telefon și PC
Progres > Copiază codul pe un dispozitiv, apoi lipești codul pe celălalt și apeși Încarcă. Cele două progrese se combină, nu se suprascriu.

Carnetul vechi (vocabular, verbe, testare) e în `carnet.html`.
