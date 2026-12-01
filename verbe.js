/* Verbe — modul pentru Vorbește.
   Principii: familii după sunet (chunking), culori fixe pentru forme (Azi/Ieri/Deja), imagine mentală cu cuvânt-cheie,
   dificultate crescătoare în lecție (vezi → recunoști → construiești → folosești → spui), recapitulare spațiată și amestecată. */
(function(){
'use strict';
var A=window.__vorbeste && window.__vorbeste.api; if(!A || !window.VERBE) return;
var $=A.$, $$=A.$$, esc=A.esc, shuffle=A.shuffle, today=A.today, ICON=A.ICON;
function S(){ return A.S(); }

// ---------- date ----------
var FAM=window.VERBE, VERB={}, ORDER=[];
FAM.forEach(function(f){ f.verbs.forEach(function(v){ v.id='vb-'+v.v[0]; v.fam=f; VERB[v.id]=v; ORDER.push(v); }); });
var FORMS=[{k:'azi',t:'Azi',sub:'prezent'},{k:'ieri',t:'Ieri',sub:'trecut'},{k:'deja',t:'Deja',sub:'have + …'}];
var ED={t:{lab:'/t/',ex:'worked',txt:'șoaptă scurtă'}, d:{lab:'/d/',ex:'called',txt:'ecou moale'}, id:{lab:'/ɪd/',ex:'wanted',txt:'silabă în plus'}};
function alts(form){ return form.split('/'); }
function first(form){ return alts(form)[0]; }
function sayForm(v,i){ return v.sayf ? v.sayf[i] : first(v.v[i]); }
function series(v){ return v.say || v.v.map(function(x){ return alts(x).join(', '); }).join(', '); }
function ok(form, typed){ typed=String(typed||'').trim().toLowerCase().replace(/\s+/g,' '); return alts(form).some(function(a){ return a.toLowerCase()===typed; }); }
function fstyle(f){ return 'style="--fc:'+f.color+'"'; }
function learned(){ return ORDER.filter(function(v){ return S().verbs[v.id]; }); }

// ---------- repetiție spațiată (aceleași trepte ca frazele) ----------
function vcard(id){ var c=S().verbs[id]; if(!c){ c=S().verbs[id]={ivl:0,due:today(),reps:0,lapses:0,last:today()}; } return c; }
function vgrade(id, g){
  var c=vcard(id), t=today();
  if(g===0){ c.lapses++; c.ivl=0; c.due=t; }
  else if(g===1){ c.ivl=Math.max(1, Math.round(c.ivl*1.2)); c.due=t+c.ivl; }
  else { c.ivl=A.nextIvl(c.ivl, g===3?1:0); c.due=t+c.ivl; }
  c.reps++; c.last=t; A.save(); return c;
}
function vdue(){ var t=today(), V=S().verbs; return Object.keys(V).filter(function(id){ return VERB[id] && V[id].due<=t; }).sort(function(a,b){ return V[a].due-V[b].due; }); }
function vstage(c){ if(!c) return ['nou','Nou']; if(c.ivl<3) return ['invat','În lucru']; if(c.ivl<16) return ['cons','Consolidat']; return ['stap','Stăpânit']; }
function curFamily(){ for(var i=0;i<FAM.length;i++){ if(FAM[i].verbs.some(function(v){ return !S().verbs[v.id]; })) return FAM[i]; } return null; }
function nextNew(){ var f=curFamily(); if(!f) return []; return f.verbs.filter(function(v){ return !S().verbs[v.id]; }).slice(0, S().settings.verbNew||4); }

// ---------- piese vizuale ----------
// evidențiază partea care se schimbă față de forma de bază
function hl(w, base){
  if(!base || w===base) return esc(w);
  var p=0; while(p<w.length && p<base.length && w[p]===base[p]) p++;
  var s=0; while(s<w.length-p && s<base.length-p && w[w.length-1-s]===base[base.length-1-s]) s++;
  return esc(w.slice(0,p))+'<mark>'+esc(w.slice(p, w.length-s))+'</mark>'+esc(w.slice(w.length-s));
}
function wagon(i, inner, extra){ var f=FORMS[i]; return '<div class="wagon w-'+f.k+' '+(extra||'')+'"><span class="w-lab">'+f.t+'<small>'+f.sub+'</small></span><span class="w-word">'+inner+'</span></div>'; }
// trenul celor trei forme; opt.hide = indici ascunși, opt.input = indici cu câmp de scris
function train(v, opt){
  opt=opt||{};
  var base=first(v.v[0]);
  return '<div class="train'+(opt.small?' sm':'')+'">'+v.v.map(function(form,i){
    var inner;
    if(opt.input && opt.input.indexOf(i)>=0) inner='<input class="w-in" data-i="'+i+'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="'+FORMS[i].t+'">';
    else if(opt.same && opt.same.indexOf(i)>=0) inner='<span class="w-same">= Ieri</span>';
    else if(opt.hide && opt.hide.indexOf(i)>=0) inner='<button class="w-q" data-rev="'+i+'">?</button>';
    else inner=alts(form).map(function(a){ return hl(a, i===0?first(v.v[1]):base); }).join('<i>/</i>');
    return wagon(i, inner);
  }).join('<span class="coupler"></span>')+'</div>';
}
function famChip(f){ return '<span class="fam-chip" '+fstyle(f)+'>'+esc(f.name)+'</span>'; }
function playRow(text){ return '<div class="row"><button class="btn sm" data-say="1" data-t="'+esc(text)+'">'+ICON.play+' Ascultă</button><button class="btn sm" data-say=".7" data-t="'+esc(text)+'">'+ICON.slow+' Lent</button></div>'; }
function bindSay(host){ $$('[data-say]',host).forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); A.speak(b.dataset.t, parseFloat(b.dataset.say)); }; }); }
function sentHTML(s){ return '<div class="v-sent"><button class="icon-btn" data-say="1" data-t="'+esc(s[0])+'" aria-label="Ascultă">'+ICON.play+'</button><div><div class="en">'+esc(s[0])+'</div><div class="muted small">'+esc(s[1])+'</div></div></div>'; }

// ---------- ecran principal ----------
A.VIEWS.verbe=function(){
  var v=$('#view'), st=S(), due=vdue().length, fresh=nextNew(), f=curFamily(), L=learned().length;
  var stap=learned().filter(function(x){ return st.verbs[x.id].ivl>=16; }).length;
  var title, sub;
  if(fresh.length){ title=fresh.length+(fresh.length===1?' verb nou':' verbe noi')+' din familia '+esc(f.name); sub=(due?due+' de repetat · ':'')+'cam '+Math.max(4, Math.round(fresh.length*1.6+due*.4))+' minute'; }
  else if(due){ title='Recapitulare: '+due+' verbe'; sub='Ai parcurs toate familiile. Acum le ții proaspete.'; }
  else { title='Gata pe azi'; sub='Nimic scadent. Un joc scurt ține verbele calde.'; }
  var map=FAM.map(function(fm){
    var n=fm.verbs.filter(function(x){ return st.verbs[x.id]; }).length, p=n/fm.verbs.length;
    return '<button class="fam-card'+(fm===f?' cur':'')+(p>=1?' done':'')+'" data-fam="'+fm.id+'" '+fstyle(fm)+'><span class="fam-pat">'+esc(fm.pattern)+'</span><span class="fam-name">'+esc(fm.name)+'</span><span class="fam-meta">'+(fm.type==='reg'?'regulate':'neregulate')+' · '+n+'/'+fm.verbs.length+'</span><span class="fam-bar"><i style="width:'+Math.round(p*100)+'%"></i></span></button>';
  }).join('');
  v.innerHTML='<div class="stack-lg fade">'+
    '<div class="card hero stack"><div class="eyebrow">Verbe · lecția de azi</div><h1>'+title+'</h1><p class="muted">'+sub+'</p>'+
      ((fresh.length||due)?'<button class="btn primary block" id="vgo">'+ICON.next+' Începe lecția</button>':'<button class="btn primary block" id="vplay">Joacă Fulger</button>')+'</div>'+
    '<div class="legend">'+FORMS.map(function(x,i){ return '<span class="lg w-'+x.k+'"><b>'+x.t+'</b> '+['I go','I went','I have gone'][i]+'</span>'; }).join('')+'</div>'+
    '<div class="stats"><div class="stat"><b>'+L+'<small>/'+ORDER.length+'</small></b><span>verbe învățate</span></div><div class="stat"><b>'+due+'</b><span>de repetat</span></div><div class="stat"><b>'+stap+'</b><span>stăpânite</span></div></div>'+
    '<div class="stack"><h3>Antrenament rapid</h3><div class="games">'+
      '<button class="game g-pairs" data-g="pairs"><b>Perechi</b><span>potrivește formele pe timp</span><em>'+(st.vgame.pairs?'record '+st.vgame.pairs+' s':'nou')+'</em></button>'+
      '<button class="game g-flash" data-g="flash"><b>Fulger</b><span>60 de secunde: corect sau greșit?</span><em>'+(st.vgame.flash?'record '+st.vgame.flash:'nou')+'</em></button>'+
      '<button class="game g-ear" data-g="ear"><b>Urechea -ed</b><span>/t/, /d/ sau /ɪd/?</span><em>'+(st.vgame.ear?'record '+st.vgame.ear+'/10':'nou')+'</em></button>'+
    '</div></div>'+
    '<div class="stack"><h3>Harta familiilor</h3><p class="muted small">Verbele sunt grupate după cum sună, nu alfabetic. Înveți tiparul o dată și primești toată familia.</p><div class="fam-grid">'+map+'</div></div>'+
    '<details class="card flat"><summary>De ce funcționează metoda</summary><div class="stack small" style="margin-top:10px">'+
      '<p><b>Familii, nu liste.</b> Creierul ține minte tipare. Sing-sang-sung te ajută să ghicești ring-rang-rung.</p>'+
      '<p><b>Culori fixe.</b> Azi, Ieri și Deja au mereu aceeași culoare. După câteva zile, culoarea îți spune ce formă cauți.</p>'+
      '<p><b>Imagini absurde.</b> Sold ține minte singur dacă îl legi de reducerile de la sold. Cu cât e mai ciudată imaginea, cu atât rămâne mai bine.</p>'+
      '<p><b>Întâi încerci, apoi vezi.</b> Fiecare încercare de a-ți aminti fixează verbul mai bine decât încă o citire.</p>'+
      '<p><b>Pauze care cresc.</b> Un verb revine după 1, 3, 7, 16 zile, chiar înainte să-l uiți.</p>'+
      '<p><b>Cu voce tare.</b> Ce spui cu gura rămâne mai bine decât ce doar citești.</p></div></details>'+
    '<div class="card flat stack"><b class="small">Verbe noi pe lecție</b><div class="seg" id="vnew">'+[3,4,6].map(function(n){ return '<button data-n="'+n+'" class="'+((st.settings.verbNew||4)===n?'on':'')+'">'+n+'</button>'; }).join('')+'</div></div>'+
  '</div>';
  if($('#vgo')) $('#vgo').onclick=startLesson;
  if($('#vplay')) $('#vplay').onclick=function(){ GAMES.flash(); };
  $$('[data-fam]').forEach(function(b){ b.onclick=function(){ famView(b.dataset.fam); }; });
  $$('[data-g]').forEach(function(b){ b.onclick=function(){ GAMES[b.dataset.g](); }; });
  $$('#vnew button').forEach(function(b){ b.onclick=function(){ st.settings.verbNew=+b.dataset.n; A.save(); A.VIEWS.verbe(); }; });
};

// ---------- o familie ----------
function famView(id){
  var f=FAM.filter(function(x){ return x.id===id; })[0], v=$('#view'), st=S();
  v.innerHTML='<div class="stack fade" '+fstyle(f)+'><button class="btn ghost sm" id="bk">Înapoi</button>'+
    '<div class="fam-hero"><span class="fam-pat">'+esc(f.pattern)+'</span><h1>'+esc(f.name)+'</h1><p>'+esc(f.rule)+'</p><p class="hook">'+esc(f.hook)+'</p></div>'+
    f.verbs.map(function(x){ var sg=vstage(st.verbs[x.id]);
      return '<details class="card flat v-row"><summary><div class="row between"><b class="v-ro">'+esc(x.ro)+'</b><span class="stg '+sg[0]+'">'+sg[1]+'</span></div>'+train(x,{small:true})+'</summary>'+
        '<div class="stack" style="margin-top:12px">'+playRow(series(x))+'<div class="imagine"><b>Imaginează-ți</b>'+esc(x.img)+'</div>'+(x.note?'<div class="note">'+esc(x.note)+'</div>':'')+sentHTML(x.s2)+sentHTML(x.s3)+'</div></details>'; }).join('')+
  '</div>';
  bindSay(v);
  $$('.v-row',v).forEach(function(d){ d.addEventListener('toggle', function(){ if(d.open){ var x=f.verbs[$$('.v-row',v).indexOf(d)]; A.speak(series(x), .9); } }); });
  $('#bk').onclick=function(){ A.go('verbe'); };
  window.scrollTo(0,0);
}

// ---------- lecția ----------
var LS=null;
function startLesson(){
  var fresh=nextNew(), due=shuffle(vdue()).slice(0,15), steps=[];
  if(!fresh.length && !due.length){ A.toast('Nimic de făcut acum. Încearcă un joc.'); return; }
  if(fresh.length){
    var f=fresh[0].fam;
    if(!S().vfam[f.id]) steps.push({k:'intro', t:'Familia nouă', items:[f]});
    steps.push({k:'meet', t:'Cunoaște', items:fresh});
    steps.push({k:'choose', t:'Recunoaște', items:shuffle(fresh)});
    steps.push({k:'build', t:'Construiește', items:shuffle(fresh)});
    steps.push({k:'sent', t:'În propoziție', items:shuffle(fresh)});
  }
  if(due.length) steps.push({k:'review', t:'Recapitulare', items:due.map(function(id){ return VERB[id]; })});
  if(fresh.length) steps.push({k:'fix', t:'Fixare', items:[fresh]});
  LS={steps:steps, si:0, ii:0, t0:Date.now(), fresh:fresh, err:{}, good:0, total:0, rev:0, tok:0, again:{}};
  document.body.classList.add('in-session');
  render();
}
function head(){
  var st=LS.steps[LS.si], tot=LS.steps.length, frac=(LS.si+LS.ii/Math.max(1,st.items.length))/tot;
  return '<div class="s-head"><div class="s-meta"><span>Pasul '+(LS.si+1)+' din '+tot+' · '+esc(st.t)+'</span><span><button class="x" id="quit">Ieși</button></span></div><div class="bar"><i style="width:'+Math.round(frac*100)+'%"></i></div></div>';
}
function render(){
  A.stopRec(); A.stopAudio(); LS.tok++;
  var st=LS.steps[LS.si];
  $('#view').innerHTML=head()+'<div id="stage" class="stack fade"></div>';
  $('#quit').onclick=function(){ if(confirm('Ieși din lecție? Recapitularea făcută rămâne salvată.')){ LS=null; A.go('verbe'); } };
  STEP[st.k](st.items[LS.ii], $('#stage'), LS.tok, st);
  window.scrollTo(0,0);
}
function next(){ var st=LS.steps[LS.si]; LS.ii++; if(LS.ii>=st.items.length){ LS.si++; LS.ii=0; } if(LS.si>=LS.steps.length) return finish(); render(); }
function alive(tok){ return LS && LS.tok===tok; }
function mark(v, good){ LS.total++; if(good) LS.good++; else LS.err[v.id]=(LS.err[v.id]||0)+1; }
function nextBtn(label){ return '<button class="btn brand block" id="nx">'+(label||'Mai departe')+' '+ICON.next+'</button>'; }
function overreg(w){ if(/e$/.test(w)) return w+'d'; if(/[^aeiou]y$/.test(w)) return w.slice(0,-1)+'ied'; if(/^[^aeiou]*[aeiou][bdgmnprt]$/.test(w)) return w+w.slice(-1)+'ed'; return w+'ed'; }

var STEP={};
// 0. familia: tiparul înaintea exemplelor
STEP.intro=function(f, el){
  el.innerHTML='<div class="fam-hero" '+fstyle(f)+'><span class="fam-pat big">'+esc(f.pattern)+'</span><h1>'+esc(f.name)+'</h1><p>'+esc(f.rule)+'</p><p class="hook">'+esc(f.hook)+'</p></div>'+
    '<div class="stack">'+f.verbs.slice(0,3).map(function(v){ return train(v,{small:true}); }).join('')+'<p class="muted small center">'+(f.verbs.length>3?'și încă '+(f.verbs.length-3)+' în aceeași familie':'')+'</p></div>'+nextBtn('Am prins tiparul');
  S().vfam[f.id]=1; A.save();
  $('#nx').onclick=next;
};
// 1. cunoaște: vezi, auzi, imaginează-ți, spune
STEP.meet=function(v, el, tok){
  el.innerHTML='<div class="card stack v-meet" '+fstyle(v.fam)+'>'+famChip(v.fam)+'<div class="v-big-ro">'+esc(v.ro)+'</div>'+train(v)+playRow(series(v))+
    '<div class="imagine"><b>Imaginează-ți</b>'+esc(v.img)+'</div>'+(v.note?'<div class="note">'+esc(v.note)+'</div>':'')+
    sentHTML(v.s2)+sentHTML(v.s3)+'</div>'+
    '<div class="card flat stack"><p class="small center"><b>Spune seria cu voce tare</b>, ca pe o numărătoare: '+esc(series(v))+'</p><div id="m"></div></div>'+nextBtn();
  bindSay(el);
  A.speak(series(v), .85);
  A.micBlock($('#m'), series(v), function(o){ if(o.skipped){ return; } if(o.score==null){ $('#m').innerHTML='<p class="small center muted">Bine. Acum încă o dată, mai repede, fără să te uiți.</p>'; return; } $('#m').innerHTML='<div class="stack center">'+A.scoreHTML(o.score)+A.diffHTML(o.r)+'<button class="btn ghost sm" id="again">Încă o dată</button></div>'; $('#again').onclick=function(){ STEP.meet(v, el, tok); }; }, {hint:'Apasă și spune cele trei forme', skipLabel:'Sari peste', showLabel:'Am spus-o'});
  $('#nx').onclick=next;
};
// 2. recunoaște: neregulate = alegi forma; regulate = alegi sunetul lui -ed
STEP.choose=function(v, el, tok){
  if(v.fam.type==='reg'){
    var w=v.v[1];
    el.innerHTML='<div class="card stack center"><div class="eyebrow">Ascultă. Cum se aude finalul?</div><div class="prompt-en">'+esc(w)+'</div>'+playRow(w)+'</div>'+
      '<div class="ed-opts">'+['t','d','id'].map(function(k){ return '<button class="ed-b ed-'+k+'" data-ed="'+k+'"><b>'+ED[k].lab+'</b><span>'+ED[k].txt+'</span></button>'; }).join('')+'</div><div id="fb"></div>';
    bindSay(el); A.speak(w);
    $$('[data-ed]',el).forEach(function(b){ b.onclick=function(){
      var good=b.dataset.ed===v.fam.ed; mark(v, good);
      $$('[data-ed]',el).forEach(function(x){ x.disabled=true; if(x.dataset.ed===v.fam.ed) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
      $('#fb').innerHTML='<div class="card flat stack '+(good?'fb-ok':'fb-no')+'"><b>'+(good?'Exact.':'Aproape.')+'</b><p class="small">'+esc(v.fam.rule)+'</p></div>'+nextBtn();
      $('#nx').onclick=next;
    }; });
    return;
  }
  var want=LS.ii%2===0 || v.v[1]===v.v[2] ? 1 : 2, correct=first(v.v[want]);
  var opts=[correct, overreg(first(v.v[0]))];
  [v.v[0], v.v[1], v.v[2]].forEach(function(x){ x=first(x); if(opts.indexOf(x)<0) opts.push(x); });
  opts=shuffle(opts.filter(function(x,i){ return opts.indexOf(x)===i; }).slice(0,4));
  el.innerHTML='<div class="card stack center" '+fstyle(v.fam)+'>'+famChip(v.fam)+'<div class="muted">'+esc(v.ro)+'</div>'+
    '<div class="train-q">'+wagon(0, esc(first(v.v[0])))+'<span class="arrow">→</span>'+wagon(want, '?', 'pulse')+'</div>'+
    '<p class="small">Care e forma <b>'+FORMS[want].t+'</b>?</p></div>'+
    '<div class="opts">'+opts.map(function(o){ return '<button class="opt-b" data-o="'+esc(o)+'">'+esc(o)+'</button>'; }).join('')+'</div><div id="fb"></div>';
  $$('[data-o]',el).forEach(function(b){ b.onclick=function(){
    var good=ok(v.v[want], b.dataset.o); mark(v, good);
    $$('[data-o]',el).forEach(function(x){ x.disabled=true; if(ok(v.v[want], x.dataset.o)) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
    var trap=b.dataset.o===overreg(first(v.v[0])) && !good;
    $('#fb').innerHTML='<div class="card flat stack '+(good?'fb-ok':'fb-no')+'"><b>'+(good?'Corect.':(trap?'Capcana clasică: '+esc(b.dataset.o)+' nu există.':'Nu încă.'))+'</b>'+train(v,{small:true})+'</div>'+nextBtn();
    A.speak(series(v));
    $('#nx').onclick=next;
  }; });
};
// 3. construiește din litere (efectul de generare)
STEP.build=function(v, el, tok){
  var want = v.fam.type==='reg' ? 1 : (LS.ii%2===0 && v.v[2]!==v.v[0] ? 2 : (v.v[1]!==v.v[0]?1:2));
  var target=first(v.v[want]).toLowerCase();
  var decoy='aeioutdnrs'.split('').filter(function(c){ return target.indexOf(c)<0; });
  var letters=shuffle(target.split('').concat(shuffle(decoy).slice(0,2)));
  var slots=[];
  el.innerHTML='<div class="card stack center" '+fstyle(v.fam)+'>'+famChip(v.fam)+'<div class="muted">'+esc(v.ro)+'</div>'+
    '<div class="train-q">'+wagon(0, esc(first(v.v[0])))+'<span class="arrow">→</span>'+wagon(want, '<span class="slots" id="slots"></span>')+'</div>'+
    '<p class="small">Construiește forma <b>'+FORMS[want].t+'</b> din litere.</p></div>'+
    '<div class="tiles" id="tiles">'+letters.map(function(c,i){ return '<button class="tile" data-i="'+i+'">'+esc(c)+'</button>'; }).join('')+'</div>'+
    '<div class="row"><button class="btn ghost sm" id="hint">Indiciu</button><button class="btn ghost sm" id="clr">Șterge</button></div><div id="fb"></div>';
  function draw(){
    var h=''; for(var i=0;i<target.length;i++){ h+='<span class="slot'+(slots[i]!=null?' full':'')+'" data-s="'+i+'">'+(slots[i]!=null?esc(letters[slots[i]]):'')+'</span>'; }
    $('#slots').innerHTML=h;
    $$('.tile',el).forEach(function(t){ t.classList.toggle('used', slots.indexOf(+t.dataset.i)>=0); });
    $$('[data-s]',el).forEach(function(s){ s.onclick=function(){ if(done) return; slots.splice(+s.dataset.s,1); draw(); }; });
    if(slots.length===target.length) check();
  }
  var done=false, tries=0;
  function check(){
    var w=slots.map(function(i){ return letters[i]; }).join('');
    if(w===target){ done=true; mark(v, tries===0); $('#slots').classList.add('win'); A.speak(sayForm(v,want));
      $('#fb').innerHTML='<div class="card flat stack fb-ok"><b>'+(tries?'Acum da.':'Perfect, din prima.')+'</b>'+train(v,{small:true})+'</div>'+nextBtn(); $('#nx').onclick=next; }
    else { tries++; $('#slots').classList.add('shake'); setTimeout(function(){ if(!alive(tok)) return; $('#slots').classList.remove('shake'); slots=[]; draw(); if(tries>=2){ showHint(target.length); } }, 450); }
  }
  function showHint(n){ $('#fb').innerHTML='<div class="note">Începe cu <b>'+esc(target.slice(0, Math.min(n, Math.ceil(target.length/2))))+'</b>…</div>'; }
  $$('.tile',el).forEach(function(t){ t.onclick=function(){ if(done || t.classList.contains('used') || slots.length>=target.length) return; slots.push(+t.dataset.i); draw(); }; });
  $('#clr').onclick=function(){ if(!done){ slots=[]; draw(); } };
  $('#hint').onclick=function(){ if(!done){ tries=Math.max(tries,1); showHint(2); } };
  draw();
};
// 4. în propoziție: ce formă cere contextul
STEP.sent=function(v, el, tok){
  var use3 = LS.ii%2===1, s=use3?v.s3:v.s2, form=v.v[use3?2:1], fi=use3?2:1;
  var m=null; alts(form).some(function(a){ var r=new RegExp('\\b'+a+'\\b','i'); var x=s[0].match(r); if(x){ m={w:x[0], i:x.index}; return true; } return false; });
  var before=s[0].slice(0,m.i), after=s[0].slice(m.i+m.w.length);
  var opts=[]; v.v.forEach(function(x,i){ var a=first(x); if(!opts.some(function(o){ return o.w===a; })) opts.push({w:a, i:i}); });
  var ov=overreg(first(v.v[0])); if(v.fam.type==='irr' && opts.length<3) opts.push({w:ov, i:-1});
  if(opts.length<2) opts.push({w:first(v.v[0])+'s', i:-1});
  opts=shuffle(opts);
  var clue=/\b(have|has)\b/i.test(s[0]) ? 'Ai <b>have/has</b> în propoziție, deci vine forma <b>Deja</b>.' : 'Acțiunea s-a încheiat în trecut, deci vine forma <b>Ieri</b>.';
  if(v.v[1]===v.v[2] || v.v[0]===v.v[1]) clue+=' La acest verb formele coincid, așa că ai câștigat din start.';
  el.innerHTML='<div class="card stack" '+fstyle(v.fam)+'>'+famChip(v.fam)+'<div class="prompt-en">'+esc(before)+'<span class="gap" id="gap">_____</span>'+esc(after)+'</div><div class="muted">'+esc(s[1])+'</div></div>'+
    '<div class="opts">'+opts.map(function(o,i){ return '<button class="opt-b '+(o.i>=0?'w-'+FORMS[o.i].k:'')+'" data-k="'+i+'">'+esc(o.w)+'</button>'; }).join('')+'</div><div id="fb"></div>';
  $$('[data-k]',el).forEach(function(b){ b.onclick=function(){
    var o=opts[+b.dataset.k], good=ok(form, o.w); mark(v, good);
    $$('[data-k]',el).forEach(function(x){ x.disabled=true; if(ok(form, opts[+x.dataset.k].w)) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
    $('#gap').outerHTML='<span class="gap filled w-'+FORMS[fi].k+'">'+esc(m.w)+'</span>';
    $('#fb').innerHTML='<div class="card flat stack '+(good?'fb-ok':'fb-no')+'"><p class="small">'+clue+'</p><div id="m"></div></div>'+nextBtn();
    A.speak(s[0]);
    if(A.micOn()) A.micBlock($('#m'), s[0], function(r){ if(r.skipped||r.score==null) return; $('#m').innerHTML=A.scoreHTML(r.score)+A.diffHTML(r.r); }, {hint:'Acum spune toată propoziția', skipLabel:'Sari peste'});
    else $('#m').innerHTML='<p class="small muted">Spune propoziția cu voce tare, o dată.</p>';
    $('#nx').onclick=next;
  }; });
};
// 5. recapitulare: scrii din memorie; mai greu pe măsură ce verbul se consolidează
STEP.review=function(v, el, tok, st){
  var c=S().verbs[v.id]||{ivl:0}, reg=v.fam.type==='reg', hard=c.ivl>=3;
  var ask = reg ? [1] : (hard ? [0,1,2] : [1,2]);
  var t0=Date.now();
  el.innerHTML='<div class="card stack" '+fstyle(v.fam)+'><div class="row between">'+famChip(v.fam)+'<span class="muted small">'+(hard?'din memorie':'completează')+'</span></div><div class="v-big-ro">'+esc(v.ro)+'</div>'+
    train(v,{input:ask, same:reg?[2]:null})+(reg?'<div class="small"><b>Cum se aude -ed?</b></div><div class="ed-opts sm">'+['t','d','id'].map(function(k){ return '<button class="ed-b ed-'+k+'" data-ed="'+k+'"><b>'+ED[k].lab+'</b></button>'; }).join('')+'</div>':'')+
    '</div><button class="btn primary block" id="chk">Verifică</button><div id="fb"></div>';
  var ins=$$('.w-in',el), edPick=null;
  if(ins[0]) setTimeout(function(){ try{ ins[0].focus(); }catch(e){} }, 60);
  ins.forEach(function(inp,k){ inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); if(ins[k+1]) ins[k+1].focus(); else $('#chk').click(); } }; });
  $$('[data-ed]',el).forEach(function(b){ b.onclick=function(){ edPick=b.dataset.ed; $$('[data-ed]',el).forEach(function(x){ x.classList.toggle('picked', x===b); }); }; });
  $('#chk').onclick=function(){
    var wrong=0, wg=$$('.wagon',el);
    ins.forEach(function(inp){ var i=+inp.dataset.i, val=inp.value.trim(), good=ok(v.v[i], val); if(!good) wrong++;
      wg[i].classList.add(good?'good':'bad');
      inp.parentNode.innerHTML=good? hl(val.toLowerCase(), i?first(v.v[0]):'') : (val?'<s>'+esc(val)+'</s> ':'')+esc(v.v[i]);
    });
    if(reg){ if(edPick!==v.fam.ed) wrong++; $$('[data-ed]',el).forEach(function(x){ x.disabled=true; if(x.dataset.ed===v.fam.ed) x.classList.add('right'); else if(x.dataset.ed===edPick) x.classList.add('wrong'); }); }
    var secs=(Date.now()-t0)/1000, g = wrong===0 ? (secs<8?3:2) : (wrong===1 && ask.length>1 ? 1 : 0);
    if(LS.again[v.id]) g=Math.min(g,1);
    var card=vgrade(v.id, g); LS.rev++; mark(v, wrong===0);
    if(g===0 && !LS.again[v.id]){ LS.again[v.id]=1; st.items.push(v); }
    var when = card.ivl===0 ? 'Revine la sfârșitul lecției.' : 'Îl revezi peste '+card.ivl+(card.ivl===1?' zi.':' zile.');
    $('#chk').remove();
    $('#fb').innerHTML='<div class="card flat stack '+(wrong?'fb-no':'fb-ok')+'"><b>'+(wrong?(wrong===1?'O greșeală.':'Mai lucrăm la el.'):(g===3?'Rapid și corect.':'Corect.'))+'</b><p class="small muted">'+when+'</p>'+(wrong?'<div class="imagine"><b>Ține minte</b>'+esc(v.img)+'</div>':'')+'</div>'+nextBtn();
    A.speak(series(v));
    $('#nx').onclick=next;
  };
};
// 6. fixare: autotestare pe verbele noi, apoi notare
STEP.fix=function(list, el){
  el.innerHTML='<div class="card stack"><div class="eyebrow">Ultima trecere</div><h2>Spune formele din memorie, apoi atinge semnul întrebării.</h2><p class="muted small">Încercarea contează mai mult decât răspunsul corect.</p></div>'+
    list.map(function(v){ return '<div class="card flat stack" '+fstyle(v.fam)+'><b>'+esc(v.ro)+'</b>'+train(v,{small:true, hide:[1,2]})+'</div>'; }).join('')+nextBtn('Termină lecția');
  $$('[data-rev]',el).forEach(function(b){ b.onclick=function(){ var card=b.closest('.card'), v=list[$$('.card.flat',el).indexOf(card)], i=+b.dataset.rev; b.outerHTML=hl(first(v.v[i]), first(v.v[0])); A.speak(sayForm(v,i)); }; });
  $('#nx').onclick=next;
};

function finish(){
  var sec=Math.round((Date.now()-LS.t0)/1000), st=S();
  LS.fresh.forEach(function(v){ vgrade(v.id, (LS.err[v.id]||0)>=2 ? 0 : 2); });
  var k=A.dayKey(today()), d=st.days[k]||{sec:0,newN:0,rev:0,n:0};
  d.sec+=sec; d.vnew=(d.vnew||0)+LS.fresh.length; d.vrev=(d.vrev||0)+LS.rev; st.days[k]=d; A.save();
  var pct=LS.total?Math.round(LS.good/LS.total*100):null, fresh=LS.fresh, rev=LS.rev;
  LS=null; document.body.classList.remove('in-session'); A.updateChips();
  var s=A.streak();
  $('#view').innerHTML='<div class="stack-lg fade"><div class="card hero stack center"><div class="eyebrow">Lecție încheiată</div><h1>'+(pct>=90?'Excelent.':pct>=70?'Bine lucrat.':'Ai muncit, asta contează.')+'</h1><p class="muted">'+s+(s===1?' zi':' zile')+' la rând · '+Math.max(1,Math.round(sec/60))+' min</p></div>'+
    '<div class="stats"><div class="stat"><b>'+fresh.length+'</b><span>verbe noi</span></div><div class="stat"><b>'+rev+'</b><span>repetate</span></div><div class="stat"><b>'+(pct!=null?pct+'%':'–')+'</b><span>corecte</span></div></div>'+
    (fresh.length?'<div class="card flat stack"><h3>Ce ai adăugat azi</h3>'+fresh.map(function(v){ return train(v,{small:true}); }).join('')+'<p class="small muted">Le revezi mâine. Dacă vrei să rămână și mai bine, spune-le o dată înainte de culcare. Somnul fixează ce ai repetat seara.</p></div>':'')+
    '<div class="row"><button class="btn primary" id="g1">Joacă Fulger</button><button class="btn" id="home">Înapoi la verbe</button></div></div>';
  $('#g1').onclick=function(){ GAMES.flash(); };
  $('#home').onclick=function(){ A.go('verbe'); };
}

// ---------- jocuri ----------
var GAMES={}, GT=null;
function gameShell(title, body){
  document.body.classList.add('in-session'); A.stopAudio();
  $('#view').innerHTML='<div class="s-head"><div class="s-meta"><span>'+esc(title)+'</span><span id="gstat"></span><button class="x" id="gq">Ieși</button></div></div><div id="gbody" class="stack fade">'+body+'</div>';
  $('#gq').onclick=function(){ clearInterval(GT); A.go('verbe'); };
}
// verbele învățate care trec filtrul; dacă sunt prea puține, completează cu următoarele din program
function pool(type, min, keep){
  var okf=function(v){ return (!type || v.fam.type===type) && (!keep || keep(v)); };
  var L=learned().filter(okf);
  if(L.length<min) L=L.concat(ORDER.filter(function(v){ return okf(v) && L.indexOf(v)<0; }).slice(0, min-L.length));
  return L;
}
function gameEnd(key, score, better, label, again){
  clearInterval(GT);
  var st=S(), old=st.vgame[key], rec = old==null || (better==='low' ? score<old : score>old);
  if(rec){ st.vgame[key]=score; A.save(); }
  $('#gbody').innerHTML='<div class="card hero stack center"><div class="eyebrow">'+(rec?'Record nou':'Rezultat')+'</div><h1>'+label+'</h1><p class="muted">'+(rec?(old!=null?'Recordul vechi era '+old+'.':'Primul tău record.'):'Recordul tău: '+old+'.')+'</p></div>'+
    '<div class="row"><button class="btn primary" id="ga">Încă o dată</button><button class="btn" id="gh">Înapoi la verbe</button></div>';
  $('#ga').onclick=again; $('#gh').onclick=function(){ A.go('verbe'); };
}
// Perechi: Azi ↔ Ieri la neregulate, cât mai repede
GAMES.pairs=function(){
  var P=shuffle(pool('irr',6,function(v){ return v.v[0]!==v.v[1]; })).slice(0,6), tiles=[];
  P.forEach(function(v,i){ tiles.push({p:i, f:0, w:first(v.v[0])}); tiles.push({p:i, f:1, w:first(v.v[1])}); });
  tiles=shuffle(tiles);
  gameShell('Perechi · Azi ↔ Ieri', '<p class="muted small center">Găsește perechile: forma de Azi cu forma de Ieri.</p><div class="pairs">'+tiles.map(function(t,i){ return '<button class="pt w-'+(t.f?'ieri':'azi')+'" data-t="'+i+'">'+esc(t.w)+'</button>'; }).join('')+'</div>');
  var sel=null, left=P.length, t0=Date.now(), miss=0;
  GT=setInterval(function(){ var e=$('#gstat'); if(e) e.textContent=Math.round((Date.now()-t0)/1000)+' s'; }, 250);
  $$('[data-t]').forEach(function(b){ b.onclick=function(){
    var t=tiles[+b.dataset.t]; if(b.classList.contains('gone')) return;
    if(!sel){ sel=b; b.classList.add('sel'); return; }
    if(sel===b){ b.classList.remove('sel'); sel=null; return; }
    var s=tiles[+sel.dataset.t];
    if(s.p===t.p && s.f!==t.f){ var v=P[t.p]; A.speak(first(v.v[0])+', '+first(v.v[1])); [sel,b].forEach(function(x){ x.classList.remove('sel'); x.classList.add('gone'); x.style.setProperty('--fc', v.fam.color); }); sel=null; left--;
      if(!left) setTimeout(function(){ var sec=Math.round((Date.now()-t0)/1000)+miss*2; gameEnd('pairs', sec, 'low', sec+' secunde'+(miss?' (cu '+miss*2+' s penalizare)':''), GAMES.pairs); }, 500); }
    else { miss++; var a=sel; [a,b].forEach(function(x){ x.classList.add('no'); }); setTimeout(function(){ a.classList.remove('no','sel'); b.classList.remove('no'); }, 400); sel=null; }
  }; });
};
// Fulger: 60 s, corect sau greșit, cu serie
GAMES.flash=function(){
  var P=pool('irr',8), score=0, combo=0, end=Date.now()+60000, cur=null, seen=0;
  gameShell('Fulger · 60 de secunde', '<div class="timer"><i id="tm"></i></div><div class="card stack center flash-card" id="fc"></div><div class="tf"><button class="btn tf-no" id="no">Greșit</button><button class="btn tf-yes" id="yes">Corect</button></div><p class="muted small center">Tastatură: săgeată stânga = greșit, dreapta = corect.</p>');
  function deal(){
    var v=P[Math.floor(Math.random()*P.length)], f=Math.random()<.5?1:2, right=first(v.v[f]), shown=right, truth=Math.random()<.5;
    if(!truth){ var cand=[overreg(first(v.v[0])), first(v.v[f===1?2:1]), first(v.v[0])].filter(function(x){ return !ok(v.v[f], x); }); if(cand.length) shown=cand[Math.floor(Math.random()*cand.length)]; else truth=true; }
    cur={v:v, f:f, truth:truth}; seen++;
    $('#fc').innerHTML='<div class="train-q">'+wagon(0, esc(first(v.v[0])))+'<span class="arrow">→</span>'+wagon(f, esc(shown))+'</div>'+(combo>=3?'<div class="combo">serie '+combo+'</div>':'');
    $('#fc').style.setProperty('--fc', v.fam.color);
  }
  function answer(yes){
    if(!cur) return; var good=yes===cur.truth;
    if(good){ combo++; score+= combo>=5?2:1; } else { combo=0; A.toast(first(cur.v.v[0])+' → '+first(cur.v.v[cur.f])); }
    $('#fc').classList.remove('flash-ok','flash-no'); void $('#fc').offsetWidth; $('#fc').classList.add(good?'flash-ok':'flash-no');
    $('#gstat').textContent=score+' puncte'; deal();
  }
  $('#yes').onclick=function(){ answer(true); }; $('#no').onclick=function(){ answer(false); };
  function key(e){ if(!$('#fc')){ document.removeEventListener('keydown', key); return; } if(e.key==='ArrowRight') answer(true); if(e.key==='ArrowLeft') answer(false); }
  document.addEventListener('keydown', key);
  GT=setInterval(function(){ var left=end-Date.now(), tm=$('#tm'); if(!tm){ clearInterval(GT); return; } tm.style.width=Math.max(0,left/600)+'%'; if(left<=0){ document.removeEventListener('keydown', key); gameEnd('flash', score, 'high', score+' puncte', GAMES.flash); } }, 100);
  $('#gstat').textContent='0 puncte'; deal();
};
// Urechea -ed: auzi trecutul, alegi sunetul
GAMES.ear=function(){
  var P=shuffle(ORDER.filter(function(v){ return v.fam.type==='reg'; })).slice(0,10), i=0, score=0;
  gameShell('Urechea -ed', '<div id="ear"></div>');
  function round(){
    if(i>=P.length) return gameEnd('ear', score, 'high', score+' din 10', GAMES.ear);
    var v=P[i], w=v.v[1];
    $('#gstat').textContent=(i+1)+'/10';
    $('#ear').innerHTML='<div class="card stack center"><button class="ear-btn" id="pl">'+ICON.play+'</button><p class="muted small">Ascultă și alege cum se aude finalul.</p><div class="prompt-en" id="wd" style="visibility:hidden">'+esc(w)+'</div></div>'+
      '<div class="ed-opts">'+['t','d','id'].map(function(k){ return '<button class="ed-b ed-'+k+'" data-ed="'+k+'"><b>'+ED[k].lab+'</b><span>ca în '+ED[k].ex+'</span></button>'; }).join('')+'</div><div id="fb"></div>';
    $('#pl').onclick=function(){ A.speak(w); }; A.speak(w);
    $$('[data-ed]').forEach(function(b){ b.onclick=function(){
      var good=b.dataset.ed===v.fam.ed; if(good) score++;
      $('#wd').style.visibility='visible';
      $$('[data-ed]').forEach(function(x){ x.disabled=true; if(x.dataset.ed===v.fam.ed) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
      $('#fb').innerHTML='<div class="card flat stack '+(good?'fb-ok':'fb-no')+'"><p class="small">'+esc(v.fam.hook)+'</p></div>'+nextBtn();
      $('#nx').onclick=function(){ i++; round(); };
    }; });
  }
  round();
};

// ---------- legătura cu ecranul Azi ----------
var azi=A.VIEWS.azi;
A.VIEWS.azi=function(){
  azi();
  var st=S(); if(!st.onboarded) return;
  var host=$('#view .stack-lg'); if(!host) return;
  var fresh=nextNew(), due=vdue().length; if(!fresh.length && !due) return;
  var f=curFamily();
  var el=document.createElement('button'); el.className='verb-teaser'; if(f) el.style.setProperty('--fc', f.color);
  el.innerHTML='<span class="vt-k">Verbe</span><span class="vt-t">'+(fresh.length?fresh.length+' noi din familia '+esc(f.name):'Recapitulare')+(due?' · '+due+' de repetat':'')+'</span>'+ICON.next;
  el.onclick=function(){ A.go('verbe'); };
  host.insertBefore(el, host.children[1]||null);
};
if(A.view()==='azi') A.go('azi');
})();
