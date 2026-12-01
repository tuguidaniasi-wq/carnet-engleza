/* Verbe — aplicația. Fără server și fără cont: progresul stă în browser (cheia verbe.v1). */
(function(){
'use strict';
var VE=window.VE, AU=window.AU, OG=window.Oglinda;
var $=function(s,el){ return (el||document).querySelector(s); }, $$=function(s,el){ return Array.prototype.slice.call((el||document).querySelectorAll(s)); };
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function today(){ var d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000); }
function dayKey(n){ return new Date(n*86400000).toISOString().slice(0,10); }
function toast(m){ var t=$('#toast'); t.textContent=m; t.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(function(){ t.classList.remove('show'); },2600); }
var ICON={
  play:'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  slow:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/></svg>',
  next:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>'
};
var FORMS=[{k:'azi',t:'Azi',sub:'prezent'},{k:'ieri',t:'Ieri',sub:'trecut'},{k:'deja',t:'Deja',sub:'have + …'}];
var ED={t:{lab:'/t/',ex:'worked',txt:'șoaptă scurtă'},d:{lab:'/d/',ex:'called',txt:'ecou moale'},id:{lab:'/ɪd/',ex:'wanted',txt:'silabă în plus'}};
var EDRULE={t:'După p, k, s, ș, ci, f, -ed se aude ca un /t/ scurt: worked = /wɜːkt/.',d:'După vocale și l, n, m, r, v, z, -ed se aude ca un /d/ moale, lipit: called = /kɔːld/.',id:'Doar după t sau d, -ed devine o silabă: wanted = want-id.'};

// ---------- stare ----------
var KEY='verbe.v1';
var DEF={v:1, verbs:{}, seen:{}, lessons:0, days:{}, games:{}, dlg:{}, tdrill:{}, mirror:{n:0,sum:0}, focus:'', settings:{newN:5, natural:true, rate:1, theme:'auto'}};
var S=load();
function load(){ var st=JSON.parse(JSON.stringify(DEF)), raw=null; try{ raw=localStorage.getItem(KEY); }catch(e){}
  if(raw){ try{ merge(st, JSON.parse(raw)); }catch(e){} }
  else { try{ var old=JSON.parse(localStorage.getItem('vorbeste.v1')||'{}'); Object.keys(old.verbs||{}).forEach(function(k){ var id='v-'+k.replace(/^vb-/,''); if(VE.BY[id]) st.verbs[id]=old.verbs[k]; }); }catch(e){} }
  return st; }
function merge(a,b){ for(var k in b){ if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object') merge(a[k],b[k]); else a[k]=b[k]; } }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function applySettings(){ AU.opts.natural=S.settings.natural!==false; AU.opts.rate=S.settings.rate||1; var th=S.settings.theme; if(th==='auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', th); }

// ---------- repetiție spațiată ----------
var LADDER=[1,3,7,16,35,80,180];
function nextIvl(ivl, skip){ var k=0; for(var i=0;i<LADDER.length;i++){ if(LADDER[i]>ivl){ k++; if(k>skip) return LADDER[i]; } } return Math.round(Math.max(ivl,1)*2.3); }
function grade(id, g){ var c=S.verbs[id], t=today(); if(!c) c=S.verbs[id]={ivl:0,due:t,reps:0,lapses:0,last:t};
  if(g===0){ c.lapses++; c.ivl=0; c.due=t; } else if(g===1){ c.ivl=Math.max(1,Math.round(c.ivl*1.2)); c.due=t+c.ivl; } else { c.ivl=nextIvl(c.ivl, g===3?1:0); c.due=t+c.ivl; }
  c.reps++; c.last=t; save(); return c; }
function due(){ var t=today(); return Object.keys(S.verbs).filter(function(id){ return VE.BY[id] && S.verbs[id].due<=t; }).sort(function(a,b){ return S.verbs[a].due-S.verbs[b].due; }); }
function stage(c){ if(!c) return ['nou','Nou']; if(c.ivl<3) return ['invat','În lucru']; if(c.ivl<16) return ['cons','Consolidat']; return ['stap','Stăpânit']; }
function learnedList(){ return VE.VERBS.filter(function(v){ return S.verbs[v.id]; }); }
function streak(){ var t=today(), n=0; if(!S.days[dayKey(t)]) t--; while(S.days[dayKey(t)]){ n++; t--; } return n; }
function logDay(sec, nw, rv){ var k=dayKey(today()), d=S.days[k]||{sec:0,n:0,rev:0}; d.sec+=sec; d.n+=nw||0; d.rev+=rv||0; S.days[k]=d; save(); }

// ---------- programul: alternează familii neregulate cu teme regulate ----------
function openG(type){ return VE.GROUPS.filter(function(g){ return g.type===type && g.verbs.some(function(v){ return !S.verbs[v.id]; }); })[0]; }
function nextGroup(){
  var f=VE.GBY[S.focus]; if(f && f.verbs.some(function(v){ return !S.verbs[v.id]; })) return f;
  var first = S.lessons%2===0 ? 'irr':'reg';
  return openG(first) || openG(first==='irr'?'reg':'irr') || null;
}
function nextNew(){
  var n=S.settings.newN||5, pin=(S.pin||[]).map(function(id){ return VE.BY[id]; }).filter(function(v){ return v && !S.verbs[v.id]; });
  if(pin.length) return pin.slice(0,n);
  var g=nextGroup(); if(!g) return []; return g.verbs.filter(function(v){ return !S.verbs[v.id]; }).slice(0,n); }

// ---------- piese vizuale ----------
function hl(w, base){ if(!base||w===base) return esc(w); var p=0; while(p<w.length&&p<base.length&&w[p]===base[p]) p++; var s=0; while(s<w.length-p&&s<base.length-p&&w[w.length-1-s]===base[base.length-1-s]) s++; return esc(w.slice(0,p))+'<mark>'+esc(w.slice(p,w.length-s))+'</mark>'+esc(w.slice(w.length-s)); }
function wagon(i, inner, extra){ var f=FORMS[i]; return '<div class="wagon w-'+f.k+' '+(extra||'')+'"><span class="w-lab">'+f.t+'<small>'+f.sub+'</small></span><span class="w-word">'+inner+'</span></div>'; }
function train(v, o){
  o=o||{}; var base=VE.first(v.f[0]);
  return '<div class="train'+(o.small?' sm':'')+'">'+v.f.map(function(form,i){
    var inner;
    if(o.input && o.input.indexOf(i)>=0) inner='<input class="w-in" data-i="'+i+'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="'+FORMS[i].t+'">';
    else if(o.hide && o.hide.indexOf(i)>=0) inner='<button class="w-q" data-rev="'+i+'">?</button>';
    else { var al=VE.alts(form); inner=hl(al[0], i===0?VE.first(v.f[1]):base)+(al.length>1?'<small class="alt2">/ '+esc(al.slice(1).join(' / '))+'</small>':''); }
    return wagon(i, inner, VE.first(form).length>7?'long':'');
  }).join('<span class="coupler"></span>')+'</div>';
}
function fst(g){ return 'style="--fc:'+g.color+'"'; }
function chip(g){ return '<span class="fam-chip" '+fst(g)+'>'+esc(g.name)+'</span>'; }
function playRow(text, who){ return '<div class="row"><button class="btn sm" data-say="1" data-t="'+esc(text)+'"'+(who?' data-w="'+who+'"':'')+'>'+ICON.play+' Ascultă</button><button class="btn sm" data-say=".7" data-t="'+esc(text)+'"'+(who?' data-w="'+who+'"':'')+'>'+ICON.slow+' Lent</button></div>'; }
function bindSay(host){ $$('[data-say]',host).forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); AU.speak(b.dataset.t, parseFloat(b.dataset.say), b.dataset.w); }; }); }
function sent(en, ro){ return '<div class="v-sent"><button class="icon-btn" data-say="1" data-t="'+esc(en)+'" aria-label="Ascultă">'+ICON.play+'</button><div><div class="en">'+markVerbs(en)+'</div><div class="muted small">'+esc(ro)+'</div></div></div>'; }
function edBadge(v){ return v.type==='reg' ? '<span class="ed-badge ed-'+v.ed+'">-ed = '+ED[v.ed].lab+'</span>' : ''; }
function okAns(form, typed){ typed=String(typed||'').trim().toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' '); return VE.alts(form).some(function(a){ return a.toLowerCase()===typed; }); }
// marchează verbele din text cu culoarea formei
function markVerbs(text){
  return esc(text).replace(/[A-Za-z']+/g, function(w){ var x=VE.FORMIDX[w.toLowerCase()]; if(!x) return w; var k=x.k, cls=k===0?'azi':k===1?'ieri':k===2?'deja':k; return '<span class="vm vm-'+cls+'" data-v="'+x.v.id+'">'+w+'</span>'; });
}
function bindVerbLinks(host){ $$('.vm',host).forEach(function(s){ s.onclick=function(e){ e.stopPropagation(); verbSheet(s.dataset.v); }; }); }

// ---------- navigare ----------
var VIEW='azi', VIEWS={};
function go(v){ VIEW=v; closeSheet(); document.body.classList.remove('in-session'); AU.stop(); AU.stopRec(); clearInterval(GT);
  $$('.tabbar button').forEach(function(b){ b.classList.toggle('active', b.dataset.view===v); });
  VIEWS[v](); window.scrollTo(0,0); chips(); }
function chips(){ var s=streak(); $('#chip-streak').textContent=s+(s===1?' zi':' zile'); }
$$('.tabbar button').forEach(function(b){ b.onclick=function(){ go(b.dataset.view); }; });

// ---------- Azi ----------
VIEWS.azi=function(){
  var v=$('#view'), d=due().length, fresh=nextNew(), g=nextGroup(), L=learnedList().length, T=VE.VERBS.length;
  var title, sub;
  if(fresh.length){ title=fresh.length+' verbe noi · '+esc(g.name); sub=(d?d+' de repetat · ':'')+'cam '+Math.max(5,Math.round(fresh.length*1.5+Math.min(d,20)*.4))+' minute'; }
  else if(d){ title='Recapitulare: '+d+' verbe'; sub='Ai parcurs tot programul. Acum le ții proaspete.'; }
  else { title='Gata pe azi'; sub='Nimic de repetat. Un joc scurt ține verbele calde.'; }
  var pct=Math.round(L/T*100);
  v.innerHTML='<div class="stack-lg fade">'+
    '<div class="card hero stack"><div class="eyebrow">Lecția de azi</div><h1>'+title+'</h1><p class="muted">'+sub+'</p>'+
      ((fresh.length||d)?'<button class="btn primary block" id="go">'+ICON.next+' Începe lecția</button>':'<button class="btn primary block" id="g-sprint">Joacă Sprint</button>')+
      '<div class="hero-prog"><span style="width:'+pct+'%"></span></div><div class="hero-meta"><span>'+L+' din '+T+' verbe</span><span>'+pct+'%</span></div></div>'+
    '<div class="legend">'+FORMS.map(function(x,i){ return '<span class="lg w-'+x.k+'"><b>'+x.t+'</b> '+['I go','I went','I have gone'][i]+'</span>'; }).join('')+'</div>'+
    '<div class="stack"><h3>Antrenament rapid</h3><div class="games">'+
      game('sprint','Sprint','română → engleză, 60 s', S.games.sprint!=null?'record '+S.games.sprint:'')+
      game('flash','Fulger','corect sau greșit, 60 s', S.games.flash!=null?'record '+S.games.flash:'')+
      game('pairs','Perechi','Azi ↔ Ieri, pe timp', S.games.pairs!=null?'record '+S.games.pairs+' s':'')+
      game('ear','Urechea -ed','/t/, /d/ sau /ɪd/', S.games.ear!=null?'record '+S.games.ear+'/10':'')+
    '</div></div>'+
    '<div class="card flat stack"><div class="row between"><h3>Verbul zilei</h3><span class="muted small">'+dayKey(today())+'</span></div>'+verbOfDay()+'</div>'+
    '<details class="card flat"><summary>Cum funcționează</summary><div class="stack small" style="margin-top:10px">'+
      '<p><b>Familii, nu liste.</b> Verbele neregulate sunt grupate după sunet. Sing, sang, sung te ajută să ghicești ring, rang, rung.</p>'+
      '<p><b>Culori fixe.</b> Azi, Ieri și Deja au mereu aceeași culoare, peste tot în aplicație.</p>'+
      '<p><b>Imagini absurde.</b> Fiecare verb neregulat are o imagine cu un cuvânt-cheie din română. Cu cât e mai ciudată, cu atât rămâne mai bine.</p>'+
      '<p><b>Întâi încerci, apoi vezi.</b> Fiecare încercare de a-ți aminti fixează verbul mai bine decât încă o citire.</p>'+
      '<p><b>Pauze care cresc.</b> Un verb revine după 1, 3, 7, 16 zile, chiar înainte să-l uiți.</p>'+
      '<p><b>Oglinda.</b> Te înregistrezi, te asculți lângă vocea nativă și vezi cât de asemănător e ritmul.</p></div></details>'+
  '</div>';
  if($('#go')) $('#go').onclick=startLesson; if($('#g-sprint')) $('#g-sprint').onclick=GAMES.sprint;
  $$('[data-g]').forEach(function(b){ b.onclick=function(){ GAMES[b.dataset.g](); }; });
  bindSay(v); bindVerbLinks(v);
  var vd=$('[data-vod]'); if(vd) vd.onclick=function(){ verbSheet(vd.dataset.vod); };
};
function game(k,t,s,rec){ return '<button class="game g-'+k+'" data-g="'+k+'"><b>'+t+'</b><span>'+s+'</span>'+(rec?'<em>'+rec+'</em>':'<em>nou</em>')+'</button>'; }
function verbOfDay(){ var irr=VE.VERBS.filter(function(v){ return v.type==='irr'; }), v=irr[today()%irr.length];
  return '<div class="vod" data-vod="'+v.id+'" '+fst(v.g)+'><div class="row between"><b class="v-ro">'+esc(v.ro)+'</b>'+chip(v.g)+'</div>'+train(v,{small:true})+'<p class="small muted">'+esc(v.img)+'</p></div>'; }

// ---------- Hartă și dicționar ----------
VIEWS.harta=function(){
  var v=$('#view');
  v.innerHTML='<div class="stack-lg fade"><h1>Harta verbelor</h1>'+
    '<label class="search">'+ICON.search+'<input id="q" type="search" placeholder="Caută: go, a merge, -ought…" autocomplete="off" autocapitalize="off"></label>'+
    '<div id="results"></div><div id="map" class="stack-lg">'+
    ['irr','reg'].map(function(t){ var gs=VE.GROUPS.filter(function(g){ return g.type===t; });
      return '<div class="stack"><h3>'+(t==='irr'?'Neregulate · familii după sunet':'Regulate · teme de viață')+'</h3><p class="muted small">'+(t==='irr'?'Înveți tiparul o dată și primești toată familia.':'Formele se fac cu -ed. Atenție doar la cum se aude finalul.')+'</p><div class="fam-grid">'+gs.map(famCard).join('')+'</div></div>'; }).join('')+
    '</div></div>';
  $$('[data-fam]').forEach(function(b){ b.onclick=function(){ groupView(b.dataset.fam); }; });
  var q=$('#q'); q.oninput=function(){ search(q.value); };
};
function famCard(g){ var n=g.verbs.filter(function(x){ return S.verbs[x.id]; }).length, p=n/g.verbs.length, cur=nextGroup()===g;
  return '<button class="fam-card'+(cur?' cur':'')+(p>=1?' done':'')+'" data-fam="'+g.id+'" '+fst(g)+'><span class="fam-pat">'+esc(g.pattern||g.verbs.slice(0,3).map(function(x){ return x.base; }).join(', '))+'</span><span class="fam-name">'+esc(g.name)+'</span><span class="fam-meta">'+n+'/'+g.verbs.length+'</span><span class="fam-bar"><i style="width:'+Math.round(p*100)+'%"></i></span></button>'; }
function norm(s){ return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
function search(q){
  q=norm(q.trim()); var r=$('#results'), m=$('#map');
  if(!q){ r.innerHTML=''; m.style.display=''; return; }
  m.style.display='none';
  var hits=VE.VERBS.filter(function(v){ return v.f.concat([v.s3,v.ing]).some(function(f){ return norm(f).indexOf(q)>=0; }) || norm(v.ro).indexOf(q)>=0; }).slice(0,40);
  r.innerHTML=hits.length? '<div class="stack">'+hits.map(verbRow).join('')+'</div>' : '<p class="muted">Niciun verb găsit.</p>';
  bindRows(r);
}
function verbRow(v){ var sg=stage(S.verbs[v.id]); return '<button class="v-row-b" data-sheet="'+v.id+'" '+fst(v.g)+'><div class="row between"><b class="v-ro">'+esc(v.ro)+'</b><span class="stg '+sg[0]+'">'+sg[1]+'</span></div>'+train(v,{small:true})+'</button>'; }
function bindRows(host){ $$('[data-sheet]',host).forEach(function(b){ b.onclick=function(){ verbSheet(b.dataset.sheet); }; }); }
function groupView(id){
  var g=VE.GBY[id], v=$('#view'), n=g.verbs.filter(function(x){ return S.verbs[x.id]; }).length;
  v.innerHTML='<div class="stack fade" '+fst(g)+'><button class="btn ghost sm" id="bk">'+ICON.back+' Hartă</button>'+
    '<div class="fam-hero"><span class="fam-pat">'+esc(g.pattern||(g.type==='reg'?'regulate · -ed':''))+'</span><h1>'+esc(g.name)+'</h1>'+(g.rule?'<p>'+esc(g.rule)+'</p><p class="hook">'+esc(g.hook)+'</p>':'<p>'+g.verbs.length+' verbe regulate. Trecutul se face cu -ed. Diferă doar sunetul de la final.</p>')+
      '<div class="row"><span class="muted small">'+n+' din '+g.verbs.length+' învățate</span></div>'+
      (n<g.verbs.length?'<button class="btn brand" id="focus">'+(S.focus===g.id?'Lecțiile următoare sunt din această grupă':'Învață grupa asta în lecțiile următoare')+'</button>':'')+'</div>'+
    g.verbs.map(verbRow).join('')+'</div>';
  bindRows(v);
  $('#bk').onclick=function(){ go('harta'); };
  if($('#focus')) $('#focus').onclick=function(){ S.focus=g.id; save(); toast('Următoarea lecție începe cu '+g.name+'.'); groupView(id); };
  window.scrollTo(0,0);
}

// ---------- fișa unui verb ----------
var TNAMES={ps:'Prezent simplu',pc:'Prezent continuu',tr:'Trecut simplu',pp:'Prezent perfect',wi:'Viitor will',gt:'Going to'};
function conjTable(v, t, mode){
  return '<table class="conj">'+VE.PERS.map(function(p,i){ var c=VE.conj(v,t,i,mode), k=c.k||(t==='pc'?'ing':(t==='ps'&&i===2&&v.base!=='be'&&mode==='a')?'s3':0);
    var vv=c.v?'<span class="vm vm-'+(k===1?'ieri':k===2?'deja':k==='ing'?'ing':k==='s3'?'s3':'azi')+'">'+esc(c.v)+'</span>':'';
    var row=c.q? '<td><span class="aux">'+esc(c.aux)+'</span> '+esc(c.s)+' '+vv+'?</td>' : '<td>'+esc(c.s)+' <span class="aux">'+esc(c.aux)+'</span> '+vv+'</td>';
    return '<tr>'+row+'<td><button class="icon-btn sm" data-say="1" data-t="'+esc(VE.conjText(v,t,i,mode))+'">'+ICON.play+'</button></td></tr>'; }).join('')+'</table>';
}
function verbSheet(id){
  var v=VE.BY[id]; if(!v) return; closeSheet(); AU.stop();
  var sh=document.createElement('div'); sh.className='sheet'; sh.id='sheet';
  var st={t:'tr', m:'a'};
  sh.innerHTML='<div class="sheet-in" '+fst(v.g)+'><div class="sheet-head"><span>'+chip(v.g)+'</span><button class="icon-btn" id="shx" aria-label="Închide">'+ICON.x+'</button></div>'+
    '<div class="v-big-ro">'+esc(v.ro)+'</div>'+train(v)+
    '<div class="row"><span class="mini-f w-ing">'+esc(v.ing)+'</span><span class="mini-f w-s3">he '+esc(v.s3)+'</span>'+edBadge(v)+'</div>'+
    playRow(VE.series(v))+
    (v.img?'<div class="imagine"><b>Imaginează-ți</b>'+esc(v.img)+'</div>':'')+(v.note?'<div class="note">'+esc(v.note)+'</div>':'')+
    sent(v.en, v.ro2)+
    '<div class="card flat stack"><b>Oglinda</b><div id="sh-ogl"></div></div>'+
    '<div class="stack"><b>Conjugare</b><div class="seg sm" id="tsel">'+Object.keys(TNAMES).map(function(k){ return '<button data-t="'+k+'" class="'+(k==='tr'?'on':'')+'">'+TNAMES[k]+'</button>'; }).join('')+'</div>'+
      '<div class="seg" id="msel"><button data-m="a" class="on">Afirmativ</button><button data-m="n">Negativ</button><button data-m="q">Întrebare</button></div><div id="ctab"></div></div>'+
    (S.verbs[v.id]?'':'<button class="btn brand block" id="learn">Pune-l în lecția următoare</button>')+
  '</div>';
  document.body.appendChild(sh); document.body.classList.add('sheet-open');
  function tab(){ $('#ctab',sh).innerHTML=conjTable(v, st.t, st.m); bindSay($('#ctab',sh)); }
  tab(); bindSay(sh); bindVerbLinks(sh);
  $$('#tsel button',sh).forEach(function(b){ b.onclick=function(){ st.t=b.dataset.t; $$('#tsel button',sh).forEach(function(x){ x.classList.toggle('on',x===b); }); tab(); }; });
  $$('#msel button',sh).forEach(function(b){ b.onclick=function(){ st.m=b.dataset.m; $$('#msel button',sh).forEach(function(x){ x.classList.toggle('on',x===b); }); tab(); }; });
  OG.mount($('#sh-ogl',sh), VE.series(v), {hint:'Spune cele trei forme după model.', onResult:mirrorLog});
  $('#shx',sh).onclick=closeSheet; sh.onclick=function(e){ if(e.target===sh) closeSheet(); };
  if($('#learn',sh)) $('#learn',sh).onclick=function(){ S.pin=(S.pin||[]).filter(function(x){ return x!==v.id; }); S.pin.push(v.id); save(); toast('Îl primești în lecția următoare.'); closeSheet(); };
  AU.speak(VE.series(v), .9);
}
function closeSheet(){ var s=$('#sheet'); if(s){ AU.stopRec(); s.remove(); document.body.classList.remove('sheet-open'); } }
function mirrorLog(score){ if(score==null) return; S.mirror.n++; S.mirror.sum+=score; save(); }

// ---------- lecția ----------
var LS=null;
function startLesson(){
  var fresh=nextNew(), rev=shuffle(due()).slice(0,20).map(function(id){ return VE.BY[id]; }), steps=[];
  if(!fresh.length && !rev.length){ toast('Nimic de făcut acum.'); return; }
  if(fresh.length){
    var g=fresh[0].g, intro=fresh.every(function(v){ return v.g===g; }), irr=fresh.filter(function(v){ return v.type==='irr'; }), reg=fresh.filter(function(v){ return v.type==='reg'; });
    if(intro && !S.seen[g.id]) steps.push({k:'intro', t:'Grupa nouă', items:[g]});
    steps.push({k:'meet', t:'Cunoaște', items:fresh});
    steps.push({k:'choose', t:'Recunoaște', items:shuffle(fresh)});
    steps.push({k:'build', t:'Construiește', items:shuffle(fresh)});
    if(reg.length) steps.push({k:'ear', t:'Urechea -ed', items:shuffle(reg)});
    steps.push({k:'ctx', t:'În propoziție', items:shuffle(fresh)});
    var dl=findDialog(fresh); if(dl) steps.push({k:'dlg', t:'Dialog', items:[dl]});
  }
  if(rev.length) steps.push({k:'rev', t:'Recapitulare', items:rev});
  if(fresh.length) steps.push({k:'fix', t:'Fixare', items:[fresh]});
  LS={steps:steps, si:0, ii:0, t0:Date.now(), fresh:fresh, err:{}, good:0, total:0, rev:0, tok:0, again:{}, fi:0};
  document.body.classList.add('in-session'); render();
}
function findDialog(list){
  var ids={}; list.forEach(function(v){ ids[v.id]=1; });
  var best=null, bs=0;
  (window.DIALOG||[]).forEach(function(d){ var s=0; d.l.forEach(function(l){ l[1].split(/[^A-Za-z']+/).forEach(function(w){ var x=VE.FORMIDX[w.toLowerCase()]; if(x && ids[x.v.id]) s++; }); }); if(S.dlg[d.id]) s-=.5; if(s>bs){ bs=s; best=d; } });
  return bs>=1?best:null;
}
function head(){ var st=LS.steps[LS.si], tot=LS.steps.length, frac=(LS.si+LS.ii/Math.max(1,st.items.length))/tot;
  return '<div class="s-head"><div class="s-meta"><span>'+(LS.si+1)+'/'+tot+' · '+esc(st.t)+'</span><button class="x" id="quit">Ieși</button></div><div class="bar"><i style="width:'+Math.round(frac*100)+'%"></i></div></div>'; }
function render(){ AU.stop(); AU.stopRec(); LS.tok++; var st=LS.steps[LS.si];
  $('#view').innerHTML=head()+'<div id="stage" class="stack fade"></div>';
  $('#quit').onclick=function(){ if(confirm('Ieși din lecție? Recapitularea făcută rămâne salvată.')){ LS=null; go('azi'); } };
  STEP[st.k](st.items[LS.ii], $('#stage'), LS.tok, st); window.scrollTo(0,0); }
function next(){ var st=LS.steps[LS.si]; LS.ii++; if(LS.ii>=st.items.length){ LS.si++; LS.ii=0; } if(LS.si>=LS.steps.length) return finish(); render(); }
function alive(t){ return LS && LS.tok===t; }
function mark(v, good){ LS.total++; if(good) LS.good++; else LS.err[v.id]=(LS.err[v.id]||0)+1; }
function nextBtn(l){ return '<button class="btn brand block" id="nx">'+(l||'Mai departe')+' '+ICON.next+'</button>'; }
function overreg(w){ return VE.ed(w); }
var STEP={};
STEP.intro=function(g, el){
  var reg=g.type==='reg';
  el.innerHTML='<div class="fam-hero" '+fst(g)+'><span class="fam-pat big">'+esc(g.pattern||'regulate · -ed')+'</span><h1>'+esc(g.name)+'</h1>'+
    (reg?'<p>Verbe regulate: Ieri și Deja se fac adăugând -ed. Partea grea e sensul și sunetul de la final. Ascultă:</p><div class="ed-opts">'+['t','d','id'].map(function(k){ return '<button class="ed-b ed-'+k+'" data-say="1" data-t="'+ED[k].ex+'"><b>'+ED[k].lab+'</b><span>'+ED[k].ex+'</span></button>'; }).join('')+'</div>'
        :'<p>'+esc(g.rule)+'</p><p class="hook">'+esc(g.hook)+'</p>')+'</div>'+
    (reg?'':'<div class="stack">'+g.verbs.slice(0,3).map(function(v){ return train(v,{small:true}); }).join('')+'<p class="muted small center">'+(g.verbs.length>3?'și încă '+(g.verbs.length-3)+' în aceeași familie':'')+'</p></div>')+nextBtn('Am înțeles');
  S.seen[g.id]=1; save(); bindSay(el); $('#nx').onclick=next;
};
STEP.meet=function(v, el){
  el.innerHTML='<div class="card stack v-meet" '+fst(v.g)+'><div class="row between">'+chip(v.g)+edBadge(v)+'</div><div class="v-big-ro">'+esc(v.ro)+'</div>'+train(v)+playRow(VE.series(v))+
    (v.img?'<div class="imagine"><b>Imaginează-ți</b>'+esc(v.img)+'</div>':'')+(v.note?'<div class="note">'+esc(v.note)+'</div>':'')+sent(v.en, v.ro2)+'</div>'+
    '<div class="card flat stack"><b class="small">Oglinda: spune cele trei forme</b><div id="og"></div></div>'+nextBtn();
  bindSay(el); bindVerbLinks(el); AU.speak(VE.series(v), .85);
  OG.mount($('#og'), VE.series(v), {onResult:mirrorLog});
  $('#nx').onclick=next;
};
STEP.choose=function(v, el){
  if(v.type==='reg'){
    var pool=shuffle(v.g.verbs.filter(function(x){ return x!==v && x.ro!==v.ro; })).slice(0,3).concat([v]);
    pool=shuffle(pool);
    el.innerHTML='<div class="card stack center" '+fst(v.g)+'>'+chip(v.g)+'<div class="eyebrow">Ce verb înseamnă</div><div class="v-big-ro">'+esc(v.ro)+'</div></div>'+
      '<div class="opts">'+pool.map(function(x){ return '<button class="opt-b" data-o="'+x.id+'">'+esc(x.base)+'</button>'; }).join('')+'</div><div id="fb"></div>';
    $$('[data-o]',el).forEach(function(b){ b.onclick=function(){ var good=b.dataset.o===v.id; mark(v,good);
      $$('[data-o]',el).forEach(function(x){ x.disabled=true; if(x.dataset.o===v.id) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
      AU.speak(v.base); $('#fb').innerHTML='<div class="card flat '+(good?'fb-ok':'fb-no')+'"><b>'+(good?'Corect.':'Este '+esc(v.base)+'.')+'</b></div>'+nextBtn(); $('#nx').onclick=next; }; });
    return;
  }
  var want=(LS.ii%2===0||v.f[1]===v.f[2])?1:2, correct=VE.first(v.f[want]);
  var opts=[correct, overreg(v.base)]; [0,1,2].forEach(function(i){ var x=VE.first(v.f[i]); if(opts.indexOf(x)<0) opts.push(x); });
  opts=shuffle(opts.filter(function(x,i){ return opts.indexOf(x)===i; }).slice(0,4));
  el.innerHTML='<div class="card stack center" '+fst(v.g)+'>'+chip(v.g)+'<div class="muted">'+esc(v.ro)+'</div><div class="train-q">'+wagon(0,esc(v.base))+'<span class="arrow">→</span>'+wagon(want,'?','pulse')+'</div><p class="small">Care e forma <b>'+FORMS[want].t+'</b>?</p></div>'+
    '<div class="opts">'+opts.map(function(o){ return '<button class="opt-b" data-o="'+esc(o)+'">'+esc(o)+'</button>'; }).join('')+'</div><div id="fb"></div>';
  $$('[data-o]',el).forEach(function(b){ b.onclick=function(){ var good=okAns(v.f[want], b.dataset.o); mark(v,good);
    $$('[data-o]',el).forEach(function(x){ x.disabled=true; if(okAns(v.f[want],x.dataset.o)) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
    var trap=!good && b.dataset.o===overreg(v.base);
    $('#fb').innerHTML='<div class="card flat stack '+(good?'fb-ok':'fb-no')+'"><b>'+(good?'Corect.':trap?'Capcana clasică: '+esc(b.dataset.o)+' nu există.':'Nu încă.')+'</b>'+train(v,{small:true})+'</div>'+nextBtn();
    AU.speak(VE.series(v)); $('#nx').onclick=next; }; });
};
STEP.build=function(v, el, tok){
  var want = v.type==='reg' ? 1 : (LS.ii%2===0 && v.f[2]!==v.f[0] ? 2 : (v.f[1]!==v.f[0]?1:2));
  var target=VE.first(v.f[want]).toLowerCase(), decoy='aeioutdnrs'.split('').filter(function(c){ return target.indexOf(c)<0; });
  var letters=shuffle(target.split('').concat(shuffle(decoy).slice(0,2))), slots=[], done=false, tries=0;
  el.innerHTML='<div class="card stack center" '+fst(v.g)+'>'+chip(v.g)+'<div class="muted">'+esc(v.ro)+'</div><div class="train-q">'+wagon(0,esc(v.base))+'<span class="arrow">→</span>'+wagon(want,'<span class="slots" id="slots"></span>')+'</div><p class="small">Construiește forma <b>'+FORMS[want].t+'</b> din litere.</p></div>'+
    '<div class="tiles">'+letters.map(function(c,i){ return '<button class="tile" data-i="'+i+'">'+esc(c)+'</button>'; }).join('')+'</div>'+
    '<div class="row"><button class="btn ghost sm" id="hint">Indiciu</button><button class="btn ghost sm" id="clr">Șterge</button></div><div id="fb"></div>';
  function draw(){ var h=''; for(var i=0;i<target.length;i++) h+='<span class="slot'+(slots[i]!=null?' full':'')+'" data-s="'+i+'">'+(slots[i]!=null?esc(letters[slots[i]]):'')+'</span>';
    $('#slots').innerHTML=h; $$('.tile',el).forEach(function(t){ t.classList.toggle('used', slots.indexOf(+t.dataset.i)>=0); });
    $$('[data-s]',el).forEach(function(s){ s.onclick=function(){ if(!done){ slots.splice(+s.dataset.s,1); draw(); } }; });
    if(slots.length===target.length) check(); }
  function check(){ var w=slots.map(function(i){ return letters[i]; }).join('');
    if(w===target){ done=true; mark(v, tries===0); $('#slots').classList.add('win'); AU.speak(VE.sayForm(v,want));
      $('#fb').innerHTML='<div class="card flat stack fb-ok"><b>'+(tries?'Acum da.':'Perfect, din prima.')+'</b>'+train(v,{small:true})+'</div>'+nextBtn(); $('#nx').onclick=next; }
    else { tries++; $('#slots').classList.add('shake'); setTimeout(function(){ if(!alive(tok)) return; $('#slots').classList.remove('shake'); slots=[]; draw(); if(tries>=2) hint(Math.ceil(target.length/2)); },450); } }
  function hint(n){ $('#fb').innerHTML='<div class="note">Începe cu <b>'+esc(target.slice(0,n))+'</b>…</div>'; }
  $$('.tile',el).forEach(function(t){ t.onclick=function(){ if(done||t.classList.contains('used')||slots.length>=target.length) return; slots.push(+t.dataset.i); draw(); }; });
  $('#clr').onclick=function(){ if(!done){ slots=[]; draw(); } }; $('#hint').onclick=function(){ if(!done){ tries=Math.max(tries,1); hint(2); } };
  draw();
};
STEP.ear=function(v, el){
  var w=VE.first(v.f[1]);
  el.innerHTML='<div class="card stack center" '+fst(v.g)+'><div class="eyebrow">Ascultă. Cum se aude finalul?</div><div class="prompt-en">'+esc(w)+'</div>'+playRow(w)+'</div>'+
    '<div class="ed-opts">'+['t','d','id'].map(function(k){ return '<button class="ed-b ed-'+k+'" data-ed="'+k+'"><b>'+ED[k].lab+'</b><span>'+ED[k].txt+'</span></button>'; }).join('')+'</div><div id="fb"></div>';
  bindSay(el); AU.speak(w);
  $$('[data-ed]',el).forEach(function(b){ b.onclick=function(){ var good=b.dataset.ed===v.ed; mark(v,good);
    $$('[data-ed]',el).forEach(function(x){ x.disabled=true; if(x.dataset.ed===v.ed) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
    $('#fb').innerHTML='<div class="card flat '+(good?'fb-ok':'fb-no')+'"><b>'+(good?'Exact. ':'')+'</b><span class="small">'+EDRULE[v.ed]+'</span></div>'+nextBtn(); $('#nx').onclick=next; }; });
};
// ce formă apare în propoziție
function findForm(v, s){
  var words=s.split(/[^A-Za-z']+/), cand=[];
  var fs=[[0,v.base],[1,VE.first(v.f[1])],[2,VE.first(v.f[2])],['ing',v.ing],['s3',v.s3]].concat(VE.alts(v.f[1]).slice(1).map(function(a){ return [1,a]; })).concat(VE.alts(v.f[2]).slice(1).map(function(a){ return [2,a]; }));
  if(v.base==='be') fs=fs.concat([[1,'were'],['s3','is'],[0,'am'],[0,'are']]);
  for(var i=0;i<words.length;i++){ var w=words[i].toLowerCase(); fs.forEach(function(f){ if(f[1].toLowerCase()===w) cand.push({k:f[0], w:words[i], i:i}); }); if(cand.length) break; }
  if(!cand.length) return null;
  var prev=words.slice(0,cand[0].i).join(' ').toLowerCase();
  var hasHave=/\b(have|has|'ve|'s)\s*(\w+\s*)?$/.test(prev) || /\b(have|has)\b/.test(prev.split(' ').slice(-3).join(' '));
  var best=cand[0];
  if(cand.length>1){ var pick=cand.filter(function(c){ return hasHave ? c.k===2 : c.k===1; })[0]; if(pick) best=pick; else if(!hasHave){ var p0=cand.filter(function(c){ return c.k===0; })[0]; if(p0 && /\b(will|to|can|do|does|did|don't|didn't|let's|must|should|could|would)\s*$/.test(prev)) best=p0; } }
  best.have=hasHave; return best;
}
STEP.ctx=function(v, el){
  var m=findForm(v, v.en); if(!m){ return next(); }
  var idx=v.en.search(new RegExp('\\b'+m.w+'\\b')), before=v.en.slice(0,idx), after=v.en.slice(idx+m.w.length);
  var opts=[]; [[0,v.base],[1,VE.first(v.f[1])],[2,VE.first(v.f[2])],['ing',v.ing],['s3',v.s3]].forEach(function(o){ if(!opts.some(function(x){ return x.w===o[1]; })) opts.push({k:o[0], w:o[1]}); });
  if(v.type==='irr' && opts.length<4) opts.push({k:'x', w:overreg(v.base)});
  opts=shuffle(opts).slice(0,5);
  if(!opts.some(function(o){ return o.w.toLowerCase()===m.w.toLowerCase(); })) opts[0]={k:m.k, w:m.w.toLowerCase()};
  var cls=function(k){ return k===0?'azi':k===1?'ieri':k===2?'deja':k==='ing'?'ing':k==='s3'?'s3':'x'; };
  var clue = m.have ? 'Ai <b>have/has</b> în față, deci vine forma <b>Deja</b>.' : m.k===1||m.k===2 ? 'Acțiunea s-a încheiat în trecut, deci vine forma <b>Ieri</b>.' : m.k==='ing' ? 'După <b>am / is / are</b> vine forma cu <b>-ing</b>.' : m.k==='s3' ? 'La prezent, după <b>he / she / it</b>, verbul primește <b>-s</b>.' : 'După <b>will, to, can, do</b> sau ca îndemn, verbul rămâne la forma <b>Azi</b>.';
  el.innerHTML='<div class="card stack" '+fst(v.g)+'>'+chip(v.g)+'<div class="prompt-en">'+esc(before)+'<span class="gap" id="gap">_____</span>'+esc(after)+'</div><div class="muted">'+esc(v.ro2)+'</div></div>'+
    '<div class="opts">'+opts.map(function(o,i){ return '<button class="opt-b w-'+cls(o.k)+'" data-k="'+i+'">'+esc(o.w)+'</button>'; }).join('')+'</div><div id="fb"></div>';
  $$('[data-k]',el).forEach(function(b){ b.onclick=function(){ var o=opts[+b.dataset.k], good=o.w.toLowerCase()===m.w.toLowerCase(); mark(v,good);
    $$('[data-k]',el).forEach(function(x){ x.disabled=true; if(opts[+x.dataset.k].w.toLowerCase()===m.w.toLowerCase()) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
    $('#gap').outerHTML='<span class="gap filled w-'+cls(m.have?2:m.k)+'">'+esc(m.w)+'</span>';
    $('#fb').innerHTML='<div class="card flat stack '+(good?'fb-ok':'fb-no')+'"><p class="small">'+clue+'</p><div id="og"></div></div>'+nextBtn();
    OG.mount($('#og'), v.en, {hint:'Acum spune toată propoziția.', onResult:mirrorLog}); AU.speak(v.en); $('#nx').onclick=next; }; });
};
STEP.dlg=function(d, el){
  el.innerHTML='<div class="card stack"><div class="eyebrow">'+esc(d.loc)+'</div><h2>'+esc(d.t)+'</h2><p class="muted small">Verbele colorate sunt cele învățate. Atinge unul ca să-i vezi fișa.</p></div>'+dlgHTML(d)+
    '<button class="btn block" id="pa">'+ICON.play+' Ascultă tot dialogul</button>'+nextBtn();
  bindDlg(el, d); $('#nx').onclick=function(){ S.dlg[d.id]=1; save(); next(); };
};
STEP.rev=function(v, el, tok, st){
  var c=S.verbs[v.id]||{ivl:0}, reg=v.type==='reg', hard=c.ivl>=3, ask=reg?[0,1]:(hard?[0,1,2]:[1,2]), t0=Date.now();
  var hintTxt = reg ? '<span class="muted small">începe cu <b>'+esc(v.base[0])+'</b> · '+v.base.length+' litere</span>' : '<span class="muted small">'+(hard?'din memorie':'completează')+'</span>';
  el.innerHTML='<div class="card stack" '+fst(v.g)+'><div class="row between">'+chip(v.g)+hintTxt+'</div><div class="v-big-ro">'+esc(v.ro)+'</div>'+train(v,{input:ask})+
    (reg?'<div class="small"><b>Cum se aude -ed?</b></div><div class="ed-opts sm">'+['t','d','id'].map(function(k){ return '<button class="ed-b ed-'+k+'" data-ed="'+k+'"><b>'+ED[k].lab+'</b></button>'; }).join('')+'</div>':'')+
    '</div><button class="btn primary block" id="chk">Verifică</button><div id="fb"></div>';
  if(reg){ var w3=$$('.wagon',el)[2]; $('.w-word',w3).innerHTML='<span class="w-same">= Ieri</span>'; }
  var ins=$$('.w-in',el), edPick=null;
  setTimeout(function(){ try{ ins[0].focus(); }catch(e){} },60);
  ins.forEach(function(inp,k){ inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); if(ins[k+1]) ins[k+1].focus(); else $('#chk').click(); } }; });
  $$('[data-ed]',el).forEach(function(b){ b.onclick=function(){ edPick=b.dataset.ed; $$('[data-ed]',el).forEach(function(x){ x.classList.toggle('picked',x===b); }); }; });
  $('#chk').onclick=function(){
    var wrong=0, wg=$$('.wagon',el);
    ins.forEach(function(inp){ var i=+inp.dataset.i, val=inp.value.trim(), good=okAns(v.f[i], val);
      if(!good && i===0 && reg){ var same=VE.VERBS.filter(function(x){ return x.ro===v.ro && x.base===val.toLowerCase(); }); if(same.length) good=true; }
      if(!good) wrong++; wg[i].classList.add(good?'good':'bad');
      inp.parentNode.innerHTML=good? hl(val.toLowerCase(), i?v.base:'') : (val?'<s>'+esc(val)+'</s> ':'')+esc(v.f[i]); });
    if(reg){ if(edPick!==v.ed) wrong++; $$('[data-ed]',el).forEach(function(x){ x.disabled=true; if(x.dataset.ed===v.ed) x.classList.add('right'); else if(x.dataset.ed===edPick) x.classList.add('wrong'); }); }
    var secs=(Date.now()-t0)/1000, g=wrong===0?(secs<9?3:2):(wrong===1?1:0); if(LS.again[v.id]) g=Math.min(g,1);
    var card=grade(v.id,g); LS.rev++; mark(v, wrong===0);
    if(g===0 && !LS.again[v.id]){ LS.again[v.id]=1; st.items.push(v); }
    $('#chk').remove();
    $('#fb').innerHTML='<div class="card flat stack '+(wrong?'fb-no':'fb-ok')+'"><b>'+(wrong?(wrong===1?'O greșeală.':'Mai lucrăm la el.'):g===3?'Rapid și corect.':'Corect.')+'</b><p class="small muted">'+(card.ivl===0?'Revine la sfârșitul lecției.':'Îl revezi peste '+card.ivl+(card.ivl===1?' zi.':' zile.'))+'</p>'+(wrong&&v.img?'<div class="imagine"><b>Ține minte</b>'+esc(v.img)+'</div>':'')+'</div>'+nextBtn();
    AU.speak(VE.series(v)); $('#nx').onclick=next;
  };
};
STEP.fix=function(list, el){
  el.innerHTML='<div class="card stack"><div class="eyebrow">Ultima trecere</div><h2>Spune formele din memorie, apoi atinge semnul întrebării.</h2><p class="muted small">Încercarea contează mai mult decât răspunsul corect.</p></div>'+
    list.map(function(v,n){ return '<div class="card flat stack fixc" data-n="'+n+'" '+fst(v.g)+'><b>'+esc(v.ro)+'</b>'+train(v,{small:true,hide:[0,1,2].slice(v.type==='reg'?0:1)})+'</div>'; }).join('')+nextBtn('Termină lecția');
  $$('[data-rev]',el).forEach(function(b){ b.onclick=function(){ var v=list[+b.closest('.fixc').dataset.n], i=+b.dataset.rev; b.outerHTML=hl(VE.first(v.f[i]), i?v.base:''); AU.speak(VE.sayForm(v,i)); }; });
  $('#nx').onclick=next;
};
function finish(){
  var sec=Math.round((Date.now()-LS.t0)/1000);
  LS.fresh.forEach(function(v){ grade(v.id, (LS.err[v.id]||0)>=2?0:2); });
  S.pin=(S.pin||[]).filter(function(id){ return !S.verbs[id]; });
  S.lessons++; if(S.focus && !VE.GBY[S.focus].verbs.some(function(v){ return !S.verbs[v.id]; })) S.focus='';
  logDay(sec, LS.fresh.length, LS.rev);
  var pct=LS.total?Math.round(LS.good/LS.total*100):null, fresh=LS.fresh, rev=LS.rev; LS=null; document.body.classList.remove('in-session'); chips();
  var s=streak();
  $('#view').innerHTML='<div class="stack-lg fade"><div class="card hero stack center"><div class="eyebrow">Lecție încheiată</div><h1>'+(pct>=90?'Excelent.':pct>=70?'Bine lucrat.':'Ai muncit, asta contează.')+'</h1><p class="muted">'+s+(s===1?' zi':' zile')+' la rând · '+Math.max(1,Math.round(sec/60))+' min</p></div>'+
    '<div class="stats"><div class="stat"><b>'+fresh.length+'</b><span>verbe noi</span></div><div class="stat"><b>'+rev+'</b><span>repetate</span></div><div class="stat"><b>'+(pct!=null?pct+'%':'–')+'</b><span>corecte</span></div></div>'+
    (fresh.length?'<div class="card flat stack"><h3>Ce ai adăugat azi</h3>'+fresh.map(function(v){ return train(v,{small:true}); }).join('')+'<p class="small muted">Le revezi mâine. Spune-le o dată și seara, înainte de culcare: somnul fixează ce ai repetat.</p></div>':'')+
    '<div class="row"><button class="btn primary" id="again">Încă o lecție</button><button class="btn" id="home">Acasă</button></div></div>';
  $('#again').onclick=startLesson; $('#home').onclick=function(){ go('azi'); };
}

// ---------- Dialoguri ----------
function dlgHTML(d, role){
  return '<div class="dlg">'+d.l.map(function(l,i){ var mine=role && l[0]===role;
    return '<div class="bubble '+(l[0]==='A'?'a':'b')+(mine?' mine':'')+'" data-i="'+i+'">'+(mine?'<div class="ro-only">'+esc(l[2])+'</div><div class="hidden-en">'+markVerbs(l[1])+'</div><div class="row"><button class="btn sm" data-reveal="'+i+'">Arată</button><button class="btn sm" data-ogl="'+i+'">Oglinda</button></div><div class="og-slot"></div>'
      :'<div class="en">'+markVerbs(l[1])+'</div><div class="ro">'+esc(l[2])+'</div>')+'</div>'; }).join('')+'</div>';
}
function bindDlg(host, d){
  bindVerbLinks(host);
  $$('.bubble',host).forEach(function(b){ b.onclick=function(e){ if(e.target.closest('button')||e.target.closest('.vm')||b.classList.contains('mine')) return; var l=d.l[+b.dataset.i]; AU.speak(l[1],1,l[0]); }; });
  var pa=$('#pa',host); if(pa) pa.onclick=function(){ var i=0; (function step(){ if(i>=d.l.length || !host.isConnected) return; var l=d.l[i]; $$('.bubble',host).forEach(function(x,k){ x.classList.toggle('playing',k===i); }); i++; AU.speak(l[1],1,l[0]).then(function(){ setTimeout(step,350); }); })(); };
  $$('[data-reveal]',host).forEach(function(b){ b.onclick=function(){ var bb=b.closest('.bubble'); bb.classList.add('shown'); var l=d.l[+b.dataset.reveal]; AU.speak(l[1],1,l[0]); }; });
  $$('[data-ogl]',host).forEach(function(b){ b.onclick=function(){ var bb=b.closest('.bubble'), l=d.l[+b.dataset.ogl]; OG.mount($('.og-slot',bb), l[1], {who:l[0], hint:'Spune replica, apoi compară.', onResult:mirrorLog}); }; });
}
VIEWS.dialog=function(){
  var v=$('#view'), D=window.DIALOG||[];
  v.innerHTML='<div class="stack-lg fade"><h1>Dialoguri</h1><p class="muted">Situații reale, cu verbele colorate după formă. Ascultă, apoi joacă unul dintre roluri.</p><div class="stack">'+
    D.map(function(d){ return '<button class="dl-card" data-d="'+d.id+'"><span class="eyebrow">'+esc(d.loc)+'</span><b>'+esc(d.t)+'</b>'+(S.dlg[d.id]?'<span class="stg stap">făcut</span>':'')+'</button>'; }).join('')+'</div></div>';
  $$('[data-d]').forEach(function(b){ b.onclick=function(){ dialogView(b.dataset.d); }; });
};
function dialogView(id, role){
  var d=(window.DIALOG||[]).filter(function(x){ return x.id===id; })[0], v=$('#view');
  v.innerHTML='<div class="stack fade"><button class="btn ghost sm" id="bk">'+ICON.back+' Dialoguri</button><div class="card stack"><div class="eyebrow">'+esc(d.loc)+'</div><h1>'+esc(d.t)+'</h1>'+
    '<div class="seg" id="role"><button data-r="" class="'+(!role?'on':'')+'">Ascult</button><button data-r="A" class="'+(role==='A'?'on':'')+'">Sunt A</button><button data-r="B" class="'+(role==='B'?'on':'')+'">Sunt B</button></div>'+
    (role?'<p class="small muted">Replicile tale apar în română. Spune-le în engleză, apoi apasă Arată sau Oglinda.</p>':'')+'</div>'+dlgHTML(d, role)+
    '<button class="btn block" id="pa">'+ICON.play+' Ascultă tot</button><button class="btn brand block" id="done">Am terminat dialogul</button></div>';
  bindDlg(v, d);
  $$('#role button').forEach(function(b){ b.onclick=function(){ dialogView(id, b.dataset.r); }; });
  $('#bk').onclick=function(){ go('dialog'); };
  $('#done').onclick=function(){ S.dlg[id]=1; logDay(60,0,0); toast('Bravo. Dialog notat.'); go('dialog'); };
  window.scrollTo(0,0);
}

// ---------- Timpuri ----------
function timeline(sel){
  var T=window.TIMPURI||[], W=600, H=118, x=[90,300,510];
  var P={tr:[90,60],pp:[195,34],ps:[300,70],pc:[300,30],wi:[510,30],gt:[510,70]};
  var marks=T.map(function(t){ var cx=P[t.id][0], cy=P[t.id][1];
    return '<g class="tl-m'+(sel===t.id?' on':'')+'" data-t="'+t.id+'"><circle cx="'+cx+'" cy="'+(cy)+'" r="15" fill="'+t.color+'"/><text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle">'+t.id.toUpperCase()+'</text></g>'; }).join('');
  return '<svg class="timeline" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Axa timpului"><line x1="20" x2="580" y1="96" y2="96" class="tl-axis"/>'+
    ['trecut','acum','viitor'].map(function(l,i){ return '<line x1="'+x[i]+'" x2="'+x[i]+'" y1="90" y2="102" class="tl-axis"/><text x="'+x[i]+'" y="115" text-anchor="middle" class="tl-lab">'+l+'</text>'; }).join('')+marks+'</svg>';
}
VIEWS.timpuri=function(){
  var v=$('#view'), T=window.TIMPURI||[];
  v.innerHTML='<div class="stack-lg fade"><h1>Timpurile</h1><p class="muted">Șase timpuri acoperă aproape tot ce spui în viața de zi cu zi. Fiecare are locul lui pe axa timpului.</p>'+timeline()+
    '<div class="stack">'+T.map(function(t){ var best=S.tdrill[t.id]; return '<button class="t-card" data-t="'+t.id+'" style="--fc:'+t.color+'"><span class="t-code">'+t.id.toUpperCase()+'</span><span class="grow"><b>'+esc(t.name)+'</b><span class="muted small">'+esc(t.en)+' · '+esc(t.span)+'</span></span>'+(best!=null?'<span class="stg stap">'+best+'/10</span>':'')+'</button>'; }).join('')+'</div>'+
    '<button class="btn primary block" id="mix">Exercițiu amestecat · toate timpurile</button></div>';
  $$('[data-t]').forEach(function(b){ b.onclick=function(){ tenseView(b.dataset.t); }; });
  $('#mix').onclick=function(){ var all=[]; T.forEach(function(t){ t.dr.forEach(function(d){ all.push({t:t, d:d}); }); }); drill(shuffle(all).slice(0,12), 'mix', 'Amestecat'); };
};
function tenseView(id){
  var t=(window.TIMPURI||[]).filter(function(x){ return x.id===id; })[0], v=$('#view'), cur={verb:VE.BY['v-work'], m:'a'};
  v.innerHTML='<div class="stack fade" style="--fc:'+t.color+'"><button class="btn ghost sm" id="bk">'+ICON.back+' Timpuri</button>'+
    '<div class="fam-hero"><span class="fam-pat">'+esc(t.en)+'</span><h1>'+esc(t.name)+'</h1>'+timeline(id)+'</div>'+
    '<div class="card flat stack"><b>Când îl folosești</b>'+t.when.map(function(w){ var i=w.indexOf(':'), en=w.slice(i+1), j=en.indexOf('('); return '<p class="small">'+esc(w.slice(0,i+1))+(j>=0?markVerbs(en.slice(0,j))+esc(en.slice(j)):markVerbs(en))+'</p>'; }).join('')+'</div>'+
    '<div class="card flat stack"><b>Cuvinte-semnal</b><div class="helpers">'+t.signals.map(function(s){ return '<span>'+esc(s)+'</span>'; }).join('')+'</div></div>'+
    '<div class="card flat stack"><b>Cum se formează</b><p class="small">'+esc(t.form)+'</p>'+t.ex.map(function(e){ return sent(e[0], e[1]); }).join('')+'</div>'+
    '<div class="card flat stack"><b>Conjugă orice verb</b><label class="search">'+ICON.search+'<input id="vq" list="vlist" placeholder="scrie un verb: go, work, buy…" autocomplete="off" autocapitalize="off"></label><datalist id="vlist">'+VE.VERBS.map(function(x){ return '<option value="'+x.base+'">'; }).join('')+'</datalist>'+
      '<div class="seg" id="msel"><button data-m="a" class="on">Afirmativ</button><button data-m="n">Negativ</button><button data-m="q">Întrebare</button></div><div id="ctab"></div></div>'+
    '<button class="btn primary block" id="dr">Exersează · 10 propoziții</button></div>';
  function tab(){ $('#ctab').innerHTML='<p class="small muted">'+esc(cur.verb.base)+' · '+esc(cur.verb.ro)+'</p>'+conjTable(cur.verb, id, cur.m); bindSay($('#ctab')); }
  tab(); bindSay(v); bindVerbLinks(v);
  $('#vq').oninput=function(e){ var x=VE.BY['v-'+e.target.value.trim().toLowerCase()]; if(x){ cur.verb=x; tab(); } };
  $$('#msel button').forEach(function(b){ b.onclick=function(){ cur.m=b.dataset.m; $$('#msel button').forEach(function(x){ x.classList.toggle('on',x===b); }); tab(); }; });
  $$('.tl-m').forEach(function(g){ g.onclick=function(){ tenseView(g.dataset.t); }; });
  $('#bk').onclick=function(){ go('timpuri'); };
  $('#dr').onclick=function(){ drill(shuffle(t.dr.map(function(d){ return {t:t, d:d}; })), t.id, t.name); };
  window.scrollTo(0,0);
}
function drill(items, key, title){
  var i=0, score=0; document.body.classList.add('in-session');
  function show(){
    if(i>=items.length){ var old=S.tdrill[key]; var sc=Math.round(score/items.length*10); if(old==null||sc>old) S.tdrill[key]=sc; save(); logDay(items.length*15,0,0);
      $('#view').innerHTML='<div class="stack-lg fade"><div class="card hero stack center"><div class="eyebrow">'+esc(title)+'</div><h1>'+score+' din '+items.length+'</h1><p class="muted">'+(score===items.length?'Perfect.':score>=items.length*.7?'Foarte bine.':'Mai încearcă o dată. A doua oară merge mai ușor.')+'</p></div><div class="row"><button class="btn primary" id="ag">Încă o dată</button><button class="btn" id="bk">Înapoi</button></div></div>';
      $('#ag').onclick=function(){ drill(shuffle(items), key, title); }; $('#bk').onclick=function(){ document.body.classList.remove('in-session'); key==='mix'?go('timpuri'):tenseView(key); }; return; }
    var it=items[i], t=it.t, d=it.d, parts=d[0].split('___'), gaps=parts.length-1;
    var ans=d[1], ansParts = gaps>1 ? [ans.split(' ')[0], ans.split(' ').slice(1).join(' ')] : [ans];
    var html=''; parts.forEach(function(p,k){ html+=esc(p); if(k<gaps) html+='<input class="t-in" data-g="'+k+'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">'; });
    $('#view').innerHTML='<div class="s-head"><div class="s-meta"><span>'+(i+1)+'/'+items.length+' · '+esc(title)+'</span><button class="x" id="q">Ieși</button></div><div class="bar"><i style="width:'+Math.round(i/items.length*100)+'%"></i></div></div>'+
      '<div class="stack fade"><div class="card stack" style="--fc:'+t.color+'"><span class="fam-chip">'+esc(t.name)+'</span><div class="prompt-en t-line">'+html+'</div><div class="muted">'+esc(d[2])+'</div></div>'+
      '<button class="btn primary block" id="chk">Verifică</button><div id="fb"></div></div>';
    var ins=$$('.t-in'); setTimeout(function(){ try{ ins[0].focus(); }catch(e){} },60);
    ins.forEach(function(inp,k){ inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); if(ins[k+1]) ins[k+1].focus(); else $('#chk').click(); } }; });
    $('#q').onclick=function(){ document.body.classList.remove('in-session'); key==='mix'?go('timpuri'):tenseView(key); };
    $('#chk').onclick=function(){
      var good = gaps>1 ? ins.every(function(inp,k){ return norm1(inp.value)===norm1(ansParts[k]); }) : ans.split('/').some(function(a){ return norm1(a)===norm1(ins[0].value); });
      if(good) score++;
      var full=d[0]; ansParts.forEach(function(a){ full=full.replace('___', a.split('/')[0]); }); full=full.replace(/\s*\([^)]*\)/,'').replace(/\s+/g,' ').replace(/\s+([?.!,])/g,'$1');
      full=full.charAt(0).toUpperCase()+full.slice(1);
      ins.forEach(function(inp){ inp.disabled=true; inp.classList.add(good?'ok':'no'); });
      $('#chk').remove();
      $('#fb').innerHTML='<div class="card flat stack '+(good?'fb-ok':'fb-no')+'"><b>'+(good?'Corect.':'Răspuns: '+esc(ans.split('/')[0]))+'</b><div class="en">'+markVerbs(full)+'</div><button class="btn sm" data-say="1" data-t="'+esc(full)+'">'+ICON.play+' Ascultă</button></div>'+nextBtn();
      bindSay($('#fb')); AU.speak(full);
      $('#nx').onclick=function(){ i++; show(); };
    };
  }
  show();
}
function norm1(s){ return String(s||'').toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ').trim(); }

// ---------- jocuri ----------
var GAMES={}, GT=null;
function shell(title, body){ document.body.classList.add('in-session'); AU.stop();
  $('#view').innerHTML='<div class="s-head"><div class="s-meta"><span>'+esc(title)+'</span><span id="gstat"></span><button class="x" id="gq">Ieși</button></div></div><div id="gbody" class="stack fade">'+body+'</div>';
  $('#gq').onclick=function(){ clearInterval(GT); go('azi'); }; }
function pool(type, min, keep){ var okf=function(v){ return (!type||v.type===type)&&(!keep||keep(v)); }, L=learnedList().filter(okf);
  if(L.length<min) L=L.concat(VE.VERBS.filter(function(v){ return okf(v) && L.indexOf(v)<0; }).slice(0,min-L.length)); return L; }
function gameEnd(key, score, better, label, again){
  clearInterval(GT); var old=S.games[key], rec=old==null||(better==='low'?score<old:score>old); if(rec){ S.games[key]=score; } logDay(60,0,0);
  $('#gbody').innerHTML='<div class="card hero stack center"><div class="eyebrow">'+(rec?'Record nou':'Rezultat')+'</div><h1>'+label+'</h1><p class="muted">'+(rec?(old!=null?'Recordul vechi: '+old+'.':'Primul tău record.'):'Recordul tău: '+old+'.')+'</p></div><div class="row"><button class="btn primary" id="ga">Încă o dată</button><button class="btn" id="gh">Acasă</button></div>';
  $('#ga').onclick=again; $('#gh').onclick=function(){ go('azi'); };
}
GAMES.pairs=function(){
  var P=shuffle(pool('irr',6,function(v){ return v.f[0]!==v.f[1]; })).slice(0,6), tiles=[];
  P.forEach(function(v,i){ tiles.push({p:i,f:0,w:v.base}); tiles.push({p:i,f:1,w:VE.first(v.f[1])}); }); tiles=shuffle(tiles);
  shell('Perechi · Azi ↔ Ieri','<p class="muted small center">Potrivește forma de Azi cu forma de Ieri.</p><div class="pairs">'+tiles.map(function(t,i){ return '<button class="pt w-'+(t.f?'ieri':'azi')+'" data-t="'+i+'">'+esc(t.w)+'</button>'; }).join('')+'</div>');
  var sel=null, left=P.length, t0=Date.now(), miss=0;
  GT=setInterval(function(){ var e=$('#gstat'); if(e) e.textContent=Math.round((Date.now()-t0)/1000)+' s'; },250);
  $$('[data-t]').forEach(function(b){ b.onclick=function(){ var t=tiles[+b.dataset.t]; if(b.classList.contains('gone')) return;
    if(!sel){ sel=b; b.classList.add('sel'); return; } if(sel===b){ b.classList.remove('sel'); sel=null; return; }
    var s=tiles[+sel.dataset.t];
    if(s.p===t.p && s.f!==t.f){ var v=P[t.p]; AU.speak(v.base+', '+VE.first(v.f[1])); [sel,b].forEach(function(x){ x.classList.remove('sel'); x.classList.add('gone'); x.style.setProperty('--fc',v.g.color); }); sel=null; left--;
      if(!left) setTimeout(function(){ var sec=Math.round((Date.now()-t0)/1000)+miss*2; gameEnd('pairs',sec,'low',sec+' secunde'+(miss?' (cu '+miss*2+' s penalizare)':''),GAMES.pairs); },500); }
    else { miss++; var a=sel; [a,b].forEach(function(x){ x.classList.add('no'); }); setTimeout(function(){ a.classList.remove('no','sel'); b.classList.remove('no'); },400); sel=null; } }; });
};
GAMES.flash=function(){
  var P=pool('irr',10), score=0, combo=0, end=Date.now()+60000, cur=null;
  shell('Fulger · 60 de secunde','<div class="timer"><i id="tm"></i></div><div class="card stack center flash-card" id="fc"></div><div class="tf"><button class="btn tf-no" id="no">Greșit</button><button class="btn tf-yes" id="yes">Corect</button></div><p class="muted small center">Tastatură: ← greșit, → corect.</p>');
  function deal(){ var v=P[Math.floor(Math.random()*P.length)], f=Math.random()<.5?1:2, shown=VE.first(v.f[f]), truth=Math.random()<.5;
    if(!truth){ var c=[overreg(v.base), VE.first(v.f[f===1?2:1]), v.base].filter(function(x){ return !okAns(v.f[f],x); }); if(c.length) shown=c[Math.floor(Math.random()*c.length)]; else truth=true; }
    cur={v:v,f:f,truth:truth}; $('#fc').innerHTML='<div class="train-q">'+wagon(0,esc(v.base))+'<span class="arrow">→</span>'+wagon(f,esc(shown))+'</div>'+(combo>=3?'<div class="combo">serie '+combo+(combo>=5?' · puncte duble':'')+'</div>':''); $('#fc').style.setProperty('--fc',v.g.color); }
  function answer(y){ if(!cur) return; var good=y===cur.truth; if(good){ combo++; score+=combo>=5?2:1; } else { combo=0; toast(cur.v.base+' → '+VE.first(cur.v.f[cur.f])); }
    var fc=$('#fc'); fc.classList.remove('flash-ok','flash-no'); void fc.offsetWidth; fc.classList.add(good?'flash-ok':'flash-no'); $('#gstat').textContent=score+' p'; deal(); }
  $('#yes').onclick=function(){ answer(true); }; $('#no').onclick=function(){ answer(false); };
  function key(e){ if(!$('#fc')){ document.removeEventListener('keydown',key); return; } if(e.key==='ArrowRight') answer(true); if(e.key==='ArrowLeft') answer(false); }
  document.addEventListener('keydown',key);
  GT=setInterval(function(){ var l=end-Date.now(), tm=$('#tm'); if(!tm){ clearInterval(GT); return; } tm.style.width=Math.max(0,l/600)+'%'; if(l<=0){ document.removeEventListener('keydown',key); gameEnd('flash',score,'high',score+' puncte',GAMES.flash); } },100);
  $('#gstat').textContent='0 p'; deal();
};
GAMES.ear=function(){
  var P=shuffle(pool('reg',30)).slice(0,10), i=0, score=0;
  shell('Urechea -ed','<div id="ear"></div>');
  function round(){ if(i>=P.length) return gameEnd('ear',score,'high',score+' din 10',GAMES.ear);
    var v=P[i], w=VE.first(v.f[1]); $('#gstat').textContent=(i+1)+'/10';
    $('#ear').innerHTML='<div class="card stack center"><button class="ear-btn" id="pl">'+ICON.play+'</button><p class="muted small">Ascultă și alege cum se aude finalul.</p><div class="prompt-en" id="wd" style="visibility:hidden">'+esc(w)+'</div></div><div class="ed-opts">'+['t','d','id'].map(function(k){ return '<button class="ed-b ed-'+k+'" data-ed="'+k+'"><b>'+ED[k].lab+'</b><span>ca în '+ED[k].ex+'</span></button>'; }).join('')+'</div><div id="fb"></div>';
    $('#pl').onclick=function(){ AU.speak(w); }; AU.speak(w);
    $$('[data-ed]').forEach(function(b){ b.onclick=function(){ var good=b.dataset.ed===v.ed; if(good) score++; $('#wd').style.visibility='visible';
      $$('[data-ed]').forEach(function(x){ x.disabled=true; if(x.dataset.ed===v.ed) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
      $('#fb').innerHTML='<div class="card flat '+(good?'fb-ok':'fb-no')+'"><p class="small">'+EDRULE[v.ed]+'</p></div>'+nextBtn(); $('#nx').onclick=function(){ i++; round(); }; }; }); }
  round();
};
GAMES.sprint=function(){
  var P=pool(null,20), score=0, end=Date.now()+60000, cur=null;
  shell('Sprint · 60 de secunde','<div class="timer"><i id="tm"></i></div><div class="card stack center" id="sc"></div><div class="opts" id="so"></div>');
  function deal(){ var v=P[Math.floor(Math.random()*P.length)], others=shuffle(VE.VERBS.filter(function(x){ return x!==v && x.ro!==v.ro; })).slice(0,3), opts=shuffle(others.concat([v])); cur=v;
    $('#sc').innerHTML='<div class="v-big-ro">'+esc(v.ro)+'</div>'; $('#sc').style.setProperty('--fc',v.g.color);
    $('#so').innerHTML=opts.map(function(o){ return '<button class="opt-b" data-o="'+o.id+'">'+esc(o.base)+'</button>'; }).join('');
    $$('[data-o]').forEach(function(b){ b.onclick=function(){ if(b.dataset.o===cur.id){ score++; $('#sc').classList.remove('flash-ok'); void $('#sc').offsetWidth; $('#sc').classList.add('flash-ok'); } else toast(cur.ro+' = '+cur.base); $('#gstat').textContent=score+' p'; deal(); }; }); }
  GT=setInterval(function(){ var l=end-Date.now(), tm=$('#tm'); if(!tm){ clearInterval(GT); return; } tm.style.width=Math.max(0,l/600)+'%'; if(l<=0) gameEnd('sprint',score,'high',score+' verbe',GAMES.sprint); },100);
  $('#gstat').textContent='0 p'; deal();
};

// ---------- Progres ----------
VIEWS.progres=function(){
  var v=$('#view'), t=today(), ids=Object.keys(S.verbs).filter(function(id){ return VE.BY[id]; }), st={invat:0,cons:0,stap:0};
  ids.forEach(function(id){ st[stage(S.verbs[id])[0]]++; });
  var mins=Math.round(Object.keys(S.days).reduce(function(a,k){ return a+S.days[k].sec; },0)/60);
  var heat=''; for(var i=55;i>=0;i--){ var d=S.days[dayKey(t-i)]; heat+='<i class="'+(d?(d.sec>420?'l2':'l1'):'')+(i===0?' today':'')+'"></i>'; }
  var irrL=ids.filter(function(id){ return VE.BY[id].type==='irr'; }).length, regL=ids.length-irrL;
  var irrT=VE.VERBS.filter(function(x){ return x.type==='irr'; }).length, regT=VE.VERBS.length-irrT;
  v.innerHTML='<div class="stack-lg fade"><h1>Progres</h1>'+
    '<div class="stats"><div class="stat"><b>'+streak()+'</b><span>zile la rând</span></div><div class="stat"><b>'+ids.length+'</b><span>verbe învățate</span></div><div class="stat"><b>'+mins+'</b><span>minute</span></div></div>'+
    '<div class="card flat stack"><h3>Ultimele 8 săptămâni</h3><div class="heat">'+heat+'</div></div>'+
    '<div class="card flat stack"><h3>Verbele tale</h3><div class="stats"><div class="stat"><b>'+st.invat+'</b><span>în lucru</span></div><div class="stat"><b>'+st.cons+'</b><span>consolidate</span></div><div class="stat"><b>'+st.stap+'</b><span>stăpânite</span></div></div>'+
      bar('Neregulate', irrL, irrT, 'var(--ieri)')+bar('Regulate', regL, regT, 'var(--azi)')+
      (S.mirror.n?'<p class="small muted">Oglinda: '+S.mirror.n+' înregistrări, ritm mediu '+Math.round(S.mirror.sum/S.mirror.n)+'%.</p>':'')+'</div>'+
    '<div class="card flat stack"><h3>Setări</h3>'+
      '<b class="small">Verbe noi pe lecție</b><div class="seg" id="nn">'+[3,5,8].map(function(n){ return '<button data-n="'+n+'" class="'+(S.settings.newN===n?'on':'')+'">'+n+'</button>'; }).join('')+'</div>'+
      '<label class="opt"><input type="checkbox" id="nat" '+(S.settings.natural!==false?'checked':'')+'> Voce naturală (înregistrări Emma și George)</label>'+
      '<label class="small"><b>Viteza vocii</b><select id="rt"><option value="0.85">Mai lent</option><option value="1">Normal</option><option value="1.1">Mai rapid</option></select></label>'+
      '<label class="small"><b>Temă</b><select id="th"><option value="auto">Automat</option><option value="light">Luminoasă</option><option value="dark">Întunecată</option></select></label>'+
      '<button class="btn ghost sm" id="test">'+ICON.play+' Testează vocea</button></div>'+
    '<div class="card flat stack"><h3>Mută progresul pe alt dispozitiv</h3><p class="small muted">Apasă Copiază codul, trimite-ți-l, apoi pe celălalt dispozitiv lipește-l și apasă Încarcă.</p>'+
      '<div class="row"><button class="btn sm" id="exp">Copiază codul</button><button class="btn sm" id="dl">Salvează fișier</button></div><textarea id="code" placeholder="Lipește codul aici"></textarea><button class="btn brand sm" id="imp">Încarcă progresul</button></div>'+
    '<details class="card flat"><summary class="small">Resetare</summary><p class="small muted" style="margin:8px 0">Șterge progresul la verbe de pe acest dispozitiv.</p><button class="btn sm" id="rst" style="color:var(--bad)">Șterge progresul</button></details>'+
    '<p class="muted small center">Versiunea '+esc(window.BUILD||'dev')+' · '+VE.VERBS.length+' verbe</p></div>';
  $('#rt').value=String(S.settings.rate||1); $('#th').value=S.settings.theme||'auto';
  $$('#nn button').forEach(function(b){ b.onclick=function(){ S.settings.newN=+b.dataset.n; save(); VIEWS.progres(); }; });
  $('#nat').onchange=function(e){ S.settings.natural=e.target.checked; save(); applySettings(); AU.speak('Could you say that again, please?'); };
  $('#rt').onchange=function(e){ S.settings.rate=parseFloat(e.target.value); save(); applySettings(); };
  $('#th').onchange=function(e){ S.settings.theme=e.target.value; save(); applySettings(); };
  $('#test').onclick=function(){ AU.speak('Could you say that again, please?'); };
  function code(){ return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
  $('#exp').onclick=function(){ var c=code(); $('#code').value=c; try{ navigator.clipboard.writeText(c).then(function(){ toast('Cod copiat.'); },function(){ toast('Selectează și copiază codul.'); }); }catch(e){ toast('Selectează și copiază codul.'); } };
  $('#dl').onclick=function(){ var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})); a.download='verbe-progres-'+dayKey(today())+'.json'; a.click(); };
  $('#imp').onclick=function(){ var t=$('#code').value.trim(); if(!t) return toast('Lipește întâi codul.'); var o; try{ o=JSON.parse(decodeURIComponent(escape(atob(t)))); }catch(e){ try{ o=JSON.parse(t); }catch(x){ return toast('Codul nu e valid.'); } }
    Object.keys(o.verbs||{}).forEach(function(id){ var a=S.verbs[id], b=o.verbs[id]; if(!a||b.reps>a.reps||b.last>a.last) S.verbs[id]=b; });
    Object.keys(o.days||{}).forEach(function(k){ var a=S.days[k], b=o.days[k]; if(!a||b.sec>a.sec) S.days[k]=b; });
    ['games','tdrill'].forEach(function(f){ Object.keys(o[f]||{}).forEach(function(k){ if(S[f][k]==null) S[f][k]=o[f][k]; }); });
    Object.keys(o.dlg||{}).forEach(function(k){ S.dlg[k]=1; }); Object.keys(o.seen||{}).forEach(function(k){ S.seen[k]=1; }); S.lessons=Math.max(S.lessons,o.lessons||0);
    save(); toast('Progres combinat.'); go('progres'); };
  $('#rst').onclick=function(){ if(confirm('Sigur ștergi progresul?')){ S=JSON.parse(JSON.stringify(DEF)); save(); applySettings(); go('azi'); } };
};
function bar(l,n,t,c){ return '<div class="pbar"><div class="row between small"><b>'+l+'</b><span>'+n+'/'+t+'</span></div><div class="bar"><i style="width:'+Math.round(n/t*100)+'%;background:'+c+'"></i></div></div>'; }

// ---------- versiuni noi: verifică și se reîncarcă singură ----------
function checkUpdate(){
  fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){ return r.json(); }).then(function(j){
    if(j && j.v && window.BUILD && j.v!==window.BUILD && !$('#upd')){
      if(!LS && !document.body.classList.contains('in-session')){ location.replace(location.pathname+'?v='+j.v); return; }
      var b=document.createElement('button'); b.id='upd'; b.className='upd'; b.textContent='Versiune nouă. Atinge ca să actualizezi.'; b.onclick=function(){ location.replace(location.pathname+'?v='+j.v); }; document.body.appendChild(b);
    }
  }).catch(function(){});
}
document.addEventListener('visibilitychange', function(){ if(!document.hidden) checkUpdate(); });

applySettings(); go('azi'); setTimeout(checkUpdate, 1500);
window.__verbe={S:function(){ return S; }, VE:VE};
})();
