/* Ersetzt in der eigenständigen App das, was sonst Claude liefert: Speicher, Bibliothek, Speichern/Teilen und die Schreib-KI. */
(()=>{
const open=new Promise((ok,no)=>{const q=indexedDB.open('vexora-studio',1);q.onupgradeneeded=()=>{q.result.createObjectStore('docs');q.result.createObjectStore('blobs')};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const run=async(store,mode,f)=>{const d=await open;return new Promise((ok,no)=>{const t=d.transaction(store,mode),r=f(t.objectStore(store));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error||new Error('Speicher voll'))})};
const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v});
const db={
  doc:p=>({get:async()=>snap(p.split('/').pop(),await run('docs','readonly',s=>s.get(p))),set:v=>run('docs','readwrite',s=>s.put(JSON.parse(JSON.stringify(v)),p)),delete:()=>run('docs','readwrite',s=>s.delete(p))}),
  collection:c=>({get:async()=>{const R=IDBKeyRange.bound(c+'/',c+'/\uffff'),[k,v]=await Promise.all([run('docs','readonly',s=>s.getAllKeys(R)),run('docs','readonly',s=>s.getAll(R))]);return{docs:k.map((x,i)=>snap(x.slice(c.length+1),v[i]))}}})
};
const urls=new Map();
/* Safari speichert ArrayBuffer zuverlässiger als Blob */
const assets={
  upload:async b=>{const id=crypto.randomUUID(),buf=await b.arrayBuffer();await run('blobs','readwrite',s=>s.put({buf,type:b.type},id));return{id}},
  delete:id=>{if(urls.has(id))URL.revokeObjectURL(urls.get(id));urls.delete(id);return run('blobs','readwrite',s=>s.delete(id))},
  blob:async id=>{const v=await run('blobs','readonly',s=>s.get(id));if(!v)throw new Error('fehlt');return new Blob([v.buf],{type:v.type})}
};
assets.url=async id=>{if(!urls.has(id))urls.set(id,URL.createObjectURL(await assets.blob(id)));return urls.get(id)};

const downloads={save:async({filename,data})=>{
  const f=new File([data],filename,{type:data.type||'application/octet-stream'});
  if(navigator.canShare?.({files:[f]})&&/iphone|ipad|ipod|android/i.test(navigator.userAgent)){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')throw{code:'declined'};if(e.name!=='NotAllowedError')throw e;throw{code:'nochmal'}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};

/* Schreib-KI ohne Schlüssel: freie Modelle über Kilo (200 Anfragen je Stunde). Der erste brauchbare Treffer zählt. */
const KILO='https://api.kilo.ai/api/gateway/chat/completions';
const MODELLE=['nvidia/nemotron-3.5-super-vl:free','upstage/solar-mini-4-5-free','nvidia/nemotron-3.5-super-vl:free','kilo-auto/free'];
/* Abgeschnittenes oder leicht kaputtes JSON schließen */
const flick=t=>{let o='',st=[],str=false,esc=false;for(const c of t){if(str){o+=c<' '?' ':c;if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')str=false;continue}if(c==='"'){str=true;o+=c;continue}if(c==='{'||c==='['){st.push(c);o+=c;continue}if(c==='}'||c===']'){const w=c==='}'?'{':'[';if(!st.includes(w))continue;while(st[st.length-1]!==w){o=o.replace(/,\s*$/,'');o+=st.pop()==='{'?'}':']'}st.pop();o=o.replace(/,\s*$/,'')+c;if(!st.length)return o;continue}o+=c}if(str)o+='"';o=o.replace(/,\s*$/,'').replace(/,?\s*"[^"]*"\s*:\s*$/,'');while(st.length)o+=st.pop()==='{'?'}':']';return o};
const parse=t=>{t=t.replace(/<think>[\s\S]*?<\/think>/g,'').replace(/```(json)?/g,'');const a=t.indexOf('{');if(a<0)throw new Error('Keine Story in der Antwort');t=t.slice(a);try{return JSON.parse(t.slice(0,t.lastIndexOf('}')+1))}catch{return JSON.parse(flick(t))}};
const sample={json:async(q,{ok}={})=>{
  let last;for(const model of MODELLE){const c=new AbortController(),to=setTimeout(()=>c.abort(),100e3);
    try{const r=await fetch(KILO,{method:'POST',signal:c.signal,headers:{'content-type':'application/json'},body:JSON.stringify({model,messages:[{role:'user',content:q}],temperature:.85,max_tokens:14000,reasoning:{enabled:false}})});
      if(!r.ok){last={code:r.status===429?'rate_limited':'http',message:r.status+' '+model};continue}
      const j=await r.json(),v=parse(j.choices?.[0]?.message?.content||'');if(ok&&!ok(v)){last=new Error('Unvollständige Antwort');continue}return v
    }catch(e){last=e?.name==='TypeError'&&!navigator.onLine?{code:'offline'}:e}finally{clearTimeout(to)}}
  throw last||{code:'http'};
}};
window.VX={assets,parse,standalone:navigator.standalone===true||matchMedia('(display-mode: standalone)').matches};
window.claude={use:async n=>({db,assets,downloads,sample})[n]||null};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn(e));
})();
