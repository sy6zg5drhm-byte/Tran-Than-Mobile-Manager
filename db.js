// IndexedDB. Dữ liệu người dùng KHÔNG nằm trong mã nguồn; nâng version chỉ thêm store, không xóa dữ liệu cũ.
const STORES=['products','purchases','sales','ledger','journal','settings','repairs','days','outbox','devices'];
const stamp=(s,v)=>{if(s!='settings'){v._u=Date.now();v.uby=typeof ME=='function'?ME():'';if(!v.by)v.by=v.uby;if(typeof S!='undefined'&&S.profile?.device)v.device=S.profile.device}return v};
const DP=()=>(typeof localStorage!='undefined'&&localStorage.getItem('mm_dept'))||'ban';
const dayId=(k,dp)=>(k||dkey())+'_'+(dp||DP());
const rq=r=>new Promise((a,b)=>{r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
const DB={db:null,
open(){return new Promise((res,rej)=>{const r=indexedDB.open('mobile-manager',5);
 r.onupgradeneeded=()=>{const d=r.result;STORES.forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:'id'})})};
 r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>rej(r.error)})},
all(s){return rq(this.db.transaction(s).objectStore(s).getAll())},
get(s,k){return rq(this.db.transaction(s).objectStore(s).get(k))},
put(s,v){if(s!='settings'&&s!='outbox'&&typeof S!='undefined'&&S.sb)return this.tx([s],async h=>h.put(s,v));return new Promise((a,b)=>{const t=this.db.transaction(s,'readwrite');t.objectStore(s).put(stamp(s,v));t.oncomplete=()=>{a();if(s!=='settings'&&s!=='outbox'&&window.syncSoon)syncSoon()};t.onerror=()=>b(t.error)})},
// Giao dịch nguyên tử: lỗi/throw => hủy toàn bộ thay đổi.
tx(stores,fn,ng){return new Promise((res,rej)=>{const dp=globalThis.TXD||DP();globalThis.TXD=null;const g=!ng&&stores.includes('journal');if(g&&!stores.includes('days'))stores=[...stores,'days'];const remote=!ng&&typeof S!='undefined'&&S.sb;const changes=[];const bases=new Map();if(remote)stores=[...new Set([...stores,'outbox'])];const t=this.db.transaction(stores,'readwrite');
 const h={get:(s,k)=>rq(t.objectStore(s).get(k)),put:(s,v)=>{if(s=='journal'&&!v.dept)v.dept=dp;const key=s+'|'+v.id;if(remote&&s!='settings'){if(!bases.has(key)){const req=t.objectStore(s).get(v.id);bases.set(key,req);req.onsuccess=()=>{req.baseDone=true;const row=changes.find(x=>x.store===s&&x.id===v.id);if(row)row.base=req.result?._u??null}}stamp(s,v);const row={store:s,id:v.id,data:JSON.parse(JSON.stringify(v))};const i=changes.findIndex(x=>x.store===s&&x.id===v.id);if(i>=0){row.base=changes[i].base;changes[i]=row}else changes.push(row)}else stamp(s,v);return t.objectStore(s).put(v)},raw:(s,v)=>t.objectStore(s).put(v),all:s=>rq(t.objectStore(s).getAll())};
 let out;t.oncomplete=()=>{res(out);if(!ng&&window.syncSoon)syncSoon()};t.onabort=()=>rej(t.error||new Error('Giao dịch bị hủy'));
 (g?Promise.all([h.get('days',dayId(dkey(),dp)),dp=='ban'?h.get('days',dkey()):null]).then(([a,b])=>{const d=a||b;if(d&&d.status=='closed')throw new Error('Ngày đã chốt sổ. Vào Quản lý > Sổ ngày để mở lại.')}).then(()=>fn(h)):fn(h)).then(async v=>{out=v;if(remote&&changes.length){await Promise.all([...bases.values()].map(req=>req.baseDone||req.readyState==='done'?Promise.resolve():new Promise(resolve=>{const old=req.onsuccess;req.onsuccess=()=>{old();resolve()}})));t.objectStore('outbox').put({id:crypto.randomUUID(),shop:S.sb.shop,ts:Date.now(),rows:changes})}}).catch(e=>{rej(e);try{t.abort()}catch(_){}})})},
async dump(){const o={};for(const s of STORES)o[s]=await this.all(s);return o}
};
DB.restore=function(data){return new Promise((res,rej)=>{const t=this.db.transaction(STORES,'readwrite');
 STORES.forEach(s=>{const o=t.objectStore(s);o.clear();(data[s]||[]).forEach(v=>o.put(v))});
 t.oncomplete=res;t.onabort=()=>rej(t.error)})};
