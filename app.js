const $=s=>document.querySelector(s),tz='Asia/Ho_Chi_Minh';
const fmt=n=>new Intl.NumberFormat('vi-VN').format(Math.round(n||0))+'đ';
const dkey=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:tz}).format(d);
const dt=t=>new Intl.DateTimeFormat('vi-VN',{timeZone:tz,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(t));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=p=>p+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
const num=v=>Math.max(0,parseFloat(String(v).replace(/[^\d.]/g,''))||0);
const CAT_BAN=['Ốp lưng','Kính cường lực','Miếng dán màn hình','Miếng dán camera','Củ sạc','Cáp sạc','Tai nghe','Pin dự phòng','Giá đỡ điện thoại','Phụ kiện khác'];
const CAT_SUA=['Màn hình','Pin','Cảm ứng','Kính màn hình','Kính lưng','Vỏ điện thoại','Camera trước','Camera sau','Loa','Micro','Chân sạc','Cáp flex','IC','Mainboard','Khay SIM','Motor rung','Keo và ron','Linh kiện khác','Vật tư'];
const DN={ban:'Bán hàng',sua:'Sửa chữa'},ME=()=>S.profile?.name||S.sb?.name||'';
const pd=p=>p.dept||(p.type=='acc'?'ban':'sua'),catsOf=d=>d=='sua'?CAT_SUA:CAT_BAN,catOpts=(d,c)=>catsOf(d).map(x=>`<option ${x==c?'selected':''}>${x}</option>`).join('');
const jdept=j=>j.dept||((/^(SC|COC|TSC|HC)/.test(j.id)||/^SC/.test(j.ref||''))?'sua':'ban');
const deptBar=()=>`<div class="seg">${['ban','sua'].map(x=>`<button class="${DP()==x?'on':''}" data-a="dept" data-k="${x}">${x=='ban'?'Kho hàng bán':'Kho sửa chữa'}</button>`).join('')}</div>`;
const SVC0=['Thay màn hình','Ép kính','Thay pin','Thay chân sạc','Thay kính lưng','Thay vỏ','Thay camera','Thay loa','Thay micro','Sửa Face ID','Sửa lỗi mất nguồn','Sửa mainboard','Sửa lỗi mất sóng','Xử lý máy vào nước','Vệ sinh điện thoại','Cài đặt phần mềm','Kiểm tra máy','Dịch vụ khác'].map(n=>({name:n,price:0}));
const SV=()=>S.services||(S.services=SVC0.map(x=>({...x})));
const TYPES={acc:'Phụ kiện',part:'Linh kiện',sup:'Vật tư'};
const IC={home:'<path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',kho:'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3.3 7.5l8.7 5 8.7-5M12 22V12.5"/>',ban:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 11.6a1.5 1.5 0 001.5 1.2h8.6a1.5 1.5 0 001.5-1.1L21 7H6"/>',sua:'<path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94z"/>',ql:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',box:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4"/>',book:'<path d="M4 5a2 2 0 012-2h13v17H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>',alert:'<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',wallet:'<path d="M4 7a2 2 0 012-2h12v4M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2zM16 14h2"/>',db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',sliders:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',moon:'<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'};
const ic=(n,s=22)=>`<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}">${IC[n]}</svg>`;
const NAV=[['home','Tổng quan'],['kho','Kho hàng'],['ban','Bán hàng'],['sua','Sửa chữa'],['ql','Quản lý']];
let S={id:'main',name:'Mobile Manager',theme:'light',lastBackup:0},P=[],st={tab:'home',sub:null,q:'',busy:false,cart:newCart(),po:null};
function newCart(){return{id:uid('HD'),items:[],disc:0,method:'cash',paid:null}}
const avail=p=>p.stock-p.reserved;
const pstat=p=>!p.active?['Ngừng KD','']:p.stock<0?['Âm kho - cần kiểm tra','bad']:p.stock<=0?['Hết hàng','bad']:p.stock<=p.low?['Sắp hết','warn']:['Còn hàng','ok'];
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',2800)}
function sheet(h){const s=$('#sheet');if(!h){s.hidden=true;return}s.innerHTML='<div>'+h+'</div>';s.hidden=false}
async function loadP(){P=(await DB.all('products')).sort((a,b)=>a.name.localeCompare(b.name,'vi'))}
async function saveS(){await DB.put('settings',S)}
function applyTheme(){document.documentElement.dataset.theme=S.theme}
const navStack=[];
function navSnapshot(){return {tab:st.tab,sub:st.sub,q:st.q,rid:st.rid,rmode:st.rmode,dept:DP(),rv:{...RV},scroll:window.scrollY||0}}
async function navBack(){const prev=navStack.pop();if(!prev){return go('home',null,false)}Object.assign(st,{tab:prev.tab,sub:prev.sub,q:prev.q,rid:prev.rid,rmode:prev.rmode});Object.assign(RV,prev.rv);localStorage.setItem('mm_dept',prev.dept);await render();window.scrollTo?.(0,prev.scroll)}
function go(tab,sub=null,remember=true){if(tab!==st.tab||sub!==st.sub){if(remember)navStack.push(navSnapshot());if(navStack.length>50)navStack.shift()}if(['home','kho','dt'].includes(tab)&&DP()==='may')localStorage.setItem('mm_dept','ban');if(tab=='dt'){RV.day=null;RV.tab=DP()} if(tab=='ban')localStorage.setItem('mm_dept','ban');if(tab=='sua')localStorage.setItem('mm_dept','sua');st.tab=tab;st.sub=sub;st.q='';return render()}
async function render(){
 await loadP();document.documentElement.dataset.font=S.font||'medium';document.title=S.name;
 $('#top').innerHTML=`<span class="brand"><img class="logo-i" src="logo.png" alt="">${esc(S.name)}</span><div class="tb">${S.profile?.pinHash?`<button class="ib" data-a="lock" aria-label="Khóa ứng dụng">${ic('lock')}</button>`:''}<button class="ib" data-a="theme" aria-label="Đổi giao diện">${ic(S.theme=='dark'?'sun':'moon')}</button></div>`;
 $('#nav').innerHTML=NAV.map(([k,l])=>`<button data-a="tab" data-k="${k}" class="${st.tab==k?'on':''}">${ic(k)}${l}</button>`).join('');
 const v=$('#view');
 v.innerHTML=(st.tab==='dt'&&!RV.day?'<button class="sec sm" data-a="navback">‹ Quay lại</button>':'')+(['home','kho'].includes(st.tab)?deptBar():'')+await ({home:vHome,kho:vKho,ban:vBan,sua:vSua,ql:vQl,dt:vRev}[st.tab])();
}
const prodRow=(p,btn)=>{const [t,c]=pstat(p);return `<div class="item"><div>${v6Photo(p.photo)}<b>${esc(p.name)}</b><small>${esc(p.cat)}${p.model?' · '+esc(p.model):''}${p.quality?' · '+esc(p.quality):''}</small><small class="${c}">${t} · tồn ${p.stock} · khả dụng ${avail(p)}</small></div><div class="num">${fmt(p.retail)}<small>vốn ${fmt(p.cost)}</small>${btn||''}</div></div>`};
const match=p=>{const q=st.q.toLowerCase();return !q||[p.name,p.code,p.model,p.cat,p.brand].join(' ').toLowerCase().includes(q)};
// ---------- Tổng quan ----------
async function vHome(){const k=dkey(),own=S.sb?.role=='staff';let rev,n,rn=0,sub='';
 if(own){const me=ME(),ss=(await DB.all('sales')).filter(s=>s.status=='done'&&s.day==k&&s.seller==me);const rr=(await DB.all('repairs')).filter(r=>r.dday==k&&r.seller==me);rev=DP()=='ban'?ss.reduce((x,s)=>x+s.net,0):rr.reduce((x,r)=>x+r.rev,0);n=DP()=='ban'?ss.length:0;rn=DP()=='sua'?rr.length:0}else{const a1=await dayStats(k,DP());rev=a1.rev;n=a1.orders;rn=a1.repN}
 const H=[...(DP()=='ban'?[['tab','Bán hàng','ban','ban'],['sub','Lịch sử bán','clock','saleshist']]:[['hrnew','Nhận máy','sua'],['v6rep','Máy chưa giao','sua','active'],['v6rep','Lịch sử sửa','clock','received']]),['sub','Nhập kho','box','nhap'],['sub','Lịch sử kho','clock','lich'],['sub','Sắp hết ('+P.filter(p=>pd(p)==DP()&&p.active&&avail(p)<=p.low).length+')','alert','low'],['sub','Hàng hư lỗi','alert','loi'],['exp','Ghi chi','wallet'],['sub','Sổ hôm nay','book','so'],['sub','Chốt sổ','cal','ngay'],['tab','Doanh thu','chart','dt'],['sub','Công nợ','wallet','no'],...(DP()=='ban'?[['sub','Trả hàng','undo','tra']]:[])];
 return `<p class="hello">Xin chào, ${esc(ME())}</p><button class="hero" data-a="tab" data-k="dt"><span>Doanh thu ${DN[DP()]} hôm nay</span><b>${fmt(rev)}</b><small>${DP()=='ban'?n+' giao dịch':rn+' máy đã giao'} ${sub} · nhấn để xem báo cáo</small></button><div class="tiles tiles3">${H.map(([x,l,i,kk])=>`<button class="tile" data-a="${x}" data-k="${kk||''}"><span class="ti">${ic(i)}</span>${l}</button>`).join('')}</div>`}
const jRow=j=>`<div class="item"><div><b>${esc(j.title)}</b><small>${dt(j.ts)} · ${j.type} · ${j.method=='cash'?'Tiền mặt':j.method=='transfer'?'Chuyển khoản':'Ghi nợ'} · ${j.id}${j.by?' · '+esc(j.by):''}</small></div><div class="num ${j.amount<0?'bad':'ok'}">${fmt(j.amount)}</div></div>`;
// ---------- Kho ----------
async function vKho(){return `<div class="row"><input data-q="kho" placeholder="Tìm tên, mã, dòng máy…" value="${esc(st.q)}"><button class="fit" data-a="pform">Thêm</button></div><div class="card" id="list">${listKho()}</div>`}
const listKho=()=>P.filter(p=>pd(p)==DP()&&match(p)).map(p=>prodRow(p,`<div class="row" style="margin-top:6px">${p.active&&pd(p)=='ban'?`<button class="sm" data-a="cadd" data-id="${p.id}">Bán</button>`:''}<button class="sm sec" data-a="pform" data-id="${p.id}">Sửa</button></div>`)).join('')||'Chưa có sản phẩm. Nhấn Thêm để tạo.';
function pform(id){const p=P.find(x=>x.id==id)||{dept:DP(),type:'acc',cat:'',cost:0,retail:0,stock:0,low:3,active:true,unit:'cái'};
 const f=(i,l,v,t='text')=>`<label>${l}</label><input id="${i}" type="${t}" value="${esc(v??'')}">`;
 sheet(`<h2>${id?'Sửa':'Thêm'} sản phẩm</h2>${f('f_name','Tên sản phẩm',p.name)}${f('f_code','Mã (để trống = tự tạo)',p.code)}<label>Kho</label><select data-f="pdept" id="f_dept"><option value="ban" ${pd(p)=='ban'?'selected':''}>Kho hàng bán</option><option value="sua" ${pd(p)=='sua'?'selected':''}>Kho linh kiện sửa chữa</option></select><label>Danh mục</label><select id="f_cat">${catOpts(pd(p),p.cat)}</select>${f('f_model','Dòng máy tương thích (VD: iPhone 11, 11 Pro)',p.model)}${f('f_quality','Chất lượng / biến thể',p.quality)}${f('f_cost','Giá vốn',p.cost,'number')}${f('f_retail','Giá bán lẻ',p.retail,'number')}${id?'':f('f_stock','Tồn đầu kỳ',p.stock,'number')}${f('f_low','Ngưỡng sắp hết',p.low,'number')}${f('f_warranty','Bảo hành mặc định (ngày)',p.warranty||0,'number')}${v6PhotoInput(p.photo)}<div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="savep" data-id="${id||''}">Lưu</button></div>${id?`<button class="sec" style="width:100%;margin-top:8px" data-a="togp" data-id="${id}">${p.active?'Ngừng kinh doanh':'Kinh doanh lại'}</button>`:''}`)}
async function savep(id){
 const g=i=>$('#'+i).value.trim(),name=g('f_name');if(!name)return toast('Nhập tên sản phẩm');
 const photo=await v6ReadPhoto();await DB.tx(['products','ledger'],async h=>{const old=id?await h.get('products',id):null;const p=old||{id:uid('SP'),reserved:0,active:true,stock:0,created:Date.now()};
  if(photo!==undefined)p.photo=photo;Object.assign(p,{name,code:g('f_code')||p.code||p.id,dept:g('f_dept'),type:g('f_dept')=='ban'?'acc':(g('f_cat')=='Vật tư'?'sup':'part'),cat:g('f_cat'),model:g('f_model'),quality:g('f_quality'),warranty:num(g('f_warranty')),retail:num(g('f_retail')),low:num(g('f_low'))});
  if(!old){p.cost=num(g('f_cost'));p.stock=num(g('f_stock'));if(p.stock)h.put('ledger',{id:uid('KHO'),ts:Date.now(),pid:p.id,name,before:0,delta:p.stock,after:p.stock,type:'Tồn đầu kỳ',ref:p.id})}
  else if(p.stock==0)p.cost=num(g('f_cost'));   // đã có tồn: giá vốn chỉ đổi qua nhập kho/kiểm kho
  h.put('products',p)});
 sheet();toast('Đã lưu sản phẩm');render()}
// ---------- Bán hàng ----------
const cartTotals=()=>{const c=st.cart,gross=c.items.reduce((a,i)=>a+i.qty*i.price,0),net=Math.max(0,gross-c.disc),paid=c.method=='debt'?0:Math.min(net,c.paid==null?net:c.paid);return{gross,net,paid,debt:net-paid}};
async function vBan(){return `<input data-q="ban" placeholder="Tìm sản phẩm để bán…" value="${esc(st.q)}"><div class="card" id="list">${listBan()}</div><div id="cart">${cartHTML()}</div>`}
const listBan=()=>P.filter(p=>pd(p)=='ban'&&p.active&&avail(p)>0&&match(p)).slice(0,8).map(p=>`<div class="item" data-a="cadd" data-id="${p.id}"><div><b>${esc(p.name)}</b><small>khả dụng ${avail(p)}</small></div><div class="num">${fmt(p.retail)}</div></div>`).join('')||'Không có sản phẩm phù hợp.';
function cartHTML(){const c=st.cart,t=cartTotals();
 return `<h2>Giỏ hàng</h2><div class="card">${c.items.map(i=>{const p=P.find(x=>x.id==i.pid);return `<div><b>${esc(p?.name)}</b> <small>(còn ${p?avail(p):0})</small><div class="row"><button class="sec sm fit" data-a="cdec" data-id="${i.pid}">−</button><input data-f="qty" data-id="${i.pid}" type="number" value="${i.qty}"><button class="sec sm fit" data-a="cinc" data-id="${i.pid}">+</button><input data-f="price" data-id="${i.pid}" type="number" value="${i.price}"><button class="sec sm fit" data-a="crm" data-id="${i.pid}">Xóa</button></div></div>`}).join('')||'Giỏ trống. Chọn sản phẩm phía trên.'}</div>
 <div class="card"><label>Giảm giá (đ)</label><input data-f="disc" type="number" value="${c.disc||''}"><label>Thanh toán</label><select data-f="method"><option value="cash" ${c.method=='cash'?'selected':''}>Tiền mặt</option><option value="transfer" ${c.method=='transfer'?'selected':''}>Chuyển khoản</option><option value="debt" ${c.method=='debt'?'selected':''}>Ghi nợ</option></select>${c.method=='transfer'?`<label>Tên tài khoản người chuyển khoản</label><input id="bankname" value="${esc(c.bankName||'')}">`:''}${c.method!='debt'?`<label>Khách trả (để trống = đủ)</label><input data-f="paid" type="number" value="${c.paid??''}">`:''}
 <div class="item"><span>Tổng thanh toán</span><b>${fmt(t.net)}</b></div><div class="item"><span>Còn nợ</span><b class="${t.debt?'bad':''}">${fmt(t.debt)}</b></div>
 <div class="row"><button class="sec" data-a="cclr">Hủy đơn</button><button data-a="sell1" ${c.items.length?'':'disabled'}>Xác nhận bán hàng</button></div></div>`}
const refCart=()=>{$('#cart').innerHTML=cartHTML()};
function sell1(){const c=st.cart,t=cartTotals();if(c.method=='transfer'&&!c.bankName?.trim())return toast('Nhập tên người chuyển khoản');sheet(`<h2>Xác nhận bán hàng</h2>${c.items.map(i=>`<div class="item"><span>${esc(P.find(p=>p.id==i.pid)?.name)} × ${i.qty}</span><b>${fmt(i.qty*i.price)}</b></div>`).join('')}${c.items.map((i,n)=>`<label>Bảo hành ${esc(P.find(p=>p.id===i.pid)?.name)} (ngày)</label><input id="saleWarranty${n}" type="number" min="0" value="${i.warranty??P.find(p=>p.id===i.pid)?.warranty??0}">`).join('')}<div class="item"><span>Tổng thanh toán</span><b>${fmt(t.net)}</b></div><div class="row"><button class="sec" data-a="close">Quay lại</button><button id="okSell" data-a="sell2">Xác nhận</button></div>`)}
async function sell2(){
 if(st.busy)return;st.busy=true;$('#okSell').disabled=true;const c=st.cart,t=cartTotals(),now=Date.now();
 try{c.items.forEach((i,n)=>{const v=Number($('#saleWarranty'+n)?.value||0);if(!Number.isInteger(v)||v<0)throw Error('Thời hạn bảo hành không hợp lệ');i.warranty=v});await (TXD='ban',DB).tx(['products','sales','ledger','journal'],async h=>{
  if(await h.get('sales',c.id))throw new Error('Đơn này đã được xác nhận trước đó');
  const lines=[];let cogs=0;
  for(const i of c.items){const p=await h.get('products',i.pid);if(!p||!p.active||pd(p)!='ban')throw new Error('Sản phẩm không còn kinh doanh');
   if(i.qty<=0)throw new Error('Số lượng không hợp lệ');if(i.qty>p.stock-p.reserved)throw new Error('Không đủ hàng khả dụng: '+p.name);
   const before=p.stock;p.stock-=i.qty;h.put('products',p);
   h.put('ledger',{id:uid('KHO'),ts:now,pid:p.id,name:p.name,before,delta:-i.qty,after:p.stock,type:'Bán hàng',ref:c.id});
   lines.push({pid:p.id,name:p.name,qty:i.qty,price:i.price,cost:p.cost,warranty:i.warranty??p.warranty??0});cogs+=i.qty*p.cost}
  h.put('sales',{id:c.id,ts:now,day:dkey(),status:'done',seller:ME(),lines,gross:t.gross,disc:c.disc,net:t.net,paid:t.paid,debt:t.debt,method:c.method,bankName:c.method=='transfer'?c.bankName:'',cogs,profit:t.net-cogs});
  h.put('journal',{id:c.id,ts:now,day:dkey(),type:'Bán hàng',title:'Bán '+lines.map(l=>l.qty+' '+l.name).join(', '),method:c.method,bankName:c.bankName||'',amount:t.paid,ref:c.id})});
  st.cart=newCart();sheet();toast(S.sb?'Đã lưu trên máy, chờ máy chủ xác nhận':'Bán hàng thành công');render()
 }catch(e){sheet();toast(e.message||'Lỗi')}finally{st.busy=false}}
// ---------- Quản lý ----------
async function vQl(){
 const s=st.sub;
 if(!s)return v8Settings();
 if(s=='v8profile')return v8Profile();
 if(s=='v8bug')return v8Bug();
 const back='<button class="sec sm" data-a="navback" style="margin-bottom:10px">‹ Quay lại</button>';
 if(s=='so'){const jr=(await DB.all('journal')).filter(j=>j.day==dkey()&&jdept(j)==DP()).sort((a,b)=>b.ts-a.ts);return back+`<h2>Sổ hôm nay</h2><div class="card">${jr.map(jRow).join('')||'Chưa có giao dịch.'}</div>`}
 if(s=='lich'){const l=(await DB.all('ledger')).filter(x=>pd(P.find(p=>p.id==x.pid)||{})==DP()).sort((a,b)=>b.ts-a.ts).slice(0,100);return back+`<h2>Lịch sử kho</h2><div class="card">${l.map(x=>`<div class="item"><div><b>${esc(x.name)}</b><small>${dt(x.ts)} · ${x.type} · ${x.ref||''}${x.by?' · '+esc(x.by):''}</small></div><div class="num">${x.before}→${x.after}<small class="${x.delta<0?'bad':'ok'}">${x.delta>0?'+':''}${x.delta}</small></div></div>`).join('')||'Chưa có biến động.'}</div>`}
 if(s=='sao')return back+`<h2>Sao lưu và khôi phục</h2><div class="card"><p>Sao lưu gần nhất: ${S.lastBackup?dt(S.lastBackup):'chưa có'}</p><br><button data-a="backup" style="width:100%">Tải file sao lưu (JSON)</button><br><br><label>Khôi phục từ file</label><input type="file" id="rfile" accept="application/json"></div>`;
 if(s=='cai')return back+`<h2>Cài đặt</h2><div class="card"><label>Tên cửa hàng</label><input id="s_name" value="${esc(S.name)}"><button data-a="saves">Lưu</button></div>`;
 if(s=='nhap'&&S.sb?.role!='staff')return back+await vPO();
 if(s=='sync')return back+vSync();
 if(S.sb?.role=='staff'&&['so','ngay','no','sao','lich','nhap'].includes(s))return back+'<p class="card note">Bạn không có quyền xem mục này.</p>';
 if(s=='ho')return back+vHo();
 if(s=='no')return back+await vNo();
 if(s=='tra')return back+await vTra();
 if(s=='loi')return back+await v6Defects();
 if(s=='low')return back+v6Low();
 if(s=='saleshist')return back+(DP()=='ban'?await v6Sales():'<p>Kho sửa chữa không có lịch sử bán phụ kiện.</p>');
 if(s=='ngay')return back+await vDay();
}
// ---------- Nhập kho ----------
const poT=()=>{const o=st.po,g=o.lines.reduce((a,l)=>a+l.qty*l.price,0),total=Math.max(0,g+o.ship-o.disc);return{g,total,paid:Math.min(total,o.paid==null?total:o.paid),get debt(){return total-this.paid}}};
async function vPO(){
 if(!st.po){const pur=(await DB.all('purchases')).filter(p=>(p.dept||'ban')==DP()).sort((a,b)=>b.ts-a.ts);return `<h2>Nhập kho</h2><button data-a="ponew" style="width:100%">Tạo phiếu nhập</button><h3>Phiếu gần đây</h3><div class="card">${pur.map(p=>`<div class="item" ${p.status=='draft'?`data-a="poopen" data-id="${p.id}"`:''}><div><b>${p.id}</b><small>${dt(p.ts)} · ${esc(p.supplier||'—')}</small></div><div class="num">${fmt(p.total)}<small>${p.status=='draft'?'Nháp (nhấn để mở)':'Đã nhập'}</small></div></div>`).join('')||'Chưa có phiếu.'}</div>`}
 const o=st.po,t=poT();
 return `<h2>Phiếu ${o.id}</h2><label>Nhà cung cấp</label><input data-f="sup" value="${esc(o.supplier)}"><label>Thêm sản phẩm</label><select data-f="padd"><option value="">Chọn…</option>${P.filter(p=>p.active&&pd(p)==o.dept).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select><div class="card">${o.lines.map((l,i)=>`<div><b>${esc(P.find(p=>p.id==l.pid)?.name)}</b><div class="row"><input data-f="lq" data-i="${i}" type="number" value="${l.qty}"><input data-f="lp" data-i="${i}" type="number" value="${l.price}"><button class="sec sm fit" data-a="lrm" data-i="${i}">Xóa</button></div></div>`).join('')||'Chưa có dòng hàng. (Số lượng / đơn giá nhập)'}</div>
 <div class="card"><label>Phí vận chuyển và chi phí khác</label><input data-f="ship" type="number" value="${o.ship||''}"><label>Chiết khấu</label><input data-f="pdisc" type="number" value="${o.disc||''}"><label>Phương thức</label><select data-f="pm"><option value="cash" ${o.method=='cash'?'selected':''}>Tiền mặt</option><option value="transfer" ${o.method=='transfer'?'selected':''}>Chuyển khoản</option></select><label>Đã thanh toán (để trống = đủ)</label><input data-f="ppaid" type="number" value="${o.paid??''}"><div class="item"><span>Tổng tiền nhập</span><b>${fmt(t.total)}</b></div><div class="item"><span>Còn nợ</span><b class="${t.debt?'bad':''}">${fmt(t.debt)}</b></div></div>
 <div class="row"><button class="sec" data-a="posave">Lưu nháp</button><button data-a="pook" ${o.lines.length?'':'disabled'}>Xác nhận nhập kho</button></div>`}
async function poConfirm(){
 if(st.busy)return;st.busy=true;const o=st.po,t=poT(),now=Date.now();
 try{if(o.lines.some(l=>l.qty<=0))throw new Error('Số lượng nhập phải lớn hơn 0');
  await (TXD=o.dept||'ban',DB).tx(['products','purchases','ledger','journal'],async h=>{
  const ex=await h.get('purchases',o.id);if(ex&&ex.status=='done')throw new Error('Phiếu đã được xác nhận');
  const extra=o.ship-o.disc;
  for(const l of o.lines){const p=await h.get('products',l.pid),alloc=t.g?extra*(l.qty*l.price)/t.g:0,unit=l.price+alloc/l.qty,before=p.stock;
   p.cost=(p.stock*p.cost+l.qty*unit)/(p.stock+l.qty);p.stock+=l.qty;p.lastIn=now;h.put('products',p);   // bình quân gia quyền
   h.put('ledger',{id:uid('KHO'),ts:now,pid:p.id,name:p.name,before,delta:l.qty,after:p.stock,type:'Nhập hàng',ref:o.id})}
  h.put('purchases',{...o,ts:now,status:'done',total:t.total,paid:t.paid,debt:t.debt});
  h.put('journal',{id:o.id,ts:now,day:dkey(),type:'Nhập hàng',title:'Nhập hàng '+(o.supplier||''),method:o.method,amount:-t.paid,ref:o.id})});
  st.po=null;toast('Đã nhập kho');render()
 }catch(e){toast(e.message)}finally{st.busy=false}}
// ---------- Chi phí ----------
function expForm(){sheet(`<h2>Ghi khoản chi</h2><label>Nội dung</label><input id="e_t"><label>Số tiền</label><input id="e_a" type="number"><label>Phương thức</label><select id="e_m"><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select><div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="saveexp">Lưu</button></div>`)}
async function saveExp(){const a=num($('#e_a').value),t=$('#e_t').value.trim();if(!a||!t)return toast('Nhập nội dung và số tiền');
 try{await DB.tx(['journal'],async h=>h.put('journal',{id:uid('CHI'),ts:Date.now(),day:dkey(),type:'Chi phí',title:t,method:$('#e_m').value,amount:-a}))}catch(e){return toast(e.message)}sheet();toast('Đã ghi khoản chi');render()}
// ---------- Sao lưu ----------
async function backup(){const data={app:'mobile-manager',version:1,exported:Date.now(),stores:await DB.dump()};
 data.stores.settings=data.stores.settings.map(x=>{const y={...x};delete y.sb;return y});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='sao-luu-'+dkey()+'.json';a.click();
 S.lastBackup=Date.now();await saveS();return true}
async function restoreFile(f){if(S.sb||(await DB.get('settings','shop-binding')))return toast('Không khôi phục trực tiếp trên máy đã liên kết; cần phục hồi máy chủ có kiểm soát');let d;try{d=JSON.parse(await f.text())}catch{return toast('File không phải JSON hợp lệ')}
 if(d.app!='mobile-manager'||d.version!=1||!d.stores)return toast('File sao lưu không hợp lệ hoặc sai phiên bản');
 const n=Object.entries(d.stores).map(([k,v])=>`${k}: ${v.length}`).join(', ');
 if(!confirm(`File sao lưu ngày ${dt(d.exported)}\n${n}\n\nDữ liệu hiện tại sẽ được tải xuống thành bản sao lưu rồi bị thay thế. Tiếp tục?`))return;
 await backup();await DB.restore(d.stores);S=(await DB.get('settings','main'))||S;applyTheme();toast('Đã khôi phục');render()}
// ---------- Sự kiện ----------
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id,c=st.cart;
 const find=pid=>c.items.find(i=>i.pid==pid);
 if(a=='navback')await navBack();else if(a=='tab')go(b.dataset.k);else if(a=='sub')go('ql',b.dataset.k);else if(a=='close')sheet();
 else if(a=='theme'){S.theme=S.theme=='dark'?'light':'dark';applyTheme();await saveS();render()}
 else if(a=='pform')pform(id);else if(a=='savep')savep(id);
 else if(a=='togp'){const p=P.find(x=>x.id==id);p.active=!p.active;await DB.put('products',p);sheet();render()}
 else if(a=='cadd'){const p=P.find(x=>x.id==id),i=find(id);if(!p||pd(p)!='ban')return toast('Chỉ bán từ kho phụ kiện');if(i){if(i.qty+1>avail(p))return toast('Vượt tồn khả dụng');i.qty++}else{if(avail(p)<1)return toast('Hết hàng');c.items.push({pid:id,qty:1,price:p.retail})}
  if(st.tab!='ban'){toast('Đã thêm vào giỏ');go('ban')}else refCart()}
 else if(a=='cinc'){const i=find(id);if(i.qty+1>avail(P.find(p=>p.id==id)))return toast('Vượt tồn khả dụng');i.qty++;refCart()}
 else if(a=='cdec'){const i=find(id);i.qty=Math.max(1,i.qty-1);refCart()}
 else if(a=='crm'){c.items=c.items.filter(i=>i.pid!=id);refCart()}
 else if(a=='cclr'){st.cart=newCart();refCart()}
 else if(a=='sell1')sell1();else if(a=='sell2')sell2();
 else if(a=='exp')expForm();else if(a=='saveexp')saveExp();
 else if(a=='backup'){await backup();toast('Đã tạo file sao lưu');render()}
 else if(a=='saves'){S.name=$('#s_name').value.trim()||'Mobile Manager';await saveS();toast('Đã lưu');render()}
 else if(a=='ponew'){st.po={id:uid('PN'),dept:DP(),supplier:'',lines:[],ship:0,disc:0,paid:null,method:'cash',status:'draft'};render()}
 else if(a=='poopen'){st.po=await DB.get('purchases',id);render()}
 else if(a=='lrm'){st.po.lines.splice(+b.dataset.i,1);render()}
 else if(a=='posave'){const t=poT();await DB.put('purchases',{...st.po,ts:Date.now(),total:t.total,paid:t.paid,debt:t.debt});st.po=null;toast('Đã lưu nháp');render()}
 else if(a=='pook')poConfirm();
 else if(a=='rnew')rForm();else if(a=='rsave')rSave();else if(a=='ropen'){st.rid=id;render()}else if(a=='rback'){st.rid=null;render()}
 else if(a=='rissue')rtx(st.rid,async(h,r)=>{const pt=r.parts[+b.dataset.i],p=await h.get('products',pt.pid);if(pt.state!='held'||p.stock<pt.qty)throw new Error('Kho không đủ hoặc đã xuất');const before=p.stock;p.stock-=pt.qty;p.reserved-=pt.qty;pt.state='issued';pt.cost=p.cost;h.put('products',p);h.put('ledger',{id:uid('KHO'),ts:Date.now(),pid:p.id,name:p.name,before,delta:-pt.qty,after:p.stock,type:'Xuất sửa chữa',ref:r.id})})
 else if(a=='rrel')rtx(st.rid,async(h,r)=>{const pt=r.parts[+b.dataset.i],p=await h.get('products',pt.pid);p.reserved-=pt.qty;h.put('products',p);r.parts.splice(+b.dataset.i,1)})
 else if(a=='rdel1')rDeliver1();else if(a=='rdel2')rDeliver2();
 else if(a=='dpay'){sheet(`<h2>Ghi thanh toán nợ</h2><label>Số tiền (còn ${fmt(+b.dataset.d)})</label><input id="d_a" type="number" value="${b.dataset.d}"><label>Phương thức</label><select id="d_m"><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select><div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="dpay2" data-k="${b.dataset.k}" data-id="${id}">Xác nhận</button></div>`)}
 else if(a=='dpay2')dpay2(b.dataset.k,id);
 else if(a=='dept'){localStorage.setItem('mm_dept',b.dataset.k);render()}
 else if(a=='rsvrm')rtx(st.rid,async(h,r)=>{r.svc.splice(+b.dataset.i,1)})
 else if(a=='svadd'){const n=$('#sv_n').value.trim();if(!n)return toast('Nhập tên dịch vụ');SV().push({name:n,price:num($('#sv_p').value)});await saveS();render()}
 else if(a=='svdel'){SV().splice(+b.dataset.i,1);await saveS();render()}
 else if(a=='lock'){localStorage.setItem('mm_last',0);lockUI()}
 else if(a=='saveho'){const n=$('#h_n').value.trim();if(!n)return toast('Nhập họ tên');S.profile.name=n;S.profile.phone=$('#h_p').value.trim();await saveS();toast('Đã lưu hồ sơ');render()}
 else if(a=='setpin'){const p1=$('#h_pin').value;if(!/^\d{4,6}$/.test(p1))return toast('PIN gồm 4–6 chữ số');if(p1!==$('#h_pin2').value)return toast('PIN nhập lại chưa khớp');
  const salt=uid('S');S.profile.salt=salt;S.profile.pinHash=await hashPin(p1,salt);await saveS();touch();toast('Đã lưu mã PIN');render()}
 else if(a=='rmpin'){if(!confirm('Tắt mã PIN?'))return;delete S.profile.pinHash;delete S.profile.salt;await saveS();render()}
 else if(a=='rt1')rtForm(id);else if(a=='rt2')rtDo(id);else if(a=='lrestore')lRestore(id);
 else if(a=='open2')openDay();else if(a=='useprev'){$('#o_tot').value=b.dataset.v}else if(a=='close2')closeDay();
 else if(a=='cashadj')sheet(`<h2>Tiền trong két</h2><label>Loại</label><select id="k_t"><option>Bổ sung quỹ</option><option>Rút két</option></select><label>Số tiền</label><input id="k_a" type="number"><label>Ghi chú</label><input id="k_n"><small>Không tính vào doanh thu hay chi phí.</small><div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="cashadj2">Lưu</button></div>`)
 else if(a=='cashadj2'){const x=num($('#k_a').value),ty=$('#k_t').value;if(!x)return toast('Nhập số tiền');try{await DB.tx(['journal'],async h=>h.put('journal',{id:uid('KET'),ts:Date.now(),day:dkey(),type:ty,title:ty+(' '+$('#k_n').value.trim()),method:'cash',amount:ty=='Rút két'?-x:x}));sheet();render()}catch(e){toast(e.message)}}
 else if(a=='reopen1')sheet(`<h2>Mở lại sổ</h2><label>Lý do (bắt buộc)</label><input id="ro_n"><small>Báo cáo đã chốt được lưu thành một phiên bản cũ.</small><div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="reopen2">Mở lại</button></div>`)
 else if(a=='reopen2'){const n=$('#ro_n').value.trim();if(!n)return toast('Nhập lý do');const did=(await getDay(dkey(),DP())).id;await DB.tx(['days'],async h=>{const x=await h.get('days',did);(x.versions=x.versions||[]).push({...x.report,reopenReason:n,reopenTs:Date.now()});x.status='open';h.put('days',x)});sheet();render()}
 else if(a=='rrefund')sheet(`<h2>Hoàn tiền cọc</h2><label>Phương thức</label><select id="rf_m"><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select><div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="rrefund2">Xác nhận hoàn cọc</button></div>`)
 else if(a=='rrefund2'){const m=$('#rf_m').value;sheet();rtx(st.rid,async(h,r)=>{if(!r.deposit)throw new Error('Không có tiền cọc');const x=r.deposit,now=Date.now();h.put('journal',{id:uid('HC'),ts:now,day:dkey(),type:'Hoàn tiền khách',title:'Hoàn cọc '+r.model+' - '+r.customer,method:m,amount:-x,ref:r.id});r.refunded=(r.refunded||0)+x;r.deposit=0;r.paid=0;r.history.push({ts:now,s:'Hoàn cọc '+fmt(x)})})}
});
document.addEventListener('input',e=>{const q=e.target.dataset.q;if(q){st.q=e.target.value;$('#list').innerHTML=q=='kho'?listKho():q=='sua'?listSua():listBan()}});
document.addEventListener('change',async e=>{const t=e.target,f=t.dataset.f,c=st.cart,o=st.po;
 if(t.id=='rfile'&&t.files[0])return restoreFile(t.files[0]);if(!f)return;const v=t.value;
 if(f=='v6qty')return rtx(st.rid,async(h,r)=>{const pt=r.parts[+t.dataset.i],p=await h.get('products',pt.pid),q=Number(v),d=q-pt.qty;if(pt.state!='held'||!Number.isInteger(q)||q<1||d>avail(p))throw new Error('Số lượng không hợp lệ');p.reserved+=d;pt.qty=q;h.put('products',p)});
 if(f=='pdept'){$('#f_cat').innerHTML=catOpts(v,'');return}
 if(f=='svp'){SV()[+t.dataset.i].price=num(v);await saveS();return toast('Đã lưu')}
 if(f=='rsv'&&v!=='')return rtx(st.rid,async(h,r)=>{(r.svc=r.svc||[]).push({...SV()[+v]})});
 if(f=='lockmin'){S.profile.lockMin=+v;await saveS();return toast('Đã lưu')}
 if(f=='rst')return rtx(st.rid,async(h,r)=>{const s=v;if(['Đã hủy','Khách từ chối sửa','Không sửa được'].includes(s)){if(r.deposit>0)throw new Error('Máy đã nhận cọc: cần hoàn cọc (chưa có trong bản này)');for(const pt of r.parts.filter(x=>x.state=='held')){const p=await h.get('products',pt.pid);p.reserved-=pt.qty;h.put('products',p)}r.parts=r.parts.filter(x=>x.state!='held')}r.status=s;r.history.push({ts:Date.now(),s})});
 if(f=='radd'&&v)return rtx(st.rid,async(h,r)=>{const p=await h.get('products',v);if(p.stock-p.reserved<1)throw new Error('Không đủ hàng khả dụng');p.reserved++;h.put('products',p);r.parts.push({pid:v,name:p.name,qty:1,cost:p.cost,price:p.retail,warranty:p.warranty??r.warranty??0,state:'held'})});
 if(['rlab','rdisc','rpp'].includes(f))return rtx(st.rid,async(h,r)=>{if(f=='rlab')r.quote=num(v);else if(f=='rdisc')r.disc=num(v);else r.parts[+t.dataset.i].price=num(v)});
 if(['qty','price','disc','method','paid'].includes(f)){const i=c.items.find(x=>x.pid==t.dataset.id);
  if(f=='qty'){const p=P.find(x=>x.id==t.dataset.id);i.qty=Math.max(1,Math.floor(num(v)));if(i.qty>avail(p)){i.qty=avail(p);toast('Vượt tồn khả dụng')}}
  else if(f=='price')i.price=num(v);else if(f=='disc')c.disc=num(v);else if(f=='method')c.method=v;else c.paid=v===''?null:num(v);refCart()}
 else{if(f=='sup')o.supplier=v;else if(f=='padd'&&v){const p=P.find(x=>x.id==v);o.lines.push({pid:v,qty:1,price:p.cost})}
  else if(f=='lq')o.lines[+t.dataset.i].qty=Math.floor(num(v));else if(f=='lp')o.lines[+t.dataset.i].price=num(v);
  else if(f=='ship')o.ship=num(v);else if(f=='pdisc')o.disc=num(v);else if(f=='pm')o.method=v;else if(f=='ppaid')o.paid=v===''?null:num(v);render()}});
(async()=>{await DB.open();S=(await DB.get('settings','main'))||S;if(S.name=='Mobile Manager')S.name='TT Mobile Manager';applyTheme();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 if(navigator.storage?.persist)navigator.storage.persist();
 await gate();await render();if(!S.lastBackup||Date.now()-S.lastBackup>7*864e5)toast('Đã lâu chưa sao lưu dữ liệu: vào Quản lý > Sao lưu')})();

// ---------- Sửa chữa ----------
const RST=['Đã tiếp nhận','Đang kiểm tra','Chờ khách duyệt báo giá','Chờ linh kiện','Đang sửa chữa','Đang kiểm tra sau sửa','Đã sửa xong','Chờ khách nhận máy','Đã giao máy','Khách từ chối sửa','Không sửa được','Đã hủy'];
const rTot=r=>r.quote!=null?Math.max(0,r.quote-(r.disc||0)):Math.max(0,r.parts.reduce((a,p)=>a+p.qty*p.price,0)+(r.svc||[]).reduce((a,s)=>a+s.price,0)+r.labor-r.disc),rCost=r=>r.parts.filter(p=>p.state=='issued').reduce((a,p)=>a+p.qty*p.cost,0);
const listSua=()=>(st.rs||[]).filter(r=>!st.q||[r.id,r.customer,r.phone,r.model,r.issue].join(' ').toLowerCase().includes(st.q.toLowerCase())).map(r=>`<div class="item" data-a="ropen" data-id="${r.id}"><div><b>${esc(r.customer)}</b> <small>${esc(r.phone)}</small><small>${esc(r.model)} · ${esc(r.issue)}</small></div><div class="num"><span class="tag">${r.status}</span><small>${dt(r.ts)}${r.dts?' · Giao '+dt(r.dts):''}</small>${st.rmode=='deliver'?`<button class="sm" data-a="v6deliver" data-id="${r.id}">Giao máy</button>`:''}</div></div>`).join('')||'Chưa có phiếu sửa chữa.';
async function vSua(){
 if(st.rid)return repDetail(await DB.get('repairs',st.rid));
 st.rs=(await DB.all('repairs')).filter(r=>st.rmode=='received'?repairRange(r):(r.status!='Đã giao máy'&&r.status!='Đã hủy')).sort((a,b)=>(st.rmode=='delivered'?b.dts-a.dts:b.ts-a.ts));
 return v6RepairNav()+(st.rmode==='received'?repairFilter():'')+`<div class="row"><input data-q="sua" placeholder="Tìm tên, SĐT, dòng máy, mã phiếu…" value="${esc(st.q)}"><button class="fit" data-a="rnew">Tiếp nhận</button></div><div class="card" id="list">${listSua()}</div>`}
function rForm(){const f=(i,l,t='text')=>`<label>${l}</label><input id="${i}" type="${t}">`;
 sheet(`<h2>Tiếp nhận máy</h2>${f('r_c','Tên khách')}${f('r_p','Số điện thoại','tel')}${f('r_m','Hãng, dòng máy (VD: iPhone 11)')}${f('r_i','Nội dung cần sửa')}${f('r_pre','Hư hỏng có sẵn')}${f('r_note','Ghi chú')}${f('r_warranty','Bảo hành dự kiến (ngày)','number')}${v6PhotoInput()}${f('r_s','IMEI / serial (nếu cần)')}${f('r_l','Giá sửa chữa','number')}${f('r_d','Tiền đặt cọc','number')}<label>Phương thức cọc</label><select id="r_dm"><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select><small>Không nhập mật khẩu máy hoặc Apple ID vào ứng dụng.</small><div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="rsave">Lưu phiếu</button></div>`)}
async function rSave(){const g=i=>$('#'+i).value.trim(),c=g('r_c'),m=g('r_m');if(!c||!m)return toast('Nhập tên khách và dòng máy');
 const photo=await v6ReadPhoto();const now=Date.now(),dep=num(g('r_d')),r={id:uid('SC'),ts:now,day:dkey(),customer:c,phone:g('r_p'),model:m,issue:g('r_i'),preDamage:g('r_pre'),note:g('r_note'),warranty:num(g('r_warranty')),photo:photo||'',imei:g('r_s'),quote:num(g('r_l')),labor:0,receiver:ME(),disc:0,deposit:dep,depMethod:$('#r_dm').value,status:RST[0],parts:[],history:[{ts:now,s:RST[0]}],paid:dep,debt:0};
 await (TXD='sua',DB).tx(['repairs','journal'],async h=>{h.put('repairs',r);if(dep)h.put('journal',{id:uid('COC'),ts:now,day:dkey(),type:'Đặt cọc',title:'Cọc sửa '+m+' - '+c,method:r.depMethod,amount:dep,ref:r.id})});  // cọc = tiền thu, chưa là doanh thu
 sheet();st.rid=r.id;toast('Đã tạo phiếu');render()}
async function rtx(id,fn){try{await (TXD='sua',DB).tx(['products','repairs','ledger','journal'],async h=>{const r=await h.get('repairs',id);if(r.status=='Đã giao máy')throw new Error('Phiếu đã giao, không sửa được');await fn(h,r);h.put('repairs',r)});render()}catch(e){toast(e.message);render()}}
function repDetail(r){const lock=r.status=='Đã giao máy',t=rTot(r),held=r.parts.some(p=>p.state=='held');
 return `<button class="sec sm" data-a="rback" style="margin-bottom:10px">‹ Danh sách</button><div class="card"><h2>${esc(r.customer)}</h2><p>SĐT: ${esc(r.phone)}</p><p><b>${esc(r.model)}</b></p><p>Cần sửa: ${esc(r.issue)}</p><small>${esc(r.id)} · ${esc(r.receiver||r.by||'')}</small>${v6Photo(r.photo)}<p>Hư hỏng có sẵn: ${esc(r.preDamage||'—')}</p><p>Ghi chú: ${esc(r.note||'—')}</p><small>Nhận: ${dt(r.ts)} ${r.dts?' · Giao: '+dt(r.dts):''}</small><button class="sec sm" data-a="v6edit">Sửa thông tin</button><label style="margin-top:8px">Trạng thái</label><select data-f="rst" ${lock?'disabled':''}>${RST.filter(s=>s!='Đã giao máy'||lock).map(s=>`<option ${r.status==s?'selected':''}>${s}</option>`).join('')}</select></div>
 <h3>Linh kiện</h3><div class="card">${r.parts.map((p,i)=>`<div class="item"><div><b>${esc(p.name)} × ${p.qty}</b><small>Bảo hành: ${p.warranty||0} ngày ${r.dts&&p.warranty?' · đến '+addD(r.dday,p.warranty):''}</small><small class="${p.state=='held'?'warn':'ok'}">${p.state=='held'?'Đang giữ':'Đã xuất kho'}</small></div><div>${p.state=='held'?`<input data-f="v6qty" data-i="${i}" type="number" min="1" value="${p.qty}"><input data-f="rpp" data-i="${i}" type="number" value="${p.price}"><div class="row"><button class="sm" data-a="rissue" data-i="${i}">Xuất</button><button class="sm sec" data-a="rrel" data-i="${i}">Hủy giữ</button></div>`:`<div class="num">${fmt(p.price)}</div>`}</div></div>`).join('')||'Chưa có linh kiện.'}${lock?'':`<label>Giữ linh kiện từ kho</label><select data-f="radd"><option value="">Chọn…</option>${P.filter(p=>pd(p)=='sua'&&p.active&&avail(p)>0).map(p=>`<option value="${p.id}">${esc(p.name)} (khả dụng ${avail(p)})</option>`).join('')}</select>`}</div>
 <div class="card"><label>Giá sửa chữa (tổng trước giảm giá)</label><input data-f="rlab" type="number" value="${r.quote??(t+(r.disc||0))}" ${lock?'disabled':''}><label>Giảm giá</label><input data-f="rdisc" type="number" value="${r.disc||''}" ${lock?'disabled':''}><div class="item"><span>Tổng báo giá</span><b>${fmt(t)}</b></div><div class="item"><span>Đã cọc</span><b>${fmt(r.deposit)}</b></div><div class="item"><span>Còn phải thu</span><b>${fmt(lock?r.debt:Math.max(0,t-r.deposit))}</b></div>${!lock&&r.deposit>0?'<button class="sec" data-a="rrefund" style="width:100%;margin-bottom:8px">Hoàn tiền cọc</button>':''}${lock?'':`<button data-a="rdel1" style="width:100%">Xác nhận giao máy và thanh toán</button>`}${held&&!lock?'<small class="warn">Cần xuất hoặc hủy giữ linh kiện trước khi giao.</small>':''}</div>
 <h3>Lịch sử trạng thái</h3><div class="card">${r.history.map(x=>`<div class="item"><span>${esc(x.s)}</span><small>${dt(x.ts)}</small></div>`).join('')}</div>`}
async function rDeliver1(){const r=await DB.get('repairs',st.rid);if(r.parts.some(p=>p.state=='held'))return toast('Còn linh kiện đang giữ: hãy xuất hoặc hủy giữ');
 const rem=Math.max(0,rTot(r)-r.deposit);sheet(`<h2>Giao máy và thanh toán</h2><div class="item"><span>Tổng</span><b>${fmt(rTot(r))}</b></div><div class="item"><span>Đã cọc</span><b>${fmt(r.deposit)}</b></div>${r.parts.map((p,i)=>`<label>Bảo hành ${esc(p.name)} (ngày)</label><input type="number" min="0" id="rw${i}" value="${p.warranty??r.warranty??0}">`).join('')}<label>Ghi chú bảo hành</label><input id="rwNote" value="${esc(r.warrantyNote||'')}"><label>Khách trả thêm lúc giao (phần còn thiếu sẽ ghi nợ)</label><input id="g_a" type="number" value="${rem}"><label>Phương thức</label><select id="g_m"><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select><label>Tên người chuyển khoản (nếu CK)</label><input id="g_bank"><div class="row"><button class="sec" data-a="close">Quay lại</button><button id="okDel" data-a="rdel2">Xác nhận</button></div>`)}
async function rDeliver2(){if(st.busy)return;st.busy=true;const pay0=num($('#g_a').value),m=$('#g_m').value,bankName=$('#g_bank')?.value.trim()||'';if(m=='transfer'&&!bankName){st.busy=false;return toast('Nhập tên người chuyển khoản')}
 try{await (TXD='sua',DB).tx(['repairs','journal'],async h=>{const r=await h.get('repairs',st.rid);if(r.status=='Đã giao máy')throw new Error('Máy đã được giao trước đó');
  const t=rTot(r),pay=Math.min(pay0,Math.max(0,t-r.deposit)),now=Date.now();
  r.parts.forEach((p,i)=>p.warranty=Math.floor(num($('#rw'+i)?.value||0)));r.warrantyNote=$('#rwNote')?.value||'';Object.assign(r,{payMethod:m,bankName,seller:ME(),rev:t,cogs:rCost(r),paid:r.deposit+pay,debt:t-r.deposit-pay,status:'Đã giao máy',dday:dkey(),dts:now});r.history.push({ts:now,s:r.status});h.put('repairs',r);
  if(pay>0)h.put('journal',{id:uid('TSC'),ts:now,day:dkey(),type:'Thu tiền sửa chữa',title:'Giao máy '+r.model+' - '+r.customer,method:m,bankName,amount:pay,ref:r.id})});   // chỉ ghi phần thu thêm, cọc đã ghi trước đó
  sheet();toast('Đã giao máy');render()}catch(e){sheet();toast(e.message)}finally{st.busy=false}}
// ---------- Công nợ ----------
async function vNo(){const L=[];
 for(const [k,l] of [['sales','Khách nợ (bán hàng)'],['repairs','Khách nợ (sửa chữa)'],['purchases','Nợ nhà cung cấp']])(await DB.all(k)).filter(x=>x.debt>0&&(k!='purchases'||x.status=='done')&&(k=='sales'?'ban':k=='repairs'?'sua':(x.dept||'ban'))==DP()).forEach(x=>L.push({k,l,x}));
 return `<h2>Công nợ</h2><div class="card">${L.map(({k,l,x})=>`<div class="item"><div><b>${esc(x.customer||x.supplier||'Khách lẻ')}</b><small>${l} · ${x.id}</small></div><div class="num bad">${fmt(x.debt)}<button class="sm sec" data-a="dpay" data-k="${k}" data-id="${x.id}" data-d="${x.debt}">${k=='purchases'?'Trả':'Thu'}</button></div></div>`).join('')||'Không có công nợ.'}</div><small>Thu/trả nợ chỉ ghi dòng tiền, không tính thêm doanh thu hay chi phí.</small>`}
async function dpay2(k,id){const a=num($('#d_a').value),m=$('#d_m').value;
 try{await (TXD=k=='sales'?'ban':k=='repairs'?'sua':DP(),DB).tx([k,'journal'],async h=>{const x=await h.get(k,id);if(!a||a>x.debt)throw new Error('Số tiền không hợp lệ');x.paid+=a;x.debt-=a;(x.pays=x.pays||[]).push({ts:Date.now(),a,m});h.put(k,x);
  h.put('journal',{id:uid('CN'),ts:Date.now(),day:dkey(),type:k=='purchases'?'Thanh toán NCC':'Thu công nợ',title:(k=='purchases'?'Trả nợ ':'Thu nợ ')+id,method:m,amount:k=='purchases'?-a:a,ref:id})});sheet();toast('Đã ghi thanh toán');render()}catch(e){toast(e.message)}}

document.addEventListener('input',e=>{const p=e.target.dataset.dn;if(p){let s=0;document.querySelectorAll(`[data-dn="${p}"]`).forEach(i=>s+=num(i.value)*+i.dataset.v);$('#'+p+'_tot').value=s}});
// ---------- Thống kê ngày ----------
async function dayStats(k,dp){if(dp==='may'){const j=(await DB.all('journal')).filter(x=>jdept(x)==='may'&&x.day===k),s=j.filter(x=>['Bán điện thoại','Trả điện thoại','Điều chỉnh giá máy'].includes(x.type));return {reps:[],orders:s.length,repN:0,rev:s.reduce((a,x)=>a+x.amount,0),cogs:s.reduce((a,x)=>a+(x.cost||0),0),exp:j.reduce((a,x)=>a+(x.type==='Chi phí'?-x.amount:0)+(x.wcost||0),0)}}const sales=(await DB.all('sales')).filter(s=>s.status=='done'),reps=dp=='ban'?[]:(await DB.all('repairs')).filter(r=>r.dday==k),ds=dp=='sua'?[]:sales.filter(s=>s.day==k),rets=dp=='sua'?[]:sales.flatMap(s=>(s.returns||[]).filter(r=>r.day==k)),jr=(await DB.all('journal')).filter(j=>j.day==k&&(!dp||jdept(j)==dp));
 return{reps,orders:ds.length,repN:reps.length,rev:ds.reduce((a,s)=>a+s.net,0)+reps.reduce((a,r)=>a+r.rev,0)-rets.reduce((a,r)=>a+r.refundRev,0),cogs:ds.reduce((a,s)=>a+s.cogs,0)+reps.reduce((a,r)=>a+r.cogs,0)-rets.reduce((a,r)=>a+r.cogsBack,0),exp:jr.filter(j=>j.type=='Chi phí').reduce((a,j)=>a-j.amount,0)+jr.reduce((a,j)=>a+(j.wcost||0),0)}}
// ---------- Trả hàng / hàng lỗi ----------
async function vTra(){const s=(await DB.all('sales')).filter(x=>x.status=='done').sort((a,b)=>b.ts-a.ts).slice(0,40);
 return `<h2>Trả hàng</h2><small>Chọn hóa đơn cần trả.</small><div class="card">${s.map(x=>`<div class="item" data-a="rt1" data-id="${x.id}"><div><b>${x.id}</b><small>${dt(x.ts)} · ${x.lines.map(l=>l.qty+' '+esc(l.name)).join(', ')}</small></div><div class="num">${fmt(x.net)}${(x.returns||[]).length?'<small class="warn">Đã trả một phần</small>':''}</div></div>`).join('')||'Chưa có hóa đơn.'}</div>`}
async function rtForm(id){const s=await DB.get('sales',id),rows=s.lines.map((l,i)=>[l,i,l.qty-(l.returned||0)]).filter(x=>x[2]>0);if(!rows.length)return toast('Hóa đơn đã trả hết');
 sheet(`<h2>Trả hàng ${id}</h2>${rows.map(([l,i,r])=>`<label>${esc(l.name)} (tối đa ${r})</label><input id="rq_${i}" type="number" min="0" max="${r}" value="0">`).join('')}<label>Tình trạng hàng</label><select id="rt_c"><option value="good">Dùng lại được (cộng kho)</option><option value="bad">Hư hỏng (chuyển kho lỗi)</option></select><label>Lý do</label><input id="rt_r"><label>Hoàn tiền bằng</label><select id="rt_m"><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select><small>Nếu hóa đơn còn nợ, tiền hoàn trừ vào nợ trước.</small><div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="rt2" data-id="${id}">Xác nhận trả</button></div>`)}
async function rtDo(id){if(st.busy)return;st.busy=true;const good=$('#rt_c').value=='good',why=$('#rt_r').value.trim(),m=$('#rt_m').value;
 try{if(!why)throw new Error('Nhập lý do trả hàng');
  await (TXD='ban',DB).tx(['products','sales','ledger','journal'],async h=>{const s=await h.get('sales',id),ratio=s.gross?s.net/s.gross:1,now=Date.now();let rev=0,back=0,n=0;
   for(let i=0;i<s.lines.length;i++){const l=s.lines[i],q=Math.floor(num(($('#rq_'+i)||{}).value));if(!q)continue;if(q>l.qty-(l.returned||0))throw new Error('Trả vượt số đã mua: '+l.name);
    n++;l.returned=(l.returned||0)+q;rev+=q*l.price*ratio;const p=await h.get('products',l.pid),before=p.stock;
    if(good){p.stock+=q;back+=q*l.cost}else p.defect=(p.defect||0)+q;h.put('products',p);
    h.put('ledger',{id:uid('KHO'),ts:now,pid:p.id,name:p.name,before,delta:good?q:0,after:p.stock,type:good?'Hoàn hàng':'Chuyển hàng lỗi',ref:id,reason:why+(good?'':' (SL lỗi '+q+')')})}
   if(!n)throw new Error('Chưa nhập số lượng trả');rev=Math.round(rev);const dr=Math.min(s.debt,rev),cash=rev-dr;s.debt-=dr;
   (s.returns=s.returns||[]).push({ts:now,day:dkey(),refundRev:rev,cogsBack:back,reason:why,good,cash,method:m});h.put('sales',s);
   h.put('journal',{id:uid('HT'),ts:now,day:dkey(),type:'Hoàn tiền khách',title:'Trả hàng '+id+' - '+why,method:m,amount:-cash,ref:id})});
  sheet();toast('Đã ghi nhận trả hàng');render()}catch(e){toast(e.message)}finally{st.busy=false}}
const vLoi=()=>`<h2>Hàng lỗi</h2><div class="card">${P.filter(p=>pd(p)==DP()&&p.defect>0).map(p=>`<div class="item"><div><b>${esc(p.name)}</b><small>Không tính vào tồn khả dụng</small></div><div class="num">${p.defect}<button class="sm sec" data-a="lrestore" data-id="${p.id}">Dùng lại</button></div></div>`).join('')||'Không có hàng lỗi.'}</div>`;
async function lRestore(id){if(!confirm('Đã kiểm tra và xác nhận hàng dùng lại được?'))return;
 await DB.tx(['products','ledger'],async h=>{const p=await h.get('products',id),q=p.defect,before=p.stock;p.stock+=q;p.defect=0;h.put('products',p);h.put('ledger',{id:uid('KHO'),ts:Date.now(),pid:id,name:p.name,before,delta:q,after:p.stock,type:'Khôi phục hàng lỗi',ref:id})});render()}
// ---------- Sổ ngày ----------
const DEN=[500000,200000,100000,50000,20000,10000,5000,2000,1000,500];
const denHTML=p=>`<label>Tổng tiền mặt</label><input id="${p}_tot" type="number"><details><summary style="min-height:44px">Đếm theo mệnh giá</summary>${DEN.map(v=>`<div class="row"><span>${fmt(v)}</span><input data-dn="${p}" data-v="${v}" type="number" min="0" placeholder="0"></div>`).join('')}</details>`;
const vn=k=>k.split('-').reverse().join('/');
async function calc(jr,d,k){const ds=await dayStats(k,d.dept||'ban'),c=jr.filter(j=>j.method=='cash'),sum=f=>c.filter(f).reduce((a,j)=>a+j.amount,0),inn=sum(j=>j.amount>0&&j.type!='Bổ sung quỹ'),out=-sum(j=>j.amount<0&&j.type!='Rút két'),top=sum(j=>j.type=='Bổ sung quỹ'),wd=-sum(j=>j.type=='Rút két'),t=jr.filter(j=>j.method=='transfer');
 return{...ds,open:d.openCash,top,inn,out,wd,bankIn:t.filter(j=>j.amount>0).reduce((a,j)=>a+j.amount,0),bankOut:-t.filter(j=>j.amount<0).reduce((a,j)=>a+j.amount,0),expected:d.openCash+top+inn-out-wd}}
const repHTML=(d)=>{const r=d.report,L=[['Giờ mở ca',dt(d.openTs)+' ('+esc(d.opener||'')+')'],['Giờ đóng ca',dt(r.closedTs)],['Tiền đầu ca',fmt(r.open)],['Đơn bán / máy đã giao',r.orders+' / '+r.repN],['Doanh thu thuần',fmt(r.rev)],['Giá vốn',fmt(r.cogs)],['Lợi nhuận gộp',fmt(r.profit)],['Chi phí kinh doanh',fmt(r.exp)],['Lợi nhuận sau chi phí',fmt(r.net)],['Tiền mặt thu / chi',fmt(r.inn)+' / '+fmt(r.out)],['Chuyển khoản thu / chi',fmt(r.bankIn)+' / '+fmt(r.bankOut)],['Bổ sung / rút két',fmt(r.top)+' / '+fmt(r.wd)],['Tiền mặt dự kiến',fmt(r.expected)],['Tiền mặt thực tế',fmt(r.actual)]];
 return `<div class="card">${L.map(([a,b])=>`<div class="item"><span>${a}</span><b class="num">${b}</b></div>`).join('')}<div class="item"><span>Chênh lệch</span><b class="${r.diff?'bad':'ok'}">${r.diff?(r.diff<0?'Thiếu ':'Thừa ')+fmt(Math.abs(r.diff)):'Khớp quỹ'}</b></div>${r.note?`<small>Ghi chú: ${esc(r.note)}</small>`:''}</div>`};
async function getDay(k,dp){return(await DB.get('days',dayId(k,dp)))||(dp=='ban'?await DB.get('days',k):null)}
const dsort=(a,b)=>(b.date||b.id).localeCompare(a.date||a.id);
async function vHist(){const dp=DP(),ds=(await DB.all('days')).filter(d=>(d.dept||'ban')==dp).sort(dsort);
 return `<h3>Lịch sử chốt sổ - ${DN[dp]}</h3><div class="card">${ds.map(d=>`<div class="item"><span>${vn(d.date||d.id)}</span><span class="${d.status!='closed'?'warn':d.report.diff?'bad':'ok'}">${d.status!='closed'?'Đang làm việc':d.report.diff?'Đã chốt, có chênh lệch':'Đã chốt'}</span></div>`).join('')||'Chưa có ngày nào.'}</div>`}
async function vDay(){const k=dkey(),dp=DP(),d=await getDay(k,dp),jr=(await DB.all('journal')).filter(j=>j.day==k&&jdept(j)==dp),lab=DN[dp];
 if(!d){const prev=(await DB.all('days')).filter(x=>(x.dept||'ban')==dp&&x.status=='closed').sort(dsort)[0];
  return `<h2>Mở ca ${lab} ${vn(k)}</h2><div class="card"><label>Người mở ca</label><input id="o_by" value="${esc(ME())}">${denHTML('o')}${prev?`<button class="sec" data-a="useprev" data-v="${prev.report.actual}" style="width:100%;margin-bottom:8px">Lấy tiền cuối ngày ${vn(prev.date||prev.id)} (${fmt(prev.report.actual)})</button>`:''}<label>Ghi chú</label><input id="o_n"><button data-a="open2" style="width:100%">Mở ca</button></div><small>Tiền đầu ca không tính vào doanh thu hay lợi nhuận.</small>`+await vHist()}
 if(d.status=='closed')return `<h2>Báo cáo ${lab} ${vn(k)}</h2>${repHTML(d)}<button class="sec" data-a="reopen1" style="width:100%">Mở lại sổ</button>`+await vHist();
 const m=await calc(jr,d,k);
 return `<h2>Chốt sổ ${lab} ${vn(k)}</h2><div class="card">${[['Tiền đầu ca',m.open],['Bổ sung quỹ',m.top],['Tiền mặt thực thu',m.inn],['Tiền mặt thực chi',-m.out],['Rút khỏi két',-m.wd]].map(([x,y])=>`<div class="item"><span>${x}</span><b class="num">${fmt(y)}</b></div>`).join('')}<div class="item"><span>Tiền mặt dự kiến cuối ngày</span><b>${fmt(m.expected)}</b></div><div class="item"><span>Chuyển khoản thu / chi (không vào két)</span><b class="num">${fmt(m.bankIn)} / ${fmt(m.bankOut)}</b></div></div><button class="sec" data-a="cashadj" style="width:100%;margin-bottom:8px">Bổ sung / rút tiền két</button><div class="card"><h3>Đếm tiền cuối ngày</h3>${denHTML('c')}<label>Ghi chú / lý do chênh lệch</label><input id="c_n"><button data-a="close2" style="width:100%">Xác nhận chốt ngày</button></div>`+await vHist()}
async function openDay(){const tot=$('#o_tot').value,dp=DP(),k=dkey();if(tot==='')return toast('Nhập tiền đầu ca (nhập 0 nếu không có)');
 try{await DB.tx(['days'],async h=>{if((await h.get('days',dayId(k,dp)))||(dp=='ban'&&await h.get('days',k)))throw new Error('Ngày này đã mở ca');h.put('days',{id:dayId(k,dp),date:k,dept:dp,status:'open',openTs:Date.now(),opener:$('#o_by').value.trim()||ME(),openCash:num(tot),note:$('#o_n').value.trim()})});render()}catch(e){toast(e.message)}}
async function closeDay(){const k=dkey(),dp=DP(),v=$('#c_tot').value,note=$('#c_n').value.trim();if(v==='')return toast('Nhập tiền mặt thực tế');
 try{const d=await getDay(k,dp),jr=(await DB.all('journal')).filter(j=>j.day==k&&jdept(j)==dp),m=await calc(jr,d,k),actual=num(v),diff=actual-m.expected;if(diff&&!note)return toast('Có chênh lệch: hãy nhập lý do');
  await DB.tx(['days'],async h=>{const x=await h.get('days',d.id);if(x.status=='closed')throw new Error('Ngày đã chốt');delete m.reps;x.status='closed';x.report={...m,profit:m.rev-m.cogs,net:m.rev-m.cogs-m.exp,actual,diff,note,closedTs:Date.now(),closedBy:ME()};h.put('days',x)});toast('Đã chốt sổ');render()}catch(e){toast(e.message)}}
// ---------- Hồ sơ cá nhân và khóa PIN (cục bộ trên thiết bị) ----------
const touch=()=>localStorage.setItem('mm_last',Date.now());
const expired=()=>S.profile?.pinHash&&Date.now()-(+localStorage.getItem('mm_last')||0)>(S.profile.lockMin||30)*60000;
async function hashPin(pin,salt){if(!window.crypto?.subtle)return 'p:'+btoa(salt+pin);const te=new TextEncoder(),k=await crypto.subtle.importKey('raw',te.encode(pin),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:te.encode(salt),iterations:120000,hash:'SHA-256'},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const gate=async()=>{if(!S.profile){S.profile={name:S.sb?.name||'Nhân viên',phone:'',lockMin:30,created:Date.now()};await saveS()}if(expired())await lockUI();else touch()};
function lockUI(){return new Promise(res=>{const L=$('#lock'),p=S.profile;L.hidden=false;const done=()=>{L.hidden=true;L.innerHTML='';touch();render();res()};
 if(!p){L.innerHTML=`<div class="lbox"><div class="logo">${ic('user',30)}</div><h1>Tạo hồ sơ</h1><p>Thông tin chỉ lưu trên thiết bị này.</p><input id="l_n" placeholder="Họ tên" autocomplete="name"><input id="l_p" type="tel" placeholder="Số điện thoại"><input id="l_s" placeholder="Tên cửa hàng" value="${esc(S.name)}"><input id="l_1" type="password" inputmode="numeric" maxlength="6" placeholder="Mã PIN 4–6 số (không bắt buộc)"><input id="l_2" type="password" inputmode="numeric" maxlength="6" placeholder="Nhập lại PIN"><button id="l_go">Bắt đầu</button><small id="l_e" class="bad"></small></div>`;
  $('#l_go').onclick=async()=>{const n=$('#l_n').value.trim(),x=$('#l_1').value,e=$('#l_e');if(!n)return e.textContent='Nhập họ tên';if(x&&!/^\d{4,6}$/.test(x))return e.textContent='PIN gồm 4–6 chữ số';if(x!==$('#l_2').value)return e.textContent='PIN nhập lại chưa khớp';
   const pr={name:n,phone:$('#l_p').value.trim(),lockMin:30,created:Date.now()};if(x){pr.salt=uid('S');pr.pinHash=await hashPin(x,pr.salt)}S.profile=pr;S.name=$('#l_s').value.trim()||S.name;await saveS();done()};return}
 L.innerHTML=`<div class="lbox"><div class="logo">${ic('lock',30)}</div><h1>Xin chào, ${esc(p.name)}</h1><p>Nhập mã PIN để tiếp tục</p><input id="l_1" type="password" inputmode="numeric" maxlength="6" placeholder="Mã PIN"><button id="l_go">Mở khóa</button><small id="l_e" class="bad"></small><button class="sec" id="l_fg">Quên PIN</button></div>`;
 const go=async()=>{if(await hashPin($('#l_1').value,p.salt)===p.pinHash)done();else{$('#l_e').textContent='Sai mã PIN';$('#l_1').value=''}};
 $('#l_go').onclick=go;$('#l_1').onkeydown=e=>{if(e.key=='Enter')go()};
 $('#l_fg').onclick=async()=>{if(confirm('Tắt mã PIN? Dữ liệu cửa hàng vẫn được giữ. Bạn có thể đặt lại PIN trong Hồ sơ và bảo mật.')){delete p.pinHash;delete p.salt;await saveS();done()}}})}
['click','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{if($('#lock').hidden)touch()},{passive:true}));
setInterval(()=>{if($('#lock').hidden&&expired())lockUI()},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('#lock').hidden&&expired())lockUI()});
const vHo=()=>{const p=S.profile||{};return `<h2>Hồ sơ và bảo mật</h2><div class="card"><label>Họ tên</label><input id="h_n" value="${esc(p.name)}"><label>Số điện thoại</label><input id="h_p" type="tel" value="${esc(p.phone)}"><button data-a="saveho" style="width:100%">Lưu hồ sơ</button></div>
 <div class="card"><h3>Mã PIN</h3><p class="${p.pinHash?'ok':'warn'}" style="margin-bottom:10px">${p.pinHash?'Đã đặt mã PIN.':'Chưa đặt mã PIN.'}</p><label>PIN mới (4–6 số)</label><input id="h_pin" type="password" inputmode="numeric" maxlength="6"><label>Nhập lại PIN</label><input id="h_pin2" type="password" inputmode="numeric" maxlength="6"><button data-a="setpin" style="width:100%;margin-bottom:10px">${p.pinHash?'Đổi PIN':'Đặt PIN'}</button>${p.pinHash?`<label>Tự khóa sau</label><select data-f="lockmin">${[5,15,30,60].map(m=>`<option value="${m}" ${(p.lockMin||30)==m?'selected':''}>${m} phút không dùng</option>`).join('')}</select><button class="sec" data-a="rmpin" style="width:100%">Tắt mã PIN</button>`:''}</div>
 <p class="card note">Hồ sơ và PIN chỉ lưu trên thiết bị này. PIN chỉ khóa giao diện, không mã hóa dữ liệu và không đồng bộ sang máy khác. Dữ liệu vẫn còn khi bạn thoát hoặc tải lại ứng dụng; để phòng mất máy hoặc xóa dữ liệu trình duyệt, hãy sao lưu định kỳ.</p>`};
