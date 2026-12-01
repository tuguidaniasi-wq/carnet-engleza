// Verbe: 12 familii grupate după tiparul sonor, nu alfabetic.
// v = [Azi (prezent), Ieri (trecut), Deja (participiu, după have/has)]. Variantele se despart cu /.
// img = imaginea mentală (cuvânt-cheie din română sau o scenă absurdă). s2 conține forma Ieri, s3 forma Deja.
// say = textul citit de voce, când pronunția diferă de scriere.
window.VERBE = [
{
  id:'neschimbati', name:'Neschimbații', type:'irr', color:'#4f8a3c', pattern:'A · A · A',
  rule:'Aceeași formă de trei ori. Nu ai nimic de memorat în plus. Timpul îl afli din context: yesterday, last week, have.',
  hook:'Verbe scurte, terminate în -t sau -d. Sunt prea scurte ca să se mai schimbe.',
  verbs:[
    {v:['put','put','put'], ro:'a pune', img:'Pui (put) un pui în frigider. Azi, ieri sau deja, puiul stă tot acolo.', s2:['Yesterday I put my keys on the table.','Ieri mi-am pus cheile pe masă.'], s3:['Where have you put my phone?','Unde mi-ai pus telefonul?']},
    {v:['cut','cut','cut'], ro:'a tăia', img:'Cuțitul (cut) taie la fel azi, ieri și mâine.', s2:['I cut my finger yesterday.','M-am tăiat la deget ieri.'], s3:['Have you cut the bread?','Ai tăiat pâinea?']},
    {v:['let','let','let'], ro:'a lăsa, a permite', img:'Lași (let) ușa deschisă pentru pisică. Pisica nu știe gramatică.', s2:['My boss let me go home early.','Șeful m-a lăsat să plec acasă mai devreme.'], s3:['They have let us in.','Ne-au lăsat să intrăm.']},
    {v:['hit','hit','hit'], ro:'a lovi', img:'Un hit de la radio te lovește (hit) toată ziua cu aceeași melodie.', s2:['The car hit a tree.','Mașina a lovit un copac.'], s3:['Has the ball hit the window?','A lovit mingea geamul?']},
    {v:['cost','cost','cost'], ro:'a costa', img:'Prețul nu se schimbă: cost, cost, cost, ca o etichetă lipită.', s2:['The ticket cost ten pounds.','Biletul a costat zece lire.'], s3:['This trip has cost a lot.','Excursia asta a costat mult.']},
    {v:['hurt','hurt','hurt'], ro:'a durea, a răni', img:'Te tai în hârtie (hurt) și doare la fel de fiecare dată.', s2:['My back hurt all night.','M-a durut spatele toată noaptea.'], s3:['Have you hurt your leg?','Te-ai lovit la picior?']},
    {v:['shut','shut','shut'], ro:'a închide', img:'Șut în ușă! Bum, bum, bum: trei forme, același zgomot.', s2:['She shut the door.','Ea a închis ușa.'], s3:['The shop has shut.','Magazinul s-a închis.']},
    {v:['read','read','read'], ro:'a citi', say:'read, red, red', sayf:['read','red','red'], note:'Se scrie la fel, dar se pronunță diferit: azi /riːd/, ieri și deja /red/, ca red (roșu).', img:'Ieri ai citit (read) o carte roșie (red). Se pronunță la fel.', s2:['I read a good book last week.','Am citit o carte bună săptămâna trecută.'], s3:['Have you read this email?','Ai citit emailul ăsta?']}
  ]
},
{
  id:'reg-d', name:'Ecoul /d/', type:'reg', ed:'d', color:'#3d72c4', pattern:'+ ed = /d/',
  rule:'Adaugi -ed. După vocale și după l, n, m, v, r, y se aude un /d/ moale, lipit de cuvânt: called = /kɔːld/. Nu spui call-ed.',
  hook:'Pune mâna pe gât și spune called. Simți vibrația la final: ăsta e /d/.',
  verbs:[
    {v:['call','called','called'], ro:'a suna, a chema', img:'Suni (call) pe cineva și la final se aude un ecou scurt: calld.', s2:['My sister called me last night.','Sora mea m-a sunat aseară.'], s3:['Have you called the doctor?','Ai sunat la doctor?']},
    {v:['live','lived','lived'], ro:'a locui, a trăi', img:'Locuiești (live) într-un loc viu, plin de viață.', s2:['I lived in Italy for two years.','Am locuit în Italia doi ani.'], s3:['We have lived here since 2015.','Locuim aici din 2015.']},
    {v:['play','played','played'], ro:'a se juca, a cânta la', img:'Te joci (play) pe plajă. Play sună ca începutul cuvântului plajă.', s2:['The children played in the park.','Copiii s-au jucat în parc.'], s3:['Have you played this game?','Ai jucat jocul ăsta?']},
    {v:['open','opened','opened'], ro:'a deschide', img:'Ușa grea se deschide (open) și scârțâie scurt la final: opend.', s2:['She opened the window.','Ea a deschis fereastra.'], s3:['Has the shop opened yet?','S-a deschis magazinul?']},
    {v:['clean','cleaned','cleaned'], ro:'a curăța, a face curat', img:'Freci până strălucește și geamul face clin-clin (clean).', s2:['We cleaned the kitchen on Sunday.','Am făcut curat în bucătărie duminică.'], s3:['I have cleaned my car.','Mi-am curățat mașina.']},
    {v:['stay','stayed','stayed'], ro:'a sta, a rămâne', img:'Stay sună aproape ca stai. Stai pe loc!', s2:['We stayed at a small hotel.','Am stat la un hotel mic.'], s3:['Have you stayed here before?','Ai mai stat aici?']},
    {v:['try','tried','tried'], ro:'a încerca, a gusta', note:'y devine i înainte de -ed: try → tried.', img:'Încerci (try) de trei ori. Try sună ca trei.', s2:['I tried to call you.','Am încercat să te sun.'], s3:['Have you tried the soup?','Ai gustat supa?']},
    {v:['listen','listened','listened'], ro:'a asculta', note:'t nu se pronunță: /ˈlɪsn/.', img:'Asculți (listen) o listă lungă de cântece.', s2:['I listened to the radio in the car.','Am ascultat radioul în mașină.'], s3:['Have you listened to the message?','Ai ascultat mesajul?']},
    {v:['arrive','arrived','arrived'], ro:'a ajunge, a sosi', img:'Trenul sosește (arrive) pe malul unui râu (river).', s2:['The train arrived late.','Trenul a ajuns cu întârziere.'], s3:['Has the package arrived?','A ajuns coletul?']},
    {v:['answer','answered','answered'], ro:'a răspunde', note:'w nu se pronunță: /ˈɑːnsə/.', img:'Răspunsul (answer) vine mereu la sfârșitul întrebării, ca /d/ la sfârșitul cuvântului.', s2:['He answered all my questions.','A răspuns la toate întrebările mele.'], s3:['Have you answered the email?','Ai răspuns la email?']}
  ]
},
{
  id:'rebeli', name:'Rebelii', type:'irr', color:'#c8433b', pattern:'fără regulă',
  rule:'Cele mai folosite verbe din engleză nu ascultă de nicio regulă. Sunt puține și le auzi în fiecare conversație, așa că se fixează repede prin repetiție.',
  hook:'Fiecare rebel are povestea lui. Ține minte povestea, nu tabelul.',
  verbs:[
    {v:['be','was/were','been'], ro:'a fi', say:'be, was, were, been', note:'was pentru I, he, she, it. were pentru you, we, they.', img:'Ieri o albină (bee) stătea într-o vază (was). De atunci a tot fost (been) acolo.', s2:['I was tired yesterday.','Am fost obosit ieri.'], s3:['Have you been to London?','Ai fost la Londra?']},
    {v:['have','had','had'], ro:'a avea', img:'Have pierde coada -ve și primește un -d. Ce ai avut (had) s-a dus.', s2:['We had a great time.','Ne-am simțit foarte bine.'], s3:['I have had a long day.','Am avut o zi lungă.']},
    {v:['do','did','done'], ro:'a face', img:'Do, did, done sună ca o tobă: dum, dim, dan. Gata, done, s-a făcut!', s2:['I did my homework.','Mi-am făcut temele.'], s3:['Have you done the shopping?','Ai făcut cumpărăturile?']},
    {v:['go','went','gone'], ro:'a merge, a pleca', img:'Ieri ai mers (went) prin vânt, iar acum ai plecat de tot (gone).', s2:['We went to the beach.','Am mers la plajă.'], s3:['She has gone home.','Ea a plecat acasă.']},
    {v:['come','came','come'], ro:'a veni', img:'Vii (come) în cameră (came). Ai venit (come) și ai rămas.', s2:['He came home late.','A venit acasă târziu.'], s3:['Spring has come.','A venit primăvara.']},
    {v:['see','saw','seen'], ro:'a vedea', img:'Ieri ai văzut (saw) un ferăstrău (saw) pe o scenă (seen).', s2:['I saw a good film.','Am văzut un film bun.'], s3:['Have you seen my glasses?','Mi-ai văzut ochelarii?']},
    {v:['get','got','got'], ro:'a primi, a lua, a ajunge', note:'În engleza americană participiul e adesea gotten.', img:'Primești (get) un cadou și litera e se rotunjește de bucurie în o: got.', s2:['I got a message from Ana.','Am primit un mesaj de la Ana.'], s3:['Have you got the tickets?','Ai luat biletele?']}
  ]
},
{
  id:'reg-t', name:'Șoapta /t/', type:'reg', ed:'t', color:'#1f95ad', pattern:'+ ed = /t/',
  rule:'După p, k, s, ș, ci și f, -ed se aude ca un /t/ scurt: worked = /wɜːkt/. Rămâne o singură silabă.',
  hook:'Spune worked în șoaptă. Gâtul nu vibrează la final, deci -ed devine /t/.',
  verbs:[
    {v:['work','worked','worked'], ro:'a lucra, a funcționa', img:'Lucrezi (work) până auzi un clic scurt: workt.', s2:['I worked late on Friday.','Am lucrat până târziu vineri.'], s3:['Have you worked here long?','Lucrezi de mult aici?']},
    {v:['help','helped','helped'], ro:'a ajuta', img:'Strigi help și cineva te ajută într-o clipă: helpt.', s2:['My neighbour helped me.','Vecinul m-a ajutat.'], s3:['This app has helped me a lot.','Aplicația asta m-a ajutat mult.']},
    {v:['walk','walked','walked'], ro:'a merge pe jos', note:'l nu se pronunță: /wɔːk/.', img:'Mergi pe jos (walk) cu pași mici: t, t, t.', s2:['We walked to the station.','Am mers pe jos până la gară.'], s3:['I have walked ten kilometres today.','Am mers zece kilometri azi.']},
    {v:['ask','asked','asked'], ro:'a întreba, a cere', img:'Întrebi (ask) încet, aproape în șoaptă: askt.', s2:['She asked me a question.','M-a întrebat ceva.'], s3:['Have you asked the manager?','L-ai întrebat pe manager?']},
    {v:['cook','cooked','cooked'], ro:'a găti', img:'Gătești (cook) și cucul din ceas anunță cina.', s2:['Dad cooked dinner.','Tata a gătit cina.'], s3:['I have never cooked fish.','N-am gătit niciodată pește.']},
    {v:['wash','washed','washed'], ro:'a spăla', img:'Speli vasele (wash): apa face ș-ș-ș și se oprește cu un t.', s2:['I washed my hands.','M-am spălat pe mâini.'], s3:['Have you washed the car?','Ai spălat mașina?']},
    {v:['watch','watched','watched'], ro:'a privi, a se uita la', img:'Te uiți (watch) la ceas (watch) și secundele fac tic-tic.', s2:['We watched a film last night.','Ne-am uitat la un film aseară.'], s3:['Have you watched the news?','Te-ai uitat la știri?']},
    {v:['stop','stopped','stopped'], ro:'a opri, a se opri', note:'Consoana finală se dublează: stop → stopped.', img:'Oprești la indicatorul STOP. Frâna e scurtă: stopt.', s2:['The bus stopped near my house.','Autobuzul a oprit lângă casa mea.'], s3:['It has stopped raining.','S-a oprit ploaia.']},
    {v:['like','liked','liked'], ro:'a plăcea', img:'Îți place (like) să lingi înghețata.', s2:['I liked the film.','Mi-a plăcut filmul.'], s3:['I have always liked dogs.','Mereu mi-au plăcut câinii.']},
    {v:['finish','finished','finished'], ro:'a termina', img:'Termini (finish) cursa și treci linia de finiș.', s2:['I finished work at six.','Am terminat lucrul la șase.'], s3:['Have you finished your coffee?','Ți-ai terminat cafeaua?']}
  ]
},
{
  id:'ought', name:'Corul -OUGHT', type:'irr', color:'#d27a22', pattern:'→ -ought / -aught',
  rule:'Șase verbe diferite la prezent ajung toate la același sunet /ɔːt/ în formele Ieri și Deja. Se scrie -ought sau -aught, dar se pronunță la fel.',
  hook:'Toate rimează cu sport. Bought, brought, thought, caught: un cor care cântă aceeași notă.',
  verbs:[
    {v:['buy','bought','bought'], ro:'a cumpăra', img:'Ai cumpărat (bought) un bot de câine din porțelan.', s2:['I bought some bread.','Am cumpărat niște pâine.'], s3:['Have you bought the tickets?','Ai cumpărat biletele?']},
    {v:['bring','brought','brought'], ro:'a aduce', img:'Ai adus (brought) o broască la petrecere.', s2:['She brought a cake.','Ea a adus un tort.'], s3:['Have you brought your passport?','Ți-ai adus pașaportul?']},
    {v:['think','thought','thought'], ro:'a gândi, a crede', img:'Te-ai gândit (thought) toată ziua la un sport nou.', s2:['I thought about you.','M-am gândit la tine.'], s3:['Have you thought about it?','Te-ai gândit la asta?']},
    {v:['catch','caught','caught'], ro:'a prinde', img:'Ai prins (caught) o pisică (cat) într-un cort.', s2:['I caught the last bus.','Am prins ultimul autobuz.'], s3:['The police have caught the thief.','Poliția l-a prins pe hoț.']},
    {v:['teach','taught','taught'], ro:'a preda, a învăța pe cineva', img:'Profesorul te-a învățat (taught) să faci tort.', s2:['My mother taught me to cook.','Mama m-a învățat să gătesc.'], s3:['He has taught English for ten years.','Predă engleză de zece ani.']},
    {v:['fight','fought','fought'], ro:'a lupta, a se certa', img:'Doi frați s-au luptat (fought) pe un fotoliu.', s2:['The two dogs fought in the street.','Cei doi câini s-au bătut în stradă.'], s3:['She has fought hard for this job.','A luptat din greu pentru jobul ăsta.']}
  ]
},
{
  id:'reg-id', name:'Silaba în plus /ɪd/', type:'reg', ed:'id', color:'#5a5fc8', pattern:'+ ed = /ɪd/',
  rule:'Doar după t sau d, -ed devine o silabă întreagă: /ɪd/. Wanted = want-id. E singura situație în care auzi -ed ca silabă.',
  hook:'Încearcă să spui t + t lipit. Nu merge, așa că limba adaugă o silabă.',
  verbs:[
    {v:['want','wanted','wanted'], ro:'a vrea, a dori', img:'Vrei (want) un vânt răcoros vara.', s2:['I wanted to sleep.','Voiam să dorm.'], s3:['I have always wanted a dog.','Mereu mi-am dorit un câine.']},
    {v:['need','needed','needed'], ro:'a avea nevoie', img:'Need sună ca niște: ai nevoie de niște bani.', s2:['We needed more time.','Aveam nevoie de mai mult timp.'], s3:['She has needed help all week.','A avut nevoie de ajutor toată săptămâna.']},
    {v:['wait','waited','waited'], ro:'a aștepta', img:'Aștepți (wait) atât de mult că te albești (white).', s2:['I waited for an hour.','Am așteptat o oră.'], s3:['Have you waited long?','Ai așteptat mult?']},
    {v:['start','started','started'], ro:'a începe, a porni', img:'Startul cursei: start!', s2:['The film started at eight.','Filmul a început la opt.'], s3:['Has the meeting started?','A început ședința?']},
    {v:['visit','visited','visited'], ro:'a vizita', img:'Mergi în vizită (visit) cu viza în mână.', s2:['We visited my grandparents.','I-am vizitat pe bunici.'], s3:['Have you visited Paris?','Ai vizitat Parisul?']},
    {v:['decide','decided','decided'], ro:'a decide, a hotărî', img:'Seamănă cu româna: decizi (decide) și gata.', s2:['I decided to stay.','Am decis să rămân.'], s3:['Have you decided?','Te-ai hotărât?']},
    {v:['invite','invited','invited'], ro:'a invita', img:'Ca în română: îi inviți (invite) la nuntă.', s2:['They invited us to dinner.','Ne-au invitat la cină.'], s3:['Have you invited Maria?','Ai invitat-o pe Maria?']},
    {v:['end','ended','ended'], ro:'a se termina', img:'Sfârșitul filmului: The End.', s2:['The party ended at midnight.','Petrecerea s-a terminat la miezul nopții.'], s3:['The holiday has ended.','Vacanța s-a terminat.']}
  ]
},
{
  id:'scurtatii', name:'Balonul dezumflat', type:'irr', color:'#a356b8', pattern:'ee → e + t',
  rule:'Vocala lungă se scurtează și la final apare un t: sleep → slept, keep → kept. Formele Ieri și Deja sunt identice.',
  hook:'Ca un balon care se dezumflă: iii lung devine e scurt, apoi t.',
  verbs:[
    {v:['sleep','slept','slept'], ro:'a dormi', img:'Ai dormit atât de mult că balonul s-a dezumflat: sliiip → slept.', s2:['I slept badly.','Am dormit prost.'], s3:['Have you slept well?','Ai dormit bine?']},
    {v:['keep','kept','kept'], ro:'a păstra, a ține', img:'Ții (keep) cheile în buzunar. Ți le-ai păstrat (kept).', s2:['She kept the old photos.','A păstrat pozele vechi.'], s3:['I have kept your secret.','Ți-am păstrat secretul.']},
    {v:['feel','felt','felt'], ro:'a (se) simți', img:'Te-ai simțit (felt) moale ca fetrul. În engleză, felt chiar înseamnă fetru.', s2:['I felt sick this morning.','M-am simțit rău azi-dimineață.'], s3:['I have never felt so happy.','Nu m-am simțit niciodată atât de fericit.']},
    {v:['meet','met','met'], ro:'a (se) întâlni, a cunoaște', img:'V-ați întâlnit (met) și ați ciocnit două bucăți de metal.', s2:['I met Ana at the station.','M-am întâlnit cu Ana la gară.'], s3:['Have we met before?','Ne-am mai întâlnit?']},
    {v:['leave','left','left'], ro:'a pleca, a lăsa', img:'Ai plecat (left) la stânga (left). Același cuvânt.', s2:['He left at five.','A plecat la cinci.'], s3:['The train has left.','Trenul a plecat.']},
    {v:['send','sent','sent'], ro:'a trimite', note:'Aici d devine t: send → sent.', img:'Trimiți (send) un mesaj și pe ecran apare Sent.', s2:['I sent you an email.','Ți-am trimis un email.'], s3:['Have you sent the photos?','Ai trimis pozele?']},
    {v:['spend','spent','spent'], ro:'a cheltui, a petrece (timp)', img:'Spend e ca send, doar că pleacă banii: i-ai cheltuit (spent).', s2:['We spent a week in Greece.','Am petrecut o săptămână în Grecia.'], s3:['I have spent all my money.','Mi-am cheltuit toți banii.']},
    {v:['lose','lost','lost'], ro:'a pierde', note:'Se pronunță /luːz/, cu z.', img:'Ai pierdut (lost) harta și acum ești lost, rătăcit.', s2:['I lost my keys.','Mi-am pierdut cheile.'], s3:['Have you lost weight?','Ai slăbit?']}
  ]
},
{
  id:'clopotul', name:'Clopotul', type:'irr', color:'#b8901a', pattern:'i → a → u',
  rule:'Vocala sună ca un clopot: i la Azi, a la Ieri, u la Deja. Ding, dang, dung.',
  hook:'Cântă-l: sing, sang, sung. Ritmul rămâne în ureche mai mult decât orice regulă.',
  verbs:[
    {v:['sing','sang','sung'], ro:'a cânta (cu vocea)', img:'Un clopot care cântă (sing): ding, dang, dung.', s2:['We sang in the car.','Am cântat în mașină.'], s3:['Have you ever sung karaoke?','Ai cântat vreodată karaoke?']},
    {v:['ring','rang','rung'], ro:'a suna (telefonul, clopoțelul)', img:'Telefonul a sunat (rang) în mijlocul unui ring de box.', s2:['The phone rang at midnight.','Telefonul a sunat la miezul nopții.'], s3:['Has the bell rung?','A sunat clopoțelul?']},
    {v:['drink','drank','drunk'], ro:'a bea', img:'Ai băut (drank) prea mult și acum ești drunk, adică beat.', s2:['I drank a glass of water.','Am băut un pahar cu apă.'], s3:['Have you drunk your tea?','Ți-ai băut ceaiul?']},
    {v:['swim','swam','swum'], ro:'a înota', img:'Înoți (swim) într-o piscină în formă de clopot.', s2:['We swam in the sea.','Am înotat în mare.'], s3:['I have never swum in a lake.','N-am înotat niciodată într-un lac.']},
    {v:['begin','began','begun'], ro:'a începe', img:'Clopoțelul anunță că începe (begin) ora.', s2:['The lesson began at nine.','Lecția a început la nouă.'], s3:['It has begun to rain.','A început să plouă.']},
    {v:['run','ran','run'], ro:'a alerga, a fugi', note:'Excepția familiei: u → a → u.', img:'Alergi (run) după clopot, ieri ai fugit (ran), azi iar run. Clopotul s-a întors de unde a plecat.', s2:['I ran to the bus stop.','Am alergat la stație.'], s3:['Have you ever run a marathon?','Ai alergat vreodată un maraton?']}
  ]
},
{
  id:'perechile', name:'Gemenii', type:'irr', color:'#c4497e', pattern:'A → B → B',
  rule:'Formele Ieri și Deja sunt identice. Înveți o singură formă nouă, nu două.',
  hook:'Doi gemeni: Ieri și Deja poartă aceeași haină.',
  verbs:[
    {v:['make','made','made'], ro:'a face, a fabrica', img:'Made in Romania: făcut în România.', s2:['I made a cake.','Am făcut un tort.'], s3:['Have you made a decision?','Ai luat o decizie?']},
    {v:['say','said','said'], ro:'a spune, a zice', note:'said se pronunță /sed/, nu /seid/.', img:'Ai spus (said) ceva trist (sad). Sună aproape la fel.', s2:['She said hello.','A spus salut.'], s3:['I have said it many times.','Am spus-o de multe ori.']},
    {v:['pay','paid','paid'], ro:'a plăti', img:'Ai plătit (paid) și pe bon scrie mare PAID.', s2:['I paid by card.','Am plătit cu cardul.'], s3:['Have you paid the bill?','Ai plătit factura?']},
    {v:['tell','told','told'], ro:'a spune (cuiva), a povesti', img:'I-ai spus (told) tot la telefon: tel-, told.', s2:['He told me a story.','Mi-a spus o poveste.'], s3:['Have you told your parents?','Le-ai spus părinților?']},
    {v:['sell','sold','sold'], ro:'a vinde', img:'Ai vândut (sold) totul la sold, cu reducere.', s2:['We sold our old car.','Ne-am vândut mașina veche.'], s3:['The tickets have sold out.','Biletele s-au vândut toate.']},
    {v:['find','found','found'], ro:'a găsi', img:'Ai găsit (found) un fond secret de bani.', s2:['I found my keys.','Mi-am găsit cheile.'], s3:['Have you found a job?','Ți-ai găsit un loc de muncă?']},
    {v:['hear','heard','heard'], ro:'a auzi', img:'Ai auzit (heard) o turmă (herd) de oi. Heard și herd sună la fel.', s2:['I heard a noise.','Am auzit un zgomot.'], s3:['Have you heard the news?','Ai auzit vestea?']},
    {v:['sit','sat','sat'], ro:'a sta jos, a se așeza', img:'Ai stat jos (sat) pe o bancă din sat.', s2:['We sat in the garden.','Am stat în grădină.'], s3:['I have sat here all day.','Am stat aici toată ziua.']},
    {v:['stand','stood','stood'], ro:'a sta în picioare', img:'Ai stat în picioare (stood) toată ziua la un stand de la târg.', s2:['I stood in the queue for an hour.','Am stat la coadă o oră.'], s3:['He has stood there all morning.','A stat acolo toată dimineața.']},
    {v:['win','won','won'], ro:'a câștiga', img:'Ai câștigat (won) un milion de woni coreeni.', s2:['Our team won.','Echipa noastră a câștigat.'], s3:['She has won a prize.','A câștigat un premiu.']}
  ]
},
{
  id:'zborul', name:'Zborul -EW / -OWN', type:'irr', color:'#2c9c85', pattern:'→ -ew → -own',
  rule:'Ieri se termină în -ew (sună /uː/). Deja se termină în -own sau -awn. Ca o pasăre: flew, flown.',
  hook:'Un stol: know, grow, throw, fly. Toate pleacă în zbor cu -ew, apoi -own.',
  verbs:[
    {v:['know','knew','known'], ro:'a ști, a cunoaște', note:'k nu se pronunță: /nəʊ/.', img:'Știai (knew) că e nou (new)? Knew și new sună la fel.', s2:['I knew the answer.','Știam răspunsul.'], s3:['I have known her for years.','O cunosc de ani buni.']},
    {v:['grow','grew','grown'], ro:'a crește', img:'Planta a crescut (grew) și a devenit grown-up, adultă.', s2:['I grew up in Iași.','Am crescut în Iași.'], s3:['Your son has grown a lot.','Fiul tău a crescut mult.']},
    {v:['throw','threw','thrown'], ro:'a arunca', img:'Ai aruncat (threw) mingea prin (through) fereastră. Threw și through sună la fel.', s2:['He threw the ball.','A aruncat mingea.'], s3:['Have you thrown away the old shoes?','Ai aruncat pantofii vechi?']},
    {v:['fly','flew','flown'], ro:'a zbura', img:'Musca (fly) a zburat (flew) și a dispărut (flown).', s2:['We flew to Madrid.','Am zburat la Madrid.'], s3:['I have never flown before.','N-am mai zburat niciodată.']},
    {v:['draw','drew','drawn'], ro:'a desena', img:'Ai desenat (drew) un dragon.', s2:['My daughter drew a horse.','Fiica mea a desenat un cal.'], s3:['Who has drawn this?','Cine a desenat asta?']},
    {v:['blow','blew','blown'], ro:'a sufla', img:'Ai suflat (blew) în lumânări până te-ai albăstrit (blue). Blew și blue sună la fel.', s2:['The wind blew all night.','Vântul a suflat toată noaptea.'], s3:['The storm has blown the roof away.','Furtuna a luat acoperișul.']}
  ]
},
{
  id:'valul', name:'Valul O / -EN', type:'irr', color:'#3f7f9f', pattern:'→ o → + en',
  rule:'Ieri primește un o, Deja adaugă -en. Write, wrote, written. Speak, spoke, spoken.',
  hook:'Un val: urci la o, apoi cobori lin cu -en.',
  verbs:[
    {v:['write','wrote','written'], ro:'a scrie', note:'w nu se pronunță: /raɪt/.', img:'Scrii (write) cu dreapta (right). Sună la fel.', s2:['I wrote a letter to my friend.','I-am scris o scrisoare prietenului meu.'], s3:['Have you written the report?','Ai scris raportul?']},
    {v:['drive','drove','driven'], ro:'a conduce (mașina)', img:'Ai condus (drove) o turmă de oi pe autostradă. În engleză, drove chiar înseamnă turmă.', s2:['I drove to work.','Am condus până la serviciu.'], s3:['Have you ever driven in London?','Ai condus vreodată în Londra?']},
    {v:['ride','rode','ridden'], ro:'a merge cu (bicicleta, calul)', img:'Ai mers cu bicicleta (rode) pe drum (road). Sună la fel.', s2:['She rode her bike to school.','A mers cu bicicleta la școală.'], s3:['Have you ever ridden a horse?','Ai călărit vreodată un cal?']},
    {v:['speak','spoke','spoken'], ro:'a vorbi', img:'Ai vorbit (spoke) atât de mult că s-a rupt o spiță (spoke) de la bicicletă.', s2:['He spoke very fast.','A vorbit foarte repede.'], s3:['I have spoken to the manager.','Am vorbit cu managerul.']},
    {v:['break','broke','broken'], ro:'a rupe, a sparge', img:'În pauză (break) ai spart (broke) o cană și acum ești broke, fără bani.', s2:['I broke my phone.','Mi-am spart telefonul.'], s3:['Who has broken the window?','Cine a spart geamul?']},
    {v:['choose','chose','chosen'], ro:'a alege', img:'Alegi (choose) între doi pantofi (shoes). Sună aproape la fel.', s2:['We chose a small hotel.','Am ales un hotel mic.'], s3:['Have you chosen a name?','Ați ales un nume?']},
    {v:['wake','woke','woken'], ro:'a (se) trezi', img:'Te-ai trezit (woke) cu un wok în pat.', s2:['I woke up at six.','M-am trezit la șase.'], s3:['Has the baby woken up?','S-a trezit bebelușul?']},
    {v:['forget','forgot','forgotten'], ro:'a uita', note:'t se dublează: forgotten.', img:'Ai uitat (forgot) de ce ai intrat în cameră. Doi de t, ca doi pași înapoi.', s2:['I forgot my umbrella.','Mi-am uitat umbrela.'], s3:['I have forgotten his name.','I-am uitat numele.']}
  ]
},
{
  id:'coada', name:'Coada -EN', type:'irr', color:'#9a6a34', pattern:'… → … → -en',
  rule:'Deja se termină în -en, dar Ieri e diferit la fiecare. Ține minte coada: când vezi have în față, cauți forma cu -en.',
  hook:'have + -en: un tren cu vagonul de coadă mereu la fel.',
  verbs:[
    {v:['eat','ate','eaten'], ro:'a mânca', img:'Ai mâncat (ate) opt (eight) clătite. Ate se pronunță ca eight.', s2:['We ate pizza.','Am mâncat pizza.'], s3:['Have you eaten?','Ai mâncat?']},
    {v:['give','gave','given'], ro:'a da', img:'Dai ceva și spui aaa, poftim: give devine gave.', s2:['She gave me a book.','Mi-a dat o carte.'], s3:['I have given him my number.','I-am dat numărul meu.']},
    {v:['take','took','taken'], ro:'a lua', img:'Ai luat (took) un tuc-tuc în Thailanda.', s2:['I took a taxi.','Am luat un taxi.'], s3:['Who has taken my pen?','Cine mi-a luat pixul?']},
    {v:['fall','fell','fallen'], ro:'a cădea', img:'Toamna (fall) frunzele au căzut (fell).', s2:['I fell on the ice.','Am căzut pe gheață.'], s3:['The price has fallen.','Prețul a scăzut.']},
    {v:['hide','hid','hidden'], ro:'a (se) ascunde', img:'Te-ai ascuns (hid) și ai stat ascuns (hidden) toată ziua.', s2:['The cat hid under the bed.','Pisica s-a ascuns sub pat.'], s3:['Where have you hidden the chocolate?','Unde ai ascuns ciocolata?']},
    {v:['bite','bit','bitten'], ro:'a mușca', img:'Câinele a mușcat (bit) doar un pic (a bit).', s2:['A dog bit my leg.','Un câine m-a mușcat de picior.'], s3:['The mosquito has bitten me.','M-a pișcat țânțarul.']}
  ]
}
];
