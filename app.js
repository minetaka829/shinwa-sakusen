/* 作戦名：神話の国 — アプリの動き。
   データ（セリフ・地点）は story.js / route.js / plot.js にある。 */

/* ===================== HELPERS ===================== */
function $(id){return document.getElementById(id);}
function hav(a,b){var R=6371000,t=Math.PI/180,dLa=(b[0]-a[0])*t,dLo=(b[1]-a[1])*t,x=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(a[0]*t)*Math.cos(b[0]*t)*Math.sin(dLo/2)*Math.sin(dLo/2);return 2*R*Math.asin(Math.sqrt(x));}
// TIME line for today (TIME_BY_DAY in plot.js may override one for a day)
function timeLine(k){ var o=(window.TIME_BY_DAY||[])[day]||{}; return o[k]||TIME[k]; }
// a short reply; while the commander is gone, the enemy answers instead
function reply(boss,enemy,k){
  if(muted() && enemy && enemy.length) say(pick(enemy,k+'e'),{queue:true,who:'enemy',sfx:'enemy'});
  else say(pick(boss,k),{queue:true});
}
// random line, never the same twice in a row
var lastPick={};
function pick(a,k){ var i; do{ i=Math.floor(Math.random()*a.length); }while(a.length>1&&i===lastPick[k]); lastPick[k]=i; return a[i]; }
function ymdNow(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function escapeHtml(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function load(){try{return JSON.parse(localStorage.getItem('mythops-v1')||'{}')||{};}catch(e){return {};}}
var demoMode=false;
function save(){if(demoMode)return;try{localStorage.setItem('mythops-v1',JSON.stringify(ST));}catch(e){}}
function fresh(s){s.done=s.done||{};s.idx=s.idx||{};s.heard=s.heard||{};s.km=s.km||{};s.talk=s.talk||{};s.gourmet=s.gourmet||{};return s;}
var ST=fresh(load());
// 旅が始まる前に「任務開始」を押した記録は、当日まで持ちこまない（違う日が選ばれ、最初の案内が飛ぶため）。
// 旅の中で一度でも始めていれば何も消さない。準備点検の印だけは残す
var TRIP_START='2026-12-06';
function dropPreTrip(s,today){
  var st=s.started||{};
  if(today<TRIP_START || Object.keys(st).some(function(d){ return st[d]>=TRIP_START; })) return s;
  return fresh(s.ready?{ready:s.ready}:{});
}
ST=dropPreTrip(ST,ymdNow());
function R(d){return (window.ROUTE&&ROUTE[d])||{};}

/* boss (original guide character: a white serpent commander in shades and a headset) */
var BOSS='<defs><radialGradient id="halo" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#26364F"/><stop offset="1" stop-color="#0E1520" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7FBF8"/><stop offset="1" stop-color="#CADBCF"/></linearGradient>'+
 '<clipPath id="lens"><rect x="88" y="80" width="104" height="26" rx="10"/></clipPath></defs>'+
 '<circle cx="120" cy="120" r="116" fill="url(#halo)"/>'+
 '<ellipse cx="124" cy="214" rx="86" ry="14" fill="#05080D" opacity=".55"/>'+
 '<g class="b-breath">'+
 '<path class="b-tail" d="M58 204 C98 222 168 222 196 198 C214 180 212 160 200 150" stroke="#D6E5DA" stroke-width="28" fill="none" stroke-linecap="round"/>'+
 '<path d="M54 196 C40 160 80 146 120 156 C166 168 196 150 186 118" stroke="url(#skin)" stroke-width="34" fill="none" stroke-linecap="round"/>'+
 '<g class="b-head">'+
 '<ellipse cx="140" cy="94" rx="64" ry="50" fill="url(#skin)"/>'+
 '<path class="b-horn" d="M122 48 l7 -15 l7 15 M146 46 l7 -15 l7 15" stroke="#F0B94A" stroke-width="5" fill="none" stroke-linejoin="round"/>'+
 '<path d="M84 84 C78 54 104 38 134 40" stroke="#141A24" stroke-width="6" fill="none" stroke-linecap="round"/>'+
 '<rect x="72" y="78" width="18" height="30" rx="8" fill="#141A24"/>'+
 '<path d="M80 108 C82 126 94 134 110 134" stroke="#141A24" stroke-width="4" fill="none" stroke-linecap="round"/><circle class="b-led" cx="112" cy="134" r="5" fill="#F0B94A"/>'+
 '<rect x="84" y="76" width="112" height="34" rx="14" fill="#141A24"/>'+
 '<rect x="92" y="81" width="42" height="24" rx="9" fill="#2E3D55"/><rect x="146" y="81" width="42" height="24" rx="9" fill="#2E3D55"/>'+
 '<g clip-path="url(#lens)"><g class="b-eyes" opacity=".45"><ellipse cx="113" cy="94" rx="6" ry="4" fill="#9FD3E8"/><ellipse cx="167" cy="94" rx="6" ry="4" fill="#9FD3E8"/></g></g>'+
 '<g clip-path="url(#lens)"><g transform="skewX(-20)"><rect class="glint" x="150" y="70" width="9" height="46" fill="#fff"/></g></g>'+
 '<path d="M190 84 C200 80 206 74 208 68" stroke="#141A24" stroke-width="3" fill="none" stroke-linecap="round"/>'+
 '<ellipse class="mouth" style="transform-origin:156px 126px" cx="156" cy="126" rx="14" ry="5" fill="#C2452D"/>'+
 '</g></g>';
// gradient/clip ids must be unique per copy (a copy inside a hidden screen breaks the other one)
function boss(p){return BOSS.replace(/id="(\w+)"/g,'id="'+p+'$1"').replace(/url\(#(\w+)\)/g,'url(#'+p+'$1)');}
$('boss').innerHTML=boss('a');
// the drawn commander (bossgl.js); the simple figure stays only where WebGL is not available
// if iOS resets the drawing, the simple figure stands in until it comes back
function bossFallback(on){ if(on){ $('boss').removeAttribute('hidden'); $('bossWrap').hidden=true; } else { $('boss').setAttribute('hidden',''); $('bossWrap').hidden=false; } }
if(window.BossGL && BossGL.init($('bossCv'),$('bossFx'),'boss.png',function(){ bossFallback(true); },function(){ bossFallback(false); })) $('boss').setAttribute('hidden',''); else $('bossWrap').hidden=true;

/* ===================== VOICE =====================
   Every line is pre-recorded with VOICEVOX (voice/*.m4a, listed in voice/index.json:
   {boss:{sentence:file}, enemy:{...}, sfx:{name:file}}).
   The queue holds sentences and sound effects; the sentence on air is the subtitle.
   A sentence with no recording falls back to the phone's own speech engine. */
var voiceOn=true, jaVoice=null, lastLine=null, VOICE={boss:{},enemy:{},sfx:{}};
fetch('voice/index.json').then(function(r){return r.json();}).then(function(j){VOICE=j; saveVoices();}).catch(function(){});
// keep every recording on the phone for places with no signal (stored by the page itself, counted only once stored)
function saveVoices(){
  if(!('caches' in window)) return;
  var files=[]; Object.keys(VOICE).forEach(function(g){ Object.keys(VOICE[g]).forEach(function(k){ var f=VOICE[g][k]; if(files.indexOf(f)<0) files.push(f); }); });
  caches.open('mythops-voice').then(function(c){ return c.keys().then(function(ks){ ks.forEach(function(r){ if(files.indexOf(r.url.split('/voice/')[1])<0) c.delete(r); }); return ks; }); }).then(function(ks){
    var have={}; ks.forEach(function(r){ have[r.url.split('/voice/')[1]]=1; });
    var todo=files.filter(function(f){return !have[f];}), done=files.length-todo.length;
    function show(){ $('offlineStart').textContent=$('offline').textContent=done>=files.length?'オフライン用の声：保存ずみ（'+files.length+'）':'オフライン用の声：保存中 '+done+' / '+files.length; }
    show();
    function worker(){ var f=todo.shift(); if(!f) return Promise.resolve();
      return fetch('voice/'+f).then(function(r){ if(!r.ok) return; return caches.open('mythops-voice').then(function(c){ return c.put('voice/'+f,r); }).then(function(){ done++; show(); }); }).catch(function(){}).then(worker); }
    return Promise.all([worker(),worker(),worker(),worker()]).then(show);
  }).catch(function(){});
}
function pickVoice(){var v=(window.speechSynthesis&&speechSynthesis.getVoices())||[];jaVoice=v.filter(function(x){return /^ja/i.test(x.lang);}).sort(function(a,b){return (b.localService?1:0)-(a.localService?1:0);})[0]||null;}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
// mix with Spotify instead of stopping it (the silent switch then mutes the voice)
try{ if(navigator.audioSession) navigator.audioSession.type='ambient'; }catch(e){}
var player=new Audio(); player.preload='auto';
var queue=[], speaking=false, gen=0, gapTimer=null;
// Recordings are loaded as blobs: iOS Safari will not play audio from the offline cache otherwise.
var clips={}, clipOrder=[];
function clip(f){
  if(clips[f]) return clips[f];
  clipOrder.push(f);
  while(clipOrder.length>8){ var old=clipOrder.shift(); var pr=clips[old]; delete clips[old]; if(pr) pr.then(function(u){ setTimeout(function(){ URL.revokeObjectURL(u); },60000); }).catch(function(){}); }
  return clips[f]=fetch('voice/'+f).then(function(r){ if(!r.ok)throw 0; return r.blob(); }).then(function(b){ return URL.createObjectURL(b); }).catch(function(e){ delete clips[f]; throw e; });
}
function sentences(t){ return (String(t||'').match(/[^。！？]+[。！？]*」?/g)||[]).map(function(s){return s.trim();}).filter(Boolean); }
function reading(s){ READ.forEach(function(r){ s=s.replace(r[0],r[1]); }); return s; }
// how open the commander's mouth is now (0..1): from the loudness of the recording (voice/env.json, 25 steps a second)
var curFile=null, VOICE_ENV={}, playStart=0;
player.addEventListener('playing',function(){ playStart=performance.now(); });
fetch('voice/env.json').then(function(r){return r.json();}).then(function(j){VOICE_ENV=j;}).catch(function(){});
function bossMouth(){
  if(!speaking || !$('bossBox').classList.contains('talking')) return 0;
  var e=curFile&&VOICE_ENV[curFile];
  if(e && !player.paused){
    // 再生位置が取れない端末では、鳴り始めてからの時間で代わりにする
    var pt=player.currentTime>0.05?player.currentTime:(playStart?(performance.now()-playStart)/1000:0), k=Math.floor(pt*25);
    return k<e.length?(+e[k])/9:0;
  }
  return 0.35+0.35*Math.sin(Date.now()/90); // the phone's own voice: no recording to follow
}
function fileOf(it){ return it.pause||it.music?null:it.sfx?VOICE.sfx[it.sfx]:(VOICE[it.who]||{})[it.t]; }
function talking(on){ $('bossBox').classList.toggle('talking',on); }
function fitSub(){
  var box=$('say').parentNode, fs=Math.min(28,Math.max(19,window.innerWidth*0.058));
  box.style.setProperty('--subFs',fs+'px');
  while(fs>15 && $('say').scrollHeight>box.clientHeight-30){ fs-=1; box.style.setProperty('--subFs',fs+'px'); }
}
function stopVoice(){ hushed=false; renderHush(); if(window.enemyScreen){ enemyScreen(false); hideArt(); } $('resumeVoice').hidden=true; ourPause=!player.paused; gen++; clearTimeout(gapTimer); clearTimeout(guard); queue=[]; pending={}; speaking=false; current=null; player.pause(); if(window.speechSynthesis)speechSynthesis.cancel(); talking(false); }
/* A story beat is marked as said only when its last line starts playing, so a beat cut off
   (app closed, day changed) comes back the next time its moment comes. */
var pending={};
function isHeard(k){ return !!ST.heard[k]; }
function once(k,items){
  if(ST.heard[k]||pending[k]) return [];
  if(!items.length){ heard(k); return []; }
  pending[k]=1;
  var last=items.length-1; while(last>0 && !items[last].t) last--;
  items[last]=Object.assign({},items[last],{done:(items[last].done||[]).concat([k])});
  return items;
}
// items: [{t,who}|{sfx}] ; opts.queue: wait for the current talk instead of cutting in
// drop sound effects that would stack up: radio right before an interrupt, or an interrupt while the enemy is already on air
function tidy(items){
  var out=[], who=null;
  items.forEach(function(it,k){
    if(it.sfx){
      var next=items.slice(k+1).filter(function(x){return x.t;})[0];
      if(!it.done && it.sfx==='radio' && items[k+1] && items[k+1].sfx==='enemy') return;
      if(!it.done && it.sfx==='enemy' && who==='enemy' && next && next.who==='enemy') return;
      if(!it.done && it.sfx==='radio' && who==='enemy' && next && next.who==='enemy') return;
      if(out.length && out[out.length-1].sfx===it.sfx && !it.done) return;
    } else if(it.t) who=it.who;
    out.push(it);
  });
  return out;
}
function play(items,opts){
  items=tidy(items);
  if(!items.length) return;
  if(!(opts&&opts.queue)){
    // cutting in: what was waiting is dropped, but the beats being queued now stay marked as on their way
    stopVoice(); items.forEach(function(it){ (it.done||[]).forEach(function(k){ pending[k]=1; }); });
  }
  if(!speaking) musicNote();
  if(!(opts&&opts.noRepeat)) lastLine=(opts&&opts.queue&&speaking&&lastLine)?lastLine.concat(items):items.slice();
  queue=queue.concat(items);
  if(!speaking) nextItem();
}
function lines(text,who){ return sentences(text).map(function(s){return {t:s,who:who||'boss'};}); }
// a line about a place: skipped if the car is already far past it when its turn comes
function at(items,ll,lim){ return items.map(function(it){ return Object.assign({},it,{near:[ll,lim]}); }); }
// the commander's chatter: silent while the commander is gone
function quiet(items){ return items.map(function(it){ return (it.who==='enemy')?it:Object.assign({},it,{quiet:true}); }); }
// a story part: string or {t, ask, ans, wait} (silence after the question so people can answer)
function part(p,who){
  if(typeof p==='string') return lines(p,who);
  // light: said instead of t while it is still light (more than 30 minutes before sunset)
  var n=new Date(), t=(p.snow && ST.snow===day)?p.snow:(p.light && n.getHours()+n.getMinutes()/60<sunHour()-0.5)?p.light:p.t;
  var a=lines(t,who);
  if(p.ask) a=a.concat(lines(p.ask,who),[{pause:p.wait||6}]);
  return a.concat(lines(p.ans,who));
}
function say(text,opts){
  var items=lines(text,opts&&opts.who);
  if(opts&&opts.sfx) items.unshift({sfx:opts.sfx});
  play(items,opts);
}
var guard=null, current=null;
function nextItem(){
  clearTimeout(guard);
  if(hushed){ speaking=false; current=null; talking(false); return; } // 静かにしている間は、話をためておく
  var my=++gen, it=queue.shift();
  curItem=it;
  if(it==null){ speaking=false; current=null; talking(false); setWho('boss'); musicCheck(); return; }
  speaking=true;
  if(it.done) it.done.forEach(function(k){ delete pending[k]; heard(k); });
  if(it.fx==='mute'){ ST.mute=day; save(); if(window.BossGL) BossGL.leave(); return nextItem(); }
  if(it.fx==='unmute'){ ST.mute=null; save(); if(window.BossGL) BossGL.enter(); return nextItem(); }
  if(/^art:/.test(it.fx)){ if(window.showArt) showArt(it.fx.slice(4)); return nextItem(); }
  if(it.fx==='artoff'){ if(window.hideArt) hideArt(); return nextItem(); }
  if(it.fx==='name'){ var g0=gen; openName(function(){ if(g0===gen) nextItem(); }); return; } // the talk waits until the name is written (or 2 minutes)
  if(!it.t && !it.sfx && !it.pause && !it.music) return nextItem();
  if(it.quiet && muted()) return nextItem(); // chatter while the commander is gone is skipped (decided now, not when queued)
  if(it.near && pos && hav(pos,it.near[0])>it.near[1]) return nextItem(); // the place is long passed
  function after(){ if(my!==gen)return; clearTimeout(guard); current=null; talking(false); gapTimer=setTimeout(function(){ if(my===gen) nextItem(); },it.sfx?60:280); }
  function silent(){ talking(false); gapTimer=setTimeout(function(){ if(my===gen) nextItem(); },it.sfx?0:Math.max(1800,it.t.length*170)); }
  // never wait forever: iOS may stop a sound without telling us (calls, other apps, the screen)
  function f0(){ return !it.pause && !it.music && voiceOn && !!fileOf(it); }
  function watch(ms){ clearTimeout(guard); guard=setTimeout(function(){ if(my===gen) after(); },ms); }
  current={my:my, after:after, kind:(f0()?'audio':'other'), watch:watch};
  if(it.pause){ talking(false); gapTimer=setTimeout(function(){ if(my===gen) nextItem(); },voiceOn?it.pause*1000:600); return; }
  if(it.music){ cue(it.music); gapTimer=setTimeout(function(){ if(my===gen) nextItem(); },(it.hold||0)*1000); return; }
  if(!it.sfx){ setWho(it.who); $('say').textContent=it.t; fitSub(); }
  if(!voiceOn) return silent();
  var f=fileOf(it);
  if(f){
    watch(12000); // a slow connection must not hold the talk while the recording loads
    clip(f).then(function(url){
      if(my!==gen) return;
      player.onended=after; player.onerror=after;
      player.onloadedmetadata=function(){ if(my===gen && isFinite(player.duration)) watch(player.duration*1000+2500); };
      watch(it.sfx?5000:6000+it.t.length*300);
      player.src=url; if(!it.sfx) talking(it.who==='boss'); curFile=it.sfx||it.who!=='boss'?null:f;
      player.play().catch(function(e){ if(my!==gen) return; clearTimeout(guard); if(e&&e.name==='NotAllowedError') holdVoice(); else silent(); });
      if(queue[0]&&fileOf(queue[0])) clip(fileOf(queue[0]));
    }).catch(function(){ if(my!==gen) return; if(!it.sfx && window.speechSynthesis) speakTTS(); else silent(); });
  } else if(!it.sfx && window.speechSynthesis) speakTTS();
  else silent();
  function speakTTS(){
    var u=new SpeechSynthesisUtterance(reading(it.t));
    u.lang='ja-JP'; if(jaVoice) u.voice=jaVoice; u.rate=1.02;
    u.onend=u.onerror=after; watch(5000+it.t.length*300); talking(true); speechSynthesis.speak(u);
  }
}
function setWho(w){ var e=w==='enemy'; $('sub').classList.toggle('enemy',e); $('who').textContent=e?ENEMY_NAME:'ヤマタ司令'; $('bossBox').classList.toggle('jammed',e); if(window.enemyScreen) enemyScreen(e); }
window.addEventListener('resize',fitSub);

/* ===================== 静かにする ===================== */
// 話している文の頭で止めて、続きは押すまでためておく（「声 OFF」とちがい、聞き逃さない）
var hushed=false, curItem=null;
function renderHush(){
  var on=typeof running!=='undefined' && running && !$('console').hidden;
  $('hushBtn').hidden=!on||hushed; $('hushResume').hidden=!on||!hushed;
}
function hush(){
  if(hushed) return;
  if(speaking && current && curItem) queue.unshift(curItem);
  ourPause=!player.paused; gen++; clearTimeout(gapTimer); clearTimeout(guard); player.pause(); if(window.speechSynthesis)speechSynthesis.cancel();
  hushed=true; speaking=false; current=null; talking(false); $('resumeVoice').hidden=true; setWho('boss'); if(window.hideArt) hideArt();
  musicCheck(); renderHush();
}
function unhush(){ if(!hushed) return; hushed=false; renderHush(); if(!speaking) nextItem(); }
$('hushBtn').onclick=hush;
$('hushResume').onclick=unhush;
setInterval(renderHush,1000);

/* ===================== WAKE LOCK ===================== */
var wake=null;
function chip(id,text,ok){ $(id).textContent=text; $(id).className='chip '+(ok?'on':'off'); refreshWarn(); }
function refreshWarn(){ var w=['cGps','cWake'].filter(function(id){return $(id).classList.contains('off');}).map(function(id){return $(id).textContent;}); $('warn').hidden=!w.length; $('warn').textContent=w.join('・'); }
function keepAwake(){
  if(!('wakeLock' in navigator)){chip('cWake','画面ON 非対応',false);return;}
  navigator.wakeLock.request('screen').then(function(w){wake=w;chip('cWake','画面ON',true);w.addEventListener('release',function(){chip('cWake','画面ON 切れ',false);});}).catch(function(){chip('cWake','画面ON 不可',false);});
}
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState!=='visible') return;
  if(running) keepAwake();
  // back from another app: the line iOS stopped meanwhile goes on from where it was (a tap, if iOS asks for one)
  if(speaking && current && current.kind==='audio' && player.paused && !player.ended) resumeVoice();
  // the position may have stopped while away (Google Maps, a long tunnel)
  if(running && !demo) gpsCheck(true);
});
/* iOS stops the voice for a call or Siri without telling the page. The line waits (a tap brings it back), so no part of the story is lost */
var ourPause=false;
function holdVoice(){ clearTimeout(guard); talking(false); $('resumeVoice').hidden=false; }
function resumeVoice(){
  player.play().then(function(){ $('resumeVoice').hidden=true; if(current&&current.watch&&isFinite(player.duration)) current.watch((player.duration-player.currentTime)*1000+2500); talking(true); })
    .catch(function(){ holdVoice(); });
}
player.addEventListener('pause',function(){
  if(ourPause||player.ended){ ourPause=false; return; }
  if(speaking && current && current.kind==='audio' && voiceOn) holdVoice();
});
$('resumeVoice').onclick=function(){ resumeVoice(); };

/* ===================== STATE MACHINE ===================== */
var day=0, idx=0, running=false, demo=false;
var pos=null, speed=0, slowSince=null, phase='drive', leftSince=null, talkOn=true;
function D(){return DAYS[day];}
function M(){return D().m[idx];}
function key(i){return day+'-'+i;}
function heard(k){ if(ST.heard[k]) return true; ST.heard[k]=1; save(); return false; }

function setTarget(i,announce){
  idx=Math.max(0,Math.min(D().m.length-1,i)); ST.idx[day]=idx; ST.onsite=null;
  ST.legAt=ST.legAt||{}; if(!ST.legAt[key(idx)]) ST.legAt[key(idx)]=Date.now(); save();
  phase='drive'; slowSince=null; leftSince=null;
  $('onsite').hidden=true; $('doneBtn').hidden=true; $('photoBtn').hidden=true; $('missionBtn').hidden=true;
  $('tName').textContent=M().n;
  $('bgmName').textContent=DRIVE_PLAYLIST.n; $('bgmBtn').href='https://open.spotify.com/playlist/'+DRIVE_PLAYLIST.id;
  renderProgress();
  if(announce) say(LINES.next(M().n));
  updateDist();
}
function fmtDist(m){return m>=1000?{v:(m/1000).toFixed(m>=10000?0:1),u:'km'}:{v:String(Math.round(m/10)*10),u:'m'};}
function updateDist(){
  if(!pos){$('tDist').innerHTML='--<small>km</small>';renderEta();return;}
  var d=hav(pos,M().ll), f=fmtDist(d);
  $('tDist').innerHTML=f.v+'<small>'+f.u+'</small>';
  renderEta();
}
// 予定の時刻（その日の出発 → NAV の所要 → PLAN.stay の滞在を順に足す）と、押し・巻き。
// 走っている間は「着く見込み」、任務地にいる間は「出る予定」を、いまの目標の分だけ出す
var PLAN_START=[[8,30],[8,30],[7,45]], PLAN_EXTRA={'0-0':15}; // 1日目は途中で休憩15分
function planAt(d,i){
  var s=PLAN_START[d]||[8,30], t=new Date(); t.setHours(s[0],s[1],0,0); t=t.getTime();
  for(var j=0;j<=i;j++){ var k=d+'-'+j; t+=(((NAV[k]||{}).min||0)+(PLAN_EXTRA[k]||0))*60000; if(j<i) t+=(PLAN.stay[k]||0)*60000; }
  return {arr:t, dep:t+(PLAN.stay[d+'-'+i]||0)*60000};
}
function gapTxt(ms){ var m=Math.round(ms/60000); return Math.abs(m)<3?'予定どおり':m>0?m+'分押し':(-m)+'分巻き'; }
function renderEta(){
  var e=$('tEta'); if(!e) return;
  if(typeof running==='undefined' || !running){ e.textContent=''; return; }
  var p=planAt(day,idx), now=Date.now(), last=idx===D().m.length-1;
  if(phase==='onsite'){
    if(last || !PLAN.stay[key(idx)]){ e.textContent=''; return; }
    var left=Math.round((p.dep-now)/60000);
    e.textContent=hm(p.dep)+'発の予定・'+(left>=0?'あと'+left+'分':(-left)+'分押し');
  } else {
    var L=NAV[key(idx)]||{}, eta=now+(L.min||0)*60000*legLeft();
    e.textContent=hm(eta)+'着・'+gapTxt(eta-p.arr);
  }
}
setInterval(renderEta,15000);
function tick(){
  if(!pos) return;
  var m=M(), d=hav(pos,m.ll), now=Date.now();
  var apR=Math.max(2500,m.r*5);
  // approach briefing (+ the story planned for this approach)
  if(phase==='drive' && d<apR) play(approachItems(),{queue:true});
  // arrival: inside radius and slow for 12s
  if(phase==='drive' && d<=m.r){
    if(speed<2.5){ if(!slowSince) slowSince=now; if(now-slowSince>12000) arrive(); }
    else slowSince=null;
  } else if(phase==='drive') slowSince=null;
  if(phase==='onsite' && !m.final){
    var nx=D().m[idx+1];
    // already at the next mission (they are close together, e.g. the castle and dinner): this one is done
    if(nx && hav(pos,nx.ll)<=nx.r && hav(pos,m.ll)>m.r){ complete(true); return; }
    // drove away -> done (not where people leave the car for a bus, noAuto)
    // drove away -> done; where people take a bus (noAuto) only once far away at highway speed
    var gone=m.noAuto ? (d>10000 && speed>11) : (d>Math.max(700,m.r*2.2) && speed>4);
    if(gone){ if(!leftSince) leftSince=now; if(now-leftSince>(m.noAuto?180000:45000)){ leftSince=null; complete(true); return; } }
    else leftSince=null;
  }
  // just left the previous mission (about 700 m away): the story may continue on the road
  var cw=ST.carWait;
  if(phase==='drive' && cw && cw.day===day && hav(pos,D().m[cw.i].ll)>700) fireCar(); // drove off without pressing 「車にもどった」
  else if(phase==='drive' && idx>0 && hav(pos,D().m[idx-1].ll)>700) play(departItems(idx-1),{queue:true});
  if(phase==='drive'){ checkPoints(d<apR); legTick(d/1000); }
  updateDist();
}
function approachItems(mustOnly){
  var m=M();
  return once('ap'+day+'-'+idx, legRest(mustOnly).concat([{sfx:'approach'}], replaced('approach',idx)?[]:lines(m.ap), storyItems('approach',idx), m.final?[]:[{music:'approach'}]));
} // 宿・帰り道（その日の最後）に着くときは、緊張の曲にしない
function departItems(i){ return i<0?[]:once('dep'+day+'-'+i, storyItems('depart',i)); }
// roadside guide, cautions, hidden missions and detours along the way
function near(p,r0){ return (p.to==null||p.to===idx) && hav(pos,p.ll)<(p.r||r0); }
function checkPoints(nearTarget){
  var r=R(day);
  (r.caution||[]).forEach(function(p,i){ if(near(p,1500)) play(once('c'+day+'-'+i,at([{sfx:'alert'}].concat(lines(p.t)),p.ll,Math.max((p.r||1500)*3,5000))),{queue:true}); });
  if(muted()) return;
  // near the target these wait in line behind the approach talk
  (r.road||[]).forEach(function(p,i){ if(near(p,1000)) play(once('r'+day+'-'+i,at(quiet([{sfx:'radio'}].concat(lines(p.t))),p.ll,Math.max((p.r||1000)*3,3000))),{queue:true}); });
  (r.hidden||[]).forEach(function(p,i){ if(near(p,800)) play(once('h'+day+'-'+i,at(quiet([{sfx:'alert'}].concat(lines(LINES.hidden+p.t))),p.ll,Math.max((p.r||800)*2,1500))),{queue:true}); });
  if(nearTarget) return;
  (r.detour||[]).forEach(function(p,i){ var k='d'+day+'-'+i; if(near(p,3000) && !isHeard(k) && !pending[k] && hasSlack()) play(once(k,at(quiet([{sfx:'radio'}].concat(lines(LINES.detour+p.t))),p.ll,(p.r||3000)*1.2)),{queue:true}); });
}
// the hour of today's sunset (fx.js works it out from the date), as 16.93 for 16:56
function sunHour(){ return window.sunMinutes?sunMinutes(new Date()).set/60:16.93; }
// ahead of schedule: the rest of today still fits before sunset with time to spare
function hasSlack(){
  var ms=D().m, p=pos, mins=0;
  for(var i=idx;i<ms.length;i++){ if(ST.done[key(i)]) continue; mins+=hav(p,ms[i].ll)*1.4/1000/40*60+(ms[i].final?0:40); p=ms[i].ll; }
  var n=new Date(), sun=new Date(n); sun.setHours(0,(window.sunMinutes?sunMinutes(n).set:1016)-5,0,0);
  return n.getTime()+(mins+45)*60000<sun.getTime();
}
function arrive(){
  if(phase!=='drive') return;
  phase='onsite'; slowSince=null; driveSince=null; ST.onsite={day:day,idx:idx}; ST.at=ST.at||{}; if(!(Date.now()-(ST.at[key(idx)]||0)<12*3600000)) ST.at[key(idx)]=Date.now(); save(); renderEta();
  var m=M(), pose=(POSE[day]||[])[idx];
  $('onsite').hidden=false; $('doneBtn').hidden=false; $('photoBtn').hidden=false; $('missionBtn').hidden=false;
  $('oName').textContent=m.n;
  $('oViv').hidden=!m.viv; $('oViv').textContent=m.viv||'';
  $('oMission').innerHTML='<b>任務</b>　'+escapeHtml(m.ms)+(pose?'<br><b>撮影</b>　'+escapeHtml(pose):'');
  $('doneBtn').textContent=m.final?'本日の作戦 終了':'任務完了';
  if(window.lockOn) lockOn(m.n);
  // whatever the road should have told first (no GPS, or "arrived" pressed early) comes before the arrival
  var os=(m.osSkip && (ST.skipped||{})[m.osSkip[0]])?m.osSkip[1]:m.os;
  var own=replaced('arrive',idx)?[]:lines(os+(m.final?LINES.lastMission:LINES.mission)+m.ms);
  play(departItems(idx-1).concat(approachItems(true), once('ar'+day+'-'+idx,[{sfx:'radio'}].concat(own, storyItems('arrive',idx), pose&&!muted()?lines(LINES.pose+pose):[]))),{queue:true});
}
function complete(auto){
  if(phase!=='onsite') return; // once per mission (a double tap or a second GPS fix does nothing)
  phase='leaving'; leftSince=null; ST.onsite=null;
  $('doneBtn').hidden=true; $('photoBtn').hidden=true; $('missionBtn').hidden=true;
  if(!M().final) ST.undo={day:day,i:idx,carWait:ST.carWait||null}; // 「1つ前にもどす」用（その日の最後はもどさない）
  ST.done[key(idx)]=1; save();
  var st=$('stamp'); st.hidden=false; setTimeout(function(){st.hidden=true;},1500);
  if(window.BossGL){ BossGL.act('bow'); setTimeout(function(){ BossGL.act('wag'); },1900); }
  var done=idx, car=!!M().carBeat, extra=storyItems('after',done).concat(pos||car?[]:departItems(done));
  if(car){ ST.carWait={day:day,i:done}; save(); }
  if(M().final){ phase='end'; renderProgress(); recap(extra); return; }
  var next=idx+1;
  setTimeout(function(){
    if(!running||phase!=='leaving') return;
    play([{sfx:'fanfare'}].concat(lines(auto?LINES.autoDone:LINES.done), once('af'+day+'-'+done,extra), lines(LINES.next(D().m[next].n)), siteCheck(next,true), [{music:'drive'}]),{queue:true});
    setTarget(next,false);
  },300);
}
// closed today, or the car will get there after the last entry (site.js): one line, said once per place
function siteCheck(i,soon){
  var m=D().m[i], info=SITE_INFO[m.n]; if(!info) return [];
  if(siteClosed(m.n,new Date())) return info.closedLine?once('cl'+day+'-'+i,lines(info.closedLine)):[];
  if(!soon||!info.lateLine) return [];
  var L=NAV[day+'-'+i], from=i>0?D().m[i-1].ll:pos;
  var min=L?L.min*1.15:(from?hav(from,m.ll)*1.4/1000/45*60:0);
  return siteLate(m.n,new Date(Date.now()+min*60000))?once('lt'+day+'-'+i,lines(info.lateLine)):[];
}
// a story item can take over the commander's own line at that moment (replace:true)
function replaced(kind,i){ return [SCENE,SECRET,ENEMY].some(function(g){ return (g[day]||[]).some(function(x){ return x[kind]===i && x.replace; }); }); }
// the commander is off the air (mute:true ... unmute:true): no chatter, guides or detours meanwhile
function muted(){ return ST.mute===day; }
// what the story says at a moment: kind 'approach' or 'after', for mission i (each said once)
var skipMode=false; // set while the beats of a skipped mission are gathered: items that need the place (onsite) stay out
function storyItems(kind,i){
  var out=[], themed=false;
  // the enemy's theme plays once, before the first time the enemy actually speaks in this moment
  function theme(x){ if(themed||x.noTheme) return [{sfx:'enemy'}]; themed=true; return [{music:'enemy',hold:7},{sfx:'enemy'}]; }
  [['s',SCENE],['k',SECRET]].forEach(function(g){
    (g[1][day]||[]).forEach(function(x,j){
      if(x[kind]!==i || (skipMode && x.onsite)) return;
      var body=once(g[0]+day+'-'+j,[].concat(x.mute?[{fx:'mute'}]:[], x.unmute?[{fx:'unmute'}]:[], x.art?[{fx:'art:'+x.art}]:[], part(x,x.who), x.art?[{fx:'artoff'}]:[], x.who==='enemy'?[{sfx:'radio'}]:[], x.music?[{music:x.music}]:[], x.name?[{fx:'name'}]:[]));
      if(body.length) out=out.concat(x.who==='enemy'?theme(x):[], body);
    });
  });
  (ENEMY[day]||[]).forEach(function(e,j){
    if(e[kind]!==i || (skipMode && e.onsite)) return;
    var g=[].concat(e.mute?[{fx:'mute'}]:[], e.unmute?[{fx:'unmute'}]:[], lines(e.t,'enemy'),[{sfx:'radio'}],lines(e.reply));
    var prev='boss';
    (e.more||[]).forEach(function(m){
      if(m.who!==prev) g.push({sfx:m.who==='enemy'?'enemy':'radio'});
      g=g.concat(part(m,m.who), m.name?[{fx:'name'}]:[]); prev=m.who;
    });
    if(e.music) g.push({music:e.music});
    var body=once('e'+day+'-'+j,g);
    if(body.length) out=out.concat(theme(e),body);
  });
  if(themed && !(out.length && out[out.length-1].music)) out.push({music:'drive'});
  return out;
}
function renderProgress(){
  // 名前を出すのは、行った所といま案内中の所だけ。まだの所は、数も分からないようにする
  var seen=D().m.map(function(x,i){ return {m:x,i:i,done:!!ST.done[key(i)]&&!(ST.skipped||{})[key(i)]}; }).filter(function(x){ return x.i===idx || reached(day,x.i); });
  function cls(x){ return x.done?'done':(x.i===idx?'cur':''); }
  $('prog').innerHTML=seen.map(function(x){ return '<span class="'+cls(x)+'"></span>'; }).join('');
  $('progLbl').textContent='完了した任務 '+seen.filter(function(x){ return x.done; }).length;
  $('list').innerHTML=seen.map(function(x){ return '<li class="'+cls(x)+'"><span class="d"></span><span>'+escapeHtml(x.m.n)+'</span></li>'; }).join('');
  $('dayLbl').textContent=D().label; $('chapLbl').textContent=D().chap; $('dayLbl').style.color=D().col;
  renderGourmet();
}

/* ===================== 遅れたら、とばせる任務地を提案する ===================== */
// いまから予定どおりに回ると、この先のどれかの締め切りに間に合わないか（予定は site.js の PLAN）
function behind(i){
  var t=Date.now();
  for(var j=i;j<D().m.length;j++){
    var L=NAV[key(j)], by=PLAN.by[key(j)];
    if(L) t+=L.min*1.1*60000*(j===idx?legLeft():1);
    if(by){ var p=by.split(':'), lim=new Date(); lim.setHours(+p[0],+p[1],0,0); if(t>lim.getTime()) return true; }
    t+=(PLAN.stay[key(j)]||0)*60000;
  }
  return false;
}
// いまの区間が、あとどれだけ残っているか（0〜1）。位置がないときは、走り始めてからの時間で見る
function legLeft(){
  var from=idx>0?D().m[idx-1].ll:day>0?DAYS[day-1].m[DAYS[day-1].m.length-1].ll:START_POS[0];
  if(pos) return Math.min(1,hav(pos,M().ll)/Math.max(1,hav(from,M().ll)));
  var L=NAV[key(idx)], t0=(ST.legAt||{})[key(idx)];
  return L&&t0?Math.max(0,1-(Date.now()-t0)/(L.min*60000)):1;
}
var lateKey=null;
function lateCheck(){
  var here=running && phase==='drive' && !$('console').hidden;
  if(!here || lateKey!==key(idx)) $('late').hidden=true;
  if(!here || demo || ymdNow()<TRIP_START || !PLAN.drop[key(idx)] || isHeard('late'+key(idx))) return;
  if(pos && hav(pos,M().ll)<1500) return; // もう着くところなら言わない
  if(!behind(idx)) return;
  heard('late'+key(idx)); lateKey=key(idx); $('late').hidden=false;
  play([{sfx:'alert'}].concat(lines(LINES.lateAsk)),{queue:true});
}
setInterval(lateCheck,5000);
$('lateSkip').onclick=function(){ $('late').hidden=true; $('skip').onclick(); };
$('lateGo').onclick=function(){ $('late').hidden=true; };

/* ===================== DAY END: RECAP / ENDING ===================== */
function recapText(d){
  return photoCount(d).then(function(np){
    var ms=DAYS[d].m, sk=ST.skipped||{}, n=ms.filter(function(x,i){return ST.done[d+'-'+i]&&!sk[d+'-'+i];}).length;
    var km=Math.max(10,Math.min(600,Math.round((ST.km[d]||0)/10000)*10)), r=RECAP[d]||{};
    return LINES.recapHead+LINES.recapKm(km)+LINES.recapDone(Math.min(n,12))+LINES.recapPhoto(np)+(n>=ms.length?LINES.praiseAll:LINES.praise)+[].concat(r.secret||[]).join('')+(r.next||'');
  });
}
// the night's report as items; with RECAP[d].art the picture is up while the secret part is told
function recapItems(d,t){
  var r=RECAP[d]||{}, sec=[].concat(r.secret||[]).join('');
  if(!r.art || !sec || t.indexOf(sec)<0) return lines(t);
  var i=t.indexOf(sec);
  return lines(t.slice(0,i)).concat([{fx:'art:'+r.art}], lines(sec), [{fx:'artoff'}], lines(t.slice(i+sec.length)));
}
// the night's report: right away, or (a day that ends at a restaurant) with a button at the inn
function showRecapBtn(){ if(isHeard('recap'+day)) return; $('doneBtn').hidden=false; $('doneBtn').textContent='今夜の報告を聞く'; }
function recap(extra,atInn){
  recapText(day).then(function(t){
    if(!atInn && D().m[D().m.length-1].dinner){
      play([{sfx:'fanfare'}].concat(once('af'+day+'-'+idx,extra), isHeard('recap'+day)?[]:lines(LINES.recapLater)),{queue:true});
      showRecapBtn(); return;
    }
    play([{sfx:'fanfare'}].concat(once('af'+day+'-'+idx,extra), once('recap'+day,recapItems(day,t))),{queue:true});
    if(day===DAYS.length-1) setTimeout(function(){ $('endBtn').hidden=false; $('doneBtn').hidden=false; $('doneBtn').textContent='エンディングを見る'; endReady=true; },500);
  });
}

/* ===================== GPS ===================== */
var watchId=null, lastFix=null, driveSince=null, stopSince=null;
function onFix(p){
  var c=[p.coords.latitude,p.coords.longitude], t=p.timestamp||Date.now(), acc=p.coords.accuracy||0;
  var sp=p.coords.speed;
  if(sp!=null && sp<0) sp=null;
  if((sp==null||isNaN(sp)) && lastFix){var dt=(t-lastFix.t)/1000; sp=dt>0?hav(lastFix.c,c)/dt:0;}
  if(lastFix && acc<60){ var seg=hav(lastFix.c,c); if(seg<3000){ ST.km[day]=(ST.km[day]||0)+seg; } }
  chip('cGps','GPS ±'+Math.round(acc)+'m',acc<=200);
  $('geoInfo').textContent='位置情報：精度 約'+Math.round(acc)+'m・速度 '+Math.round((sp||0)*3.6)+'km/h';
  if(acc>200) return; // a rough fix (just started, tunnel) would set off stories in the wrong place
  speed=sp||0; pos=c; lastFix={c:c,t:t};
  trackDriving(t);
  tick();
}
function onGeoErr(e){ chip('cGps','GPS 不可',false); if(e.code===1 && !onGeoErr.told){ onGeoErr.told=1; say(LINES.noGeo,{queue:true}); } }
function startGps(){
  if(!('geolocation' in navigator)){onGeoErr({code:0});return;}
  if(watchId!=null) navigator.geolocation.clearWatch(watchId);
  watchId=navigator.geolocation.watchPosition(onFix,onGeoErr,{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
  gpsStarted=Date.now();
}
// iOS may stop sending positions without an error (after Google Maps, in a long tunnel): start again when they stop coming
var gpsStarted=0;
function gpsCheck(now){
  if(!running||demo||watchId==null) return;
  var t=lastFix?lastFix.t:gpsStarted;
  if(Date.now()-t>(now?20000:90000) && Date.now()-gpsStarted>20000) startGps();
}
setInterval(function(){ gpsCheck(false); },30000);
// the last stop of the day (the inn, dinner, home) is done by itself 30 minutes after arriving, in case its button is forgotten
setInterval(function(){
  if(running && phase==='onsite' && M().final && ST.at && Date.now()-(ST.at[key(idx)]||Date.now())>30*60000) complete(true);
},60000);
// continuous driving time (a stop of 10 minutes resets it)
function trackDriving(t){
  if(speed>5){ stopSince=null; if(!driveSince) driveSince=t;
    // at most twice a day, never while the commander is gone or on the last leg home (the story has its own rest call)
    if(t-driveSince>90*60000){ driveSince=t; var n=ST.talk['long'+day]||0;
      if(n<2 && !muted() && !(day===DAYS.length-1 && M().final)){ ST.talk['long'+day]=n+1; save(); play(once('long'+day+'-'+n,[{sfx:'radio'}].concat(lines(timeLine('longDrive')))),{queue:true}); } } }
  else { if(!stopSince) stopSince=t; if(t-stopSince>10*60000) driveSince=null; }
}

/* ===================== DEMO ===================== */
// demo pace (the full-trip simulation in tools/sim.js slows it to real driving)
var demoTimer=null, demoPause=0, demoStep=700, demoStay=4;
function startDemo(){
  pos=(day===0?START_POS[0]:DAYS[day-1].m[DAYS[day-1].m.length-1].ll).slice();
  $('cMode').hidden=false; chip('cGps','デモ走行',true);
  demoTimer=setInterval(function(){
    if(phase==='onsite'){ speed=0.8; if(!speaking) demoPause+=1; if(demoPause>demoStay){demoPause=0; complete(false);} tick(); return; }
    if(phase==='end'){ speed=0; return; }
    var tgt=M().ll, d=hav(pos,tgt);
    var step=Math.min(d, demoStep); // fast-forward
    if(d<M().r*0.5){ speed=0.5; tick(); return; }
    if(demoStep>100 && speaking && d<Math.max(2500,M().r*5)+800){ tick(); return; } // let the story play before arriving
    var f=step/d; pos=[pos[0]+(tgt[0]-pos[0])*f,pos[1]+(tgt[1]-pos[1])*f]; speed=Math.max(15,demoStep);
    ST.km[day]=(ST.km[day]||0)+step;
    $('geoInfo').textContent='デモ走行中（実際の位置は使っていません）';
    tick();
  },1000);
}

/* ===================== TALK: myths, trivia, time & weather ===================== */
var clockTimer=null, weatherTimer=null, leg=null;
/* Talk on the road is placed by distance: each leg (to the next mission) gets its talk
   (LEGTALK, plot.js) spread over "km left" points; spare points get myths and trivia. */
function legPlan(dKm){
  // the leg's length is fixed when it starts, so reopening the app keeps the same talk points
  var lk='leg'+day+'-'+idx; ST.talk[lk]=ST.talk[lk]||Math.round(dKm*10)/10; save(); dKm=ST.talk[lk];
  var items=((window.LEGTALK||[])[day]||[])[idx]||[], apKm=Math.max(2500,M().r*5)/1000;
  var top=dKm-1.5, bottom=apKm+1, want=Math.max(items.length,Math.floor((dKm*1.35-6)/8));
  // a leg whose talk is placed by km (the story's own timing) gets no filler after it
  var list=items.slice(); if(!items.some(function(x){return x.km!=null;})) while(list.length<want) list.push({filler:true});
  var n=list.length, step=n?Math.max(0,top-bottom)/n:0;
  return {key:day+'-'+idx, list:list, at:list.map(function(x,k){ return x.km!=null?x.km:top-step*k; })};
}
function legKey(k){ return 'L'+day+'-'+idx+'-'+k; }
function legNext(list){ for(var k=0;k<list.length;k++){ if(!isHeard(legKey(k))) return pending[legKey(k)]?-1:k; } return list.length; }
// what is left of this leg's own talk when the approach begins or on arrival (fillers are dropped)
function legRest(mustOnly){
  var list=(leg&&leg.key===day+'-'+idx)?leg.list:(((window.LEGTALK||[])[day]||[])[idx]||[]), out=[];
  list.forEach(function(x,k){
    if(isHeard(legKey(k))||pending[legKey(k)]) return;
    // the enemy's lines carry the plot; the rest is road talk
    if(x.filler||((mustOnly||!talkOn) && x.who!=='enemy' && !x.must)){ heard(legKey(k)); return; }
    out=out.concat(once(legKey(k),quiet([{sfx:x.who==='enemy'?'enemy':'radio'}].concat(part(x,x.who)))));
  });
  return out;
}
function legTick(dKm){
  if(!leg||leg.key!==day+'-'+idx){ leg=legPlan(dKm); }
  if(!talkOn||speaking) return;
  var k=legNext(leg.list);
  if(k<0 || k>=leg.list.length || dKm>leg.at[k]) return;
  var x=leg.list[k];
  if(muted() && x.who!=='enemy') return; // while the commander is gone, only the enemy talks
  var pre=[], hh=new Date().getHours()+new Date().getMinutes()/60;
  if(day===DAYS.length-1 && M().final && x===(((window.LEGTALK||[])[day]||[])[idx]||[]).slice(-1)[0] && hh>=sunHour()) pre=once('sunset'+day+'-',[{sfx:'radio'}].concat(lines(timeLine('sunset'))));
  if(!x.filler) return play(pre.concat(once(legKey(k),quiet([{sfx:x.who==='enemy'?'enemy':'radio'}].concat(part(x,x.who))))),{queue:true});
  var f=ST.talk['f'+day]||(ST.talk['f'+day]={myth:0,triv:0,used:[]}), myth=MYTH[day]||[], triv=R(day).trivia||D().talk||[], items=[];
  f.used=f.used||[];
  // 場所に結びついた豆知識（to）は、その場所へ向かい始めてから。先の行き先の名前を、先に言わない
  var ti=-1; triv.forEach(function(x,j){ if(ti<0 && f.used.indexOf(j)<0 && (typeof x==='string'||x.to==null||x.to<=idx)) ti=j; });
  if(f.myth<myth.length && (f.myth<=f.used.length || ti<0)) items=[{sfx:'radio'}].concat(part(myth[f.myth++]));
  else if(ti>=0){ f.used.push(ti); items=[{sfx:'radio'}].concat(lines(triv[ti].t||triv[ti])); }
  save();
  play(once(legKey(k),quiet(items)),{queue:true});
}
// no position at all (location refused): the road talk goes by time instead, from Google's driving time
setInterval(function(){
  if(!running||demo||pos||phase!=='drive'||!ST.legAt) return;
  var L=NAV[day+'-'+idx], t0=ST.legAt[key(idx)]; if(!L||!t0) return;
  var from=idx>0?D().m[idx-1].ll:day>0?DAYS[day-1].m[DAYS[day-1].m.length-1].ll:START_POS[0];
  var f=Math.min(1,(Date.now()-t0)/(L.min*60000));
  legTick(hav(from,M().ll)/1000*(1-f));
},15000);
function startClock(){
  clearInterval(clockTimer);
  function check(){
    if(phase==='end') return;
    var n=new Date(), h=n.getHours()+n.getMinutes()/60;
    if(muted()) return;
    var lunched=D().m.some(function(m,i){ return m.lunch && ST.done[key(i)]; });
    if(h>=12 && h<12.5 && phase==='drive' && !lunched && !M().lunch) play(once('noon'+day+'-',quiet([{sfx:'radio'}].concat(lines(timeLine('noon'))))),{queue:true});
    var home=(window.LEGTALK&&LEGTALK[DAYS.length-1]&&LEGTALK[DAYS.length-1][DAYS[DAYS.length-1].m.length-1])||[];
    var rollCalled=day===DAYS.length-1 && home.length && isHeard('L'+day+'-'+(DAYS[day].m.length-1)+'-'+(home.length-1));
    if(h>=sunHour() && h<sunHour()+1.1 && !rollCalled) play(once('sunset'+day+'-',[{sfx:'radio'}].concat(lines(timeLine('sunset')))),{queue:true});
  }
  check(); clockTimer=setInterval(check,60000);
  clearInterval(weatherTimer); weather(); weatherTimer=setInterval(weather,30*60000);
}
function weather(){
  if(!pos||demo) return;
  fetch('https://api.open-meteo.com/v1/forecast?latitude='+pos[0].toFixed(3)+'&longitude='+pos[1].toFixed(3)+'&current=temperature_2m,weather_code')
    .then(function(r){return r.json();}).then(function(j){
      var c=j.current||{}, w=c.weather_code, t=c.temperature_2m;
      var k=(w>=71&&w<=77)||w===85||w===86?'snow':(w>=51&&w<=67)||(w>=80&&w<=82)?'rain':(t!=null&&t<=0)?'freeze':(w<=1&&new Date().getHours()<11)?'clear':null;
      if(k) play(once('w'+day+'-'+k,[{sfx:'radio'}].concat(lines(timeLine(k)))),{queue:true});
    }).catch(function(){});
}

/* ===================== PHOTOS & REPORT ===================== */
var dbp=null;
function db(){ return dbp||(dbp=new Promise(function(ok,ng){ var r=indexedDB.open('mythops',1); r.onupgradeneeded=function(){ r.result.createObjectStore('photos',{keyPath:'id',autoIncrement:true}); }; r.onsuccess=function(){ok(r.result);}; r.onerror=function(){ng(r.error);}; })); }
function allPhotos(){ return db().then(function(d){ return new Promise(function(ok){ var q=d.transaction('photos').objectStore('photos').getAll(); q.onsuccess=function(){ok(q.result||[]);}; q.onerror=function(){ok([]);}; }); }).catch(function(){return [];}); }
function photoCount(d){ return allPhotos().then(function(a){ return a.filter(function(p){return p.day===d;}).length; }); }
function addPhoto(file,to){
  to=to||{day:day,i:idx,name:M().n,time:Date.now()};
  // shrink to 1600px so the report stays light
  return new Promise(function(ok){
    var img=new Image(), url=URL.createObjectURL(file);
    img.onload=function(){ var s=Math.min(1,1600/Math.max(img.width,img.height)), c=document.createElement('canvas'); c.width=Math.round(img.width*s); c.height=Math.round(img.height*s); c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); c.toBlob(ok,'image/jpeg',0.85); };
    img.onerror=function(){ ok(file); };
    img.src=url;
  }).then(function(blob){ return db().then(function(d){ return new Promise(function(ok){ var tx=d.transaction('photos','readwrite'); tx.objectStore('photos').add({day:to.day,i:to.i,name:to.name,time:to.time,blob:blob,imp:to.imp||0}); tx.oncomplete=ok; tx.onerror=ok; }); }); });
}
$('photoBtn').onclick=function(){ $('photoIn').click(); };
// photos from the other phone (AirDrop etc.): each goes to the mission where it was taken
// (by the photo's own place, else by its time between arrivals; else the mission now)
$('importBtn').onclick=function(){ $('importIn').click(); };
$('importIn').onchange=function(){
  var fs=[].slice.call(this.files||[]); this.value=''; if(!fs.length) return;
  var count={}, st=$('importState'); st.textContent='取りこみ中… 0 / '+fs.length;
  fs.reduce(function(p,f,k){ return p.then(function(){
    return exifInfo(f).then(function(x){ var to=photoMission(x,f); to.imp=1; count[to.name]=(count[to.name]||0)+1; st.textContent='取りこみ中… '+(k+1)+' / '+fs.length; return demoMode?null:addPhoto(f,to); });
  }); },Promise.resolve()).then(function(){
    st.textContent=fs.length+'枚を取りこみました（'+Object.keys(count).map(function(n){ return n+' '+count[n]; }).join('、')+'）'; openReport();
  });
};
function photoMission(x,f){
  var best=null;
  if(x.ll) DAYS.forEach(function(d,di){ d.m.forEach(function(m,i){ if(!reached(di,i)) return; var h=hav(x.ll,m.ll); if(h<Math.max(1500,m.r*3)&&(!best||h<best.h)) best={h:h,day:di,i:i,name:m.n}; }); });
  var t=x.time||0;
  if(!best && t && ST.at){ var ks=Object.keys(ST.at).filter(function(k){ return ST.at[k]<=t; }).sort(function(a,b){ return ST.at[b]-ST.at[a]; });
    if(ks.length){ var p=ks[0].split('-'), di=+p[0], i=+p[1]; best={day:di,i:i,name:DAYS[di].m[i].n}; } }
  if(!best) best={day:-1,i:-1,name:'未分類'};
  best.time=t||Date.now(); return best;
}
// DateTimeOriginal and GPS from a JPEG's EXIF (iPhone keeps them when a photo is shared as a file)
function exifInfo(f){
  return f.slice(0,131072).arrayBuffer().then(function(buf){
    var v=new DataView(buf), out={};
    if(v.getUint16(0)!==0xFFD8) return out;
    var o=2;
    while(o<v.byteLength-4){
      var mk=v.getUint16(o), len=v.getUint16(o+2);
      if(mk===0xFFE1 && v.getUint32(o+4)===0x45786966){ readTiff(v,o+10,out); break; }
      o+=2+len;
    }
    return out;
  }).catch(function(){ return {}; });
}
function readTiff(v,t,out){
  var le=v.getUint16(t)===0x4949;
  function u16(p){ return v.getUint16(p,le); } function u32(p){ return v.getUint32(p,le); }
  function ifd(p){ var n=u16(t+p), e={}; for(var k=0;k<n;k++){ var q=t+p+2+k*12; e[u16(q)]={type:u16(q+2),count:u32(q+4),at:q+8}; } return e; }
  function str(x){ var p=x.count>4?t+u32(x.at):x.at, s=''; for(var k=0;k<x.count-1;k++) s+=String.fromCharCode(v.getUint8(p+k)); return s; }
  function rats(x){ var p=t+u32(x.at), a=[]; for(var k=0;k<x.count;k++) a.push(u32(p+k*8)/u32(p+k*8+4)); return a; }
  var i0=ifd(u32(t+4));
  if(i0[0x8769]){ var ex=ifd(u32(i0[0x8769].at)), d=ex[0x9003];
    if(d){ var m=str(d).match(/(\d+):(\d+):(\d+) (\d+):(\d+):(\d+)/); if(m) out.time=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6]).getTime(); } }
  if(i0[0x8825]){ var g=ifd(u32(i0[0x8825].at));
    if(g[2]&&g[4]){ var la=rats(g[2]), lo=rats(g[4]); out.ll=[la[0]+la[1]/60+la[2]/3600, lo[0]+lo[1]/60+lo[2]/3600];
      if(g[1]&&str(g[1])==='S') out.ll[0]=-out.ll[0]; if(g[3]&&str(g[3])==='W') out.ll[1]=-out.ll[1]; } }
}
$('photoIn').onchange=function(){ var f=this.files&&this.files[0]; this.value=''; if(!f) return; (demoMode?Promise.resolve():addPhoto(f)).then(function(){ reply(PHOTO_REPLY,window.PHOTO_REPLY_ENEMY,'photo'); }); };

// 報告書に出すのは、行った所だけ（着いた・完了した・写真がある）。まだの所ととばした所は、名前も出さない
function reached(d,i){ var k=d+'-'+i; return !!((ST.at||{})[k] || (ST.done[k] && !(ST.skipped||{})[k])); }
// 記録のある日と任務地。報告書の画面・画像・印刷は、どれもここから作る
function reportDays(ps){
  return DAYS.map(function(d,di){
    var items=d.m.map(function(m,i){
      var k=di+'-'+i;
      return {m:m, mine:ps.filter(function(p){ return p.day===di&&p.i===i; }), here:reached(di,i), sk:!!(ST.skipped||{})[k], done:!!ST.done[k]};
    }).filter(function(x){ return x.here || x.mine.length; });
    return {d:d, items:items};
  }).filter(function(x){ return x.items.length; });
}
var reportUrls=[];
function freeUrls(a){ a.forEach(function(u){ URL.revokeObjectURL(u); }); a.length=0; }
function photoUrl(a,b){ var u=URL.createObjectURL(b); a.push(u); return u; }
function openReport(){
  allPhotos().then(function(ps){
    freeUrls(reportUrls);
    var html=reportDays(ps).map(function(r){
      var items=r.items.map(function(x){
        return '<li class="'+(x.done&&!x.sk?'done':'')+'"><span class="mk">'+(x.sk?'とばし':x.done?'完了':'—')+'</span><span class="nm">'+escapeHtml(x.m.n)+'</span>'+
          (x.mine.length?'<span class="ph">'+x.mine.map(function(p){return '<img alt="" src="'+photoUrl(reportUrls,p.blob)+'">';}).join('')+'</span>':'')+'</li>';
      }).join('');
      return '<section><h3>'+escapeHtml(r.d.label)+'　'+escapeHtml(r.d.chap)+'</h3><ul>'+items+'</ul></section>';
    }).join('');
    var un=ps.filter(function(p){ return p.day<0; });
    if(un.length) html+='<section><h3>未分類（撮った場所と時刻が分からなかった写真）</h3><ul><li><span class="mk"></span><span class="ph">'+un.map(function(p){return '<img alt="" src="'+photoUrl(reportUrls,p.blob)+'">';}).join('')+'</span></li></ul></section>';
    var none=!html;
    $('reportSave').hidden=$('reportPrint').hidden=none;
    $('reportBody').innerHTML=html||'<p class="small">まだ記録はありません。</p>'; $('report').hidden=false; if(!none) prepareReport(); preparePhotos(ps); prepareRecord(ps);
  });
}
// このアプリで撮った写真を、iPhone の写真に残す（取りこんだ写真は、もともと写真にあるので除く）。
// 一度に渡しすぎないよう20枚ずつ。ファイルは先に作っておき、押したときにすぐ共有する
var photoBatches=[], photoAt=0;
function photoLabel(){
  var b=$('photoSave'), n=photoBatches.reduce(function(a,x){ return a+x.length; },0), from=photoAt*20+1;
  b.hidden=!n;
  if(n) b.textContent=photoAt>=photoBatches.length?n+'枚を渡しました（もう一度）':'撮った写真をまとめて保存（'+(n>20?from+'〜'+(from+photoBatches[photoAt].length-1)+'枚目／':'')+n+'枚）';
}
function preparePhotos(ps){
  var own=ps.filter(function(p){ return !p.imp; }), files=own.map(function(p,k){ return new File([p.blob],'shinwa-'+('00'+(k+1)).slice(-3)+'.jpg',{type:'image/jpeg'}); });
  photoBatches=[]; for(var i=0;i<files.length;i+=20) photoBatches.push(files.slice(i,i+20));
  photoAt=0; photoLabel();
}
// 旅の記録をまるごと1つのファイルに（記録ページで取りこむ）。iOS は押した直後でないと共有できないので、報告書を開いたときに作っておく
var recFile=null;
function blobUrl(b){ return new Promise(function(ok){ var r=new FileReader(); r.onload=function(){ ok(r.result); }; r.onerror=function(){ ok(null); }; r.readAsDataURL(b); }); }
function prepareRecord(ps){
  recFile=null; var b=$('recSave'); b.hidden=!ps.length&&!Object.keys(ST.at||{}).length; $('recState').hidden=b.hidden; if(b.hidden) return;
  b.disabled=true; b.textContent='記録をまとめています…';
  Promise.all(ps.map(function(p){ return blobUrl(p.blob).then(function(u){ return {day:p.day,i:p.i,time:p.time,imp:p.imp||0,data:u}; }); })).then(function(list){
    var rec={app:'shinwa-sakusen',v:1,made:Date.now(),bossName:ST.bossName||'',at:ST.at||{},done:ST.done||{},skipped:ST.skipped||{},km:ST.km||{},
      photos:list.filter(function(x){ return x.data; })};
    recFile=new File([JSON.stringify(rec)],'神話の国-記録.json',{type:'application/json'});
    b.disabled=false; b.textContent='旅の記録をまるごと書き出す（写真'+rec.photos.length+'枚）';
  });
}
$('recSave').onclick=function(){
  if(!recFile) return; var b=this;
  if(navigator.canShare&&navigator.canShare({files:[recFile]})) navigator.share({files:[recFile],title:'神話の国の記録'}).catch(function(e){ if(e&&e.name!=='AbortError') b.textContent='もう一度押してください'; });
  else { var a=document.createElement('a'); a.href=URL.createObjectURL(recFile); a.download=recFile.name; a.click(); }
};
$('photoSave').onclick=function(){
  if(photoAt>=photoBatches.length) photoAt=0;
  var batch=photoBatches[photoAt], b=this; if(!batch) return;
  function next(){ photoAt++; photoLabel(); }
  if(navigator.canShare&&navigator.canShare({files:batch})) navigator.share({files:batch}).then(next,function(e){ if(e&&e.name!=='AbortError') b.textContent='もう一度押してください'; });
  else { batch.forEach(function(f){ var a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; a.click(); }); next(); }
};
// one tall image per trip: title, then every visited mission with its first photo
function reportImage(){
  return allPhotos().then(function(ps){
    var W=1080, rows=[];
    reportDays(ps).forEach(function(r){ rows.push({h:r.d}); r.items.forEach(function(x){ rows.push({m:x.m,p:x.mine[0],done:x.done&&!x.sk}); }); });
    return Promise.all(rows.map(function(r){ return r.p?new Promise(function(ok){ var im=new Image(); var u=URL.createObjectURL(r.p.blob); im.onload=function(){r.img=im;ok();setTimeout(function(){URL.revokeObjectURL(u);},5000);}; im.onerror=ok; im.src=u; }):null; })).then(function(){
      var H=260+rows.reduce(function(a,r){return a+(r.h?110:(r.img?560:90));},0)+120, c=document.createElement('canvas'); c.width=W; c.height=H;
      var g=c.getContext('2d'); g.fillStyle='#0E1520'; g.fillRect(0,0,W,H);
      g.fillStyle='#F0B94A'; g.font='900 34px sans-serif'; g.fillText('極秘　作戦報告書',60,100);
      g.fillStyle='#F1F3F6'; g.font='900 64px sans-serif'; g.fillText('作戦名：神話の国',60,190);
      var y=260;
      rows.forEach(function(r){
        if(r.h){ g.fillStyle='#A9B4C4'; g.font='900 34px sans-serif'; g.fillText(r.h.label+'　'+r.h.chap,60,y+60); y+=110; return; }
        g.fillStyle=r.done?'#7FC97A':'#A9B4C4'; g.font='900 36px sans-serif'; g.fillText((r.done?'■ ':'□ ')+r.m.n,60,y+50); y+=80;
        if(r.img){ var s=Math.min(960/r.img.width,460/r.img.height), w=r.img.width*s, h=r.img.height*s; g.drawImage(r.img,60,y,w,h); y+=480; }
        else y+=10;
      });
      g.fillStyle='#A9B4C4'; g.font='700 28px sans-serif'; var sg=ST.bossName?'司令 '+ST.bossName+'　承認':'ヤマタ司令　承認'; g.textAlign='right'; g.fillText(sg,W-60,H-60); g.textAlign='left';
      return new Promise(function(ok){ c.toBlob(ok,'image/jpeg',0.88); });
    });
  });
}
// the image is made when the report opens, so sharing happens right on the tap (iOS refuses a share that comes seconds later)
var reportBlob=null;
function prepareReport(){ reportBlob=null; $('reportSave').disabled=true; $('reportSave').textContent='画像を作っています…'; reportImage().then(function(b){ reportBlob=b; $('reportSave').disabled=!b; $('reportSave').textContent='画像にして保存・共有'; }); }
$('reportSave').onclick=function(){
  if(!reportBlob) return;
  var f=new File([reportBlob],'作戦報告書.jpg',{type:'image/jpeg'}), b=this;
  if(navigator.canShare&&navigator.canShare({files:[f]})) navigator.share({files:[f],title:'作戦報告書'}).catch(function(e){ if(e&&e.name!=='AbortError') b.textContent='もう一度押してください'; });
  else { var a=document.createElement('a'); a.href=URL.createObjectURL(reportBlob); a.download='作戦報告書.jpg'; a.click(); }
};
$('reportBtn').onclick=openReport;
// a printable report (iPhone: print → save as PDF)
$('reportPrint').onclick=function(){
  allPhotos().then(function(ps){
    var urls=[], km=0; Object.keys(ST.km).forEach(function(d){ km+=ST.km[d]||0; });
    $('printArea').innerHTML='<h1>作戦報告書　作戦名：神話の国</h1><div class="meta">別班 島根作戦　走行 約'+Math.round(km/1000)+'km　写真 '+ps.length+'枚</div>'+
      reportDays(ps).map(function(r){
        return '<h2>'+escapeHtml(r.d.label)+'　'+escapeHtml(r.d.chap)+'</h2>'+r.items.map(function(x){
          return '<div class="m"><b>'+escapeHtml(x.m.n)+'</b><span>'+(x.sk?'とばし':x.done?'任務完了':'')+'</span>'+
            (x.mine.length?'<div class="ph">'+x.mine.map(function(p){ return '<img alt="" src="'+photoUrl(urls,p.blob)+'">'; }).join('')+'</div>':'')+'</div>';
        }).join('');
      }).join('')+(function(){ var un=ps.filter(function(p){ return p.day<0; }); return un.length?'<h2>未分類</h2><div class="m"><div class="ph">'+un.map(function(p){ return '<img alt="" src="'+photoUrl(urls,p.blob)+'">'; }).join('')+'</div></div>':''; })();
    // print once the photos are drawn
    Promise.all([].slice.call($('printArea').querySelectorAll('img')).map(function(im){ return im.decode?im.decode().catch(function(){}):null; }))
      .then(function(){ window.print(); setTimeout(function(){ freeUrls(urls); $('printArea').innerHTML=''; },60000); });
  });
};
$('navMenu').onclick=function(){ $('menu').hidden=true; openNav(day,idx); };
$('navAlt').onclick=function(){ $('menu').hidden=true; ST.snow=day; save(); openNav(day,idx,true); };
$('navBtn').onclick=function(e){ e.preventDefault(); openNav(day,idx); };
$('filmNav').onclick=function(e){ e.preventDefault(); openNav(day,idx); };
$('filmBtn').onclick=function(){ $('menu').hidden=true; replayFilm(); };
$('filmClose').onclick=function(){ closeFilm(); };
$('reportClose').onclick=function(){ $('report').hidden=true; freeUrls(reportUrls); };

var endReady=false, endTimer=null;
function openEnding(){
  allPhotos().then(function(ps){
    $('ending').hidden=false; $('menu').hidden=true;
    var i=0, show=function(){
      var nm=ST.bossName?'　司令 '+ST.bossName:'';
      if(!ps.length){ $('endCap').textContent='作戦名：神話の国　完'+nm; return; }
      var p=ps[i%ps.length]; $('endImg').style.opacity=0;
      setTimeout(function(){ var old=$('endImg').src; $('endImg').src=URL.createObjectURL(p.blob); if(old&&old.indexOf('blob:')===0) URL.revokeObjectURL(old); $('endImg').style.opacity=1; $('endCap').textContent=p.name+nm; },600);
      i++;
    };
    show(); clearInterval(endTimer); endTimer=setInterval(show,4500); if(window.endingFilm) endingFilm();
    stopVoice(); play([{sfx:'fanfare'}].concat(lines(ENDING),[{pause:3},{sfx:'enemy'}],lines(ENDING_EXTRA.t,'enemy'),[{sfx:'radio'}],lines(ENDING_EXTRA.reply),[{music:'ending'}]));
  });
}
$('endBtn').onclick=openEnding;
/* the commander's name, typed by the passenger (the recorded voice never says it) */
var nameDone=null, nameTimer=null;
function openName(cb){ nameDone=cb||null; clearTimeout(nameTimer); nameTimer=setTimeout(closeName,120000); $('nameIn').value=ST.bossName||''; $('nameBox').hidden=false; }
function closeName(){ clearTimeout(nameTimer); $('nameBox').hidden=true; var f=nameDone; nameDone=null; if(f) f(); }
$('nameOk').onclick=function(){ var v=$('nameIn').value.trim(); if(v){ ST.bossName=v; save(); } closeName(); };
/* the beat that should play in the stopped car (carBeat): the passenger presses this before the engine starts */
function carCheck(){ var w=ST.carWait; $('carBtn').hidden=!(running && w && w.day===day && !isHeard('dep'+w.day+'-'+w.i)); }
var afterCar=null; // what a skip right after a carBeat site had to say: it waits for the climax (the commander is still away until then)
function fireCar(){ var w=ST.carWait; $('carBtn').hidden=true; if(!w) return; ST.carWait=null; save(); play(departItems(w.i),{queue:true}); if(afterCar){ var a=afterCar; afterCar=null; play(a,{queue:true}); } }
$('carBtn').onclick=function(){ fireCar(); unhush(); };
setInterval(carCheck,2000);
$('endClose').onclick=function(){ clearInterval(endTimer); $('ending').hidden=true; var v=$('endV'); v.pause(); if(v.src){ URL.revokeObjectURL(v.src); v.removeAttribute('src'); } v.hidden=true; };

/* ===================== GOURMET ===================== */
function renderGourmet(){
  // to: その任務地へ向かい始めたら出す（先の店の名前を、まとめて見せない）
  var g=(R(day).gourmet||[]).map(function(x,i){ return {x:x,k:day+'-'+i}; }).filter(function(o){ return (o.x.to||0)<=idx || ST.gourmet[o.k]; });
  $('gourmetCard').hidden=!g.length;
  $('gourmetList').innerHTML=g.map(function(o){ var x=o.x, k=o.k; return '<li><label><input type="checkbox" data-k="'+k+'"'+(ST.gourmet[k]?' checked':'')+'><span><b>'+escapeHtml(x.n)+'</b>'+(x.where?'<small>'+escapeHtml(x.where)+'</small>':'')+'</span></label></li>'; }).join('');
}
$('gourmetList').onchange=function(e){
  var k=e.target.dataset.k; if(!k) return;
  ST.gourmet[k]=e.target.checked; save();
  if(e.target.checked) reply(GOURMET_REPLY,window.GOURMET_REPLY_ENEMY,'gourmet');
};

/* ===================== SPOTIFY =====================
   PKCE 方式でログイン（秘密の値は持たない）。SPOTIFY_ID（story.js）と Premium が要る。
   ふだんはドライブ用のプレイリスト、場面では MUSIC の曲。終わったらプレイリストに戻る。
   Spotify が使えなくても（圏外・アプリが眠っている・連携切れ）物語は声だけで進む。 */
var SP_KEY='mythops-sp', SP_REDIRECT=location.origin+location.pathname.replace(/index\.html$/,''), SP_WAIT=8000;
function spTok(){ try{return JSON.parse(localStorage.getItem(SP_KEY)||'null');}catch(e){return null;} }
function spReady(){ return !!(SPOTIFY_ID&&spTok()); }
function b64url(buf){ return btoa(String.fromCharCode.apply(null,new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function spLogin(){
  var v=b64url(crypto.getRandomValues(new Uint8Array(48)));
  localStorage.setItem(SP_KEY+'-v',v);
  crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)).then(function(h){
    location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({response_type:'code',client_id:SPOTIFY_ID,redirect_uri:SP_REDIRECT,code_challenge_method:'S256',code_challenge:b64url(h),scope:'user-modify-playback-state user-read-playback-state'});
  });
}
// 電波の弱い山道で返事を待ち続けない（遅れて届いた古い指示が、あとの曲を上書きしないように）
function spFetch(url,opt){
  opt=Object.assign({},opt||{});
  var ac=window.AbortController?new AbortController():null, t=ac?setTimeout(function(){ ac.abort(); },SP_WAIT):0;
  if(ac) opt.signal=ac.signal;
  return fetch(url,opt).then(function(r){ clearTimeout(t); return r; },function(e){ clearTimeout(t); throw e; });
}
function spSave(j){ var t={a:j.access_token,r:j.refresh_token||(spTok()||{}).r,x:Date.now()+(j.expires_in-60)*1000}; localStorage.setItem(SP_KEY,JSON.stringify(t)); return t; }
function spToken(body){ return spFetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body)}).then(function(r){ if(!r.ok) throw r.status; return r.json(); }).then(spSave); }
var spRefreshing=null;
function spAccess(){
  var t=spTok(); if(!t) return Promise.reject('none');
  if(Date.now()<t.x) return Promise.resolve(t.a);
  // 更新は一度に1つ。更新を断られたら連携し直し（電波が切れただけなら、連携は消さない）
  return spRefreshing||(spRefreshing=spToken({grant_type:'refresh_token',refresh_token:t.r,client_id:SPOTIFY_ID}).then(function(n){ spRefreshing=null; return n.a; },function(e){
    spRefreshing=null;
    if(e===400||e===401){ localStorage.removeItem(SP_KEY); renderSpotify(); spNote('Spotify の連携が切れました。メニューから、もう一度連携してください。'); }
    throw e;
  }));
}
var spWaitUntil=0; // 429: Spotify に言われた時刻までは呼ばない（続けて呼ぶと長く止められる）
function spApi(path,opt,again){
  if(Date.now()<spWaitUntil) return Promise.reject('wait');
  return spAccess().then(function(a){
    var o=Object.assign({},opt||{}); o.headers={'Authorization':'Bearer '+a,'Content-Type':'application/json'};
    return spFetch('https://api.spotify.com/v1'+path,o);
  }).then(function(r){
    // 期限前なのに断られた: 一度だけ更新して聞き直す
    if(r.status===401 && !again){ var t=spTok(); if(t){ t.x=0; localStorage.setItem(SP_KEY,JSON.stringify(t)); } return spApi(path,opt,true); }
    if(r.status===429){ var s=+(r.headers&&r.headers.get('Retry-After'))||30; spWaitUntil=Date.now()+Math.min(s,3600)*1000; spNote('Spotify から少し待つように言われました（約'+Math.ceil(Math.min(s,3600)/60)+'分）。'); }
    return r;
  });
}
// 200 は中身、204 は「何も流れていない」。それ以外（429・5xx など）は失敗として扱う（「止まっている」と取りちがえない）
function spJson(r){ if(r.status===200) return r.json(); if(r.status===204) return null; throw r.status; }
/* 場面の曲: 物語の場面で1曲流し、終わったらドライブ用のプレイリストに戻る。
   場面の曲は1曲くり返しにしておく。話の途中で曲が終わっても、Spotify が関係ない曲を続けて流さない */
var musicOn=false, cueN=0, backTimer=null, curCue=null, cueAt=0;
// 帰り道の曲を流し終えた日（アプリを開き直しても、頭から流し直さない）
var homeDone=false; try{ homeDone=localStorage.getItem(SP_KEY+'-home')===ymdNow(); }catch(e){}
var homeAt=0; // 帰り道の曲の何曲目まで進んだか（場面の曲で途切れたら、その曲から続ける）
function setHomeDone(){ homeDone=true; try{ localStorage.setItem(SP_KEY+'-home',ymdNow()); }catch(e){} }
// 場面の曲は流さない（旅の途中で、曲は自分たちで選ぶことにした）。メニューのボタンで頼まれたときだけ流す
function cue(name,force,manual){ if(!manual) return; try{ cueGo(name,force); }catch(e){} } // 曲の不具合で物語を止めない
var spAfter=null; // 話している間に来た曲の指示は、話し終えてから流す
function cueGo(name,force){
  if(!spReady()) return;
  // ドライブ用の曲は話し終えてから。場面の曲は話に重ねてすぐ流す（止めていた曲の流し直しはやめる）
  if(speaking && name==='drive'){ spAfter=[name,force]; wasPlaying=true; return; }
  if(speaking){ spAfter=null; wasPlaying=false; spResumeN++; }
  if(phase==='onsite' && (name==='drive'||name==='enemy'||name==='approach')) return; // 車の外
  var home=!!(name==='drive' && day===2 && M().final && MUSIC.home.length && !homeDone);
  // 自分たちでほかの曲を流している: ドライブ用のプレイリストに替えず、その曲にもどす
  if(name==='drive' && !force && !home && userCtx){ spUser(); return; }
  if(!force){
    // もうプレイリスト（帰り道なら帰り道の曲）: 頭から流し直さない。止まっていたら続きから
    if(name==='drive' && curCue===(home?'home':'drive')){ spKeep(); return; }
    // 場面の曲（開始・敵・山場）は、しばらく接近の曲に替えない
    if(name==='approach' && /start|enemy|climax/.test(curCue||'') && Date.now()-cueAt<150000) return;
    if(name==='approach' && curCue==='home') return; // 帰り道は帰り道の曲のまま
  }
  var ids=(name==='drive'&&!home)?null:home?MUSIC.home:(MUSIC[name]||[]);
  if(ids && !ids.length){ curCue=null; return cueGo('drive'); }
  if(name==='ending') setHomeDone(); // エンディングのあとは、帰り道の曲を頭から流し直さない
  var my=++cueN; curCue=home?'home':name; cueAt=Date.now(); spWant=null;
  clearTimeout(backTimer); musicOn=true;
  var what=ids?'場面の曲':'「'+DRIVE_PLAYLIST.n+'」';
  spDevice().then(function(dv){
    if(my!==cueN) return;
    if(!dv){ spLater(name); return; }
    var body=ids?{uris:ids.map(function(i){return 'spotify:track:'+i;})}:{context_uri:'spotify:playlist:'+DRIVE_PLAYLIST.id};
    if(home && homeAt>0) body.offset={position:Math.min(homeAt,ids.length-1)};
    return (ids?Promise.resolve():spApi('/me/player/shuffle?state=true&device_id='+dv,{method:'PUT'}).catch(function(){})).then(function(){
      return spApi('/me/player/play?device_id='+dv,{method:'PUT',body:JSON.stringify(body)});
    }).then(function(r){ return spCheck(r,what); }).then(function(ok){
      if(my!==cueN) return;
      if(ok!==true){
        if(ok===404||ok>=500||ok===429) spLater(name); // アプリが眠っている・混んでいる: あとでもう一度
        else if(ids){ curCue=null; cueGo('drive'); }
        return;
      }
      // くり返し: プレイリストは全体を（終わっても似た曲に流れない）、1曲の場面はその曲を、帰り道の数曲はくり返さない
      spApi('/me/player/repeat?state='+(!ids?'context':ids.length===1?'track':'off')+'&device_id='+dv,{method:'PUT'}).catch(function(){});
      spNote('連携中：'+what+'を再生');
      if(ids) spWatch(my,ids);
    });
  }).catch(function(){ if(my===cueN) spLater(name); });
}
// 場面の曲が終わったらプレイリストに戻す。話の途中なら話し終わるまで待つ（最長2分）
function spWatch(my,ids){
  var miss=0, waited=0;
  function look(){
    if(my!==cueN) return;
    spApi('/me/player/currently-playing').then(spJson).then(function(j){
      if(my!==cueN) return;
      var k=j&&j.item?ids.indexOf(j.item.id):-1;
      if(k<0){
        if(j && j.item && j.is_playing && miss>=3) return; // だれかが別の曲を選んで流している: そのままにする
        if(++miss>20) return;
        backTimer=setTimeout(look,miss<4?5000:30000); return;
      }
      miss=0; if(curCue==='home') homeAt=k;
      var rem=Math.max(1000,(j.item.duration_ms||0)-(j.progress_ms||0));
      // 見に行くのは10秒以上あけて（応答がおかしくても呼びすぎない）
      backTimer=k<ids.length-1?setTimeout(look,Math.max(10000,rem+3000)):setTimeout(back,Math.max(1000,rem-1500));
    }).catch(function(){ if(my!==cueN||++miss>20) return; backTimer=setTimeout(look,30000); }); // 圏外: あとでもう一度見る（そのあいだ曲はくり返す）
  }
  function back(){
    if(my!==cueN) return;
    // 車の外（と出発前の点検）: プレイリストは始めず、くり返しだけ切って曲を自然に終わらせる
    if(phase==='onsite'||!running){ spApi('/me/player/repeat?state=off',{method:'PUT'}).catch(function(){}); return; }
    if(speaking && waited<120000){ waited+=5000; backTimer=setTimeout(back,5000); return; }
    if(curCue==='home') setHomeDone();
    curCue=null; cueGo('drive');
  }
  backTimer=setTimeout(look,2500);
}
// プレイリストのはずなのに止まっていたら（任務地で車を止めて Bluetooth が切れた等）、続きから流す。
// だれかが選んで流している曲はそのまま。
function spKeep(){
  var my=cueN;
  spApi('/me/player').then(spJson).then(function(j){
    if(my!==cueN || (j&&j.is_playing)) return;
    var ours=j && j.device && (curCue==='home' || (j.context&&j.context.uri==='spotify:playlist:'+DRIVE_PLAYLIST.id));
    if(ours) return spApi('/me/player/play?device_id='+j.device.id,{method:'PUT'}).then(function(r){
      if(r.ok||r.status===204||my!==cueN) return;
      if(r.status===429||r.status>=500) spLater('drive',true); // 混んでいる: あとで続きから
      else { curCue=null; cueGo('drive'); } // 続きがない: 流しはじめる
    });
    curCue=null; cueGo('drive');
  }).catch(function(){ if(my===cueN) spLater('drive',true); });
}
// 届かなかった曲の指示（圏外・アプリが眠っている）は、45秒ごと・電波が戻ったとき・Spotify アプリから
// 戻ってきたときに、もう一度。3分を過ぎた場面の曲は、もう場面に合わないのでプレイリストにする。
var spWant=null, spRetryTimer=null;
function spLater(name,keep){ spWant={n:name,at:Date.now(),keep:!!keep}; clearTimeout(spRetryTimer); spRetryTimer=setTimeout(spRetry,45000); }
function spRetry(){
  clearTimeout(spRetryTimer);
  if(!spWant||!running||!spReady()) return;
  var w=spWant, n=(w.n!=='drive' && Date.now()-w.at>180000)?'drive':w.n;
  spWant=null;
  // 続けるだけのはずだった（開き直し・休憩のあと）: 止まっていれば続きから。頭からは流し直さない
  if(w.keep) cue('drive');
  else { curCue=null; cue(n,n!=='drive'); }
}
window.addEventListener('online',function(){ setTimeout(spRetry,3000); });
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') setTimeout(spRetry,1500); });
// 司令が話す間は Spotify を止め、話し終えたら流し直す（声を聞き取りやすくする）。
// 止めるのは、話し始めに流れていたときだけ。自分で止めていた曲は、話のあとも流さない。
// 話し始めに聞きに行くと返事が遅れるので、話していない間に20秒ごとに見ておき、直前（1分以内）に流れていたら、すぐ止める。
var wasPlaying=false, spSeen={v:false,t:0,d:null,s:false};
// 場面の曲（開始・接近・敵・山場・エンディング・帰り道）は、話の間も止めない
var SCENE_IDS=Object.keys(MUSIC).filter(function(k){ return k!=='drive'; }).reduce(function(a,k){ return a.concat(MUSIC[k]); },[]);
function sceneOn(j){ return !!(j && j.item && SCENE_IDS.indexOf(j.item.id)>=0); }
// 自分たちで選んで流している曲（アプリのプレイリストでも場面の曲でもない）を覚えておく
var userCtx=null;
function noteUser(j){
  if(!j || !j.is_playing || !j.item || sceneOn(j)) return;
  var c=j.context&&j.context.uri;
  if(c==='spotify:playlist:'+DRIVE_PLAYLIST.id) return;
  userCtx={uri:c||null, track:j.item.uri, pos:j.progress_ms||0, rep:j.repeat_state||'off'};
}
function spUser(){
  var my=++cueN, u=userCtx; curCue='user'; cueAt=Date.now(); spWant=null; clearTimeout(backTimer);
  spApi('/me/player').then(spJson).then(function(j){
    if(my!==cueN) return;
    if(j && j.is_playing && !sceneOn(j)) return; // もう自分たちの曲が流れている
    var dv=(j&&j.device&&j.device.id)||spSeen.d, q=dv?'?device_id='+dv:'';
    var same=j && !sceneOn(j) && (u.uri ? (j.context&&j.context.uri===u.uri) : (j.item&&j.item.uri===u.track));
    var put=same ? spApi('/me/player/play'+q,{method:'PUT'}) // 止まっているだけ: 続きから
      : spApi('/me/player/play'+q,{method:'PUT',body:JSON.stringify(u.uri?{context_uri:u.uri,offset:{uri:u.track},position_ms:u.pos}:{uris:[u.track],position_ms:u.pos})}).then(function(r){
          // 曲の位置で断られたら、頭から
          if(!r.ok && r.status!==204 && u.uri && r.status<500 && r.status!==429) return spApi('/me/player/play'+q,{method:'PUT',body:JSON.stringify({context_uri:u.uri})});
          return r;
        });
    return put.then(function(){ if(!same) spApi('/me/player/repeat?state='+u.rep+q.replace('?','&'),{method:'PUT'}).catch(function(){}); });
  }).catch(function(){ if(my===cueN) spLater('drive',true); });
}
// wasPlaying: こちらが止めた曲がある（流し直すまで残す。話が続けて始まっても消さない）
setInterval(function(){
  if(!spReady()||speaking) return;
  spApi('/me/player').then(spJson).then(function(j){ noteUser(j); if(!speaking) spSeen={v:!!(j&&j.is_playing),t:Date.now(),d:(j&&j.device&&j.device.id)||spSeen.d,s:sceneOn(j)}; }).catch(function(){});
},20000);
function spHold(){ if(speaking) spApi('/me/player/pause',{method:'PUT'}).catch(function(){}); }
function musicNote(){
  if(!spReady()) return;
  if(wasPlaying){ setTimeout(spHold,0); return; } // 前の話のあと、まだ流し直せていない: 止めたままにしておく
  if(spSeen.v && Date.now()-spSeen.t<60000){ if(!spSeen.s){ wasPlaying=true; setTimeout(spHold,0); } } // 話し始め（speaking=true）のあとで
  else spApi('/me/player').then(spJson).then(function(j){ noteUser(j); if(j&&j.is_playing&&!wasPlaying&&!sceneOn(j)){ wasPlaying=true; if(j.device) spSeen.d=j.device.id; spHold(); } }).catch(function(){});
}
var spResumeN=0;
function musicCheck(){
  if(!spReady()||(!wasPlaying&&!spAfter)) return;
  var my=++spResumeN;
  // 続けて次の話が始まることがあるので、少し待ってから。届かないこともあるので、間をあけて何度か
  [1200,5000,12000,25000,45000].forEach(function(ms){ setTimeout(function(){
    if(my!==spResumeN||speaking) return;
    if(spAfter){ var c=spAfter; spAfter=null; wasPlaying=false; cue(c[0],c[1]); return; }
    if(!wasPlaying) return;
    spApi('/me/player').then(spJson).then(function(j){
      if(my!==spResumeN||speaking||!wasPlaying) return;
      if(j && j.is_playing){ wasPlaying=false; spSeen={v:true,t:Date.now(),d:(j.device&&j.device.id)||spSeen.d,s:sceneOn(j)}; return; }
      var dv=(j&&j.device&&j.device.id)||spSeen.d;
      return spApi('/me/player/play'+(dv?'?device_id='+dv:''),{method:'PUT'}).then(function(r){
        if((r.ok||r.status===204) && my===spResumeN) wasPlaying=false;
      });
    }).catch(function(){});
  },ms); });
}
// スマホの Spotify を再生先にする（再生先になっていない端末への指示は失敗する）。
// スマホ（か車の Spotify）だけ。家でつけっぱなしのパソコンでは流さない。
function spDevice(quiet){
  return spApi('/me/player/devices').then(function(r){ if(!r.ok) throw r.status; return r.json(); }).then(function(j){
    var ds=(j.devices||[]).filter(function(x){ return !x.is_restricted && (x.type==='Smartphone'||x.type==='Automobile'); });
    var ph=ds.filter(function(x){ return x.type==='Smartphone'; });
    var dv=ph.filter(function(x){return x.is_active;})[0]||ph[0]||ds.filter(function(x){return x.is_active;})[0]||ds[0];
    if(dv) return dv;
    // 端末の一覧に出てこなくても、いま再生先になっている端末があれば、それを使う（iPhone で一覧が空になることがある）
    var seen=(j.devices||[]).map(function(x){ return x.type; }).join('・')||'なし';
    return spApi('/me/player').then(spJson).catch(function(){ return null; }).then(function(p){
      var d=p&&p.device;
      return (d && d.id && d.type!=='Computer' && !d.is_restricted)?d:{none:true,seen:seen};
    });
  }).then(function(dv){
    if(dv.none){
      spNote('Spotify のアプリが見つかりません（見えた端末：'+dv.seen+'）。一度 Spotify を開いてください。'); flashBgm();
      // 声で言うのは30分に1回まで。司令がいないあいだは言わない
      if(!quiet && running && !muted() && Date.now()-(spDevice.told||0)>30*60000){ spDevice.told=Date.now(); say(LINES.spNoDevice,{queue:true}); }
      return null;
    }
    if(dv.is_active) return dv.id;
    return spApi('/me/player',{method:'PUT',body:JSON.stringify({device_ids:[dv.id],play:false})}).catch(function(){}).then(function(){ return dv.id; });
  // 「つながらない」は通信の失敗のときだけ（連携切れ・429 は、それぞれの知らせを残す）
  }).catch(function(e){ if(typeof e==='object') spNote('Spotify につながりません（電波が戻ったら、また流します）。'); return null; });
}
// 失敗はメニューに出す（黙って流さない）。成功なら true、失敗なら HTTP の状態番号
function spCheck(r,what){
  if(r.ok||r.status===204) return true;
  return r.json().catch(function(){return {};}).then(function(j){ spNote(what+'を流せませんでした（'+r.status+(j.error&&j.error.message?'：'+j.error.message:'')+'）'); flashBgm(); return r.status; });
}
function spNote(t){ $('spState').textContent=t; }
function flashBgm(){ ['bgmCard','menuBtn'].forEach(function(id){var e=$(id);e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');}); }
function renderSpotify(){
  $('spRow').hidden=!SPOTIFY_ID;
  $('spLogin').hidden=spReady(); $('spPlayNow').hidden=!spReady(); $('spRelink').hidden=!spReady(); $('spWho').hidden=!spReady();
  // どのアカウントと連携しているか（音楽を流している Spotify と同じでないと、止めたり流したりできない）
  if(spReady()) spApi('/me').then(spJson).then(function(j){ $('spWho').textContent='連携中のアカウント：'+((j&&(j.display_name||j.id))||'（不明）'); }).catch(function(){ $('spWho').textContent='連携中のアカウント：確かめられませんでした'; });
  if(!spReady()){ if(!/連携が切れました/.test($('spState').textContent)) spNote('連携すると、司令が話す間だけ曲を止めます（Premium が必要）。'); }
  else if(!$('spState').textContent||/連携すると/.test($('spState').textContent)) spNote('Spotify と連携中。司令が話す間だけ曲を止め、話し終えたら流し直します。');
}
$('spLogin').onclick=spLogin;
$('spRelink').onclick=function(){ localStorage.removeItem(SP_KEY); spLogin(); };
$('spPlayNow').onclick=function(){ curCue=null; cue('drive',true,true); };
// Spotify のログイン画面から戻ってきたとき
(function spReturn(){
  var q=new URLSearchParams(location.search), code=q.get('code'), v=localStorage.getItem(SP_KEY+'-v');
  if(q.get('error')){ history.replaceState(null,'',SP_REDIRECT); $('startNote').textContent='Spotify との連携が取り消されました。'; return; }
  if(!code||!SPOTIFY_ID) return;
  history.replaceState(null,'',SP_REDIRECT);
  // 別の場所（ホーム画面のアプリではなく Safari）で始めたログイン: このアプリには仕上げる鍵がない
  if(!v){ $('startNote').textContent='Spotify との連携を終えられませんでした。ホーム画面のアプリから「Spotify と連携する」を押してください。'; return; }
  spToken({grant_type:'authorization_code',code:code,redirect_uri:SP_REDIRECT,client_id:SPOTIFY_ID,code_verifier:v})
    .then(function(){ localStorage.removeItem(SP_KEY+'-v'); $('startNote').textContent='Spotify と連携しました。'; renderSpotify(); })
    .catch(function(){ $('startNote').textContent='Spotify との連携に失敗しました。もう一度試してください。'; });
})();
renderSpotify();
if(spReady() && !$('startNote').textContent) $('startNote').textContent='Spotify：先に Spotify のアプリを開いて何か1曲再生し、このアプリにもどってから「任務開始」を押してください。';

/* ===================== WIRING ===================== */
var mode='real';
function unlockAudio(){
  if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}
  player.src='voice/silence.m4a'; player.play().catch(function(){});
}
$('mReal').onclick=function(){mode='real';$('mReal').setAttribute('aria-pressed','true');$('mDemo').setAttribute('aria-pressed','false');$('modeNote').textContent='位置情報で自動的に進みます。旅行の当日に使ってください（家で試すときは「デモ走行」で）。';};
$('mDemo').onclick=function(){mode='demo';$('mDemo').setAttribute('aria-pressed','true');$('mReal').setAttribute('aria-pressed','false');$('modeNote').textContent='家で試す用です。車が高速で自動走行し、各地点で止まって案内します。';};
// デモ走行は、物語が全部流れてしまうので、作り手の確認用（?demo のときだけ出す）
if(/[?&]demo\b/.test(location.search)) $('mDemo').hidden=false;
(function initStart(){
  // the dates are not fixed: start on the first day that is not finished yet.
  // A day begun on an earlier date counts as over (the last button at the inn may have been forgotten)
  var d=0, today=ymdNow(), st=ST.started||{};
  while(d<DAYS.length-1 && (ST.done[d+'-'+(DAYS[d].m.length-1)] || (st[d] && st[d]<today))) d++;
  $('daysel').value=String(d);
  if(ST.done['2-'+(DAYS[2].m.length-1)]) $('endBtn').hidden=false;
})();
function showConsole(brief){
  $('start').hidden=true; $('console').hidden=false;
  $('console').classList.toggle('brief',!!brief);
}
$('briefBtn').onclick=function(){
  unlockAudio(); phase='brief'; showConsole(true);
  $('dayLbl').textContent='前夜'; $('chapLbl').textContent='作戦の概要'; $('dayLbl').style.color='';
  $('doneBtn').hidden=false; $('doneBtn').textContent='スタート画面へ戻る';
  say(BRIEF,{sfx:'radio'});
};
$('go').onclick=function(){
  // 旅の前にうっかり押すと、最初の行き先と物語が出てしまう。旅の前は2度押しにする
  if(mode!=='demo' && ymdNow()<TRIP_START && !this.dataset.sure){ this.dataset.sure='1'; $('startNote').textContent='「任務開始」は、12月6日の出発の朝に押してください。今押すと、物語が始まります。それでも始めるときは、もう一度押してください。'; return; }
  demo=(mode==='demo');
  if(demoMode&&!demo){ demoMode=false; ST=dropPreTrip(fresh(load()),ymdNow()); }
  day=+$('daysel').value; ST.day=day; if(!demo){ ST.started=ST.started||{}; ST.started[day]=ymdNow(); } save();
  if(demo){ demoMode=true; ST=fresh({day:day}); }
  stopVoice(); clearInterval(demoTimer); if(watchId!=null) navigator.geolocation.clearWatch(watchId); watchId=null;
  phase='drive'; pos=null; lastFix=null; leg=null; curCue=null;
  $('cMode').hidden=!demo;
  showConsole(false);
  keepAwake(); unlockAudio();
  running=true;
  var i=ST.idx[day]||0; while(ST.done[key(i)]&&i<D().m.length-1)i++;
  var wasOnsite=ST.onsite&&ST.onsite.day===day&&ST.onsite.idx===i;
  setTarget(i,false);
  var first=!isHeard('open'+day), finished=ST.done[key(D().m.length-1)];
  // last night's report, if it was never heard (the button at the inn was missed)
  if(first && day>0 && ST.done[(day-1)+'-'+(DAYS[day-1].m.length-1)] && !isHeard('recap'+(day-1))){
    var pd=day-1; recapText(pd).then(function(t){ play([{sfx:'radio'}].concat(once('recap'+pd,recapItems(pd,t))),{queue:true}); });
  }
  // the day's opening is said once; reopening later just carries on
  play(once('open'+day,[{sfx:'radio'}].concat(lines(D().open), new Date().getHours()<10?lines(timeLine('morning')):[])),{queue:true});
  // story beats that a closed app cut off (after a mission, or of a skipped one) come back now
  for(var j=0;j<D().m.length;j++){ if(!ST.done[key(j)]) continue; var sk=!!(ST.skipped||{})[key(j)]; skipMode=sk; var b=storyItems('approach',j).concat(storyItems('arrive',j),storyItems('after',j),sk?storyItems('skipped',j):[]); skipMode=false; play(b,{queue:true}); }
  if(window.applySky) applySky();
  if(window.BossGL){ if(muted()) BossGL.leave(); else BossGL.enter(); }
  if(finished){ phase='end'; showRecapBtn(); }
  else if(wasOnsite) arrive(); // reopened at a mission: still there (nothing said twice)
  // the day's checks: fuel, and places closed today (said once)
  if(DAY_NOTE[day]) play(once('note'+day,lines(DAY_NOTE[day])),{queue:true});
  for(var c=i;c<D().m.length;c++) if(!ST.done[key(c)]) play(siteCheck(c,c===i&&!wasOnsite),{queue:true});
  if(first) cue('start');
  // 開き直し: 流れている曲はそのまま。止まっていたら続きから（任務地にいるあいだは流さない）
  else if(phase==='drive'){ curCue=(day===2&&M().final)?'home':'drive'; cue('drive'); }
  if(demo){ startDemo(); } else startGps();
  startClock();
};
$('again').onclick=function(){ unhush(); if(lastLine&&running) play(lastLine.filter(function(x){ return !x.fx && !x.music; }).map(function(x){ return x.done?Object.assign({},x,{done:null}):x; }),{queue:true,noRepeat:true}); $('menu').hidden=true; };
$('voice').onclick=function(){ voiceOn=!voiceOn; this.setAttribute('aria-pressed',String(voiceOn)); this.querySelector('span').textContent=voiceOn?'声 ON':'声 OFF'; if(!voiceOn&&current){ player.pause(); if(window.speechSynthesis)speechSynthesis.cancel(); current.after(); } };
$('here').onclick=function(){ if(running&&phase==='drive') arrive(); $('menu').hidden=true; };
$('skip').onclick=function(){
  if(!running||phase==='end'||phase==='leaving') return;
  $('menu').hidden=true;
  if(M().final){ arrive(); return; }
  // the story beats of the skipped mission still play, so the plot never loses a step
  skipMode=true;
  var w=ST.carWait, held=w && w.day===day && w.i===idx-1;
  var n=idx+1, beats=(held?[]:departItems(idx-1)).concat(legRest(true), storyItems('approach',idx), storyItems('arrive',idx), storyItems('after',idx), storyItems('skipped',idx), departItems(idx));
  skipMode=false;
  ST.undo={day:day,i:idx,carWait:ST.carWait||null}; // 「1つ前にもどす」用
  ST.done[key(idx)]=1; ST.skipped=ST.skipped||{}; ST.skipped[key(idx)]=1; save();
  if(held){ afterCar=(afterCar||[]).concat(beats); beats=[]; }
  play(lines(LINES.skipTo(D().m[n].n)).concat(beats,[{music:'drive'}]),{queue:true}); setTarget(n,false);
};
$('doneBtn').onclick=function(){
  if(phase==='brief'){ stopVoice(); $('console').hidden=true; $('console').classList.remove('brief'); $('start').hidden=false; $('doneBtn').hidden=true; return; }
  if(endReady){ $('doneBtn').hidden=true; openEnding(); return; }
  if(phase==='end'){ // the night's report, at the inn
    $('doneBtn').hidden=true;
    recap([],true); unhush();
    return;
  }
  complete(false);
};
/* ===================== 1つ前にもどす ===================== */
// 間違えて「とばす」「任務完了」を押したとき、直前の1つだけ取り消して、その所へ向かう状態にもどす。
// 流れた話の印（heard）は消さない（同じ話が二重に流れない）。着けば、着いたときの話から流れる
function undoReady(){ var u=ST.undo; return !!(running && u && u.day===day && idx===u.i+1 && phase==='drive' && D().m[u.i]); }
function renderUndo(){ var b=$('undoBtn'); b.hidden=!undoReady(); delete b.dataset.sure; if(!b.hidden) b.textContent='1つ前にもどす（「'+D().m[ST.undo.i].n+'」へ）'; }
$('undoBtn').onclick=function(){
  if(!undoReady()){ renderUndo(); return; }
  var u=ST.undo, n=D().m[u.i].n;
  if(!this.dataset.sure){ this.dataset.sure='1'; this.textContent='もう一度押すと、「'+n+'」へ向かうところにもどります'; return; }
  var k=key(u.i), nk=key(u.i+1);
  delete ST.done[k]; if(ST.skipped) delete ST.skipped[k]; ST.carWait=u.carWait; ST.undo=null;
  if(ST.legAt) delete ST.legAt[nk]; delete ST.talk['leg'+nk]; leg=null; $('late').hidden=true;
  save(); setTarget(u.i,false); $('menu').hidden=true;
  play(quiet([{sfx:'radio'}].concat(lines(LINES.undo))),{queue:true}); // 司令がいないあいだは黙る
};
$('menuBtn').onclick=function(){ this.classList.remove('flash'); renderSpotify(); $('navAlt').hidden=!(running && (NAV[day+'-'+idx]||{}).alt); renderUndo(); $('menu').hidden=false; };
$('missionBtn').onclick=function(){ $('menuBtn').onclick.call($('menuBtn')); };
$('menuClose').onclick=function(){ $('menu').hidden=true; };
$('menu').onclick=function(e){ if(e.target===this) this.hidden=true; };
$('talkTgl').onclick=function(){ talkOn=!talkOn; this.setAttribute('aria-pressed',String(talkOn)); this.textContent=talkOn?'道中トーク ON':'道中トーク OFF'; };
$('changeDay').onclick=function(){ clearInterval(demoTimer); clearInterval(clockTimer); clearInterval(weatherTimer); if(watchId!=null)navigator.geolocation.clearWatch(watchId); watchId=null; running=false; stopVoice(); $('menu').hidden=true; $('console').hidden=true; $('start').hidden=false; };
$('resetDay').onclick=function(){
  if(!running) return;
  if(!this.dataset.sure){ this.dataset.sure='1'; this.textContent='もう一度押すとリセット'; return; }
  // only today's marks: every mark is <letters><day>-...
  var mine=new RegExp('^[a-zA-Z]+'+day+'(-|$)');
  Object.keys(ST.done).forEach(function(k){ if(k.indexOf(day+'-')===0) delete ST.done[k]; });
  Object.keys(ST.heard).forEach(function(k){ if(mine.test(k)) delete ST.heard[k]; });
  delete ST.talk['f'+day]; delete ST.talk['long'+day]; Object.keys(ST.talk).forEach(function(k){ if(k.indexOf('leg'+day+'-')===0) delete ST.talk[k]; }); if(ST.skipped) Object.keys(ST.skipped).forEach(function(k){ if(k.indexOf(day+'-')===0) delete ST.skipped[k]; }); leg=null; ST.km[day]=0; if(ST.mute===day) ST.mute=null; ST.onsite=null; ST.undo=null;
  [ST.legAt,ST.at].forEach(function(o){ if(o) Object.keys(o).forEach(function(k){ if(k.indexOf(day+'-')===0) delete o[k]; }); });
  Object.keys(ST.talk).forEach(function(k){ if(new RegExp('^film-(leg|site)-'+day+'-|^film-day-'+day+'$').test(k)) delete ST.talk[k]; });
  stopVoice(); save(); setTarget(0,true); delete this.dataset.sure; this.textContent='今日の進みぐあいをリセット';
};

// 設定に版を出す（当番が公開したあと、届いたかを確かめる用）
function showVer(){ if(!('caches' in window)){ $('verInfo').textContent='アプリの版：不明'; return; }
  caches.keys().then(function(ks){ var v=ks.map(function(k){ var m=/^mythops-v(\d+)$/.exec(k); return m?+m[1]:0; }).sort(function(a,b){return b-a;})[0];
    $('verInfo').textContent='アプリの版：'+(v?'v'+v:'まだ保存されていません'); }).catch(function(){}); }
showVer(); if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange',function(){ setTimeout(showVer,1500); });
if('serviceWorker' in navigator){ window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }
