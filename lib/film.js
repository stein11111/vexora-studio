/* Regie: aus einer Story (JSON) werden Zeitplan, Schauspiel, Kamera, Bild und MP4. */
const Film=(()=>{
const T3=THREE,W=1080,H=1920,FPS=30;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},out=t=>1-(1-clamp(t))**3;
const angMix=(a,b,t)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*t};
const V={ORT:['imbiss','strasse','zimmer','flur','schule','wald','platz','kueche','laden','dach'],LICHT:['tag','abend','nacht','grusel'],MUSIK:['grusel','spannung','meme','warm'],EMO:['neutral','froh','lachen','schock','angst','boese','traurig','skeptisch','muede','verlegen'],
  KAM:['spiel','weit','mittel','nah','ueber','tief','fahrt','kreis','schulter','zwei'],TUT:['stehen','reden','gehen','rennen','winken','zeigen','erschrecken','lachen','schulterzucken','handy','denken','klopfen','umdrehen','anhalten','sitzen','fallen','springen','schleichen','kopfschuetteln','nicken','jubeln','weg','erscheinen','geben','starren'],
  FX:['keiner','wackeln','flackern','dunkel','rot','zoom','glitch','blitz','standbild','herz','klopf','ping','bling','boing','tuer','schreck'],
  HAAR:['kurz','igel','lang','zopf','locken','kapuze','kappe','muetze','koch','glatze'],OBEN:['hoodie','jacke','shirt','anzug','schuerze','kleid'],HAUT:['hell','mittel','dunkel','blass'],STIMME:['mann','junge','frau','maedchen','monster'],STICKER:['keiner','fragen','schock','zzz','tempo'],DING:['nichts','handy','doener','geld','schluessel','brief','lampe']};
const SID={froh:0,lachen:0,boese:1,neutral:4,muede:5,schock:6,angst:7,traurig:4,skeptisch:4,verlegen:4};
/* ---- Story prüfen und auffüllen ---- */
function check(s){
  const pick=(v,l,d)=>l.includes(v)?v:d,hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:d,str=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n);
  const o={titel:str(s.titel,80)||'Ohne Titel',sprache:s.sprache==='en'?'en':'de',musik:s.musik==='keine'?'keine':pick(s.musik,V.MUSIK,'keine'),caption:str(s.caption,160),tags:(Array.isArray(s.tags)?s.tags:[]).map(t=>str(t,30).replace(/^#/,'')).filter(Boolean).slice(0,6)};
  const FARB=['#d8412f','#3565a8','#e0a526','#2f7d6a','#7b4f9c'];
  o.figuren=(s.figuren||[]).slice(0,7).map((f,i)=>({id:str(f.id,20)||'f'+i,name:str(f.name,30),stimme:pick(f.stimme,V.STIMME,'mann'),haare:pick(f.haare,V.HAAR,'kurz'),haarfarbe:hex(f.haarfarbe,'#3a2417'),haut:pick(f.haut,V.HAUT,'hell'),oben:pick(f.oben,V.OBEN,'hoodie'),farbe:hex(f.farbe,FARB[i]),hose:hex(f.hose,'#2c3a57'),kappe:hex(f.kappe,'#d8412f'),brille:!!f.brille,bart:!!f.bart,rucksack:!!f.rucksack,emblem:str(f.emblem,2),schatten:!!(f.schatten||f.leer),leer:!!(f.schatten||f.leer),groesse:clamp(+f.groesse||1,.7,2.2)}));
  if(!o.figuren.length)o.figuren=[{id:'held',stimme:'junge',haare:'igel',haarfarbe:'#3a2417',haut:'hell',oben:'hoodie',farbe:'#d8412f',hose:'#2c3a57',groesse:1}];
  const ids=o.figuren.map(f=>f.id),fid=v=>ids.includes(v)?v:null;let words=0;
  o.szenen=(s.szenen||[]).slice(0,14).map(z=>({ort:pick(z.ort,V.ORT,'strasse'),licht:pick(z.licht,V.LICHT,'nacht'),schild:str(z.schild,46),
    da:(Array.isArray(z.da)?z.da:[]).map(d=>typeof d==='string'?{wer:d}:d).filter(d=>d&&fid(d.wer)).slice(0,4).map(d=>({wer:d.wer,wo:/^(a|b|c|d|tuer|sitz2?)$/.test(d.wo)?d.wo:null})),
    saetze:(z.saetze||z.shots||[]).slice(0,14).map(q=>({text:str(q.text,220),wer:fid(q.wer),gefuehl:pick(q.gefuehl,V.EMO,'neutral'),kamera:pick(q.kamera,V.KAM,null),fokus:(Array.isArray(q.fokus)?q.fokus:[q.fokus]).filter(fid).slice(0,2),fx:pick(q.fx,V.FX,'keiner'),sticker:pick(q.sticker,V.STICKER,'keiner'),gross:str(q.gross,40),nachricht:q.nachricht&&q.nachricht.text?{von:str(q.nachricht.von,24)||'Unbekannt',text:str(q.nachricht.text,90)}:null,
      tut:(Array.isArray(q.tut)?q.tut:[]).filter(a=>a&&fid(a.wer)).slice(0,4).map(a=>({wer:a.wer,was:pick(a.was,V.TUT,'stehen'),zu:/^(a|b|c|d|tuer|sitz2?)$/.test(a.zu)?a.zu:fid(a.zu),gesicht:pick(a.gesicht,V.EMO,null),ding:pick(a.ding,V.DING,null)}))})).filter(q=>q.text)})).filter(z=>z.saetze.length);
  if(!o.szenen.length)throw new Error('Die Story hat keine Sätze.');
  o.teil=s.teil===1||s.teil===2?s.teil:0;const L=o.szenen.flatMap(z=>z.saetze),c=s.cover||{};let k=Math.round(+c.satz)-1;if(!(k>=0&&k<L.length)){k=L.findIndex((q,i)=>i>L.length*.3&&['schock','angst'].includes(q.gefuehl));if(k<0)k=0}o.cover={text:str(c.text,46)||o.titel.slice(0,46),satz:k+1};
  return o;
}
const lines=s=>s.szenen.flatMap(z=>z.saetze);
/* ---- Stimmen ---- */
const PITCH={mann:[.97,0],junge:[1.2,0],frau:[1.0,1],maedchen:[1.16,1],monster:[.7,0]};
const ADAM={speed:1.05},ROLLE={mann:['am_michael',1.02],junge:['am_puck',1.16],frau:['af_heart',1.03],maedchen:['af_bella',1.16],monster:['am_onyx',.74]};
function voiceFor(s,q){
  const en=s.sprache==='en',f=q.wer&&s.figuren.find(x=>x.id===q.wer);
  if(en){const g=q.gefuehl;
    if(f){const[stil,pitch]=ROLLE[f.stimme];return{voice:'kokoro',stil,pitch,verb:f.stimme==='monster'?.55:0,sid:4,speed:1.12/pitch,emph:{schock:1.25,angst:1.2,boese:1.2,lachen:1.2}[g]||1.08,lift:1}}
    /* Englischer Erzähler ist immer Adam: betont, 1,3-fach mit mitsteigender Tonhöhe */
    const[emph,lift]={schock:[1.45,1.14],angst:[1.35,1.08],boese:[1.35,1.02],froh:[1.3,1.12],lachen:[1.35,1.14],traurig:[1.1,.98],muede:[1.05,.97]}[g]||[1.2,1.06];return{voice:'kokoro',stil:'am_adam',pitch:1.3,verb:0,sid:4,speed:ADAM.speed,emph,lift}}
  const[p,w]=f?PITCH[f.stimme]:[1.1,0];
  const v='de'+(w?'w':'');return{voice:v,pitch:p,verb:f&&f.stimme==='monster'?.55:q.gefuehl==='angst'&&q.wer?.12:0,sid:SID[q.gefuehl]??4,speed:(f?1.02:1.1)*(q.gefuehl==='angst'&&!en?.98:1)/p};
}
let worker,job=0;const wait={};
function voiceWorker(onLoad){
  if(!worker){worker=new Worker('lib/voice-worker.js');worker.onmessage=e=>{const d=e.data;if(d.load)worker.say?.(d);else if(wait[d.id]){wait[d.id](d);delete wait[d.id]}};worker.onerror=e=>{for(const k in wait){wait[k]({error:e.message||'Stimme lädt nicht'});delete wait[k]}worker=null}}
  worker.say=onLoad;return m=>new Promise((ok,no)=>{const id=++job;wait[id]=d=>d.error?no(new Error(d.error)):ok(d);worker.postMessage({id,...m})});
}
async function voices(s,prog=()=>{},pre=[]){
  const L=lines(s),say=voiceWorker(d=>prog({schritt:'laden',n:d.load,voice:d.voice}));const ord=[...L.keys()].filter(i=>!pre[i]).sort((a,b)=>voiceFor(s,L[a]).voice<voiceFor(s,L[b]).voice?-1:1);const res=[...pre];let k=0;
  for(const i of ord){const v=voiceFor(s,L[i]),r=await say({voice:v.voice,text:L[i].text.replace(/[„“"”»«*_#]/g,''),sid:v.sid,stil:v.stil,speed:v.speed,emph:v.emph,lift:v.lift});let m=0;for(const x of r.pcm)m=Math.max(m,Math.abs(x));res[i]={...v,sr:r.sr,pcm:r.pcm,words:r.words.map(w=>w.map(t=>t/v.pitch)),dur:r.pcm.length/r.sr/v.pitch,gain:m?.82/m:1};prog({schritt:'stimme',k:++k,n:ord.length})}
  worker?.terminate();worker=null;return res;
}
/* Vorab eingesprochene Sätze laden: passt der Text noch, wird die Aufnahme genommen */
async function pack(id,s){
  const[m,b]=await Promise.all([fetch('storys/'+id+'.voice.json').then(r=>r.json()),fetch('storys/'+id+'.mp3').then(r=>r.arrayBuffer())]);
  const a=await new OfflineAudioContext(1,24000,24000).decodeAudioData(b),x=a.getChannelData(0),sr=a.sampleRate,pre=[];
  lines(s).forEach((q,i)=>{const v=!q.wer&&m.lines.find(l=>l.text===q.text);if(!v)return;const pcm=x.slice(Math.round(v.a*sr),Math.round(v.b*sr));let g=0;for(const y of pcm)g=Math.max(g,Math.abs(y));pre[i]={voice:'a',pitch:m.rate,verb:0,sr,pcm,words:v.words.map(w=>w.map(t=>t/m.rate)),dur:pcm.length/sr/m.rate,gain:g?.82/g:1}});return pre;
}
/* Vorschau ohne Stimme: ein Bild je Szene */
function dummy(s){return lines(s).map(q=>{const n=q.text.split(' ').length,d=n*.32+.1;return{...voiceFor(s,q),pitch:1,sr:22050,pcm:new Float32Array(Math.ceil(d*22050)),words:Array.from({length:n},(_,i)=>[i*.32,i*.32+.3]),dur:d,gain:1}})}
/* Cover: stärkster Moment ohne Untertitel, dazu ein großer Titel im sicheren Bereich des Profil-Rasters */
function cover(st,s,p,vo,rig){
  const S=p.S[Math.min(p.S.length-1,s.cover.satz-1)],x=st.x;let t=S.sp+(S.se-S.sp)*.62;if(['dunkel','flackern','rot','glitch','standbild'].includes(S.q.fx))t=Math.max(S.a+.1,S.q.fxt-.04);
  frame(st,s,p,vo,rig,t,true);
  const g=x.createLinearGradient(0,H*.42,0,H);g.addColorStop(0,'rgba(5,6,12,0)');g.addColorStop(.45,'rgba(5,6,12,.6)');g.addColorStop(1,'rgba(5,6,12,.88)');x.fillStyle=g;x.fillRect(0,H*.42,W,H*.58);
  const T=s.cover.text.toUpperCase().split(' ').filter(Boolean);let best=null;
  for(let n=1;n<=Math.min(3,T.length);n++){const cuts=n===1?[[]]:n===2?T.slice(1).map((_,i)=>[i+1]):T.slice(1).flatMap((_,i)=>T.slice(i+2).map((_,j)=>[i+1,i+2+j]));for(const c of cuts){const L=[0,...c].map((a,i)=>T.slice(a,[...c,T.length][i]).join(' '));x.font=`800 100px ${sans}`;const w=Math.max(...L.map(l=>x.measureText(l).width)),f=Math.min(210,900/w*100,520/n);if(!best||f>best.f)best={f,L}}}
  const{f,L}=best;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.font=`800 ${f}px ${sans}`;const top=1580-L.length*f*1.02;let y=top+f*.5;L.forEach((l,i)=>{x.lineWidth=f*.17;x.strokeStyle='#0b0c10';x.strokeText(l,W/2,y);x.fillStyle=i===L.length-1&&L.length>1?'#ffd23f':'#fff';x.fillText(l,W/2,y);y+=f*1.02});
  if(s.teil){const b=(s.sprache==='en'?'PART ':'TEIL ')+s.teil;x.font=`800 84px ${sans}`;const w=x.measureText(b).width+90;x.fillStyle='#e0341a';rr(x,W/2-w/2,top-190,w,140,34);x.fill();x.fillStyle='#fff';x.fillText(b,W/2,top-117)}
  return x.canvas.toDataURL('image/jpeg',.88);
}
async function coverPic(story,canvas){const s=check(story);await fonts();const vo=dummy(s),p=plan(s,vo),st=stage(canvas),rig=prepare(s,p);try{return cover(st,s,p,vo,rig)}finally{st.gl.dispose();st.gl.forceContextLoss()}}
async function preview(story,canvas,each){const s=check(story);await fonts();const vo=dummy(s),p=plan(s,vo),st=stage(canvas),rig=prepare(s,p);const o=document.createElement('canvas');o.width=270;o.height=480;const x=o.getContext('2d');x.imageSmoothingQuality='high';
  try{for(let z=0;z<s.szenen.length;z++){const S=p.S.find(q=>q.z===z);frame(st,s,p,vo,rig,Math.max(S.a+.2,Math.min(S.se-.05,S.sp+(S.se-S.sp)*.6,['dunkel','flackern','rot','glitch'].includes(S.q.fx)?S.q.fxt-.03:1e9)),true);x.drawImage(canvas,0,0,270,480);each(z,o.toDataURL('image/jpeg',.8));await new Promise(r=>setTimeout(r,20))}cover(st,s,p,vo,rig);x.drawImage(canvas,0,0,270,480);each(-1,o.toDataURL('image/jpeg',.82))}finally{st.gl.dispose();st.gl.forceContextLoss()}}
/* ---- Zeitplan ---- */
function plan(s,vo){
  let t=.12,i=0;const S=[],caps=[],clips=[],fx=[];
  s.szenen.forEach((z,zi)=>{z.saetze.forEach((q,qi)=>{
    const v=vo[i],a=t,sp=a+(qi===0&&zi>0?.16:.03),gap=q.gross?.5:/[.!?…]$/.test(q.text)?.17:.07;const e=sp+v.dur+gap;
    S.push({z:zi,q,i,a:S.length?a:0,b:e,sp,se:sp+v.dur,first:qi===0});clips.push({pcm:v.pcm,sr:v.sr,t:sp,rate:v.pitch,verb:v.verb,gain:v.gain});
    /* Untertitel: Textwörter auf gesprochene Wörter legen */
    const w=q.text.split(' ').filter(Boolean),n=w.length,m=v.words.length||1,at=k=>{const f=k*m/n,j=Math.min(m-1,Math.floor(f)),x=v.words[j]||[0,v.dur];return m===n?x[0]:mix(x[0],x[1],f-j)};
    let g=[];const flush=k=>{if(!g.length)return;caps.push({a:sp+at(g[0]),b:sp+(k<n?at(k):v.dur+.12),w:g.map(j=>({t:w[j],a:sp+at(j)})),who:q.wer});g=[]};
    for(let k=0;k<n;k++){if(g.length&&g.reduce((x,j)=>x+w[j].length+1,0)+w[k].length>18)flush(k);g.push(k);const len=g.reduce((x,j)=>x+w[j].length+1,0);if(g.length>=3||len>15||/[.,!?:;…]$/.test(w[k]))flush(k+1)}flush(n);
    const M={wackeln:'knall',flackern:'glitch',dunkel:'aus',rot:'knall',zoom:'knall',glitch:'glitch',blitz:'donner',standbild:'schreck',herz:'herz',klopf:'klopf',ping:'ping',bling:'bling',boing:'boing',tuer:'tuer',schreck:'schreck'}[q.fx];
    q.fxt=q.fx==='keiner'?1e9:sp+(['ping','klopf','tuer','blitz'].includes(q.fx)?0:Math.max(0,(v.words[Math.floor(m*.55)]||[0])[0]));if(M)fx.push({n:M,t:q.fxt});if(q.nachricht&&q.fx!=='ping')fx.push({n:'ping',t:sp+.05});if(q.gross)fx.push({n:'knall',t:sp+v.dur-.05});
    if(qi===0&&zi>0)fx.push({n:'wusch',t:a});for(const x of q.tut){if(x.was==='klopfen'&&q.fx!=='klopf')fx.push({n:'klopf',t:sp+.15});if(['springen','fallen','jubeln'].includes(x.was)&&q.fx==='keiner')fx.push({n:x.was==='fallen'?'knall':'boing',t:sp+.2});if(x.was==='erscheinen'&&q.fx==='keiner')fx.push({n:'wusch',t:sp})}
    t=e;i++})});
  return{S,caps,clips,fx,D:t+.55};
}
/* ---- Schauspiel ---- */
const REST={aL:[0,0,.07],aR:[0,0,-.07],lL:[0,0,0],lR:[0,0,0],n:[0,0,0],t:[0,0,0],y:0,z:0};
function pose(was,u,ph,o){
  const p={aL:[...REST.aL],aR:[...REST.aR],lL:[0,0,0],lR:[0,0,0],n:[0,0,0],t:[0,0,0],y:0,z:0},s=Math.sin,b=s(ph*1.9)*.02;p.t[0]=b*.6;p.aL[2]+=.02+b;p.aR[2]-=.02+b;p.n[0]=s(ph*1.1)*.025;p.n[1]=s(ph*.7)*.07;
  const go=(sp,am)=>{const w=o.dist*sp;p.lL[0]=s(w)*am;p.lR[0]=-s(w)*am;p.aL[0]=-s(w)*am*.85;p.aR[0]=s(w)*am*.85;p.y=Math.abs(s(w))*.12;p.t[2]=s(w)*.035};
  switch(was){
    case'gehen':go(1.15,.62);break;case'rennen':go(1.0,1.05);p.t[0]=.24;p.aL[0]-=.5;p.aR[0]-=.5;break;case'schleichen':go(1.4,.38);p.t[0]=.3;p.n[0]=-.2;p.aL[0]-=.6;p.aR[0]-=.6;p.y-=.12;break;
    case'reden':{const g=s(ph*5.1),h=s(ph*3.7+1);p.aR[0]=-.75-.28*g;p.aR[2]=-.22;p.aL[0]=-.35-.3*h;p.aL[2]=.18;p.n[0]+=.05*s(ph*6);p.t[1]=.06*h;break}
    case'winken':p.aR=[-2.75,0,-.25+.35*s(ph*11)];break;
    case'zeigen':p.aR=[-1.5*out(u/.22),.12,-.05];p.t[1]=.12;p.n[1]=.1;break;
    case'geben':p.aR=[-1.25*out(u/.3),0,.12];p.t[0]=.08;break;
    case'erschrecken':{const k=out(u/.16);p.aL=[-1.35*k,0,.75*k];p.aR=[-1.35*k,0,-.75*k];p.t[0]=-.2*k;p.n[0]=-.08;p.y=.35*Math.max(0,s(clamp(u/.28)*Math.PI));p.t[2]=.012*s(ph*38);break}
    case'lachen':p.t[0]=-.1+.07*s(ph*15);p.n[0]=-.18;p.y=.05*Math.abs(s(ph*15));p.aL=[-.55,0,.2];p.aR=[-.95,0,.28];break;
    case'schulterzucken':{const k=ease(u/.25);p.aL=[-.55*k,0,.72*k];p.aR=[-.55*k,0,-.72*k];p.n[2]=.16*k;break}
    case'handy':p.aR=[-1.12,0,.3];p.aL[0]=-.12;p.n[0]=.3;p.n[1]=-.08;p.t[0]=.05;break;
    case'denken':p.aR=[-1.95,0,.55];p.aL=[-.62,0,-.42];p.n[0]=.06;p.n[2]=-.1;break;
    case'klopfen':p.aR=[-1.62+.3*Math.max(0,s(ph*26))*(u<.75?1:0),0,.05];p.t[0]=.06;break;
    case'anhalten':p.aR=[-1.55*out(u/.18),0,-.05];break;
    case'sitzen':p.lL[0]=p.lR[0]=-1.5;p.y=o.sitz-2.12+.28;p.aL[0]=p.aR[0]=-.55;p.n[0]+=.03;break;
    case'fallen':{const k=ease(u/.45);p.t[0]=0;p.fall=k;p.aL=[-.6*k,0,1.2*k];p.aR=[-.6*k,0,-1.2*k];p.lL[0]=-.4*k;break}
    case'springen':{const q=(u*1.6)%1;p.y=1.5*s(q*Math.PI);p.aL=[-2.4*s(q*Math.PI),0,.3];p.aR=[-2.4*s(q*Math.PI),0,-.3];p.lL[0]=-.5*s(q*Math.PI);break}
    case'jubeln':{const q=Math.abs(s(ph*7));p.y=.5*q;p.aL=[-2.8,0,.35+.1*q];p.aR=[-2.8,0,-.35-.1*q];p.n[0]=-.12;break}
    case'kopfschuetteln':p.n[1]=.42*s(ph*9);break;case'nicken':p.n[0]=.22*s(ph*8);break;
    case'starren':p.n=[.05,0,.14*ease(u/1.2)];p.t[0]=.03;p.aL=[0,0,.03];p.aR=[0,0,-.03];break;
    case'essen':p.aR=[-1.7+.25*s(ph*3),0,.4];p.lL[0]=p.lR[0]=-1.5;p.y=2.25-2.12;p.n[0]=.1;break;
    case'arbeiten':p.aR=[-1.1+.25*s(ph*4),0,.15];p.aL=[-1.0-.2*s(ph*4+1),0,-.15];p.n[0]=.22;break;
  }
  return p;
}
function lerpPose(a,b,k){const o={};for(const q in a){if(Array.isArray(a[q]))o[q]=a[q].map((v,i)=>mix(v,b[q][i],k));else o[q]=mix(a[q]||0,b[q]||0,k)}o.fall=mix(a.fall||0,b.fall||0,k);return o}
const MOVE={gehen:6.2,rennen:12,schleichen:3};
/* Rollen je Szene: Liste von Abschnitten mit Weg, Blick, Gesicht */
function direct(s,p,zi,set){
  const z=s.szenen[zi],S=p.S.filter(x=>x.z===zi),M=set.marks,used=new Set(),R={};
  const need=new Map();for(const d of z.da)need.set(d.wer,d.wo);for(const x of S){for(const q of[x.q.wer,...x.q.fokus,...x.q.tut.map(t=>t.wer)])if(q&&!need.has(q))need.set(q,null)}
  const home={};const free=()=>['a','b','c','d'].find(m=>!used.has(m))||'d';for(const[,wo]of need)if(wo)used.add(wo);for(const[id,w0]of need){let wo=w0;if(!wo){wo=free();used.add(wo)}home[id]=wo}
  for(const x of S){const q=x.q;if(q.kamera==='schulter'&&q.fokus.length===2){let a=q.tut.find(t=>t.wer===q.fokus[0]);if(!a){a={wer:q.fokus[0],was:q.wer===q.fokus[0]?'reden':'starren',gesicht:null,ding:null};q.tut.push(a)}if(!MOVE[a.was]){a.zu=q.fokus[1];a.voll=true}}}
  const posOf=(id,t)=>R[id]?R[id].at(t):{pos:M[home[id]]||M.a};
  for(const[id,w0]of need){const wo=home[id];const m=M[wo]||M.a;
    let pos=[m[0],m[1]],ry=m[2],was=/^sitz/.test(wo)?'sitzen':'stehen',emo='neutral',ding='nichts',vis=true;const seg=[];const firstMention=S.findIndex(x=>x.q.tut.some(t=>t.wer===id&&t.was==='erscheinen'));if(firstMention>=0)vis=false;
    seg.push({t:-1,b:S[0].a,was,from:pos,to:pos,ry,ry0:ry,emo,ding,vis,sit:/^sitz/.test(wo)});
    S.forEach((x,k)=>{const acts=x.q.tut.filter(t=>t.wer===id),sp=x.q.wer===id;
      if(!acts.length){const w=sp?(was==='sitzen'?'sitzen':'reden'):['gehen','rennen','schleichen','fallen','springen','jubeln','weg','erscheinen','winken','klopfen','umdrehen','erschrecken'].includes(was)?(was==='fallen'?'fallen':'stehen'):was;const e=sp&&x.q.gefuehl!=='neutral'?x.q.gefuehl:emo;const l=seg[seg.length-1];if(w!==l.was||e!==l.emo){was=w;emo=e;seg.push({...l,t:x.sp,b:x.b,was,from:pos,to:pos,ry,ry0:ry,emo})}return}
      acts.forEach((a,j)=>{const t0=x.sp+(x.se-x.sp)*j/acts.length*.9+.02,t1=x.sp+(x.se-x.sp)*(j+1)/acts.length+.1;let to=pos,r=ry;const other=a.zu&&home[a.zu]&&a.zu!==id?posOf(a.zu,t0):null,mk=a.zu&&M[a.zu];emo=a.gesicht||(sp?x.q.gefuehl:emo);if(a.ding)ding=a.ding;let w=a.was;
        if(w==='weg'){vis=false;w='stehen'}if(w==='erscheinen'){vis=true;w='starren'}
        if(MOVE[w]){let g=mk?[mk[0],mk[1]]:other?[other.pos[0]+(pos[0]<other.pos[0]?-2.7:2.7),other.pos[1]+.4]:[pos[0]+(pos[0]>0?-1:1)*2.4,pos[1]+1.6];const dx=g[0]-pos[0],dz=g[1]-pos[1],d=Math.hypot(dx,dz),mx=MOVE[w]*(t1-t0);if(d>.2){r=Math.atan2(dx,dz);to=d>mx*1.5?[pos[0]+dx*mx*1.5/d,pos[1]+dz*mx*1.5/d]:g}}
        else if(w==='umdrehen'){r=ry+Math.PI;w='stehen'}
        else if(w==='sitzen'){const m=M.sitz||M[wo];if(M.sitz){to=pos=[M[a.zu==='sitz2'?'sitz2':'sitz'][0],M[a.zu==='sitz2'?'sitz2':'sitz'][1]];r=M[a.zu==='sitz2'?'sitz2':'sitz'][2]}else w='stehen'}
        else if(other)r=Math.atan2(other.pos[0]-pos[0],other.pos[1]-pos[1])*(a.voll?1:.72);
        else if(mk&&w!=='stehen')r=Math.atan2(mk[0]-pos[0],mk[1]-pos[1]);
        if(a.ding==='handy'||w==='handy')ding='handy';
        seg.push({t:t0,b:t1,was:w,from:pos,to,ry:r,ry0:ry,emo,ding,vis,home:m[2],sit:w==='sitzen'||(seg[seg.length-1].sit&&w!=='gehen'&&w!=='rennen')});pos=to;was=MOVE[w]?'stehen':w;ry=MOVE[w]&&to!==seg[seg.length-1].from?m[2]:r;
        if(MOVE[w])seg.push({t:t1,b:1e9,was:'stehen',from:pos,to:pos,ry,ry0:r,emo,ding,vis});});
    });
    R[id]={seg,at(t){let i=seg.length-1;while(i>0&&seg[i].t>t)i--;const g=seg[i],pv=seg[i-1]||g,k=clamp((t-g.t)/Math.max(.2,g.b-g.t)),mv=!!MOVE[g.was];const pos=[mix(g.from[0],g.to[0],k),mix(g.from[1],g.to[1],k)];const d=Math.hypot(g.to[0]-g.from[0],g.to[1]-g.from[1])*k;return{pos,ry:angMix(g.ry0,g.ry,ease((t-g.t)/(mv?.18:.3))),was:g.was,u:t-g.t,emo:g.emo,ding:g.ding,vis:g.vis,sit:g.sit,dist:d,pw:pv.was,bl:ease((t-g.t)/.22),pd:Math.hypot(pv.to[0]-pv.from[0],pv.to[1]-pv.from[1]),psit:pv.sit}}};
  }
  return R;
}
/* ---- Kamera ---- */
function camera(s,p,zi,set,R){
  const S=p.S.filter(x=>x.z===zi),ids=Object.keys(R),out=[];let lastK='',side=1;
  const seen=(id,t)=>R[id]&&R[id].at(t).vis;
  S.forEach((x,k)=>{const q=x.q,tm=(x.sp+x.se)/2;let F=(q.fokus.length?q.fokus:[q.wer,...q.tut.map(t=>t.wer)].filter(Boolean)).filter((v,i,a)=>a.indexOf(v)===i&&(seen(v,tm)||seen(v,x.se-.05))).slice(0,2);if(!F.length)F=ids.filter(i=>seen(i,tm)).slice(0,2);
    let K=q.kamera||(k===0?(zi===0?'mittel':'weit'):F.length>1?'zwei':['spiel','fahrt','mittel','spiel'][k%4]);if(zi===0&&k===0&&['weit','ueber','spiel','schulter'].includes(K))K='mittel';if(K===lastK&&['nah','weit'].includes(K))K='mittel';if(K==='zwei'&&F.length<2){const o=ids.find(i=>i!==F[0]&&seen(i,tm));if(o)F=[...F,o];else K='mittel'}if(K==='schulter'&&F.length<2){const o=ids.find(i=>i!==F[0]&&seen(i,tm));if(o)F=[F[0],o];else K='nah'}lastK=K;side=-side;
    /* lange Sätze in zwei Einstellungen teilen */
    const parts=x.b-x.a>3.6?[[x.a,x.a+(x.b-x.a)*.52,K],[x.a+(x.b-x.a)*.52,x.b,{nah:'spiel',weit:'spiel',spiel:'mittel',mittel:'spiel',zwei:'spiel',ueber:'mittel',tief:'spiel',fahrt:'mittel',kreis:'mittel',schulter:'spiel'}[K]]]:[[x.a,x.b,K]];
    parts.forEach(([a,b,K],j)=>out.push({a,b,K,F:K==='nah'?[F[0]]:F,side:j?-side:side,x,last:zi===s.szenen.length-1&&k===S.length-1&&j===parts.length-1}))});
  const bx=set.b[0]-.7,bz=set.b[1]-.7;
  const view=(c,t)=>{const u=clamp((t-c.a)/(c.b-c.a)),e=mix(u,ease(u),.5);
    const P=c.F.map(f=>{const r=R[f]?.at(t),g=s.figuren.find(q=>q.id===f)?.groesse||1;return r?{x:r.pos[0],z:r.pos[1],h:5.45*g*(r.sit?.86:1),g,ry:r.ry}:{x:0,z:0,h:5.4,g:1,ry:0}});if(!P.length)P.push({x:0,z:0,h:5.4,g:1,ry:0});
    const X=P.reduce((a,q)=>a+q.x,0)/P.length,Z=P.reduce((a,q)=>a+q.z,0)/P.length,G=Math.max(...P.map(q=>q.g)),top=Math.max(...P.map(q=>q.h)),spr=P.length>1?Math.hypot(P[0].x-P[1].x,P[0].z-P[1].z):0;
    let base=P.length===1?clamp(((P[0].ry+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI,-1.05,1.05)*.72:0;let d,h,ay=top*.72,az,fov=44;
    switch(c.K){
      case'spiel':d=mix(14,12.2,e)*G;h=top+mix(4.4,3.6,e);az=base*.6+c.side*mix(.5,.3,e);ay=top*.56;fov=56;break;
      case'weit':d=mix(20,17,e);h=mix(9.5,8.4,e);az=base*.3+c.side*mix(.42,.3,e);ay=top*.62;fov=50;break;
      case'nah':d=mix(9.6,8.0,e)*G;h=top*1.0;az=base+c.side*mix(.3,.18,e);ay=top*.8;fov=36;break;
      case'ueber':d=mix(12,10.6,e)*G;h=top+mix(5.6,4.8,e);az=base*.6+c.side*mix(.55,.35,e);ay=top*.6;fov=48;break;
      case'tief':d=mix(8.4,7.2,e)*G;h=mix(1.1,1.5,e);az=base+c.side*.24;ay=top*.72;fov=46;break;
      case'fahrt':d=9.6*G;h=top+.9;az=base+c.side*mix(-.62,.38,e);ay=top*.7;fov=44;break;
      case'kreis':d=9*G;h=top+1.2;az=base+c.side*mix(-.85,.85,e);ay=top*.7;break;
      case'schulter':{const o=P[1]||P[0],f=P[0],dx=o.x-f.x,dz=o.z-f.z,L=Math.hypot(dx,dz)||1;const px=o.x+dx/L*6.4-dz/L*3.7*c.side,pz=o.z+dz/L*6.4+dx/L*3.7*c.side;return fin(c,[px,o.h*1.02+mix(1.2,.8,e),pz],[mix(f.x,o.x,.22),f.h*.74,mix(f.z,o.z,.22)],44,u,true)}
      case'zwei':d=Math.max(12.2,spr*2.35+6.4)*mix(1.06,.98,e);h=top+mix(1.5,1.1,e);az=c.side*mix(.3,.16,e);ay=top*.7;fov=42;break;
      default:d=mix(10.6,9.2,e)*G;h=top+mix(1.2,.8,e);az=base+c.side*mix(.36,.22,e);ay=top*.7;fov=42;
    }
    if(P.length>1&&c.K!=='weit'){const q=Math.abs((P[0].x-P[1].x)*Math.cos(az)-(P[0].z-P[1].z)*Math.sin(az)),need=(q+3.4*G)/(2*Math.tan(fov*Math.PI/360)*W/H);if(need>d){h+=(need-d)*.12;d=Math.min(need,24)}}
    return fin(c,[X+Math.sin(az)*d,h,Z+Math.cos(az)*d],[X,ay,Z],fov,u);
  };
  /* Freie Sicht: Seite wählen, auf der nichts vor dem Gesicht steht; sonst von oben */
  const walls=[],ray=new T3.Raycaster();set.g.updateMatrixWorld(true);set.g.traverse(o=>{if(o.isMesh&&!o.material.transparent)walls.push(o)});
  const zu=(c)=>{let n=0;for(const t of[c.a+.05,mix(c.a,c.b,.5),c.b-.05]){const v=view(c,t),r=R[c.F[0]]?.at(t);if(!r)continue;const g=s.figuren.find(q=>q.id===c.F[0])?.groesse||1,H0=new T3.Vector3(r.pos[0],4.7*g*(r.sit?.86:1),r.pos[1]),P=new T3.Vector3(...v.p),D=P.clone().sub(H0),L=D.length();D.normalize();ray.set(H0,D);ray.near=1.2;ray.far=L;if(ray.intersectObjects(walls,false).length)n+=2;
    const others=[...Object.keys(R).filter(i=>i!==c.F[0]).map(i=>R[i].at(t)).filter(q=>q.vis).map(q=>q.pos),...(set.extras||[]).filter(q=>q[3]!=='gehen').map(q=>[q[0],q[1]])];
    for(const q of others){const k=((q[0]-H0.x)*(P.x-H0.x)+(q[1]-H0.z)*(P.z-H0.z))/((P.x-H0.x)**2+(P.z-H0.z)**2||1);if(k>.06&&k<1.05&&Math.hypot(H0.x+(P.x-H0.x)*k-q[0],H0.z+(P.z-H0.z)*k-q[1])<1.7&&mix(H0.y,P.y,k)<6.2)n+=2}}return n};
  for(const c of out){let b=zu(c),K=c.K,S0=c.side;if(!b)continue;let best=[b,K,S0];for(const[k,sd]of[[K,-S0],['ueber',S0],['ueber',-S0],['nah',S0],['nah',-S0]]){if(!best[0])break;c.K=k;c.side=sd;const n=zu(c);if(n<best[0])best=[n,k,sd]}[,c.K,c.side]=best}
  /* Im selben Ort gleitet die Kamera weiter, harte Schnitte bleiben für Pointen und große Wechsel */
  for(let i=1;i<out.length;i++){const c=out[i],q=out[i-1];if([c.K,q.K].some(k=>k==='nah'||k==='schulter'))continue;const A=view(q,q.b),B=view(c,c.a+.6),d=Math.hypot(...A.p.map((v,j)=>v-B.p[j])),l=Math.hypot(...A.l.map((v,j)=>v-B.l[j]));if(d<9&&l<6&&c.b-c.a>.9)c.glide=q}
  return t=>{let i=out.length-1;while(i>0&&out[i].a>t)i--;const c=out[i],v=view(c,t);if(!c.glide||t-c.a>=.7)return v;const w=view(c.glide,c.glide.b),k=ease((t-c.a)/.7);return{...v,p:v.p.map((x,j)=>mix(w.p[j],x,k)),l:v.l.map((x,j)=>mix(w.l[j],x,k)),fov:mix(w.fov,v.fov,k)}};
  function fin(c,p,l,fov,u,sh){if(set.innen){const zmax=bz+(sh?0:11);p[0]=clamp(p[0],-bx,bx);p[2]=clamp(p[2],-bz,zmax);p[1]=Math.min(p[1],9.4)}else{const m=set.name==='strasse'?8.2:set.name==='wald'?4.6:set.name==='dach'?15:30;p[0]=clamp(p[0],-m,m)}return{p,l,fov,c,u}}
}
/* ---- Bild ---- */
function stage(canvas){
  const gl=new T3.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});gl.setPixelRatio(1);gl.setSize(W,H,false);gl.shadowMap.enabled=true;gl.shadowMap.type=T3.PCFSoftShadowMap;gl.toneMapping=T3.ACESFilmicToneMapping;gl.outputColorSpace=T3.SRGBColorSpace;
  canvas.width=W;canvas.height=H;const x=canvas.getContext('2d',{alpha:false});const sm=document.createElement('canvas');sm.width=135;sm.height=240;const sx=sm.getContext('2d');const md=document.createElement('canvas');md.width=45;md.height=80;const mx=md.getContext('2d');
  const vg=document.createElement('canvas');vg.width=270;vg.height=480;{const v=vg.getContext('2d'),g=v.createRadialGradient(135,220,120,135,240,330);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(4,6,16,.62)');v.fillStyle=g;v.fillRect(0,0,270,480);const b=v.createLinearGradient(0,300,0,480);b.addColorStop(0,'rgba(0,0,0,0)');b.addColorStop(1,'rgba(0,0,0,.34)');v.fillStyle=b;v.fillRect(0,0,270,480)}
  return{gl,x,sm,sx,md,mx,vg};
}
function prepare(s,p){
  const sets=s.szenen.map(z=>null),cam=new T3.PerspectiveCamera(44,W/H,.1,420);
  const get=i=>{for(let j=0;j<sets.length;j++)if(sets[j]&&j!==i&&j<i-1)sets[j]=null;return sets[i]??=(()=>{const z=s.szenen[i],set=Welt.build(z),sc=new T3.Scene();sc.fog=set.fog;sc.background=new T3.Color(set.fog.color);sc.add(set.g);const R=direct(s,p,i,set),fig={};for(const id in R){fig[id]=Welt.figure(s.figuren.find(f=>f.id===id));sc.add(fig[id].g)}
    const ex=(set.extras||[]).map((e,k)=>{const f=Welt.figure({...Welt.EXTRA[(k+i*2)%Welt.EXTRA.length],...(z.ort==='imbiss'&&e[3]==='arbeiten'?{oben:'schuerze',haare:'kurz',bart:1}:{})});f.g.position.set(e[0],0,e[1]);f.g.rotation.y=e[2];sc.add(f.g);return{f,e,s:k*2.7+1}});
    const key=new T3.DirectionalLight(set.innen?'#fff1de':z.licht==='tag'?'#fff':'#cfdcff',{tag:.25,abend:.8,nacht:.95,grusel:1.25}[z.licht]*(set.innen?.5:1));sc.add(key,key.target);const lamps=[];set.g.traverse(o=>{if(o.isPointLight)lamps.push(o);if(o.isSprite)lamps.push(o)});const glows=[];return{key,set,sc,R,fig,ex,lamps,cam:camera(s,p,i,set,R)}})()};
  return{get,cam};
}
function put(f,a,t,seed,set,talk){
  const o={dist:a.dist,sitz:set.sitz||2.1};let P=pose(a.was,a.u,t+seed,o);if(a.sit&&a.was!=='sitzen'){const q=pose('sitzen',a.u,t+seed,o);P={...P,lL:q.lL,lR:q.lR,y:q.y}}
  if(a.bl<1){let Q=pose(a.pw,9,t+seed,{dist:a.pd,sitz:o.sitz});if(a.psit&&a.pw!=='sitzen'){const q=pose('sitzen',9,t+seed,o);Q={...Q,lL:q.lL,lR:q.lR,y:q.y}}if(a.pw==='springen'||a.pw==='jubeln')Q.y=0;P=lerpPose(Q,P,a.bl)}
  const J=f.J;f.g.visible=a.vis;f.g.position.set(a.pos[0],P.y*(f.f.groesse||1),a.pos[1]);f.g.rotation.set(-(P.fall||0)*1.45,a.ry,0);if(P.fall)f.g.position.y+=P.fall*.55;
  J.aL.rotation.set(...P.aL);J.aR.rotation.set(...P.aR);J.lL.rotation.set(...P.lL);J.lR.rotation.set(...P.lR);J.tor.rotation.set(...P.t);J.nk.rotation.set(...P.n);J.hip.position.y=2.12;
  const bk=((t+seed*1.7)%3.4)<.12&&a.emo!=='schock';f.face(a.emo,talk,bk);f.hold(a.ding);
}
/* Mundbewegung aus der Lautstärke */
function mouth(p,vo,x,t){const v=vo[x.i],k=Math.floor((t-x.sp)*v.sr*v.pitch);if(k<0||k>=v.pcm.length)return 0;let m=0;for(let j=k;j<k+700&&j<v.pcm.length;j+=9)m=Math.max(m,Math.abs(v.pcm[j]));m*=v.gain;return m>.42?2:m>.13?1:0}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function frame(st,s,p,vo,rig,t,clean){
  const{gl,x}=st;let i=p.S.length-1;while(i>0&&p.S[i].a>t)i--;const S=p.S[i],q=S.q,Z=rig.get(S.z),{set,sc}=Z;
  for(const id in Z.R){const a=Z.R[id].at(t),n=s.figuren.findIndex(f=>f.id===id),talk=q.wer===id?mouth(p,vo,S,t):0;put(Z.fig[id],a,t,n*1.3,set,talk);const f=s.figuren[n];if(f.leer&&a.was==='stehen')Z.fig[id].J.nk.rotation.z+=.1}
  for(const e of Z.ex){const w=e.e[3],T=t+e.s;if(w==='gehen'){const d=((T*3.6)%34)-17,r=e.e[2];put(e.f,{pos:[e.e[0]+Math.sin(r)*d,e.e[1]+Math.cos(r)*d],ry:r,was:'gehen',u:9,emo:'neutral',ding:'nichts',vis:true,dist:T*3.6,bl:1},t,e.s,set,0)}else put(e.f,{pos:[e.e[0],e.e[1]],ry:e.e[2],was:w,u:9,emo:'neutral',ding:w==='essen'?'doener':'nichts',vis:true,dist:0,bl:1,sit:w==='sitzen'},t,e.s,{sitz:w==='sitzen'?2:2.2},w==='reden'&&Math.sin(T*9)>.2?1:0)}
  if(set.leaf){const on=p.S.some(y=>y.z===S.z&&y.q.fx==='tuer'&&t>y.q.fxt);const y0=p.S.find(y=>y.z===S.z&&y.q.fx==='tuer');set.leaf.rotation.y=on?-1.25*ease((t-y0.q.fxt)/.9):0}
  const f=q.fx,dt=t-q.fxt,act=dt>=0;let lum=1;if(f==='flackern'&&act&&dt<1.5)lum=Math.sin(t*61)+Math.sin(t*37)>.1?.25:1;if(f==='dunkel'&&act)lum=.05;
  for(const l of Z.lamps){if(l.isSprite)l.material.opacity=l.userData.a*lum;else l.intensity=l.userData.i*lum}
  gl.toneMappingExposure=set.exp*(set.innen?mix(.42,1,lum):f==='dunkel'?mix(.3,1,lum):1)*(f==='blitz'&&act&&dt<.5?1+2.2*Math.abs(Math.sin(dt*26))*(1-dt*2):1);
  const c=Z.cam(t),cam=rig.cam;let fov=c.fov;if(f==='zoom'&&act)fov*=1-.24*out(dt/.16);if(f==='standbild'&&act)fov*=1-.12*out(dt/.2);
  const hx=Math.sin(t*1.3)*.05+Math.sin(t*2.1)*.03,hy=Math.sin(t*1.7+1)*.045;let sh=0;if(['wackeln','schreck','blitz','klopf'].includes(f)&&act)sh=Math.max(0,1-dt/.55)*(f==='wackeln'?.5:.26);
  cam.fov=fov;cam.position.set(c.p[0]+hx+Math.sin(t*71)*sh,c.p[1]+hy+Math.sin(t*83+2)*sh,c.p[2]);cam.lookAt(c.l[0]+hx*.4,c.l[1]-(c.c.K==='weit'?1.6:c.c.K==='nah'?(c.c.x.q.nachricht?-.55:.45):.7),c.l[2]);cam.updateProjectionMatrix();{cam.updateMatrixWorld();const id=[q.wer,...q.fokus,...q.tut.map(a=>a.wer),...Object.keys(Z.R)].find(i=>i&&Z.R[i]?.at(t).vis);if(id){const r=Z.R[id].at(t),g=s.figuren.find(f=>f.id===id)?.groesse||1,v=(y)=>new T3.Vector3(r.pos[0],y*g*(r.sit?.88:1),r.pos[1]).project(cam),a=v(5.7),b=v(3.3);st.hd={x:(a.x+1)/2*W,y:(1-a.y)/2*H,u:Math.abs(a.y-b.y)/2*H/2.4,cy:(1-b.y)/2*H}}else st.hd=null}Z.key.position.set(c.p[0]+3,c.p[1]+4,c.p[2]);Z.key.target.position.set(...c.l);Z.key.intensity=(Z.key.userData.i??=Z.key.intensity)*(f==='dunkel'?mix(.25,1,lum):1);
  gl.render(sc,cam);const im=gl.domElement;
  x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(im,0,0,W,H);
  /* Glanz um helle Stellen */
  st.sx.globalCompositeOperation='copy';st.sx.drawImage(im,0,0,135,240);st.sx.globalCompositeOperation='multiply';st.sx.drawImage(st.sm,0,0);st.sx.drawImage(st.sm,0,0);st.mx.globalCompositeOperation='copy';st.mx.imageSmoothingQuality='high';st.mx.drawImage(st.sm,0,0,45,80);
  x.imageSmoothingQuality='high';x.globalCompositeOperation='screen';x.globalAlpha=.34;x.drawImage(st.sm,0,0,W,H);x.globalAlpha=.4;x.drawImage(st.md,0,0,W,H);x.globalAlpha=1;
  /* Farbstimmung */
  x.globalCompositeOperation='soft-light';const Lz=s.szenen[S.z].licht;x.globalAlpha=.34;x.fillStyle=f==='rot'&&act?'#ff1212':Lz==='grusel'?'#0f5f66':Lz==='nacht'?(set.innen?'#ff9a4a':'#3558c8'):Lz==='abend'?'#ff8a4d':'#ffd9a0';x.fillRect(0,0,W,H);
  if(f==='rot'&&act){x.globalCompositeOperation='multiply';x.globalAlpha=.55*(.8+.2*Math.sin(t*9));x.fillStyle='#ff3a2c';x.fillRect(0,0,W,H)}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;
  if(f==='standbild'&&act){x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(0,0,W,H);x.globalCompositeOperation='overlay';x.globalAlpha=.55;x.fillStyle='#b9b9b9';x.fillRect(0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='source-over';if(dt<.1){x.fillStyle=`rgba(255,255,255,${.8*(1-dt/.1)})`;x.fillRect(0,0,W,H)}}
  if(f==='glitch'&&act&&dt<.6){const r=Welt.rnd(Math.floor(t*18)+5);for(let k=0;k<9;k++){const y=r()*H,h=14+r()*110,d=(r()-.5)*150;x.drawImage(st.x.canvas,0,y,W,h,d,y,W,h)}x.globalCompositeOperation='screen';x.globalAlpha=.3;x.fillStyle=r()<.5?'#ff0040':'#00d0ff';x.fillRect(0,r()*H,W,60);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  x.drawImage(st.vg,0,0,W,H);
  /* Übergang: kurzer Blitz-Wisch am Szenenwechsel */
  if(S.first&&S.z>0){const k=(t-S.a)/.16;if(k<1){x.fillStyle=`rgba(0,0,0,${.75*(1-k)})`;x.fillRect(0,0,W,H)}}
  if(!clean){sticker(x,S,t,st.hd);overlay(x,s,p,S,t)}
}
/* Comic-Sticker: einer pro Satz, kurz, nie vor dem Gesicht */
function sticker(x,S,t,h){
  const n=S.q.sticker,d=t-S.sp-.15;if(!h||n==='keiner'||d<0||d>1.7)return;const u=clamp(h.u,46,190),on=out(d/.14)*(d>1.45?1-(d-1.45)/.25:1);x.save();x.lineJoin='round';x.textAlign='center';x.textBaseline='middle';
  const T=(c,X,Y,f,col,r)=>{x.save();x.translate(clamp(X,70,W-70),Math.max(170,Y));x.rotate(r);x.scale(on,on);x.font=`800 ${f}px ${sans}`;x.lineWidth=f*.2;x.strokeStyle='#0b0c10';x.strokeText(c,0,0);x.fillStyle=col;x.fillText(c,0,0);x.restore()};
  if(n==='fragen')for(let i=0;i<3;i++)if(d>i*.13)T('?',h.x+(i-1)*u*1.5,h.y-u*(.5+(i===1?.5:0))+Math.sin(t*5+i)*8,u*1.25,'#ffd23f',(i-1)*.22);
  if(n==='schock')T('!',h.x+u*1.9,h.y-u*.1,u*2.1,'#ff4a2e',.16+Math.sin(t*40)*.03*Math.max(0,1-d));
  if(n==='zzz')for(let i=0;i<3;i++){const k=(d*.6+i*.33)%1;x.globalAlpha=1-k*k;T('Z',h.x+u*(.9+k*1.5),h.y-u*k*2.1,u*(.55+k*.8),'#fff',.2)}
  if(n==='tempo'){const r=Welt.rnd(Math.floor(t*15)+3);x.strokeStyle='rgba(255,255,255,.92)';x.lineCap='round';for(let i=0;i<20;i++){const a=i/20*Math.PI*2+r()*.2,R=u*(3.6+r()*.7),L=u*(1+r()*1.6);x.lineWidth=5+r()*7;x.beginPath();x.moveTo(h.x+Math.cos(a)*R,h.cy+Math.sin(a)*R*1.2);x.lineTo(h.x+Math.cos(a)*(R+L),h.cy+Math.sin(a)*(R+L)*1.2);x.stroke()}}
  x.restore();
}
const sans='Outfit,"Helvetica Neue",Arial,sans-serif';
function overlay(x,s,p,S,t){
  const q=S.q;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  if(q.nachricht){const k=out((t-S.sp)/.28),y=mix(-260,250,k);x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=40;x.shadowOffsetY=14;x.fillStyle='rgba(28,30,38,.94)';rr(x,90,y,900,218,46);x.fill();x.restore();x.fillStyle='#34c759';rr(x,126,y+38,92,92,24);x.fill();x.fillStyle='#fff';rr(x,146,y+60,52,38,17);x.fill();x.beginPath();x.moveTo(156,y+92);x.lineTo(152,y+112);x.lineTo(174,y+96);x.fill();
    x.textAlign='left';x.fillStyle='#fff';x.font=`600 40px ${sans}`;x.fillText(q.nachricht.von,250,y+58);x.fillStyle='#9aa0ad';x.font=`400 32px ${sans}`;x.textAlign='right';x.fillText(s.sprache==='en'?'now':'jetzt',950,y+58);x.textAlign='left';x.fillStyle='#e9ecf2';let fs=42;x.font=`400 ${fs}px ${sans}`;const w=q.nachricht.text.split(' '),L=[''];for(const a of w){const c=L[L.length-1];if(x.measureText(c+' '+a).width>690&&c)L.push(a);else L[L.length-1]=c?c+' '+a:a}L.slice(0,2).forEach((l,i)=>x.fillText(l,250,y+(L.length>1?108:122)+i*52));x.textAlign='center'}
  if(q.gross){const a=S.se-.32,k=(t-a)/.16;if(k>0){const z=mix(1.7,1,out(k));x.save();x.translate(W/2,q.nachricht?590:330);x.scale(z,z);x.rotate(-.035);x.globalAlpha=clamp(k*2);let f=150;const T=q.gross.toUpperCase();x.font=`600 ${f}px ${sans}`;while(x.measureText(T).width>920&&f>54){f-=6;x.font=`600 ${f}px ${sans}`}x.lineWidth=f*.2;x.strokeStyle='#0b0c10';x.strokeText(T,0,0);x.fillStyle='#ffd23f';x.fillText(T,0,0);x.restore()}}
  const c=p.caps.find(c=>t>=c.a-.02&&t<c.b);if(c){const y=1320;let fs=104;const tx=c.w.map(w=>w.t);x.font=`600 ${fs}px ${sans}`;let tw=x.measureText(tx.join(' ')).width;while(tw>930&&fs>48){fs-=4;x.font=`600 ${fs}px ${sans}`;tw=x.measureText(tx.join(' ')).width}const sp=x.measureText(' ').width,k=.9+.1*out((t-c.a)/.09);x.save();x.translate(W/2,y);x.scale(k,k);let X=-tw/2;x.textAlign='left';
    c.w.forEach((w,i)=>{const on=t>=w.a-.02&&(i===c.w.length-1||t<c.w[i+1].a-.02),ww=x.measureText(w.t).width;x.lineWidth=fs*.24;x.strokeStyle='#0b0c10';x.strokeText(w.t,X,0);X+=ww+sp});X=-tw/2;c.w.forEach((w,i)=>{const on=t>=w.a-.02&&(i===c.w.length-1||t<c.w[i+1].a-.02),ww=x.measureText(w.t).width;x.fillStyle=on?'#ffd23f':'#fff';x.fillText(w.t,X,0);X+=ww+sp});x.restore();x.textAlign='center'}
}
/* ---- Alles zusammen ---- */
async function fonts(){try{await Promise.all([document.fonts.load('600 80px Outfit'),document.fonts.load('800 80px Outfit')])}catch{}}
/* pre: vorab eingesprochene Sätze (Stimme A), gleiche Form wie das Ergebnis von voices(), Lücken spricht das Gerät */
async function make(story,{canvas,prog=()=>{},own=null,stop=()=>false,pre=[]}={}){
  const s=check(story);await fonts();const vo=await voices(s,prog,pre);if(stop())throw new Error('stop');
  const p=plan(s,vo);prog({schritt:'ton'});const au=await Ton.mix({D:p.D,clips:p.clips,fx:p.fx,style:s.musik,own,orte:p.S.filter(q=>q.first).map((q,i,a)=>({a:q.a,b:a[i+1]?.a??p.D,ort:s.szenen[q.z].ort,licht:s.szenen[q.z].licht}))});
  const MB=await import(new URL('lib/mb.js',document.baseURI).href);
  if(typeof VideoEncoder==='undefined')throw new Error('Dieses Gerät kann keine Videos erzeugen. Aktualisiere iOS.');
  if(!(await MB.canEncodeAudio('aac'))){const A=await import(new URL('lib/aac.js',document.baseURI).href);A.registerAacEncoder()}
  const st=stage(canvas),rig=prepare(s,p);const target=new MB.BufferTarget(),outp=new MB.Output({format:new MB.Mp4OutputFormat({fastStart:'in-memory'}),target});
  /* Bibliothek nimmt höchstens 32 MB je Datei */const br=Math.min(5.6e6,Math.floor(27e6*8/p.D-170e3)),vc=await MB.getFirstEncodableVideoCodec(['avc','hevc','vp9'],{width:W,height:H,bitrate:br});if(!vc)throw new Error('Dieses Gerät kann keine Videos in dieser Größe erzeugen. Aktualisiere iOS.');
  const vs=new MB.CanvasSource(canvas,{codec:vc,bitrate:br,keyFrameInterval:2,latencyMode:'quality'}),as=new MB.AudioBufferSource({codec:'aac',bitrate:160e3});outp.addVideoTrack(vs,{frameRate:FPS});outp.addAudioTrack(as);await outp.start();
  const n=Math.ceil(p.D*FPS),t0=performance.now();const sound=as.add(au);let pic=null;
  try{for(let i=0;i<n;i++){if(stop())throw new Error('stop');frame(st,s,p,vo,rig,i/FPS);await vs.add(i/FPS,1/FPS);if(i%4===0){prog({schritt:'bild',k:i+1,n,rest:(performance.now()-t0)/(i+1)*(n-i-1)/1000});await new Promise(r=>setTimeout(r))}}
    /* die letzten drei Bilder sind das Cover, damit TikTok es als Titelbild nehmen kann */
    pic=cover(st,s,p,vo,rig);for(let i=0;i<3;i++)await vs.add((n+i)/FPS,1/FPS);
    await sound;await outp.finalize()}catch(e){try{await outp.cancel()}catch{}throw e}finally{st.gl.dispose();st.gl.forceContextLoss()}
  return{blob:new Blob([target.buffer],{type:'video/mp4'}),D:p.D,story:s,cover:pic,coverMs:Math.round((n+1.5)/FPS*1000)};
}
return{make,pack,preview,coverPic,ADAM,dummy,check,plan,voices,stage,prepare,frame,fonts,V,lines,W,H,FPS};
})();
