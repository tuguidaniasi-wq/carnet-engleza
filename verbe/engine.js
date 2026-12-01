/* Motorul de verbe: construiește dicționarul din date și calculează toate formele.
   Ortografie britanică (travelled, cancelled). Expus ca window.VE. */
(function(){
'use strict';
var VOW='aeiou';
// verbe cu mai multe silabe care dublează consoana finală (accent pe ultima silabă) + l dublat britanic
var DOUBLE={prefer:1,refer:1,admit:1,occur:1,permit:1,regret:1,control:1,equip:1,forget:1,begin:1,upset:1,commit:1,transfer:1,patrol:1,
  travel:1,cancel:1,label:1,quarrel:1,signal:1,refuel:1,model:1,level:1,dial:1,fuel:1,total:1,marvel:1,babysit:1,kidnap:1,worship:1,overcome:0};
// -se pronunțat /s/ (deci -ed = /t/)
var SE_T={reverse:1,practise:1,promise:1,increase:1,decrease:1,release:1,chase:1,purchase:1,erase:1,nurse:1,rinse:1,collapse:1,cease:1,curse:1,lease:1,eclipse:1};
function syll(w){ var m=w.replace(/e$/,'').match(/[aeiouy]+/g); return m?m.length:1; }
function cvc(w){
  if(/qu[aeiou][^aeiouwxy]$/.test(w)) return true;               // quit
  var a=w[w.length-3], b=w[w.length-2], c=w[w.length-1];
  if(!a||!b||!c) return false;
  if(VOW.indexOf(c)>=0 || 'wxy'.indexOf(c)>=0) return false;
  if(VOW.indexOf(b)<0) return false;
  if(VOW.indexOf(a)>=0) return false;
  return true;
}
function doubles(w){ if(w in DOUBLE) return !!DOUBLE[w]; return syll(w)===1 && cvc(w); }
function s3(b){
  if(b==='be') return 'is'; if(b==='have') return 'has';
  if(/(s|x|z|ch|sh)$/.test(b) || b==='go' || b==='do' || /[^aeiou]o$/.test(b)) return b+'es';
  if(/[^aeiou]y$/.test(b)) return b.slice(0,-1)+'ies';
  return b+'s';
}
function ing(b){
  if(b==='be') return 'being';
  if(b==='age') return 'ageing';
  if(/ie$/.test(b)) return b.slice(0,-2)+'ying';
  if(/(ee|ye|oe)$/.test(b)) return b+'ing';
  if(/[^e]e$/.test(b) && b!=='be') return b.slice(0,-1)+'ing';
  if(doubles(b)) return b+b.slice(-1)+'ing';
  return b+'ing';
}
function ed(b){
  if(/e$/.test(b)) return b+'d';
  if(/[^aeiou]y$/.test(b)) return b.slice(0,-1)+'ied';
  if(doubles(b)) return b+b.slice(-1)+'ed';
  return b+'ed';
}
function edSound(b){
  if(b==='weigh') return 'd';
  if(/(t|d|te|de)$/.test(b)) return 'id';
  if(/se$/.test(b)) return SE_T[b]?'t':'d';
  if(/(p|k|f|x|sh|ch|ss|gh|ph|ce|ke|pe|fe|che)$/.test(b)) return 't';
  if(/s$/.test(b)) return 't';
  return 'd';
}
function first(f){ return String(f).split('/')[0]; }
function alts(f){ return String(f).split('/'); }

// ---------- dicționarul ----------
var VERBS=[], BY={}, GROUPS=[], GBY={};
(window.NEREG||[]).forEach(function(g){
  var G={id:g.id, name:g.name, color:g.color, pattern:g.pattern, rule:g.rule, hook:g.hook, type:'irr', verbs:[]};
  g.v.forEach(function(line){
    var p=line.split('|');
    var v={id:'v-'+p[0], base:p[0], f:[p[0],p[1],p[2]], ro:p[3], en:p[4], ro2:p[5], img:p[6]||'', note:p[7]||'', type:'irr', g:G};
    v.s3=s3(v.base); v.ing=ing(v.base); G.verbs.push(v);
  });
  GROUPS.push(G); GBY[G.id]=G;
});
(window.REG||[]).forEach(function(g){
  var G={id:g.id, name:g.name, color:g.color, type:'reg', verbs:[]};
  g.v.forEach(function(line){
    var p=line.split('|'), b=p[0], pa=ed(b);
    var v={id:'v-'+b, base:b, f:[b,pa,pa], ro:p[1], en:p[2], ro2:p[3], img:p[4]||'', note:'', type:'reg', g:G, ed:edSound(b)};
    if(b==='kneel'){ v.f=['kneel','kneeled/knelt','kneeled/knelt']; }
    v.s3=s3(b); v.ing=ing(b); G.verbs.push(v);
  });
  GROUPS.push(G); GBY[G.id]=G;
});
GROUPS.forEach(function(G){ G.verbs.forEach(function(v){ if(!BY[v.id]){ BY[v.id]=v; VERBS.push(v); } }); });

// toate formele unui verb, pentru recunoaștere în text
var FORMIDX={};
VERBS.forEach(function(v){
  var all=[v.base, v.s3, v.ing].concat(alts(v.f[1]), alts(v.f[2]));
  if(v.base==='be') all=all.concat(['am','is','are','was','were','been','being']);
  all.forEach(function(w,i){ w=w.toLowerCase(); if(!FORMIDX[w]) FORMIDX[w]={v:v, k: w===v.base?0 : alts(v.f[1]).indexOf(w)>=0?1 : alts(v.f[2]).indexOf(w)>=0?2 : w===v.ing?'ing':'s3'}; });
});
// aceleași cuvinte care nu trebuie marcate ca verbe în dialoguri
['will','can','a','i','it','me','to','the','and','for','in','on','at','so','he','she','we','you','they','not','no','yes','ok','oh','that'].forEach(function(w){ delete FORMIDX[w]; });
['please','water','plant','book','light','name','hand','text','fish','park','land','tour','host','order','record','file','sort','present','report','test','type','copy','place','sign','mark','score','rest','rain','snow','cool','warm','calm','list','note','date','pack','own','last','mean','table','pass','kid','age','aim','aid','tape','glue','nail','screw','scan','plug','board','sound','taste','cross','guide','queue','wave','point','trip','drop','roll','cover','match','suit','interest','concern','shape','handle','email','phone','fax','lock','check','pay','time'].forEach(function(w){ delete FORMIDX[w]; });

// ---------- conjugare ----------
var PERS=[['I',0],['you',1],['he / she / it',2],['we',3],['they',4]];
function beP(i){ return ['am','are','is','are','are'][i]; }
function beT(i){ return ['was','were','was','were','were'][i]; }
function haveP(i){ return i===2?'has':'have'; }
// întoarce [auxiliar, formă] pentru afirmativ/negativ/întrebare
function conj(v, t, i, mode){
  var b=v.base, sub=PERS[i][0].split(' ')[0];
  mode=mode||'a';
  var aux='', main='';
  if(t==='ps'){
    if(b==='be'){ aux=''; main=beP(i); if(mode==='n') return {s:sub, aux:main+' not', v:''}; if(mode==='q') return {q:true, aux:cap(main), s:sub, v:''}; return {s:sub, aux:'', v:main}; }
    if(mode==='a') return {s:sub, aux:'', v: i===2? v.s3 : b};
    if(mode==='n') return {s:sub, aux: i===2?'does not':'do not', v:b};
    return {q:true, aux: i===2?'Does':'Do', s:sub, v:b};
  }
  if(t==='pc'){ var a=beP(i); if(mode==='n') return {s:sub, aux:a+' not', v:v.ing}; if(mode==='q') return {q:true, aux:cap(a), s:sub, v:v.ing}; return {s:sub, aux:a, v:v.ing}; }
  if(t==='tr'){
    if(b==='be'){ var w=beT(i); if(mode==='n') return {s:sub, aux:w+' not', v:''}; if(mode==='q') return {q:true, aux:cap(w), s:sub, v:''}; return {s:sub, aux:'', v:w}; }
    if(mode==='a') return {s:sub, aux:'', v:first(v.f[1]), k:1};
    if(mode==='n') return {s:sub, aux:'did not', v:b};
    return {q:true, aux:'Did', s:sub, v:b};
  }
  if(t==='pp'){ var h=haveP(i); if(mode==='n') return {s:sub, aux:h+' not', v:first(v.f[2]), k:2}; if(mode==='q') return {q:true, aux:cap(h), s:sub, v:first(v.f[2]), k:2}; return {s:sub, aux:h, v:first(v.f[2]), k:2}; }
  if(t==='wi'){ if(mode==='n') return {s:sub, aux:'will not', v:b}; if(mode==='q') return {q:true, aux:'Will', s:sub, v:b}; return {s:sub, aux:'will', v:b}; }
  if(t==='gt'){ var g=beP(i); if(mode==='n') return {s:sub, aux:g+' not going to', v:b}; if(mode==='q') return {q:true, aux:cap(g), s:sub, v:'going to '+b}; return {s:sub, aux:g+' going to', v:b}; }
}
function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function conjText(v,t,i,mode){ var c=conj(v,t,i,mode); return c.q ? [c.aux, c.s, c.v].filter(Boolean).join(' ')+'?' : [c.s, c.aux, c.v].filter(Boolean).join(' '); }

// ---------- audio: aceeași cheie ca în Vorbește ----------
function fnv(s){ var b=new TextEncoder().encode(s), h=0x811c9dc5; for(var i=0;i<b.length;i++){ h^=b[i]; h=Math.imul(h,0x01000193)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
function series(v){ if(v.base==='read') return 'read, red, red'; if(v.base==='be') return 'be, was, were, been'; return v.f.map(function(x){ return alts(x).join(', '); }).join(', '); }
function sayForm(v,i){ if(v.base==='read' && i>0) return 'red'; return first(v.f[i]); }

window.VE={VERBS:VERBS, BY:BY, GROUPS:GROUPS, GBY:GBY, FORMIDX:FORMIDX, PERS:PERS, s3:s3, ing:ing, ed:ed, edSound:edSound, conj:conj, conjText:conjText,
  first:first, alts:alts, fnv:fnv, series:series, sayForm:sayForm, doubles:doubles};
})();
