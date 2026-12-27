/* Stimmen-Werkstatt: Text -> Laute (espeak) -> Sprache (Piper, ONNX). Läuft komplett auf dem Gerät. */
importScripts('ort.js','phon.js');
const base=new URL('.',self.location.href).href;
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={mjs:base+'ortw.js',wasm:base+'ort.wasm'};
const V={
  de:{parts:['de.0.bin','de.1.bin'],lang:'de',sid:true,sr:22050},
  dew:{parts:['dew.0.bin'],lang:'de',sr:16000},
  /* Alle englischen Stimmen: Kokoro-82M (Apache 2.0) mit eigenem Betonungsregler im Modell */
  kokoro:{parts:['kokoro.0.bin','kokoro.1.bin','kokoro.2.bin'],lang:'en-us'}
};
let cur=null,sess=null;
async function load(url,say){
  const r=await fetch(base+url);if(!r.ok)throw new Error('Datei fehlt: '+url);
  const rd=r.body.getReader(),a=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;say(value.length)}
  const o=new Uint8Array(n);let p=0;for(const x of a){o.set(x,p);p+=x.length}return o;
}
async function use(v){
  if(cur===v)return;if(sess){await sess.release();sess=null}cur=null;
  let got=0;const bs=[];for(const p of V[v].parts)bs.push(await load(p,n=>{got+=n;postMessage({load:got,voice:v})}));
  const all=new Uint8Array(bs.reduce((s,b)=>s+b.length,0));let p=0;while(bs.length){const b=bs.shift();all.set(b,p);p+=b.length}
  sess=await ort.InferenceSession.create(all,{executionProviders:['wasm'],graphOptimizationLevel:'all'});cur=v;
}
let ass={};
async function ids(text,lang){
  const out=[];
  ass.w??=(await fetch(base+'phon.wasm')).arrayBuffer();ass.d??=(await fetch(base+'phon.data.bin')).arrayBuffer();
  const[w,d]=await Promise.all([ass.w,ass.d]);
  const M=await createPiperPhonemize({print:x=>out.push(x),printErr:()=>{},noInitialRun:true,wasmBinary:w.slice(0),getPreloadedPackage:()=>d.slice(0),locateFile:f=>base+f});
  M.callMain(['-l',lang,'--input',JSON.stringify([{text}]),'--espeak_data','/espeak-ng-data']);
  return JSON.parse(out[0]);
}
/* ---- Adam ---- */
const KV={';':1,':':2,',':3,'.':4,'!':5,'?':6,'—':9,'…':10,'"':11,'(':12,')':13,' ':16,'A':24,'I':25,'O':31,'T':36,'W':39,'Y':41,'ᵊ':42,'a':43,'b':44,'d':46,'e':47,'f':48,'h':50,'i':51,'j':52,'k':53,'l':54,'m':55,'n':56,'o':57,'p':58,'s':61,'t':62,'u':63,'v':64,'w':65,'z':68,'ɑ':69,'æ':72,'ɔ':76,'ð':81,'ʤ':82,'ə':83,'ɛ':86,'ɜ':87,'ɡ':92,'ɪ':102,'ŋ':112,'θ':119,'ɹ':123,'ɾ':125,'ʃ':131,'ʧ':133,'ʊ':135,'ʌ':138,'ʒ':147,'ʔ':148,'ˈ':156,'ˌ':157,'ᵻ':177};
/* espeak-Laute in die Schreibweise, mit der Kokoro trainiert wurde */
const MAP=[['ʔn̩','tᵊn'],['aɪ','I'],['aʊ','W'],['dʒ','ʤ'],['eɪ','A'],['tʃ','ʧ'],['ɔɪ','Y'],['oʊ','O'],['əl','ᵊl'],['ɚ','əɹ'],['ɜːɹ','ɜɹ'],['ɜː','ɜɹ'],['g','ɡ'],['r','ɹ'],['x','k'],['ç','k'],['ɐ','ə'],['ɬ','l'],['ɾ','T'],['ʔ','t'],['ː',''],['̩',''],['̃','']];
const stile={};
async function kokoro({text,stil='am_adam',speed,emph=1.2,lift=1.06}){
  const style=stile[stil]??=new Float32Array(await(await fetch(base+'stil/'+stil+'.bin')).arrayBuffer());
  /* Auslassungspunkte und Gedankenstriche gehen als Semikolon durch espeak und werden danach zur Kunstpause */
  text=text.replace(/;/g,',').replace(/(\.{2,}|…)\s*$/,'.').replace(/\s*(\.{2,}|…|\s[-–—]\s|—)\s*/g,'; ').replace(/’/g,"'");
  let ph=(await ids(text,'en-us')).phonemes;ph=(Array.isArray(ph)?ph.flat(9).join(''):String(ph)).normalize('NFD').replace(/ç/g,'ç');for(const[a,b]of MAP)ph=ph.split(a).join(b);
  ph=ph.replace(/;/g,'…').replace(/([.!?…,:])(?=[^\s.!?…,:"])/g,'$1 ');
  const t=[...ph].filter(c=>c in KV).slice(0,500);while(t.length&&t[0]===' ')t.shift();while(t.length&&t[t.length-1]===' ')t.pop();const n=t.length,F=(d,s)=>new ort.Tensor('float32',d,s);if(!n)throw new Error('Ein Satz ist leer.');
  const r=await sess.run({input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...t.map(c=>KV[c]),0],BigInt),[1,n+2]),style:F(style.slice(n*256,n*256+256),[1,256]),speed:F([speed],[1]),emph:F([emph],[1]),lift:F([lift],[1])});
  const a=r.waveform.data,d=r.durations.data,S=600,SR=24000;
  /* Stille am Rand weg, Wortzeiten aus den Laut-Dauern */
  const tot=d.reduce((x,y)=>x+y,0),k=a.length/S/tot;let th=0;for(const v of a)th=Math.max(th,Math.abs(v));th*=.02;let i0=0,i1=a.length-1;while(i0<i1&&Math.abs(a[i0])<th)i0++;while(i1>i0&&Math.abs(a[i1])<th)i1--;i0=Math.max(0,i0-480);i1=Math.min(a.length,i1+960);
  const w=[],L=(i1-i0)/SR;let c=d[0]*k*S,s=null;for(let i=0;i<n;i++){const e=c+d[i+1]*k*S;if(t[i]===' '){if(s!=null){w.push([s,c]);s=null}}else if(s==null&&!/[;:,.!?—…"()]/.test(t[i]))s=c;c=e}if(s!=null)w.push([s,c]);
  return{pcm:Float32Array.from(a.subarray(i0,i1)),sr:SR,words:w.map(q=>q.map(x=>Math.max(0,Math.min(L,(x-i0)/SR)))),laute:t.join('')};
}
async function speak({voice,text,sid=4,speed=1,noise=.667,noisew=.8,stil,emph,lift}){
  await use(voice);if(voice==='kokoro')return kokoro({text,stil,speed,emph,lift});const j=await ids(text,V[voice].lang);
  /* Kerstin kennt nur 130 Laute: ç kommt als c + Häkchen (140) an, alles Unbekannte fällt samt Pause weg */
  if(voice==='dew'){const q=j.phoneme_ids,o=[];for(let i=0;i<q.length;i++){if(q[i]===16&&q[i+2]===140){o.push(40);i+=2;continue}if(q[i]===154){o.push(66);continue}if(q[i]>129){if(q[i+1]===0)i++;continue}o.push(q[i])}j.phoneme_ids=o}
  const n=j.phoneme_ids.length;
  const f={input:new ort.Tensor('int64',BigInt64Array.from(j.phoneme_ids,BigInt),[1,n]),input_lengths:new ort.Tensor('int64',[BigInt(n)],[1]),scales:new ort.Tensor('float32',[noise,1/speed,noisew],[3])};
  if(V[voice].sid)f.sid=new ort.Tensor('int64',[BigInt(sid)],[1]);
  const r=await sess.run(f);let a,dur;for(const k in r){if(k==='output')a=r[k].data;else dur=r[k].data}
  /* Wortzeiten: Laut-Dauern (256 Samples je Schritt), Wörter durch Leerzeichen-Laut (3) getrennt */
  const w=[];let t=0,s=null;const S=256/V[voice].sr;
  for(let i=0;i<n;i++){const q=j.phoneme_ids[i],e=t+dur[i]*S;if(q===3||q===1||q===2){if(s!=null){w.push([s,t]);s=null}}else if(q!==0&&s==null)s=t;t=e}
  if(s!=null)w.push([s,t]);
  return{pcm:Float32Array.from(a),sr:V[voice].sr,words:w};
}
let q=Promise.resolve();
onmessage=e=>{const{id,...m}=e.data;q=q.then(async()=>{try{const r=await speak(m);postMessage({id,...r},[r.pcm.buffer])}catch(x){postMessage({id,error:String(x&&x.message||x)})}})};
