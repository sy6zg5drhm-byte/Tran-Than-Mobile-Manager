// V9.2: private content-addressed photos; local records retain offline image data.
const PHOTO_BUCKET='tt-photos';
const photoPattern=/^data:image\/(jpeg|png|webp);base64,/;
async function photoWire(v,c,seen=new Map()){
 if(typeof v==='string'&&photoPattern.test(v)){
  if(seen.has(v))return seen.get(v);
  const blob=await (await fetch(v)).blob();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
  const path=c.shop+'/'+hash;const ref='ttphoto:'+path;
  try{await sbFetch('/storage/v1/object/'+PHOTO_BUCKET+'/'+path,{method:'POST',headers:{'Content-Type':blob.type,'x-upsert':'false'},body:blob})}catch(e){if(!/already exists|duplicate/i.test(e.message))throw e;}
  seen.set(v,ref);return ref;
 }
 if(Array.isArray(v)){const a=[];for(const x of v)a.push(await photoWire(x,c,seen));return a}
 if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=await photoWire(v[k],c,seen);return o}return v;
}
async function photoLocal(v,c,cache){
 if(typeof v==='string'&&v.startsWith('ttphoto:')){const path=v.slice(8);if(!path.startsWith(c.shop+'/')||!/^[-a-f0-9]+\/[a-f0-9]{64}$/.test(path))throw Error('Ảnh không thuộc cửa hàng');if(!cache.has(path)){const stored=await DB.get('settings','photo:'+path);if(stored?.value)cache.set(path,stored.value);else{const r=await sbFetch('/storage/v1/object/authenticated/'+PHOTO_BUCKET+'/'+path);const b=await r.blob();const value=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)});await DB.put('settings',{id:'photo:'+path,value});cache.set(path,value)}}return cache.get(path)}
 if(Array.isArray(v))return Promise.all(v.map(x=>photoLocal(x,c,cache)));if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=await photoLocal(v[k],c,cache);return o}return v;
}
