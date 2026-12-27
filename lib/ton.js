/* Ton: Stimmen mischen, Musik und Geräusche erzeugen. Alles selbst synthetisiert. */
const Ton=(()=>{
const SR=44100;
const R=(()=>{let a=9;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
function noise(c,d=2){const b=c.createBuffer(1,Math.ceil(d*SR),SR),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=R()*2-1;return b}
function ir(c,d,k){const b=c.createBuffer(2,Math.ceil(d*SR),SR);for(let q=0;q<2;q++){const x=b.getChannelData(q);let l=0;for(let i=0;i<x.length;i++){l+=((R()*2-1)-l)*.45;x[i]=l*Math.exp(-i/SR*k)}}return b}
const hz=p=>440*2**((p-69)/12);
function tools(c,out,N){
  const g=(v,to=out)=>{const q=c.createGain();q.gain.value=v;q.connect(to);return q};
  const env=(p,t,a,v,d,e=.0001)=>{p.setValueAtTime(e,Math.max(0,t));p.linearRampToValueAtTime(v,t+a);p.exponentialRampToValueAtTime(e,t+a+d)};
  const osc=(type,f,t,d,v,o={})=>{const s=c.createOscillator(),q=c.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.in||d));if(o.det)s.detune.value=o.det;env(q.gain,t,o.a||.004,v,d);let l=s;if(o.lp){const b=c.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(o.lp,t);if(o.lpTo)b.frequency.exponentialRampToValueAtTime(o.lpTo,t+d);s.connect(b);l=b}l.connect(q);q.connect(o.out||out);s.start(t);s.stop(t+(o.a||.004)+d+.05)};
  const nz=(t,d,v,o={})=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),q=c.createGain();s.buffer=N;s.loop=true;b.type=o.type||'bandpass';b.Q.value=o.q||.8;b.frequency.setValueAtTime(o.f||1200,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+(o.in||d));env(q.gain,t,o.a||.004,v,d);s.connect(b);b.connect(q);q.connect(o.out||out);s.start(t,R()*1.2);s.stop(t+(o.a||.004)+d+.05)};
  return{g,osc,nz,env};
}
const FX={
  wusch:(x,t)=>x.nz(t-.12,.26,.34,{f:500,to:3200,a:.12,q:1.1}),
  knall:(x,t)=>{x.osc('sine',95,t,1.1,.95,{to:32,in:.5});x.nz(t,.5,.4,{f:900,to:120,type:'lowpass'});x.osc('triangle',52,t,1.6,.35,{to:36})},
  steigt:(x,t)=>{x.nz(t-1.1,.1,.32,{f:300,to:6500,in:1.1,a:1.08,q:.7});x.osc('sawtooth',90,t-1.1,.08,.07,{to:420,in:1.1,a:1.08,lp:1800})},
  ping:(x,t)=>{x.osc('sine',1318,t,.5,.26);x.osc('sine',1976,t+.09,.7,.22)},
  klopf:(x,t)=>{for(const d of[0,.24,.48]){x.osc('sine',170,t+d,.11,.8,{to:80});x.nz(t+d,.06,.4,{f:700})}},
  schritt:(x,t)=>{x.osc('sine',120,t,.07,.2,{to:60});x.nz(t,.05,.11,{f:1700})},
  tuer:(x,t)=>{for(let i=0;i<9;i++)x.osc('sawtooth',210+i*22+R()*40,t+i*.075,.07,.05,{lp:1500});x.osc('sine',90,t+.75,.18,.5,{to:50})},
  herz:(x,t)=>{for(const d of[0,.9]){x.osc('sine',62,t+d,.17,.85,{to:40});x.osc('sine',56,t+d+.24,.2,.6,{to:38})}},
  glitch:(x,t)=>{for(let i=0;i<9;i++)x.osc(i%2?'square':'sawtooth',120+R()*2600,t+i*.035,.03,.1,{lp:4200})},
  donner:(x,t)=>{x.nz(t,.12,.6,{f:3800,type:'highpass'});x.nz(t+.05,2.4,.55,{f:420,to:70,type:'lowpass'})},
  bling:(x,t)=>{[0,4,7,12].forEach((n,i)=>x.osc('triangle',hz(84+n),t+i*.055,.5,.17))},
  boing:(x,t)=>{x.osc('sine',180,t,.4,.42,{to:620,in:.18});x.osc('sine',620,t+.18,.25,.22,{to:260})},
  aus:(x,t)=>{x.osc('sawtooth',420,t,.7,.17,{to:36,lp:1600});x.nz(t,.05,.5,{f:2600})},
  schreck:(x,t)=>{for(const p of[74,75,81,86.5])x.osc('sawtooth',hz(p),t,1.0,.09,{lp:5200,lpTo:900,a:.008});x.osc('sine',70,t,.9,.85,{to:34})}
};
/* Musik: vier Stimmungen, 8-taktige Schleifen */
function music(c,out,wet,N,D,style){
  const x=tools(c,out,N),w=(v)=>{const q=c.createGain();q.gain.value=v;q.connect(wet);q.connect(out);return q};
  const pad=(p,t,d,v,o)=>{for(const e of[-7,6])x.osc('sawtooth',hz(p),t,d*.35,v,{a:d*.62,det:e,lp:o.lp||620,out:o.out})};
  if(style==='grusel'||style==='spannung'){
    const bpm=style==='grusel'?84:112,b=60/bpm,ch=style==='grusel'?[[38,53,57,62],[34,53,58,62],[36,51,55,60],[33,52,57,61]]:[[38,57,62,65],[41,57,60,65],[34,58,62,65],[33,57,61,64]];
    const pl=w(.6),pd=w(.5);const mot=[0,2,1,3,2,1,3,2];
    for(let t=0,k=0;t<D;t+=b*4,k++){const h=ch[(k>>(style==='grusel'?0:0))%4];for(const p of h.slice(1))pad(p,t,b*4.4,.022,{out:pd,lp:style==='grusel'?480:760});x.osc('sine',hz(h[0]),t,b*3.7,.3,{a:.05});
      for(let i=0;i<8;i++){const p=h[1+mot[(i+k)%8]%3]+12;x.osc('triangle',hz(p),t+i*b/2,.55,i%4?.085:.13,{out:pl});x.osc('sine',hz(p+12),t+i*b/2,.3,.03,{out:pl})}
      if(k>0){if(style==='spannung'){for(const q of[0,1.5,2]){x.osc('sine',118,t+q*b,.28,.55,{to:42,in:.09})}for(const q of[1,3])x.nz(t+q*b,.13,.2,{f:2100,q:.6});for(let i=0;i<8;i++)x.nz(t+i*b/2,.03,.07,{f:8500,type:'highpass'})}else{for(const q of[0,.42])x.osc('sine',66,t+q*b,.24,q?.3:.42,{to:40});if(k%2)x.nz(t+b*3.5,1.2,.05,{f:5200,a:.7})}}}
  }else{
    const bpm=style==='meme'?138:104,b=60/bpm,ch=style==='meme'?[[36,60,63,67],[32,60,63,68],[39,58,63,67],[34,58,62,65]]:[[41,60,65,69],[38,57,62,65],[34,58,62,65],[36,55,60,64]],pl=w(.35),pd=w(.45);
    for(let t=0,k=0;t<D;t+=b*4,k++){const h=ch[k%4];if(style!=='meme')for(const p of h.slice(1))pad(p,t,b*4.3,.02,{out:pd,lp:900});
      const mel=style==='meme'?[0,1,2,1,0,2,1,2]:[0,1,2,1,2,1,0,1];for(let i=0;i<8;i++)if(style!=='meme'||i%3!==2)x.osc(style==='meme'?'square':'triangle',hz(h[1+mel[i]]+12),t+i*b/2,style==='meme'?.16:.6,style==='meme'?.045:.1,{out:pl,lp:2400});
      if(k>0){if(style==='meme'){for(const[q,d]of[[0,1],[1.5,.5],[2.5,1]])x.osc('sine',hz(h[0]),t+q*b,d*b,.5,{a:.004});for(const q of[0,1.5,2.5])x.osc('sine',150,t+q*b,.2,.55,{to:45,in:.07});for(const q of[2])x.nz(t+q*b,.16,.34,{f:1900,q:.5});for(let i=0;i<16;i++)x.nz(t+i*b/4,.025,i%4===2?.1:.055,{f:9000,type:'highpass'})}else{x.osc('sine',hz(h[0]),t,b*3.4,.26,{a:.03});for(const q of[0,2])x.osc('sine',110,t+q*b,.2,.3,{to:46,in:.08});for(let i=1;i<8;i+=2)x.nz(t+i*b/2,.03,.05,{f:7000,type:'highpass'})}}}
  }
}
/* Raumklang je Ort, damit es ohne Musik nie tot klingt */
function raum(c,out,N,orte){
  for(const o of orte){const aussen=['strasse','wald','platz','dach'].includes(o.ort),g=c.createGain(),a=Math.max(0,o.a),e=Math.max(a+.3,o.b);g.connect(out);g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(1,a+.25);g.gain.setValueAtTime(1,Math.max(a+.26,e-.2));g.gain.linearRampToValueAtTime(.0001,e);
    const band=(f,q,v,type='lowpass',wob=0)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),k=c.createGain();s.buffer=N;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;k.gain.value=v;if(wob){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=wob;lg.gain.value=v*.5;l.connect(lg);lg.connect(k.gain);l.start(a);l.stop(e)}s.connect(b);b.connect(k);k.connect(g);s.start(a);s.stop(e)};
    const ton=(f,v)=>{const s=c.createOscillator(),k=c.createGain();s.frequency.value=f;k.gain.value=v;s.connect(k);k.connect(g);s.start(a);s.stop(e)};
    if(aussen){band(420,.4,.2,'lowpass',.23);band(1500,.5,.028,'bandpass',.11);if(o.licht!=='tag'&&o.ort!=='dach')for(let t=a+.4;t<e-.3;t+=.9+R()*.7)for(let i=0;i<4;i++){const s=c.createOscillator(),k=c.createGain();s.frequency.value=4300+R()*200;k.gain.setValueAtTime(.0001,t+i*.055);k.gain.linearRampToValueAtTime(.013,t+i*.055+.012);k.gain.exponentialRampToValueAtTime(.0001,t+i*.055+.04);s.connect(k);k.connect(g);s.start(t+i*.055);s.stop(t+i*.055+.05)}}
    else{band(300,.4,.17);band(900,.5,.03,'bandpass',.17);ton(['laden','kueche','imbiss'].includes(o.ort)?100:60,.022);if(o.ort==='imbiss')band(3600,.6,.03,'bandpass',.7)}
    if(o.licht==='grusel'){ton(46,.09);ton(69.5,.035)}}
}
/* clips: [{pcm,sr,t,rate,verb,gain}], fx: [{n,t,g}], duck: Sprechzeiten */
async function mix({D,clips,fx,style,own,orte=[]}){
  const c=new OfflineAudioContext(2,Math.ceil(D*SR),SR),N=noise(c);
  const mas=c.createGain(),lim=c.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=6;lim.attack.value=.003;lim.release.value=.16;mas.connect(lim);lim.connect(c.destination);
  const wet=c.createConvolver();wet.buffer=ir(c,2.4,2.2);const wg=c.createGain();wg.gain.value=.5;wet.connect(wg);wg.connect(mas);
  const vb=c.createGain(),hp=c.createBiquadFilter(),pr=c.createBiquadFilter(),cp=c.createDynamicsCompressor();hp.type='highpass';hp.frequency.value=85;pr.type='peaking';pr.frequency.value=3200;pr.gain.value=3.2;pr.Q.value=.8;cp.threshold.value=-24;cp.ratio.value=3.2;cp.attack.value=.004;cp.release.value=.12;vb.connect(hp);hp.connect(pr);pr.connect(cp);const vo=c.createGain();vo.gain.value=1.5;cp.connect(vo);vo.connect(mas);
  const vr=c.createGain();vr.connect(wet);vo.connect((()=>{const q=c.createGain();q.gain.value=.05;q.connect(wet);return q})());
  for(const k of clips){const b=c.createBuffer(1,k.pcm.length,k.sr);b.copyToChannel(k.pcm,0);const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=k.rate||1;g.gain.value=k.gain||1;s.connect(g);g.connect(vb);if(k.verb){const v=c.createGain();v.gain.value=k.verb;g.connect(v);v.connect(vr)}s.start(k.t)}
  const mu=c.createGain(),lv=own?.30:.62;mu.gain.setValueAtTime(lv*1.25,0);
  for(const k of clips){const e=k.t+k.pcm.length/k.sr/(k.rate||1);mu.gain.setTargetAtTime(lv*.52,Math.max(0,k.t-.05),.06);mu.gain.setTargetAtTime(lv,e,.22)}
  mu.gain.setTargetAtTime(.0001,Math.max(0,D-.5),.16);mu.connect(mas);
  if(own){const s=c.createBufferSource();s.buffer=own;s.loop=true;s.connect(mu);s.start(0)}else if(style==='keine')raum(c,mu,N,orte);else music(c,mu,wet,N,D,style);
  const fb=c.createGain();fb.gain.value=.62;fb.connect(mas);const x=tools(c,fb,N);for(const f of fx)if(FX[f.n]&&f.t<D)FX[f.n](x,Math.max(.01,f.n==='steigt'?Math.max(1.15,f.t):f.t));
  const o=await c.startRendering();
  /* Lautheit auf etwa -14 LUFS, Spitzen begrenzen */
  let sum=0,n=0;const L=o.getChannelData(0),Q=o.getChannelData(1);for(let i=0;i<L.length;i+=3){const v=(L[i]+Q[i])/2;if(Math.abs(v)>.01){sum+=v*v;n++}}const g=Math.min(6,.172/Math.sqrt(sum/Math.max(1,n)));
  for(const d of[L,Q])for(let i=0;i<d.length;i++){const v=d[i]*g;d[i]=Math.abs(v)<.7?v:Math.sign(v)*(.7+.28*Math.tanh((Math.abs(v)-.7)/.28))}
  return o;
}
return{mix,FX,SR};
})();
