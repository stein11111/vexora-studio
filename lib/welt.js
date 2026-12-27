/* Welt: Bauteile, Figuren und Orte für die Klötzchen-Storys. Braucht THREE (global). Alles hier ist selbst entworfen. */
const Welt=(()=>{
const T3=THREE,G=new Map(),M=new Map(),TX=new Map(),rad=d=>d*Math.PI/180;
const rnd=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const memo=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)};

/* Quader mit runden Kanten */
function rbox(w,h,d,r=.08,s=2){
  return memo(G,'b'+[w,h,d,r,s],()=>{
    r=Math.min(r,w/2,h/2,d/2)*.999;const S=s*2+1,g=new T3.BoxGeometry(1,1,1,S,S,S).toNonIndexed(),p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array;
    const b=[w/2-r,h/2-r,d/2-r],v=new T3.Vector3(),q=new T3.Vector3(),hs=.5/S,side=p.length/6,D=[w,h,d];
    for(let i=0,j=0;i<p.length;i+=3,j+=2){
      v.set(p[i],p[i+1],p[i+2]);q.copy(v);q.x-=Math.sign(q.x)*hs;q.y-=Math.sign(q.y)*hs;q.z-=Math.sign(q.z)*hs;q.normalize();
      p[i]=b[0]*Math.sign(v.x)+q.x*r;p[i+1]=b[1]*Math.sign(v.y)+q.y*r;p[i+2]=b[2]*Math.sign(v.z)+q.z*r;n[i]=q.x;n[i+1]=q.y;n[i+2]=q.z;
      const f=Math.floor(i/side),X=p[i]/D[0]+.5,Y=p[i+1]/D[1]+.5,Z=p[i+2]/D[2]+.5;
      [u[j],u[j+1]]=f===0?[1-Z,Y]:f===1?[Z,Y]:f===2?[X,1-Z]:f===3?[X,Z]:f===4?[X,Y]:[1-X,Y];
    }
    /* Gruppen: rechts, links, oben, unten, vorn, hinten */
    g.clearGroups();for(let f=0;f<6;f++)g.addGroup(f*side/3,side/3,f);return g});
}
const cyl=(a,b,h,n=20)=>memo(G,'c'+[a,b,h,n],()=>new T3.CylinderGeometry(a,b,h,n));
const ball=(r,n=18)=>memo(G,'s'+[r,n],()=>new T3.SphereGeometry(r,n,Math.round(n*.7)));
function mat(c,o={}){return memo(M,c+JSON.stringify(o,(k,v)=>v&&v.isTexture?v.uuid:v),()=>new T3.MeshStandardMaterial({color:c,roughness:.78,metalness:0,...o}))}
const glow=(c,i=1.6)=>mat('#000',{emissive:c,emissiveIntensity:i,roughness:1});
function tex(key,w,h,draw,rep){
  return memo(TX,key,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(...rep)}return t});
}
function grain(x,w,h,n,a,seed=1){const r=rnd(seed);for(let i=0;i<n;i++){x.fillStyle=r()<.5?`rgba(0,0,0,${a*r()})`:`rgba(255,255,255,${a*r()})`;const s=1+r()*3;x.fillRect(r()*w,r()*h,s,s)}}
const surf={
  holz:(c,rep)=>tex('holz'+c+rep,512,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const r=rnd(7);for(let i=0;i<8;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,220,170'},${.05+r()*.1})`;x.fillRect(0,i*64,w,64);for(let k=0;k<14;k++){x.fillStyle=`rgba(40,20,5,${r()*.12})`;x.fillRect(r()*w,i*64+r()*60,60+r()*200,1+r()*2)}x.fillStyle='rgba(20,8,0,.45)';x.fillRect(0,i*64,w,2.5);x.fillRect(r()*w,i*64,2.5,64)}},rep),
  fliese:(a,b,rep)=>tex('fl'+a+b+rep,512,512,(x,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?a:b;x.fillRect(i*128,j*128,128,128);x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=4;x.strokeRect(i*128,j*128,128,128);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(i*128+6,j*128+6,112,10)}grain(x,w,w,900,.06)},rep),
  asphalt:(c,rep)=>tex('as'+c+rep,512,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);grain(x,w,h,9000,.14);x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2;const r=rnd(4);for(let k=0;k<4;k++){x.beginPath();let a=r()*w,b=r()*h;x.moveTo(a,b);for(let i=0;i<8;i++)x.lineTo(a+=r()*70-30,b+=r()*70-25);x.stroke()}},rep),
  platte:(c,rep)=>tex('pl'+c+rep,512,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const r=rnd(5);for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const o=j%2*64;x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.09})`;x.fillRect(i*128+o,j*128,126,126);x.strokeStyle='rgba(0,0,0,.33)';x.lineWidth=4;x.strokeRect(i*128+o,j*128,128,128)}grain(x,w,h,2500,.08)},rep),
  ziegel:(c,rep)=>tex('zi'+c+rep,512,512,(x,w,h)=>{x.fillStyle='rgba(0,0,0,1)';x.fillRect(0,0,w,h);x.fillStyle=c;const r=rnd(6);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){x.globalAlpha=.72+r()*.28;x.fillRect(i*64+j%2*32+2,j*32+2,60,28)}x.globalAlpha=1;grain(x,w,h,3000,.1)},rep),
  putz:(c,rep)=>tex('pu'+c+rep,512,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);grain(x,w,h,5000,.045);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.10)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.14)');x.fillStyle=g;x.fillRect(0,0,w,h)},rep),
  gras:(c,rep)=>tex('gr'+c+rep,512,512,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const r=rnd(8);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${r()<.5?'0,20,0':'190,230,120'},${r()*.16})`;x.fillRect(r()*w,r()*h,2,4+r()*8)}},rep)
};
function sign(text,o={}){const{w=512,h=256,bg='#14213a',fg='#fff',font='800 72px Outfit,sans-serif',edge}=o;
  return tex('sg'+text+JSON.stringify(o),w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(edge){x.strokeStyle=edge;x.lineWidth=14;x.strokeRect(16,16,w-32,h-32)}
    let s=+font.match(/(\d+)px/)[1];const wrap=()=>{x.font=font.replace(/\d+px/,s+'px');const L=[];for(const para of String(text).split('\n')){let l='';for(const q of para.split(' ')){if(l&&x.measureText(l+' '+q).width>w*.84){L.push(l);l=q}else l=l?l+' '+q:q}L.push(l)}return L};
    let L=wrap();while(s>18&&(L.length*s*1.15>h*.8||L.some(l=>x.measureText(l).width>w*.86))){s-=4;L=wrap()}
    x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';L.forEach((l,i)=>x.fillText(l,w/2,h/2+(i-(L.length-1)/2)*s*1.15))})}

/* ---- Bauhelfer ---- */
function kit(g){
  const add=(geo,m,x,y,z,o={})=>{const e=new T3.Mesh(geo,m);e.position.set(x,y,z);if(o.ry)e.rotation.y=o.ry;if(o.rx)e.rotation.x=o.rx;if(o.rz)e.rotation.z=o.rz;e.castShadow=o.cast!==false;e.receiveShadow=o.recv!==false;(o.to||g).add(e);return e};
  const m=c=>typeof c==='string'?mat(c):c;
  return{add,
    box:(w,h,d,c,x,y,z,o={})=>add(rbox(w,h,d,o.r??.06),m(c),x,y+h/2,z,o),
    cyl:(a,b,h,c,x,y,z,o={})=>add(cyl(a,b,h,o.n),m(c),x,y+h/2,z,o),
    ball:(r,c,x,y,z,o={})=>add(ball(r),m(c),x,y,z,o),
    plane:(w,h,c,x,y,z,o={})=>add(memo(G,'p'+[w,h],()=>new T3.PlaneGeometry(w,h)),m(c),x,y,z,{cast:false,...o}),
    lamp:(c,i,x,y,z,dist=22)=>{const l=new T3.PointLight(c,i,dist,1.6);l.position.set(x,y,z);l.userData.i=i;g.add(l);return l},
    halo:(c,s,x,y,z,a=.5)=>{const t=memo(TX,'halo',()=>{const q=document.createElement('canvas');q.width=q.height=128;const k=q.getContext('2d'),r=k.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.42)');r.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=r;k.fillRect(0,0,128,128);return new T3.CanvasTexture(q)});const p=new T3.Sprite(new T3.SpriteMaterial({map:t,color:c,transparent:true,opacity:a,blending:T3.AdditiveBlending,depthWrite:false,fog:false}));p.scale.setScalar(s);p.position.set(x,y,z);p.userData.a=a;g.add(p);return p}
  };
}
function room(k,w,d,h,floor,wall,o={}){
  k.plane(w,d,mat('#fff',{map:floor,roughness:o.rough??.6}),0,0,0,{rx:-Math.PI/2});k.plane(w,d,mat('#fff',{map:floor,roughness:o.rough??.6}),0,-.001,d,{rx:-Math.PI/2});
  const wm=c=>mat(c,{map:o.wallMap||null,roughness:.92});
  k.plane(w,h,wm(wall),0,h/2,-d/2);k.plane(d,h,wm(wall),-w/2,h/2,0,{ry:Math.PI/2});k.plane(d,h,wm(wall),w/2,h/2,0,{ry:-Math.PI/2});k.plane(w,h,wm(wall),0,h/2,d/2,{ry:Math.PI});
  k.plane(w,d,mat(o.ceil||'#d9d4cc'),0,h,0,{rx:Math.PI/2});
  const s=o.skirt||'#efe9df';k.box(w,.5,.16,s,0,0,-d/2+.08);k.box(.16,.5,d,s,-w/2+.08,0,0);k.box(.16,.5,d,s,w/2-.08,0,0);
}
function door(k,x,z,ry,c='#6b4226',o={}){const g=new T3.Group();k.g.add(g);g.position.set(x,0,z);g.rotation.y=ry;k.box(3.7,8,.3,'#e8dfd0',0,0,0,{to:g});const l=new T3.Group();l.position.set(-1.5,0,.1);g.add(l);k.box(3,7.4,.26,c,1.5,.05,.08,{to:l});for(const[a,b]of[[.75,1],[.75,4],[2.25,1],[2.25,4]])k.box(1.05,2.5,.1,mat(c,{roughness:.6}),a,b,.2,{to:l,r:.05});k.ball(.16,mat('#d9b45a',{metalness:.7,roughness:.3}),2.7,3.5,.35,{to:l});if(o.nr){k.plane(.9,.5,mat('#fff',{map:sign(o.nr,{w:128,h:72,bg:'#caa84e',fg:'#2a1b05',font:'800 48px Outfit'})}),1.5,6.6,.27,{to:l})}g.userData.leaf=l;return g}
function win(k,x,y,z,ry,on,w=3,h=3.4,to){const g=new T3.Group();g.position.set(x,y,z);g.rotation.y=ry;(to||k.g).add(g);k.box(w+.4,h+.4,.2,'#efe8da',0,-h/2-.2,0,{to:g});k.plane(w,h,on?glow(on,1.15):mat('#1b2a44',{roughness:.12,metalness:.4}),0,0,.12,{to:g});k.box(.13,h,.12,'#efe8da',0,-h/2,.14,{to:g});k.box(w,.13,.12,'#efe8da',0,0,.14,{to:g});k.box(w+.7,.18,.5,'#e2d9c8',0,-h/2-.35,.15,{to:g});return g}
function tree(k,x,z,s=1,c='#3f7d3a',dark){k.cyl(.32*s,.5*s,4*s,dark?'#3a2a20':'#6b4a2f',x,0,z,{n:8});const r=rnd(Math.round(x*71+z*37));for(let i=0;i<5;i++){const q=(2.7-i*.32)*s;k.add(rbox(q,q*.8,q,.35*s),mat(c),x+(r()-.5)*2*s,(4.2+i*.75)*s,z+(r()-.5)*2*s,{ry:r()*3})}}
function lampPost(k,x,z,c='#ffc877',i=60){k.cyl(.13,.2,9,'#22262e',x,0,z,{n:10});k.box(.35,.25,1.5,'#22262e',x,8.9,z+.6);k.box(.5,.14,.8,glow(c,2.4),x,8.76,z+1.1,{cast:false});k.halo(c,5,x,8.6,z+1.1,.6);return i?k.lamp(c,i,x,8.2,z+1.2,26):null}
function car(k,x,z,ry,c){const g=new T3.Group();k.g.add(g);g.position.set(x,0,z);g.rotation.y=ry;const p=mat(c,{roughness:.28,metalness:.25});k.box(3.6,1.3,8,p,0,.75,0,{to:g,r:.35});k.box(3.1,1.3,4.2,mat('#152033',{roughness:.12,metalness:.5}),0,1.95,-.2,{to:g,r:.4});k.box(2.9,.2,3.2,p,0,3.15,-.2,{to:g,r:.1});for(const[a,b]of[[-1.7,2.5],[1.7,2.5],[-1.7,-2.5],[1.7,-2.5]])k.cyl(.75,.75,.55,'#14161a',a,.47,b,{to:g,rz:Math.PI/2});for(const a of[-1.2,1.2]){k.box(.7,.35,.12,glow('#fff1cc',1.5),a,1.3,4,{to:g,cast:false});k.box(.7,.3,.12,glow('#ff2a22',1.2),a,1.3,-4,{to:g,cast:false})}return g}
function house(k,x,z,ry,c,seed,lit){const g=new T3.Group();k.g.add(g);g.position.set(x,0,z);g.rotation.y=ry;const r=rnd(seed),H=9+Math.floor(r()*2)*4.4,W=11;
  k.box(W,H,9,mat('#fff',{map:(r()<.4?surf.ziegel:surf.putz)(c,[2,2]),roughness:.9}),0,0,-4.5,{to:g,r:.05});
  const R=new T3.Shape();R.moveTo(-W/2-.6,0);R.lineTo(0,4.4);R.lineTo(W/2+.6,0);k.add(memo(G,'roof',()=>new T3.ExtrudeGeometry(R,{depth:10,bevelEnabled:false})),mat(['#7a3328','#3f4654','#5b3a2a'][seed%3]),0,H,-9.5,{to:g});
  k.box(2.6,5.6,.25,['#7b2d26','#24504a','#39406e'][seed%3],-2.6,.4,.05,{to:g});k.box(3.4,.4,1.6,'#b9b1a4',-2.6,0,.6,{to:g});
  for(let y=4;y<H-1;y+=4.4)for(const a of[-2.6,2.6]){if(y<5&&a<0)continue;win(k,a,y,.02,0,r()<lit?['#ffd58a','#ffc36b','#ffe2ae'][Math.floor(r()*3)]:null,2.5,2.8,g)}return g}

/* ---- Orte ---- jeder Ort: Marken a–d (x,z,Blick), Statisten, Grenzen, Licht */
const F=0;
const PLACES={
  imbiss(k,s){room(k,24,20,11,surf.fliese('#c9463a','#f1e5d0',[3,2.5]),'#e9c58d',{wallMap:surf.putz('#ffffff',[2,1])});
    k.plane(24,4,mat('#fff',{map:surf.fliese('#f4efe6','#dfe9ea',[6,1]),roughness:.25}),0,2,-9.97);
    k.box(15,3.4,2.4,mat('#fff',{map:surf.holz('#8a5a34',[3,1])}),-1,0,-4.2);k.box(15.6,.28,2.9,mat('#2b2f36',{roughness:.25,metalness:.3}),-1,3.4,-4.2);k.box(6,1.5,1.6,mat('#a9d3e0',{transparent:true,opacity:.28,roughness:.05}),2.8,3.7,-4.2,{cast:false});
    for(let i=0;i<6;i++)k.box(.8,.45,1.1,['#7fb546','#d8412f','#f3ead2','#b0342b','#e7b646','#6b9c3c'][i],.4+i*.95,3.7,-4.2,{r:.15});
    k.box(3.6,4.2,.4,mat('#555b63',{metalness:.7,roughness:.35}),-5.6,3.6,-9);k.cyl(1.25,.62,3.3,mat('#8d4a22',{map:tex('spiess',256,256,(x,w,h)=>{const r=rnd(14);x.fillStyle='#8a4a22';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){x.fillStyle=['#b56a34','#6e3516','#c98046','#4d2410','#a3582a'][Math.floor(r()*5)];x.fillRect(r()*w-20,r()*h,18+r()*60,2+r()*6)}}),roughness:.6}),-5.6,4,-7.4);k.cyl(.07,.07,4.4,'#ccd2d8',-5.6,3.6,-7.4);k.plane(3,3.4,glow('#ff5a1f',1.7),-5.6,5.6,-8.75);k.lamp('#ff7a33',46,-5.4,5.8,-6,13);
    k.box(4,.3,2.4,mat('#8d949c',{metalness:.6,roughness:.35}),-5.6,3.5,-7.6);
    const w=(s.schild||'DÖNER 3 €').toUpperCase();k.box(9.2,2.5,.3,'#1c1f26',2.4,7,-9.8);k.plane(8.8,2.2,mat('#000',{emissive:'#fff',emissiveIntensity:1.05,emissiveMap:sign(w,{w:1024,h:256,bg:'#1c1f26',fg:'#ffcf4d',font:'800 150px Outfit'})}),2.4,8.25,-9.62);
    for(const x of[-5,0,5]){k.cyl(.04,.04,2.4,'#222',x,8.6,-1);k.cyl(.3,.95,.8,'#23413a',x,7.8,-1,{n:18});k.ball(.32,glow('#ffdc9b',2.6),x,7.8,-1,{cast:false});k.halo('#ffc878',3.4,x,7.7,-1,.5)}
    k.lamp('#ffd39a',75,0,7.4,1.5,26);k.lamp('#ffcf95',34,7,6.8,4,18);
    for(const[x,z]of[[8.2,2],[-9,3.4]]){k.cyl(1.7,1.7,.2,mat('#fff',{map:surf.holz('#a8723f',[1,1])}),x,3,z,{n:28});k.cyl(.16,.16,3,'#30343b',x,0,z);k.cyl(.95,1.05,.14,'#30343b',x,0,z);k.cyl(.2,.24,.8,'#e8e1d2',x+.5,3.2,z)}
    for(const[x,z]of[[10.2,2],[-10.9,3.2]]){k.cyl(.75,.75,.28,'#b0342b',x,2,z);k.cyl(.12,.12,2,'#30343b',x,0,z)}
    k.box(2.6,6,2.4,'#c8372c',10.4,0,-7.6,{r:.2});k.plane(2,4.2,glow('#cfe9ff',.8),10.4,3.3,-6.38);
    return{marks:{a:[-2.4,1.6,.45],b:[2.2,1.2,-.5],c:[-2,-6.6,F],d:[6,-.4,-.7],tuer:[9,6.4,-2.2]},extras:[[8.4,4.2,3.1,'essen'],[2.9,-6.6,0,'arbeiten']],b:[11.2,9.3],licht:'innen'}},
  strasse(k,s){k.plane(120,120,mat('#fff',{map:surf.asphalt('#3d424b',[14,14]),roughness:.55}),0,0,-20,{rx:-Math.PI/2});
    for(const x of[-12.5,12.5])k.box(9,.35,120,mat('#fff',{map:surf.platte('#8f8d88',[2,24]),roughness:.85}),x,0,-20,{r:.05});for(let z=-70;z<24;z+=9)k.plane(.35,4.4,mat('#d8d4c6'),0,.02,z,{rx:-Math.PI/2});
    const C=['#b7654a','#d9b98a','#7e93a8','#c79a6b','#8f5a4a','#a5b08c','#c9c2b4'];for(let i=0;i<6;i++){house(k,-17.2,7-i*12.4,Math.PI/2,C[i%7],i*3+1,.55);house(k,17.2,5-i*12.4,-Math.PI/2,C[(i+3)%7],i*5+2,.55)}house(k,0,-68,0,'#8f5a4a',9,.8);
    lampPost(k,-9.2,-3,'#ffc877',90);lampPost(k,9.2,-16,'#ffc877',70);lampPost(k,-9.2,-30,'#ffc877',0);lampPost(k,9.2,-44,'#ffc877',0);lampPost(k,9.2,8,'#ffc877',55);
    car(k,-6.3,-15,Math.PI,'#b5302c');car(k,6.4,-27,0,'#2f5f8c');car(k,-6.3,-40,Math.PI,'#d9d4c7');tree(k,10.6,-7,.95);tree(k,-10.8,-22,1);tree(k,10.6,-34,1);
    k.cyl(.12,.12,5.4,'#59606b',-9.6,0,2.4);k.box(4.4,2.3,.2,'#e9e2cf',-9.2,4.6,2.6,{ry:.5});k.plane(4.1,2,mat('#fff',{map:sign(s.schild||'Regel: Nie umdrehen',{bg:'#f3ecd9',fg:'#20252e',edge:'#20252e',font:'800 84px Outfit'})}),-9.13,5.75,2.75,{ry:.5});
    k.box(1.6,2.6,1.4,'#2d6e4e',10.4,.35,1.5);k.box(.9,1.3,.9,'#c9332b',-10.6,.35,-8,{r:.3});
    return{marks:{a:[-2,0,.35],b:[2.3,-.3,-.4],c:[0,-9,0],d:[-10.4,-3,1.2],tuer:[9,-14,-1.2]},extras:[[11,-12,-2.4,'reden'],[12.7,-13,.9,'reden'],[-12,-12,0,'gehen'],[12.4,2,Math.PI,'gehen']],b:[60,60],licht:'aussen'}},
  zimmer(k,s){room(k,20,18,10.5,surf.holz('#a97b4f',[2,2]),'#5b6b9c',{wallMap:surf.putz('#ffffff',[2,1])});
    k.box(6,1.3,8.6,mat('#fff',{map:surf.holz('#6e4a2f',[1,1])}),-6.6,0,-4);k.box(5.6,1,8.2,'#e9e4da',-6.6,1.2,-4,{r:.3});k.box(5.9,.7,5.6,'#d4563f',-6.6,1.75,-2.6,{r:.3});k.box(3.8,.8,1.7,'#fbf7ee',-6.6,2.1,-7,{r:.35});k.box(6.2,4,.4,mat('#fff',{map:surf.holz('#6e4a2f',[1,1])}),-6.6,0,-8.6);
    k.box(6.6,.28,2.8,mat('#fff',{map:surf.holz('#c89a63',[2,1])}),5.4,3.2,-7.2);for(const x of[2.4,8.4])k.box(.25,3.2,2.4,'#2c3038',x,0,-7.2);k.box(4,2.4,.22,'#15181e',5.2,4,-8);k.plane(3.7,2.1,mat('#000',{emissive:'#fff',emissiveIntensity:1,emissiveMap:tex('screen',512,288,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1b4fff');g.addColorStop(1,'#13d6c4');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffffff30';for(let i=0;i<5;i++)x.fillRect(30,40+i*44,180+i*40%130,22);x.fillStyle='#fff';x.fillRect(320,60,150,160)})}),5.2,5.2,-7.88);k.lamp('#4aa3ff',24,5.2,5.2,-5.6,12);
    k.box(2.6,.12,1,'#22262e',5.2,3.5,-6.7);k.box(2.2,.4,2.2,'#22262e',5,2.1,-4.6,{r:.15});k.box(2.2,2.8,.4,'#22262e',5,2.4,-3.5,{r:.15});k.cyl(.14,.14,2,'#444',5,0,-4.6);
    k.box(20,.12,.12,glow('#ff5fa8',1.6),0,10.1,-8.85,{cast:false});k.lamp('#ff7ab8',22,0,9.2,-7,20);
    win(k,0,6.2,-8.96,0,null,4.2,4.4,k.g);k.halo('#bcd2ff',4.5,.7,7.2,-8.7,.5);
    k.plane(2.8,3.8,mat('#fff',{map:sign(s.schild||'KEEP OUT',{w:384,h:512,bg:'#f0b429',fg:'#1b1d22',font:'800 110px Outfit'})}),-9.95,6,1.5,{ry:Math.PI/2});k.plane(2.2,3,mat('#fff',{map:sign('★',{w:256,h:340,bg:'#224',fg:'#ffcf4d',font:'800 200px Outfit'})}),9.95,6.4,-1,{ry:-Math.PI/2});
    k.cyl(4.2,4.2,.08,'#e6dcc8',.5,0,1.5,{n:36});k.cyl(3.6,3.6,.1,'#3d6f8e',.5,0,1.5,{n:36});for(let i=0;i<9;i++)k.box(.42,1.4+i%3*.3,1.1,['#c9412f','#2c7a5b','#e0a526','#35538f'][i%4],7+i*.46%2.4,6.6,-8.4);k.box(3.4,.18,1.3,'#c89a63',8,6.4,-8.4);
    door(k,9.86,4,-Math.PI/2,'#e8dfd0');k.lamp('#ffcf95',38,-3,6.6,1.5,20);k.cyl(.5,.8,1,glow('#ffd59a',1.5),-2.9,3.6,-7.8,{cast:false});k.box(1.6,2.2,1.6,'#8a5a34',-2.9,0,-7.8);
    return{marks:{a:[-.6,1.6,.35],b:[3,1.2,-.5],c:[-3,-1,.5],d:[6.8,3.6,-1.2],tuer:[7.8,4,-1.57],sitz:[-4.4,-1.6,.9]},sitz:1.55,extras:[],b:[9.3,8.4],licht:'innen'}},
  flur(k,s){room(k,11,44,10,surf.holz('#6f4a31',[1.4,5]),'#7a5a52',{wallMap:surf.putz('#ffffff',[5,1]),ceil:'#7d6d66'});k.box(5,.06,42,'#7a1f2b',0,0,0,{r:.02});k.box(4.4,.08,42,'#92303a',0,0,0,{r:.02});
    const e=door(k,0,-21.9,0,'#3b2418');for(let i=0;i<4;i++){const z=-15+i*9.5;door(k,-5.42,z,Math.PI/2,'#5b3622',{nr:String(101+i*2)});door(k,5.42,z+3,-Math.PI/2,'#5b3622',{nr:String(102+i*2)});k.box(.4,.9,.5,'#c9a24b',-5.2,6.2,z+4.8);k.ball(.34,glow('#ffc56e',2),-4.8,7.4,z+4.8,{cast:false});k.halo('#ffb65c',4,-4.7,7.4,z+4.8,.55)}
    for(const z of[-10,-.6,8.6])k.lamp('#ffb765',34,-3.4,7.2,z,17);for(let i=0;i<3;i++){k.box(.16,2.6,2,'#caa14d',5.4,5,-10+i*9.5);k.plane(1.7,2.3,mat('#fff',{map:tex('port'+i,128,170,(x,w,h)=>{x.fillStyle=['#2d3b36','#3b2d36','#2f3347'][i];x.fillRect(0,0,w,h);x.fillStyle='#c79a78';x.fillRect(42,46,44,46);x.fillStyle='#191516';x.fillRect(30,96,68,74);x.fillRect(38,34,52,18);x.fillStyle='#fff';x.fillRect(50,64,10,8);x.fillRect(70,64,10,8)})}),5.28,6.3,-10+i*9.5,{ry:-Math.PI/2})}
    k.plane(3.2,1.2,mat('#fff',{map:sign(s.schild||'Bitte leise',{w:512,h:192,bg:'#1c1512',fg:'#e6c88b',font:'800 90px Outfit'})}),0,8.9,-21.6);
    return{marks:{a:[-1.2,4,.3],b:[1.6,3.4,-.4],c:[0,-13,0],d:[0,-19.6,0],tuer:[0,-20.4,0]},leaf:e.userData.leaf,extras:[],b:[4.9,21],licht:'innen'}},
  schule(k,s){room(k,26,22,11,surf.holz('#b98d5d',[3,2.5]),'#cfd9c8',{wallMap:surf.putz('#ffffff',[2,1])});k.box(14,5,.25,'#7a5434',-1,3.2,-10.85);k.plane(13.4,4.5,mat('#fff',{map:sign(s.schild||'Regel 1: Nicht antworten',{w:1024,h:344,bg:'#234c3c',fg:'#eef4ea',font:'800 104px Outfit'})}),-1,5.7,-10.7);
    k.cyl(1,1,.2,'#fff',9.4,7.5,-10.8,{rx:Math.PI/2});k.box(.1,.75,.06,'#111',9.4,7.6,-10.62);k.box(.55,.1,.06,'#111',9.6,7.55,-10.62);k.box(5.4,3,2.4,mat('#fff',{map:surf.holz('#8a5f3a',[1,1])}),7,0,-7.4);
    for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=-9.4+i*6.2,z=-3.6+r*5.2;if(r===1&&(i===1||i===2))continue;k.box(3.6,.22,2,mat('#fff',{map:surf.holz('#d2a86c',[1,1])}),x,2.9,z);for(const q of[-1.5,1.5])k.box(.18,2.9,1.5,'#4b5563',x+q,0,z);k.box(1.7,.2,1.6,'#3b6ea5',x,1.8,z+2);k.box(1.7,2,.2,'#3b6ea5',x,2.2,z+2.8);k.box(1.1,.1,.8,'#fff',x+.4,3.12,z)}
    for(const z of[-6,1])win(k,-12.95,6,z,Math.PI/2,s.licht==='tag'?'#cfe6ff':null,4.4,4.4,k.g);door(k,12.87,2,-Math.PI/2,'#3f7f86');for(const x of[-6,4])k.box(5,.18,1,glow('#f4f8ff',1.5),x,10.7,-1,{cast:false});k.lamp('#eef3ff',70,-5,9.3,0,28);k.lamp('#eef3ff',60,5,9.3,-3,28);
    return{marks:{a:[-1.8,2,.35],b:[2.4,1.6,-.45],c:[2.4,-7.6,0],d:[8.4,2.2,-1],tuer:[11,2,-1.57]},extras:[[-9.4,-1.5,Math.PI,'sitzen'],[-3.2,-1.5,Math.PI,'sitzen'],[9.2,-1.5,Math.PI,'sitzen']],b:[12.3,10.4],licht:'innen'}},
  wald(k,s){k.plane(140,140,mat('#fff',{map:surf.gras('#37502e',[14,14]),roughness:1}),0,0,-20,{rx:-Math.PI/2});k.plane(6,120,mat('#fff',{map:surf.asphalt('#6b553e',[1,12]),roughness:1}),0,.03,-20,{rx:-Math.PI/2});const r=rnd(12);
    for(let i=0;i<64;i++){const L=r()<.5?-1:1,x=L*(6.4+r()*26),z=14-r()*72,h=1+r()*.7;k.cyl(.38*h,.62*h,9*h,'#3b2b22',x,0,z,{n:7});for(let q=0;q<4;q++)k.add(cyl(.1,(3.1-q*.62)*h,3*h,7),mat(['#264a2f','#2f5936','#1f3f2a'][i%3]),x,(4.6+q*2)*h,z,{ry:q})}
    for(let i=0;i<16;i++){const x=(r()<.5?-1:1)*(3.7+r()*5),z=8-r()*36;k.add(rbox(1+r(),.6+r()*.7,1+r(),.25),mat('#6c6f72'),x,.3,z,{ry:r()*3})}for(let i=0;i<26;i++)k.ball(.55+r()*.5,mat('#2f5a33'),(r()<.5?-1:1)*(4+r()*9),.35,8-r()*40);
    k.cyl(.15,.18,4.6,'#5a3f2b',-4.6,0,.8);k.box(4.2,1.9,.25,mat('#fff',{map:surf.holz('#8a6240',[1,1])}),-4.4,3.6,1,{ry:.35});k.plane(3.9,1.6,mat('#fff',{map:sign(s.schild||'Kein Zutritt nach 20 Uhr',{w:512,h:210,bg:'#7b5636',fg:'#fff4dc',font:'800 74px Outfit'})}),-4.35,4.55,1.16,{ry:.35});
    k.lamp('#9fc4ff',60,4,11,-6,40);return{marks:{a:[-1.2,0,.35],b:[2,-.4,-.4],c:[0,-11,0],d:[4,-6,-.6],tuer:[0,-26,0]},extras:[],b:[60,60],licht:'aussen',nebel:2}},
  platz(k,s){k.plane(140,140,mat('#fff',{map:surf.platte('#a59a88',[16,16]),roughness:.8}),0,0,-20,{rx:-Math.PI/2});const C=['#c96f4d','#e0c08c','#7f9bb0','#b98457','#9aa57f','#d0a6a0','#c9c2b4'];for(let i=0;i<7;i++)house(k,-37+i*12.3,-32,0,C[i],i*3+2,.6);for(let i=0;i<3;i++){house(k,-29,-22+i*12.5,Math.PI/2,C[i+2],i*4+3,.6);house(k,29,-22+i*12.5,-Math.PI/2,C[i+4],i*4+5,.6)}
    k.box(8,28,8,mat('#fff',{map:surf.ziegel('#b5a58d',[2,6])}),-9,0,-36);k.add(new T3.ConeGeometry(6.6,9,4),mat('#33524c'),-9,32.5,-36,{ry:Math.PI/4});k.cyl(2.7,2.7,.3,glow('#fff0c4',1.1),-9,22.2,-31.9,{rx:Math.PI/2,cast:false});k.box(.28,2,.2,'#1b1b1b',-9,22.4,-31.6);k.box(1.5,.28,.2,'#1b1b1b',-8.4,22.3,-31.6);
    k.cyl(5,5.3,1.4,'#c9bfae',5,0,-14,{n:32});k.cyl(4.5,4.5,.1,mat('#4e9fc2',{roughness:.08,metalness:.3}),5,1.36,-14,{n:32});k.cyl(.6,.9,3.4,'#c9bfae',5,1,-14);k.cyl(2,.6,.6,'#c9bfae',5,4.2,-14);k.ball(.6,mat('#7fc6e2',{roughness:.05}),5,5.1,-14);
    for(const[x,z,c]of[[-13,-12,'#d8412f'],[14,-6,'#2f7d6a']]){k.box(6,3.2,3,mat('#fff',{map:surf.holz('#9b6a3e',[1,1])}),x,0,z);for(const a of[-2.8,2.8])k.box(.2,7,.2,'#5b4331',x+a,0,z+1.3);for(let i=0;i<6;i++)k.box(1,.18,3.8,i%2?'#f6efe0':c,x-2.5+i,7,z+.4,{rx:.18});for(let i=0;i<9;i++)k.ball(.36,['#e2502f','#f0b32e','#7fb546'][i%3],x-2.2+i%5*1.05,3.5,z+.2+Math.floor(i/5)*.7)}
    lampPost(k,-6.6,-6,'#ffc877',70);lampPost(k,9.6,-10,'#ffc877',60);tree(k,-17,-5,1.2);tree(k,18,-15,1.2);tree(k,-4,-24,1.1);
    k.cyl(.16,.16,5.8,'#4a3a2c',-6.4,0,1.6);k.cyl(.16,.16,5.8,'#4a3a2c',-2.9,0,0);k.box(5,2.6,.25,'#23413a',-4.7,3.9,1,{ry:.42});k.plane(4.6,2.2,mat('#fff',{map:sign(s.schild||'Willkommen. Bitte nicht zählen.',{bg:'#23413a',fg:'#ffe9b8',edge:'#ffe9b8',font:'800 72px Outfit'})}),-4.63,5.2,1.18,{ry:.42});
    return{marks:{a:[-.4,1,.3],b:[3.4,.6,-.45],c:[.5,-8,0],d:[8,-4,-.7],tuer:[-13,-16,.4]},extras:[[-11.5,-9,Math.PI,'reden'],[-14,-9.3,2.7,'reden'],[13,-2.8,Math.PI,'reden'],[9,-19,0,'gehen'],[-3,-16,1.6,'gehen']],b:[60,60],licht:'aussen'}},
  kueche(k,s){room(k,22,18,10.5,surf.fliese('#d9d2c3','#b9c4bd',[3,2.4]),'#e7cf9f',{wallMap:surf.putz('#ffffff',[2,1])});for(let i=0;i<5;i++){k.box(3,3.4,2.4,'#3f6b63',-8.8+i*3.05,0,-7.6);k.box(.8,.12,.14,'#d9b45a',-8.8+i*3.05,2.8,-6.35);if(i!==2)k.box(3,3,1.6,'#3f6b63',-8.8+i*3.05,6.6,-8.1)}k.box(15.4,.25,2.7,mat('#efe8da',{roughness:.3}),-2.7,3.4,-7.6);
    win(k,-2.7,7.2,-8.95,0,s.licht==='tag'?'#d8ecff':null,2.7,2.8,k.g);k.box(3.4,8,2.8,mat('#d9dee2',{metalness:.35,roughness:.3}),8.9,0,-7.3,{r:.2});k.plane(1.3,1,mat('#fff',{map:sign(s.schild||'Nicht öffnen!',{w:256,h:200,bg:'#ffe06b',fg:'#222',font:'800 52px Outfit'})}),8.6,5.4,-5.88);
    k.cyl(3.6,3.6,.26,mat('#fff',{map:surf.holz('#a36f42',[2,2]),roughness:.4}),0,3,-1.4,{n:40});k.cyl(.35,.5,3,'#6d482a',0,0,-1.4);k.cyl(1.7,1.8,.2,'#6d482a',0,0,-1.4);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=Math.cos(a),z=Math.sin(a);k.cyl(.8,.7,.08,'#fbf8f1',x*2.4,3.26,-1.4+z*2.4);k.ball(.36,['#c9632f','#7fb546'][i%2],x*2.4,3.45,-1.4+z*2.4)}k.cyl(.7,.5,.7,'#c8372c',0,3.26,-1.4);
    for(const[x,z,r]of[[-4.6,-1.4,Math.PI/2],[4.6,-1.4,-Math.PI/2]]){const g=new T3.Group();g.position.set(x,0,z);g.rotation.y=r;k.g.add(g);k.box(1.9,.22,1.9,'#8a5a34',0,2,0,{to:g});k.box(1.9,3,.22,'#8a5a34',0,2.2,-.9,{to:g});for(const a of[-.8,.8])for(const b of[-.8,.8])k.box(.18,2,.18,'#6d482a',a,0,b,{to:g})}
    k.cyl(.04,.04,2.6,'#222',0,7.9,-1.4);k.cyl(.35,1.4,1,'#c8372c',0,7,-1.4,{n:28});k.ball(.42,glow('#ffe0a3',2.6),0,7,-1.4,{cast:false});k.lamp('#ffd08a',85,0,6.6,-1,24);k.lamp('#ffdcae',26,-4,8.6,4,20);door(k,10.86,3,-Math.PI/2,'#f0e6d4');
    return{marks:{a:[-2.6,3.6,.5],b:[2.6,3.6,-.5],c:[0,-5,0],d:[8,3,-1.2],tuer:[9,3,-1.57],sitz:[-4.5,-1.4,1.57],sitz2:[4.5,-1.4,-1.57]},sitz:2.1,extras:[],b:[10.3,8.4],licht:'innen'}},
  laden(k,s){room(k,26,30,11,surf.fliese('#e9e6de','#d5d9d8',[3.4,4]),'#d5dfe2',{rough:.22,wallMap:surf.putz('#ffffff',[2,1])});const r=rnd(33),P=['#d8412f','#f0b32e','#2f7d6a','#3565a8','#e87f3a','#7b4f9c','#f3ead2','#58a55c'];
    for(const x of[-10.6,-5,5,10.6])for(let u=0;u<2;u++){const z=-8.6+u*9.5;k.box(1.9,8,8.6,'#aeb6bb',x,0,z,{r:.04});for(let y=0;y<4;y++)for(const q of[-1,1]){k.box(.8,.12,8.6,'#e7eaec',x+q*1.25,.7+y*1.9,z,{cast:false});for(let i=0;i<8;i++)k.box(.6,.9+r()*.7,.72,P[Math.floor(r()*8)],x+q*1.25,.82+y*1.9,z-3.7+i*1.05,{r:.05,cast:false})}}
    k.plane(7,1.9,mat('#000',{emissive:'#fff',emissiveIntensity:1,emissiveMap:sign(s.schild||'24 STUNDEN OFFEN',{w:896,h:244,bg:'#b5302c',fg:'#fff',font:'800 110px Outfit'})}),0,9,-14.9);k.box(5,8,1.6,'#8fb8cf',0,0,-14,{r:.1});k.plane(4.6,7,glow('#d9f1ff',.9),0,4,-13.15);
    for(const z of[-9,0,8]){k.box(9,.2,.9,glow('#f3f9ff',1.8),0,10.7,z,{cast:false});k.lamp('#eaf4ff',58,0,9.4,z,24)}
    return{marks:{a:[-1.4,3,.35],b:[1.8,2.4,-.45],c:[0,-9.8,0],d:[8,10,-.9],tuer:[0,-11,0]},extras:[[-7.8,-3,-1.57,'arbeiten'],[7.8,-9,1.57,'arbeiten']],b:[12,14],licht:'innen'}},
  dach(k,s){k.box(34,1,30,mat('#fff',{map:surf.platte('#6d7078',[5,5]),roughness:.8}),0,-1,-5);for(const z of[-19.6])k.box(34,2,.8,'#7f828a',0,0,z);for(const x of[-16.6,16.6])k.box(.8,2,30,'#7f828a',x,0,-5);const r=rnd(21);
    for(let i=0;i<70;i++){const a=r()*Math.PI*1.3-Math.PI*1.15,R=42+r()*70,w=8+r()*9,h=20+r()*46,x=Math.cos(a)*R,z=Math.sin(a)*R-5;k.box(w,h,w,mat('#fff',{map:tex('sky'+i%5,128,256,(c,W,H)=>{const q=rnd(i%5+50);c.fillStyle=['#1d2536','#252c3f','#2b2a3a','#1a2230','#2e3446'][i%5];c.fillRect(0,0,W,H);},null),emissive:'#fff',emissiveIntensity:.9,emissiveMap:tex('skyl'+i%5,128,256,(c,W,H)=>{const q=rnd(i%5+90);c.fillStyle='#000';c.fillRect(0,0,W,H);for(let y=6;y<H;y+=14)for(let X=6;X<W;X+=14)if(q()<.4){c.fillStyle=['#ffd58a','#ffb75e','#bcdcff'][Math.floor(q()*3)];c.fillRect(X,y,7,8)}})}),x,-44+r()*8,z,{cast:false})}
    k.box(5,3.6,4,'#9aa0a6',-10,0,-13);k.cyl(1.2,1.2,.3,'#43484f',-10,3.6,-13);k.box(6,7.6,5,mat('#fff',{map:surf.ziegel('#7d5548',[1,1])}),11.4,0,-14);door(k,11.4,-11.4,0,'#3f5f66');k.lamp('#ffb765',50,11,8,-8.6,18);k.halo('#ffb765',4,11.4,8.3,-11,.6);k.cyl(.1,.14,12,'#8b9097',-3,0,-18);k.ball(.3,glow('#ff2a22',3),-3,12.2,-18);k.halo('#ff2a22',4,-3,12.2,-18,.7);
    k.box(7.4,2.8,.3,'#15181f',-5.4,2.6,-18.8);k.plane(7,2.4,mat('#000',{emissive:'#fff',emissiveIntensity:1.3,emissiveMap:sign(s.schild||'LETZTE NACHT',{w:768,h:260,bg:'#15181f',fg:'#ff5f8f',font:'800 120px Outfit'})}),-5.4,4,-18.6);k.lamp('#ff5f8f',30,-5,4,-15,16);k.lamp('#a9c6ff',50,2,12,6,34);
    return{marks:{a:[-1.6,0,.35],b:[2.2,-.4,-.4],c:[0,-10,0],d:[8,-8,-.4],tuer:[11.4,-10,0]},extras:[],b:[15.6,18],licht:'aussen'}}
};

/* ---- Figuren ---- */
const SKIN={hell:'#f0c39c',mittel:'#cf9467',dunkel:'#8a5638',blass:'#e9dcd0'};
function faceTex(f,emo,mouth,blink){
  return tex('face'+[f.haut,f.bart,f.brille,f.augen,emo,mouth,blink],256,256,(x)=>{
    const s=SKIN[f.haut]||f.haut||SKIN.hell;x.clearRect(0,0,256,256);
    const ey=122,dx=46,wide=emo==='schock'||emo==='angst'?1.22:emo==='boese'||emo==='muede'?.72:1,dark='#1d1a1c';
    if(f.leer){x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=18;for(const q of[-1,1]){x.beginPath();x.ellipse(128+q*dx,ey,blink?16:17,blink?2:23*(emo==='boese'?.6:1),q*.12,0,7);x.fill()}if(mouth||emo==='froh'){x.beginPath();x.ellipse(128,192,34+mouth*6,6+mouth*9,0,0,7);x.fill()}return}
    if(emo==='froh'||emo==='verlegen'){x.fillStyle='rgba(235,90,80,.28)';for(const q of[-1,1]){x.beginPath();x.ellipse(128+q*74,158,18,11,0,0,7);x.fill()}}
    for(const q of[-1,1]){
      const cx=128+q*dx;
      if(blink||emo==='lachen'){x.strokeStyle=dark;x.lineWidth=8;x.lineCap='round';x.beginPath();emo==='lachen'?x.arc(cx,ey+8,17,Math.PI*1.12,Math.PI*1.88):x.arc(cx,ey-6,19,Math.PI*.2,Math.PI*.8);x.stroke()}
      else{x.fillStyle='#fff';x.beginPath();x.ellipse(cx,ey,20,24*wide,0,0,7);x.fill();x.fillStyle=f.augen||'#4a2f1d';const p=wide>1?.72:1,lx=emo==='skeptisch'?7:0;x.beginPath();x.ellipse(cx+lx,ey+2,12.5*p,15.5*p*Math.min(1,wide),0,0,7);x.fill();x.fillStyle='#0d0b0d';x.beginPath();x.ellipse(cx+lx,ey+2,6.5*p,8.5*p*Math.min(1,wide),0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+lx+4,ey-4,3.8,0,7);x.fill();x.strokeStyle=dark;x.lineWidth=5;x.lineCap='round';x.beginPath();x.ellipse(cx,ey,20,24*wide,0,Math.PI*1.08,Math.PI*1.92);x.stroke()}
      const B={froh:[-37,0],lachen:[-38,-2],schock:[-50,-3],angst:[-44,-11],boese:[-29,11],traurig:[-37,-11],skeptisch:[q>0?-46:-32,q>0?0:4],muede:[-32,-5],verlegen:[-40,-6]}[emo]||[-37,2];
      x.strokeStyle=f.braue||'#3a2417';x.lineWidth=10;x.lineCap='round';x.beginPath();x.moveTo(cx-q*17,ey+B[0]+B[1]);x.lineTo(cx+q*19,ey+B[0]-B[1]*.7);x.stroke();
    }
    if(f.brille){x.strokeStyle='#17191d';x.lineWidth=7;for(const q of[-1,1]){x.beginPath();x.roundRect(128+q*dx-28,ey-27,56,54,14);x.stroke()}x.beginPath();x.moveTo(110,ey);x.lineTo(146,ey);x.stroke()}
    if(f.bart){x.fillStyle=f.braue||'#3a2417';x.beginPath();x.roundRect(76,170,104,72,[26,26,40,40]);x.fill();x.fillStyle=s;x.beginPath();x.ellipse(128,193,30,15,0,0,7);x.fill()}
    const my=192;x.lineCap='round';
    if(mouth>0){const h=[0,8,17][mouth],w=[0,19,22][mouth]+(emo==='schock'?-5:0);x.fillStyle='#5b1a1c';x.beginPath();x.ellipse(128,my,w,h,0,0,7);x.fill();if(mouth>1){x.save();x.clip();x.fillStyle='#fff';x.fillRect(100,my-h-2,56,8);x.fillStyle='#e0686a';x.beginPath();x.ellipse(128,my+h,15,9,0,0,7);x.fill();x.restore()}}
    else if(emo==='schock'){x.fillStyle='#5b1a1c';x.beginPath();x.ellipse(128,my,11,14,0,0,7);x.fill()}
    else if(emo==='lachen'){x.fillStyle='#5b1a1c';x.beginPath();x.moveTo(98,my-10);x.quadraticCurveTo(128,my-4,158,my-10);x.quadraticCurveTo(150,my+24,128,my+24);x.quadraticCurveTo(106,my+24,98,my-10);x.fill();x.fillStyle='#fff';x.fillRect(106,my-8,44,7)}
    else{x.strokeStyle='#6b2a28';x.lineWidth=7;x.beginPath();const c={froh:14,verlegen:7,traurig:-12,angst:-7,boese:-6,muede:-2,skeptisch:0}[emo]??5;if(emo==='skeptisch'){x.moveTo(108,my+3);x.lineTo(148,my-5)}else{x.moveTo(106,my);x.quadraticCurveTo(128,my+c,150,my)}x.stroke()}
  });
}
function shirt(f,back){
  const c=f.farbe||'#3565a8',o=f.oben||'hoodie',d='rgba(0,0,0,.28)',l='rgba(255,255,255,.22)';
  return tex('sh'+[c,o,back,f.emblem],256,256,(x)=>{x.fillStyle=c;x.fillRect(0,0,256,256);const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=g;x.fillRect(0,0,256,256);grain(x,256,256,1600,.05,3);
    if(o==='hoodie'){x.fillStyle=d;x.fillRect(0,232,256,24);if(!back){x.strokeStyle=d;x.lineWidth=5;x.beginPath();x.moveTo(62,232);x.lineTo(76,160);x.lineTo(180,160);x.lineTo(194,232);x.stroke();x.fillStyle='#fff';x.fillRect(102,20,6,58);x.fillRect(148,20,6,46);x.fillStyle=d;x.beginPath();x.ellipse(128,6,60,22,0,0,7);x.fill();if(f.emblem){x.fillStyle='#fff';x.font='800 62px Outfit';x.textAlign='center';x.fillText(String(f.emblem).slice(0,2),128,140)}}}
    if(o==='jacke'){if(!back){x.fillStyle='#ece7dc';x.fillRect(92,0,72,256);x.fillStyle=d;x.fillRect(88,0,7,256);x.fillRect(161,0,7,256);x.strokeStyle=l;x.lineWidth=4;x.strokeRect(24,120,44,52);x.strokeRect(188,120,44,52)}x.fillStyle=d;x.fillRect(0,238,256,18)}
    if(o==='shirt'){if(!back){x.fillStyle=SKIN[f.haut]||SKIN.hell;x.beginPath();x.ellipse(128,0,40,22,0,0,7);x.fill();if(f.emblem){x.fillStyle='#fff';x.font='800 84px Outfit';x.textAlign='center';x.fillText(String(f.emblem).slice(0,2),128,150)}}else{x.fillStyle=l;x.fillRect(0,96,256,10)}}
    if(o==='anzug'&&!back){x.fillStyle='#f4f1ea';x.beginPath();x.moveTo(84,0);x.lineTo(172,0);x.lineTo(128,150);x.fill();x.fillStyle='#a8202b';x.beginPath();x.moveTo(118,8);x.lineTo(138,8);x.lineTo(146,110);x.lineTo(128,136);x.lineTo(110,110);x.fill();x.fillStyle=d;x.beginPath();x.moveTo(84,0);x.lineTo(128,150);x.lineTo(70,96);x.lineTo(52,0);x.fill();x.beginPath();x.moveTo(172,0);x.lineTo(128,150);x.lineTo(186,96);x.lineTo(204,0);x.fill();x.fillStyle='#111';for(const y of[180,214]){x.beginPath();x.arc(128,y,5,0,7);x.fill()}}
    if(o==='schuerze'&&!back){x.fillStyle='#f3eee2';x.fillRect(46,54,164,202);x.fillRect(66,0,16,60);x.fillRect(174,0,16,60);x.strokeStyle=d;x.lineWidth=4;x.strokeRect(84,150,88,60)}
    if(o==='kleid'){x.fillStyle=l;for(let i=0;i<6;i++)for(let j=0;j<6;j++){x.beginPath();x.arc(24+i*42+j%2*20,24+j*42,6,0,7);x.fill()}}
  });
}
function hair(k,h,f){
  const c=f.haarfarbe||'#3a2417',m=mat(c,{roughness:.55}),m2=mat(new T3.Color(c).multiplyScalar(1.25).getStyle(),{roughness:.5}),s=f.haare||'kurz',b=(w,H,d,x,y,z,o={})=>k.add(rbox(w,H,d,o.r??.16),o.m||m,x,y,z,{to:h,...o});
  if(s==='glatze')return;
  if(s==='kapuze'){const q=mat(f.farbe||'#3565a8');k.add(rbox(1.62,1.0,1.5,.34),q,0,1.12,-.12,{to:h});k.add(rbox(.3,1.4,1.45,.14),q,-.72,.55,-.12,{to:h});k.add(rbox(.3,1.4,1.45,.14),q,.72,.55,-.12,{to:h});k.add(rbox(1.55,1.5,.4,.18),q,0,.6,-.72,{to:h});b(.9,.24,.2,0,1.13,.62);return}
  b(1.5,.5,1.44,0,1.24,-.05,{r:.22});b(1.48,.95,.34,0,.86,-.62);
  if(s==='kurz'||s==='muetze'||s==='kappe'){b(.2,.55,.9,-.69,.86,-.14,{r:.09});b(.2,.55,.9,.69,.86,-.14,{r:.09})}
  if(s==='kurz'){b(.62,.34,.5,-.4,1.3,.52,{rz:.18,ry:.3});b(.7,.4,.55,.12,1.36,.55,{rz:-.12,m:m2});b(.5,.32,.5,.55,1.26,.48,{rz:-.32});b(.8,.36,.8,0,1.55,.0,{ry:.4,m:m2});b(.6,.3,.7,.35,1.5,-.35,{ry:-.3})}
  if(s==='igel')for(let i=0;i<9;i++)b(.34,.62,.34,-.5+i%3*.5,1.56+(i%2)*.08,-.45+Math.floor(i/3)*.45,{rz:(1-i%3)*.32,rx:(Math.floor(i/3)-1)*.3,r:.12,m:i%2?m:m2});
  if(s==='lang'||s==='zopf'){b(1.4,.32,.34,0,1.2,.62,{r:.14,m:m2});b(.26,s==='lang'?2:.8,1.05,-.74,s==='lang'?.32:.82,-.12,{r:.12});b(.26,s==='lang'?2:.8,1.05,.74,s==='lang'?.32:.82,-.12,{r:.12})}
  if(s==='lang')b(1.52,2.1,.42,0,.3,-.68,{r:.18});
  if(s==='zopf'){b(.5,.5,.5,0,1.2,-.95,{r:.2,m:mat('#d8412f')});b(.46,1.5,.46,0,.4,-1.15,{r:.2,rx:.18})}
  if(s==='locken'){const r=rnd(5);for(let i=0;i<22;i++){const a=i/22*6.283*2.6,R=.62,y=1.05+i/22*.62;b(.52,.52,.52,Math.cos(a)*R*(1.1-i/40),y,Math.sin(a)*R*(1.05-i/40)-.12,{r:.24,m:r()<.5?m:m2})}}
  if(s==='kappe'){const q=mat(f.kappe||'#d8412f');k.add(rbox(1.56,.62,1.5,.26),q,0,1.38,-.03,{to:h});k.add(rbox(1.3,.12,.8,.05),q,0,1.17,.95,{to:h,rx:.12})}
  if(s==='muetze'){const q=mat(f.kappe||'#e0a526');k.add(rbox(1.58,.76,1.52,.32),q,0,1.42,-.03,{to:h});k.add(rbox(1.64,.34,1.58,.12),q,0,1.1,-.03,{to:h})}
  if(s==='koch'){k.add(rbox(1.5,.5,1.44,.1),mat('#fbf8f1'),0,1.3,0,{to:h});k.add(rbox(1.8,.8,1.7,.36),mat('#fbf8f1'),0,1.9,0,{to:h})}
}
function figure(f){
  const g=new T3.Group(),k=kit(g);k.g=g;const S=f.leer;f={...f};if(S){f.haut='#14141c';f.farbe='#14141c';f.hose='#14141c';f.haarfarbe='#14141c';f.schuhe='#14141c'}
  const skin=mat(SKIN[f.haut]||f.haut||SKIN.hell,{roughness:.62}),pants=mat(f.hose||'#2c3a57',{roughness:.9}),shoe=mat(f.schuhe||'#f2efe8',{roughness:.6}),sleeve=f.oben==='shirt'||f.oben==='schuerze'?null:mat(f.farbe||'#3565a8',{roughness:.88});
  const hip=new T3.Group();hip.position.y=2.12;g.add(hip);const tor=new T3.Group();hip.add(tor);
  const sm=t=>S?skin:mat('#fff',{map:t,roughness:.88}),side=mat(f.farbe||'#3565a8',{roughness:.88});
  const chest=new T3.Mesh(rbox(1.96,2.04,1.02,.14,3),[side,side,side,side,sm(shirt(f)),sm(shirt(f,1))]);chest.position.y=1.0;chest.castShadow=chest.receiveShadow=true;tor.add(chest);
  if(f.oben==='hoodie'&&!S)k.add(rbox(1.5,.42,.7,.18),side,0,1.98,-.4,{to:tor});if(f.oben==='kleid')k.add(cyl(1.0,1.5,1.5,18),side,0,-.45,0,{to:tor});
  if(f.rucksack){const q=mat('#7a4a2e');k.add(rbox(1.5,1.7,.7,.22),q,0,1.05,-.85,{to:tor});for(const a of[-.62,.62])k.add(rbox(.2,1.7,.1,.04),q,a,1.1,.53,{to:tor})}
  const nk=new T3.Group();nk.position.y=2.02;tor.add(nk);k.add(cyl(.3,.34,.3,14),skin,0,.08,0,{to:nk});
  const head=new T3.Group();head.position.y=.18;nk.add(head);k.add(rbox(1.36,1.3,1.24,.36,4),skin,0,.66,0,{to:head});
  const fm=new T3.MeshBasicMaterial({transparent:true,toneMapped:!S,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});if(!S){fm.dispose()}
  const fmat=S?fm:new T3.MeshStandardMaterial({transparent:true,roughness:.6,depthWrite:false});const face=new T3.Mesh(memo(G,'face',()=>new T3.PlaneGeometry(1.22,1.22)),fmat);face.position.set(0,.68,.632);face.renderOrder=2;head.add(face);
  hair(k,head,S?{...f,farbe:'#14141c',kappe:'#14141c'}:f);
  const limb=(x,y,arm)=>{const p=new T3.Group();p.position.set(x,y,0);(arm?tor:hip).add(p);if(arm){k.add(rbox(.8,1.5,.86,.16,3),sleeve||side,0,-.6,0,{to:p});if(!sleeve){p.children[0].scale.y=.5;p.children[0].position.y=-.22;k.add(rbox(.66,1.1,.72,.16,3),skin,0,-1.0,0,{to:p})}else k.add(rbox(.84,.22,.9,.08),mat(new T3.Color(f.farbe||'#3565a8').multiplyScalar(.75).getStyle()),0,-1.3,0,{to:p});k.add(rbox(.7,.5,.76,.2,3),skin,0,-1.58,.0,{to:p});const h=new T3.Group();h.position.set(0,-1.72,.1);p.add(h);p.userData.hand=h}
    else{k.add(rbox(.92,1.8,.96,.12,3),pants,0,-.85,0,{to:p});k.add(rbox(.96,.42,1.24,.14,3),shoe,0,-1.88,.12,{to:p});k.add(rbox(.99,.12,1.28,.04),mat(S?'#14141c':'#d9d3c6'),0,-2.06,.12,{to:p})}return p};
  const J={hip,tor,nk,head,aL:limb(1.4,1.78,1),aR:limb(-1.4,1.78,1),lL:limb(.49,0),lR:limb(-.49,0),face};
  const sc=f.groesse||1;g.scale.setScalar(sc);let last='';
  const items={};
  const item=n=>items[n]??=(()=>{const h=new T3.Group();J.aR.userData.hand.add(h);const q=kit(h);q.g=h;
    if(n==='handy'){q.box(.62,1.1,.1,'#14161b',0,-.2,.35,{r:.05});q.plane(.54,.96,glow('#cfe6ff',1.8),0,.35,.29,{ry:Math.PI});const l=q.lamp('#a8d0ff',9,0,.6,-.2,6);l.castShadow=false}
    if(n==='doener'){h.scale.setScalar(.72);q.add(cyl(.62,.42,.9,18),mat('#d9a860'),0,.1,.4,{rx:.3});for(let i=0;i<9;i++)q.ball(.17,['#7fb546','#d8412f','#f6efe0','#8d4a22'][i%4],Math.cos(i*.7)*.36,.55,.5+Math.sin(i*.7)*.3)}
    if(n==='geld')for(let i=0;i<5;i++)q.box(1.1,.04,.55,'#7fae7a',0,i*.05,.4,{ry:i*.08,r:.01});
    if(n==='schluessel'){q.box(.14,.8,.08,mat('#e0b64f',{metalness:.8,roughness:.25}),0,-.1,.4);q.add(memo(G,'ring',()=>new T3.TorusGeometry(.24,.08,8,20)),mat('#e0b64f',{metalness:.8,roughness:.25}),0,.9,.4)}
    if(n==='brief'){q.box(1.1,.75,.05,'#f6efdf',0,0,.45,{r:.02});q.box(.2,.2,.08,'#b5202b',0,.28,.48)}
    if(n==='lampe'){q.cyl(.16,.2,.9,'#30343b',0,-.2,.5,{rx:Math.PI/2});q.halo('#fff3c9',1.6,0,.2,1.1,.8);const l=new T3.SpotLight('#ffeec2',160,30,.42,.6,1.4);l.position.set(0,.2,1);l.target.position.set(0,-1,12);h.add(l,l.target)}
    return h})();
  return{g,J,f,
    face(emo,mouth,blink){const key=emo+mouth+blink;if(key===last)return;last=key;fmat.map=faceTex(f,emo,mouth,blink);fmat.needsUpdate=true},
    hold(n){for(const q in items)items[q].visible=false;if(n&&n!=='nichts')item(n).visible=true}};
}
/* ---- Licht & Himmel ---- */
const SKY={
  tag:{top:'#3f86cf',mid:'#a8d2ee',low:'#f0ead8',hemi:['#dcecff','#8a7a63',1.5],sun:['#fff0d2',3.1,[18,30,16]],fog:['#c4dcea',60,170],exp:1.0,inn:.45},
  abend:{top:'#2c2f63',mid:'#c8637a',low:'#ffb36b',hemi:['#c9a6d6','#5e4a4a',1.05],sun:['#ff9d5c',2.7,[-24,13,10]],fog:['#b06a78',45,150],exp:1.02,inn:.75},
  nacht:{top:'#070d22',mid:'#13224a',low:'#2f4477',hemi:['#6f8fd6','#2b2c40',.85],sun:['#9dbcff',1.35,[-14,26,14]],fog:['#17233f',34,120],exp:1.12,inn:1},
  grusel:{top:'#04070d',mid:'#0c1a22',low:'#22424a',hemi:['#6ea6b2','#24302f',.95],sun:['#8fd0d6',1.5,[10,24,8]],fog:['#173039',14,70],exp:1.32,inn:.6}
};
function skyDome(s){const t=tex('sky-'+s.top,16,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,s.top);g.addColorStop(.33,s.mid);g.addColorStop(.5,s.low);g.addColorStop(1,s.low);x.fillStyle=g;x.fillRect(0,0,w,h)});return new T3.Mesh(ball(230,32),new T3.MeshBasicMaterial({map:t,side:T3.BackSide,fog:false,toneMapped:false,depthWrite:false}))}
function build(scn){
  const g=new T3.Group(),k=kit(g);k.g=g;
  const place=(PLACES[scn.ort]||PLACES.strasse)(k,scn);
  const L=SKY[scn.licht]||SKY.nacht;const inn=place.licht==='innen';
  const hemi=new T3.HemisphereLight(L.hemi[0],L.hemi[1],inn?L.hemi[2]*.62+.28:L.hemi[2]);g.add(hemi);
  const sun=new T3.DirectionalLight(L.sun[0],inn?L.sun[1]*.4+.35:L.sun[1]);sun.position.set(...(inn?[7,15,11]:L.sun[2]));sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera,R=inn?17:26;c.left=-R;c.right=R;c.top=R;c.bottom=-R;c.near=1;c.far=90;sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=4;g.add(sun,sun.target);
  /* Streiflicht für die Kanten der Figuren */
  const rim=new T3.DirectionalLight(inn?'#ffe3c0':L.low,inn?.7:1.1);rim.position.set(-9,9,-14);g.add(rim,rim.target);
  if(inn)g.traverse(o=>{if(o.isPointLight)o.userData.i=o.intensity=o.intensity*L.inn});
  if(!inn){g.add(skyDome(L));if(scn.licht!=='tag'){const r=rnd(3),p=[];for(let i=0;i<420;i++){const a=r()*6.283,e=.12+r()*1.3;p.push(Math.cos(a)*Math.cos(e)*210,Math.sin(e)*210,Math.sin(a)*Math.cos(e)*210)}const q=new T3.BufferGeometry();q.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.add(new T3.Points(q,new T3.PointsMaterial({color:'#dfe9ff',size:1.1,fog:false,transparent:true,opacity:scn.licht==='abend'?.35:.9})));k.halo('#dfeaff',46,-46,66,-170,.55);k.add(ball(7,28),new T3.MeshBasicMaterial({color:'#f4f3e6',fog:false,toneMapped:false}),-46,66,-172,{cast:false})}}
  const fog=place.nebel?[L.fog[0],10,L.fog[2]*.55]:L.fog;
  return{...place,g,fog:new T3.Fog(fog[0],inn?60:fog[1],inn?200:fog[2]),exp:L.exp,sun,innen:inn,name:scn.ort};
}
const EXTRA=[{haare:'kurz',haarfarbe:'#2a1a12',farbe:'#5d7f64',oben:'jacke',haut:'mittel',hose:'#39404f'},{haare:'lang',haarfarbe:'#8a5a2c',farbe:'#b9566a',oben:'hoodie',haut:'hell',hose:'#2d2f3b'},{haare:'locken',haarfarbe:'#1c1412',farbe:'#d6a33c',oben:'shirt',haut:'dunkel',hose:'#4a5a78'},{haare:'glatze',farbe:'#4c5a86',oben:'anzug',haut:'hell',hose:'#2b3040',bart:1,braue:'#5a5450'},{haare:'muetze',haarfarbe:'#4a3020',kappe:'#7b4f9c',farbe:'#6f7580',oben:'hoodie',haut:'mittel',hose:'#2a2f3a'}];
return{build,figure,PLACES,EXTRA,rnd,SKIN,mat,rbox,cyl,ball,tex,glow};
})();
