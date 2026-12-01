/* Sunet: redare (înregistrări naturale, apoi vocea telefonului) și Oglinda (te înregistrezi și te compari cu modelul).
   Oglinda folosește înregistrarea audio (MediaRecorder), care merge și în Safari pe iPhone,
   nu recunoașterea vocală, care acolo e nesigură. Expus ca window.AU și window.Oglinda. */
(function(){
'use strict';
var IOS=/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
var BASE=window.OGL_BASE||'../audio/';
function fnv(s){ var b=new TextEncoder().encode(s), h=0x811c9dc5; for(var i=0;i<b.length;i++){ h^=b[i]; h=Math.imul(h,0x01000193)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
var opts={natural:true, rate:1};
var PLAYER=new Audio(); PLAYER.preload='auto';
function key(text, who){ return fnv((who==='B'?'bm_george':'bf_emma')+'|'+String(text).trim()); }
function hasFile(text, who){ return opts.natural && !!(window.AUDIO_INDEX||{})[key(text,who)]; }
function stop(){ try{ PLAYER.pause(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} if(USERP){ try{ USERP.pause(); }catch(e){} } }
var VOICES=[]; function lv(){ try{ VOICES=speechSynthesis.getVoices().filter(function(v){ return /^en/i.test(v.lang); }); }catch(e){} }
if('speechSynthesis' in window){ lv(); speechSynthesis.onvoiceschanged=lv; }
function tts(text, rate){
  return new Promise(function(res){
    if(!('speechSynthesis' in window)) return res();
    try{
      speechSynthesis.cancel();
      var u=new SpeechSynthesisUtterance(text), gb=VOICES.filter(function(v){ return /en[-_]GB/i.test(v.lang); });
      var v=gb.filter(function(x){ return /natural|neural|premium|enhanced|siri|daniel|serena|sonia|libby|google/i.test(x.name); })[0]||gb[0]||VOICES[0];
      if(v){ u.voice=v; u.lang=v.lang; } else u.lang='en-GB';
      u.rate=(rate||1)*opts.rate;
      var done=false, fin=function(){ if(!done){ done=true; res(); } };
      u.onend=fin; u.onerror=fin; setTimeout(fin, 1500+text.length*110);
      speechSynthesis.speak(u);
    }catch(e){ res(); }
  });
}
function speak(text, rate, who){
  text=String(text).trim(); stop();
  if(!hasFile(text, who)) return tts(text, rate);
  return new Promise(function(res){
    var done=false, r=(rate||1)*opts.rate; function ok(){ if(!done){ done=true; res(); } }
    PLAYER.onended=ok; PLAYER.onerror=function(){ if(!done){ done=true; tts(text, rate).then(res); } };
    PLAYER.src=BASE+key(text, who)+'.mp3'; PLAYER.defaultPlaybackRate=r; PLAYER.playbackRate=r;
    try{ PLAYER.preservesPitch=true; PLAYER.webkitPreservesPitch=true; }catch(e){}
    var p=PLAYER.play(); if(p && p.catch) p.catch(function(){ if(!done){ done=true; tts(text, rate).then(res); } });
    setTimeout(ok, 25000);
  });
}

// ---------- analiză audio ----------
var CTX=null;
function ctx(){ if(!CTX){ var C=window.AudioContext||window.webkitAudioContext; if(C) CTX=new C(); } if(CTX && CTX.state==='suspended') CTX.resume(); return CTX; }
function decode(buf){ return new Promise(function(res, rej){ var c=ctx(); if(!c) return rej('fără audio'); try{ var p=c.decodeAudioData(buf, res, rej); if(p && p.then) p.then(res, rej); }catch(e){ rej(e); } }); }
// înfășurătoarea (volumul în timp), cu liniștea de la capete tăiată
function envelope(ab){
  var d=ab.getChannelData(0), sr=ab.sampleRate, hop=Math.round(sr*0.02), env=[];
  for(var i=0;i+hop<=d.length;i+=hop){ var s=0; for(var j=i;j<i+hop;j++) s+=d[j]*d[j]; env.push(Math.sqrt(s/hop)); }
  var mx=Math.max.apply(null, env.concat([1e-6])), th=mx*0.12, a=0, b=env.length-1;
  while(a<b && env[a]<th) a++; while(b>a && env[b]<th) b--;
  var core=env.slice(a, b+1).map(function(x){ return x/mx; });
  return {env:core, dur:core.length*0.02};
}
function resample(e, n){ var out=[]; for(var i=0;i<n;i++){ var a=Math.floor(i*e.length/n), b=Math.max(a+1, Math.floor((i+1)*e.length/n)), s=0; for(var j=a;j<b;j++) s+=e[j]||0; out.push(s/(b-a)); } return out; }
function pearson(x, y){ var n=x.length, mx=0, my=0; for(var i=0;i<n;i++){ mx+=x[i]; my+=y[i]; } mx/=n; my/=n; var a=0,b=0,c=0; for(i=0;i<n;i++){ var dx=x[i]-mx, dy=y[i]-my; a+=dx*dy; b+=dx*dx; c+=dy*dy; } return b&&c ? a/Math.sqrt(b*c) : 0; }
var MODEL={};
function modelEnv(text, who){
  if(!hasFile(text, who)) return Promise.resolve(null);
  var k=key(text, who); if(MODEL[k]) return MODEL[k];
  MODEL[k]=fetch(BASE+k+'.mp3').then(function(r){ return r.arrayBuffer(); }).then(decode).then(envelope).catch(function(){ return null; });
  return MODEL[k];
}

// ---------- Oglinda ----------
var USERP=null, ACTIVE=null;
function css(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888'; }
function draw(canvas, m, u){
  var dpr=window.devicePixelRatio||1, w=canvas.clientWidth||300, h=canvas.clientHeight||96;
  canvas.width=w*dpr; canvas.height=h*dpr; var g=canvas.getContext('2d'); g.scale(dpr,dpr); g.clearRect(0,0,w,h);
  var rows=[[m, css('--model'), 'model'],[u, css('--tu'), 'tu']].filter(function(r){ return r[0]; }), rh=h/Math.max(1,rows.length);
  var maxDur=Math.max(m?m.dur:0, u?u.dur:0, 0.3);
  rows.forEach(function(r, k){
    var e=r[0], bars=Math.max(4, Math.round(64*e.dur/maxDur)), vals=resample(e.env, bars), bw=(w-40)*(e.dur/maxDur)/bars, mid=rh*k+rh/2;
    g.fillStyle=r[1]; g.globalAlpha=.9;
    for(var i=0;i<bars;i++){ var bh=Math.max(2, vals[i]*(rh*0.8)); g.fillRect(40+i*bw, mid-bh/2, Math.max(1, bw*0.65), bh); }
    g.globalAlpha=1; g.fillStyle=css('--muted'); g.font='600 11px Manrope, sans-serif'; g.textBaseline='middle'; g.fillText(r[2], 0, mid);
  });
}
function verdict(score, ratio){
  var t = score>=80 ? 'Ritmul seamănă foarte bine cu al nativului.' : score>=60 ? 'Ritm apropiat. Ascultă din nou și pune accentul pe aceleași silabe.' : 'Ritmul diferă. Ascultă modelul, apoi imită și melodia, nu doar cuvintele.';
  if(ratio>1.5) t+=' Vorbește puțin mai legat: ai fost de '+ratio.toFixed(1).replace('.',',')+' ori mai lent.';
  else if(ratio<0.65) t+=' Încetinește puțin, ai fost mai rapid decât modelul.';
  return t;
}
function micHelp(err){
  var n=err&&err.name||'';
  if(n==='NotAllowedError'||n==='SecurityError') return IOS ? 'Safari nu are voie la microfon. Atinge aA din bara de adresă > Setări site web > Microfon > Permite. Apoi reîncarcă pagina.' : 'Browserul nu are voie la microfon. Apasă pe lacătul de lângă adresă > Microfon > Permite.';
  if(n==='NotFoundError') return 'Nu am găsit niciun microfon.';
  if(n==='NotReadableError') return 'Microfonul e folosit de altă aplicație (apel, WhatsApp). Închide-o și încearcă iar.';
  return 'Microfonul nu a pornit ('+(n||err)+'). Încearcă din nou.';
}
function mount(host, text, o){
  o=o||{}; var who=o.who;
  var supported=!!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  host.innerHTML='<div class="ogl">'+
    '<div class="ogl-top"><button class="btn sm" data-a="model">'+ICON.play+' Model</button><button class="ogl-rec" data-a="rec" aria-label="Înregistrează-te">'+ICON.mic+'</button><button class="btn sm" data-a="me" disabled>'+ICON.play+' Tu</button></div>'+
    '<div class="ogl-hint">'+(supported?(o.hint||'Ascultă modelul, apoi atinge cercul și spune la fel.'):'Browserul acesta nu poate înregistra. Spune cu voce tare după model.')+'</div>'+
    '<div class="ogl-meter"><i></i></div><canvas class="ogl-wave"></canvas><div class="ogl-res"></div></div>';
  var $=function(s){ return host.querySelector(s); }, hint=$('.ogl-hint'), meter=$('.ogl-meter i'), canvas=$('.ogl-wave'), res=$('.ogl-res'), recB=$('[data-a=rec]'), meB=$('[data-a=me]');
  var state={busy:false, url:null, menv:null};
  if(o.noModel){ host.querySelector('[data-a=model]').style.display='none'; }
  (o.noModel?Promise.resolve(null):modelEnv(text, who)).then(function(m){ state.menv=m; if(m && !state.uenv){ draw(canvas, m, null); canvas.classList.add('on'); } });
  $('[data-a=model]').onclick=function(){ speak(text, 1, who); };
  meB.onclick=function(){ if(state.url) playUser(state.url); };
  if(!supported){ recB.disabled=true; return; }
  recB.onclick=function(){ if(state.busy){ if(state.stop) state.stop(); return; } start(); };
  function start(){
    stop(); if(ACTIVE && ACTIVE!==state && ACTIVE.stop) ACTIVE.stop(); ACTIVE=state;
    var c=ctx(); state.busy=true; recB.classList.add('on'); hint.textContent='Pornesc microfonul…'; res.innerHTML='';
    navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}}).then(function(stream){
      if(!host.isConnected){ stream.getTracks().forEach(function(t){ t.stop(); }); return; }
      var mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].filter(function(m){ try{ return MediaRecorder.isTypeSupported(m); }catch(e){ return false; } })[0];
      var rec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream), chunks=[];
      rec.ondataavailable=function(e){ if(e.data && e.data.size) chunks.push(e.data); };
      var an=null, buf=null, raf=0, t0=Date.now(), spoke=0, quietSince=0;
      if(c){ try{ var src=c.createMediaStreamSource(stream); an=c.createAnalyser(); an.fftSize=1024; src.connect(an); buf=new Float32Array(an.fftSize); }catch(e){ an=null; } }
      function loop(){
        if(!state.busy) return;
        var lvl=0; if(an){ an.getFloatTimeDomainData(buf); var s=0; for(var i=0;i<buf.length;i++) s+=buf[i]*buf[i]; lvl=Math.sqrt(s/buf.length); }
        meter.style.width=Math.min(100, lvl*600)+'%';
        var now=Date.now();
        if(lvl>0.03){ if(!spoke) spoke=now; quietSince=0; } else if(spoke && !quietSince) quietSince=now;
        if(spoke && quietSince && now-quietSince>1300) return finish();
        if(!spoke && now-t0>7000) return finish('Nu am auzit nimic. Vorbește mai aproape de telefon.');
        if(now-t0>15000) return finish();
        raf=requestAnimationFrame(loop);
      }
      function finish(msg){
        if(!state.busy) return; state.busy=false; cancelAnimationFrame(raf); recB.classList.remove('on'); meter.style.width='0';
        rec.onstop=function(){
          stream.getTracks().forEach(function(t){ t.stop(); });
          if(msg){ hint.textContent=msg; return; }
          var blob=new Blob(chunks,{type:rec.mimeType||mime||'audio/webm'});
          if(state.url) URL.revokeObjectURL(state.url); state.url=URL.createObjectURL(blob); meB.disabled=false;
          hint.textContent=o.noModel?'Gata. Te poți asculta cu butonul Tu.':'Gata. Compară-te cu modelul.';
          blob.arrayBuffer().then(decode).then(envelope).then(function(u){
            state.uenv=u; canvas.classList.add('on'); draw(canvas, state.menv, u);
            if(state.menv && u.env.length>3){
              var n=48, score=Math.round(Math.max(0, pearson(resample(state.menv.env,n), resample(u.env,n)))*100), ratio=u.dur/Math.max(.2,state.menv.dur);
              res.innerHTML='<div class="ogl-score"><b>'+score+'%</b><span>ritm asemănător</span><b>'+u.dur.toFixed(1).replace('.',',')+' s</b><span>tu · model '+state.menv.dur.toFixed(1).replace('.',',')+' s</span></div><p class="small">'+verdict(score, ratio)+'</p>'+
                '<button class="btn sm ghost" data-a="both">'+ICON.play+' Model, apoi tu</button>';
              res.querySelector('[data-a=both]').onclick=function(){ speak(text,1,who).then(function(){ setTimeout(function(){ playUser(state.url); }, 250); }); };
              if(o.onResult) o.onResult(score);
            } else {
              res.innerHTML='<p class="small">'+(o.noModel?'Te-ai înregistrat ('+u.dur.toFixed(1).replace('.',',')+' s). Verifică răspunsul, apoi ascultă-te din nou.':'Ascultă-te și compară cu modelul. Notează-te singur.')+'</p>';
              if(o.onResult) o.onResult(null);
            }
          }).catch(function(){ res.innerHTML='<p class="small">Ascultă-te și compară cu modelul.</p>'; if(o.onResult) o.onResult(null); });
        };
        try{ rec.stop(); }catch(e){ stream.getTracks().forEach(function(t){ t.stop(); }); }
      }
      state.stop=function(){ finish(); };
      rec.start(); hint.textContent='Te ascult. Vorbește acum.'; loop();
    }).catch(function(err){ state.busy=false; recB.classList.remove('on'); hint.textContent=micHelp(err); });
  }
}
function playUser(url){ stop(); USERP=new Audio(url); var p=USERP.play(); if(p && p.catch) p.catch(function(){}); }
var ICON={play:'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  mic:'<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM19 11a7 7 0 0 1-14 0M12 18v3"/></svg>'};
window.AU={speak:speak, stop:stop, tts:tts, hasFile:hasFile, opts:opts, IOS:IOS, stopRec:function(){ if(ACTIVE && ACTIVE.busy && ACTIVE.stop) ACTIVE.stop(); }};
window.Oglinda={mount:mount};
})();
