// ===== Mục Doanh thu: mọi số liệu tính trực tiếp từ giao dịch thật trong IndexedDB =====
Object.assign(IC,{cloud:'<path d="M7 18a4 4 0 010-8 5.5 5.5 0 0110.5 1.5A3.5 3.5 0 0117 18z"/>',chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'});
const RV={p:'today',from:'',to:'',m:'',sel:'',tab:'sum',g:'auto',day:null};
const MT={cash:'Tiền mặt',transfer:'Chuyển khoản',debt:'Ghi nợ'};
const PER=[['today','Hôm nay'],['yest','Hôm qua'],['7d','7 ngày gần nhất'],['lw','Tuần trước'],['mo','Tháng này'],['lm','Tháng trước'],['yr','Năm nay'],['custom','Khoảng ngày tùy chọn']];
const addD=(k,n)=>{const d=new Date(k+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const monD=k=>addD(k,-((new Date(k+'T00:00:00Z').getUTCDay()+6)%7));
function range(){const t=dkey(),p=RV.p;if(RV.day)return[RV.day,RV.day];
 if(p=='yest')return[addD(t,-1),addD(t,-1)];if(p=='7d')return[addD(t,-6),t];if(p=='lw'){const m=monD(t);return[addD(m,-7),addD(m,-1)]}
 if(p=='mo')return[t.slice(0,8)+'01',t];if(p=='lm'){const l=addD(t.slice(0,8)+'01',-1);return[l.slice(0,8)+'01',l]}
 if(p=='yr')return[t.slice(0,5)+'01-01',t];if(p=='custom'){const f=RV.from||t,e=RV.to||f;return f<=e?[f,e]:[e,f]}return[t,t]}
async function model(){const[f,t]=range(),own=S.sb?.role=='staff',me=ME(),inR=k=>k>=f&&k<=t,sum=(a,fn)=>a.reduce((x,y)=>x+fn(y),0),tb=RV.tab,dB=tb!='sua',dS=tb!='ban';
 const all=(await DB.all('sales')).filter(s=>s.status=='done'),okS=x=>(!RV.sel||x.seller==RV.sel)&&(!own||x.seller==me);
 const ss=!dB?[]:all.filter(s=>inR(s.day)&&(!RV.m||s.method==RV.m)&&okS(s));
 const rets=!dB?[]:all.flatMap(s=>(s.returns||[]).filter(r=>inR(r.day)&&(!RV.m||r.method==RV.m)).map(r=>({...r,seller:s.seller}))).filter(okS);
 const rp=!dS?[]:(await DB.all('repairs')).filter(r=>r.dday&&inR(r.dday)&&(!RV.m||(r.payMethod||r.depMethod)==RV.m)&&okS(r));
 const jr=own?[]:(await DB.all('journal')).filter(j=>jdept(j)!=='may'&&inR(j.day)&&(!RV.m||j.method==RV.m)&&(tb=='sum'||jdept(j)==tb));
 const M={f,t,own,ss,rets,rp,jr,salesRev:sum(ss,s=>s.net),repRev:sum(rp,r=>r.rev),disc:sum(ss,s=>s.disc)+sum(rp,r=>r.disc||0),refunds:sum(rets,r=>r.refundRev)};
 M.net=M.salesRev+M.repRev-M.refunds;M.cogs=sum(ss,s=>s.cogs)+sum(rp,r=>r.cogs)-sum(rets,r=>r.cogsBack);M.gross=M.net-M.cogs;
 M.exp=-sum(jr.filter(j=>j.type=='Chi phí'),j=>j.amount)+sum(jr,j=>j.wcost||0);M.profit=M.gross-M.exp;
 const c=(m,pos,ex)=>sum(jr.filter(j=>j.method==m&&(pos?j.amount>0:j.amount<0)&&!ex.includes(j.type)),j=>Math.abs(j.amount));
 M.cashIn=c('cash',1,['Bổ sung quỹ']);M.cashOut=c('cash',0,['Rút két']);M.bankIn=c('transfer',1,[]);M.bankOut=c('transfer',0,[]);
 M.deposit=sum(jr.filter(j=>j.type=='Đặt cọc'),j=>j.amount);M.collected=sum(jr.filter(j=>j.type=='Thu công nợ'),j=>j.amount);M.debt=sum(ss,s=>s.debt)+sum(rp,r=>r.debt||0);
 M.sellers=[...new Set(all.map(s=>s.seller).filter(Boolean))];
 M.items=Object.values(ss.flatMap(s=>s.lines).reduce((o,l)=>{const k=l.name+'|'+l.price,x=o[k]||(o[k]={name:l.name,price:l.price,qty:0,tot:0});x.qty+=l.qty;x.tot+=l.qty*l.price;return o},{})).sort((a,b)=>b.tot-a.tot);
 M.parts={};rp.forEach(r=>r.parts.filter(p=>p.state=='issued').forEach(p=>M.parts[p.name]=(M.parts[p.name]||0)+p.qty));
 M.daysRec=own?[]:(await DB.all('days')).map(d=>({...d,date:d.date||d.id,dept:d.dept||'ban'})).filter(d=>inR(d.date)&&(tb=='sum'||d.dept==tb));M.shift=null;
 if(!own&&M.daysRec.length){const aj=await DB.all('journal');M.shift={open:0,top:0,wd:0,exp:0,act:0,diff:0,closed:0};for(const d of M.daysRec){const r=d.status=='closed'?d.report:await calc(aj.filter(j=>j.day==d.date&&jdept(j)==d.dept),d,d.date),s=M.shift;s.open+=r.open;s.top+=r.top;s.wd+=r.wd;s.exp+=r.expected;if(d.status=='closed'){s.act+=r.actual;s.diff+=r.diff;s.closed++}}}
 return M}
function chartSVG(M){const span=(new Date(M.t)-new Date(M.f))/864e5+1,g=RV.g=='auto'?(span<=31?'d':span<=400?'m':'y'):RV.g,key=k=>g=='d'?k:g=='m'?k.slice(0,7):k.slice(0,4),by={};
 const add=(k,v)=>{k=key(k);by[k]=(by[k]||0)+v};M.ss.forEach(s=>add(s.day,s.net));M.rp.forEach(r=>add(r.dday,r.rev));M.rets.forEach(r=>add(r.day,-r.refundRev));
 if(g=='d'&&span<=92)for(let i=0;i<span;i++)add(addD(M.f,i),0);
 const ks=Object.keys(by).sort();if(!ks.length)return '<p class="note">Chưa có dữ liệu trong kỳ này.</p>';
 const mx=Math.max(1,...ks.map(k=>by[k])),W=320,H=140,bw=W/ks.length,st2=Math.ceil(ks.length/8),lab=k=>g=='d'?k.slice(8)+'/'+k.slice(5,7):g=='m'?k.slice(5)+'/'+k.slice(2,4):k;
 return `<svg viewBox="0 0 ${W} ${H+20}" width="100%" role="img" aria-label="Biểu đồ doanh thu">${ks.map((k,i)=>{const h=Math.max(0,by[k])/mx*H;return `<rect x="${i*bw+bw*.15}" y="${H-h}" width="${bw*.7}" height="${h}" rx="3" fill="var(--chart)"/>${i%st2==0?`<text x="${i*bw+bw/2}" y="${H+14}" font-size="9" text-anchor="middle" fill="var(--mut)">${lab(k)}</text>`:''}`}).join('')}</svg><small class="note">Cao nhất ${fmt(mx)} · theo ${g=='d'?'ngày':g=='m'?'tháng':'năm'}</small>`}
const R=(l,v,c='',n='')=>`<div class="item"><div><span>${l}</span>${n?`<small>${n}</small>`:''}</div><b class="num ${c}">${typeof v=='number'?fmt(v):v}</b></div>`;
function sumHTML(M){const o=M.own,s=M.shift;
 return `<div class="card"><h3>Doanh thu</h3>${RV.tab!='sua'?R('Bán hàng',M.salesRev,'','Đã trừ giảm giá'):''}${RV.tab!='ban'?R('Sửa chữa (máy đã giao)',M.repRev):''}${R('Hoàn tiền / trả hàng',-M.refunds,M.refunds?'bad':'')}${R('Doanh thu thuần',M.net)}${R('Giảm giá đã áp dụng',M.disc,'','Chỉ để tham khảo, không trừ lần nữa')}</div>`+(o?'':`<div class="card"><h3>Lợi nhuận</h3>${R('Giá vốn',M.cogs)}${R('Lợi nhuận gộp',M.gross)}${R('Chi phí kinh doanh',M.exp,'bad')}${R('Lợi nhuận sau chi phí',M.profit,M.profit<0?'bad':'ok')}</div>
 <div class="card"><h3>Dòng tiền (tách khỏi doanh thu)</h3>${R('Tiền mặt thu',M.cashIn)}${R('Tiền mặt chi',M.cashOut,'bad')}${R('Chuyển khoản thu',M.bankIn)}${R('Chuyển khoản chi',M.bankOut,'bad')}${RV.tab!='ban'?R('Tiền đặt cọc đã nhận',M.deposit,'','Là tiền thu, chưa là doanh thu'):''}${R('Thu công nợ',M.collected,'','Không tính thành doanh thu mới')}${R('Công nợ còn lại của giao dịch trong kỳ',M.debt,M.debt?'warn':'')}</div>`+(s?`<div class="card"><h3>Ca và quỹ tiền mặt (${s.closed} ngày đã chốt)</h3>${R('Tiền đầu ca',s.open)}${R('Bổ sung quỹ',s.top)}${R('Rút két',s.wd)}${R('Tiền cuối ca dự kiến',s.exp)}${R('Tiền thực tế (ngày đã chốt)',s.act)}${R('Chênh lệch',s.diff?(s.diff<0?'Thiếu ':'Thừa ')+fmt(Math.abs(s.diff)):'Khớp',s.diff?'bad':'ok')}</div>`:'')+(RV.m||RV.sel?'<p class="note">Dòng tiền và ca quỹ lọc theo phương thức; ca quỹ không lọc theo nhân viên.</p>':''))}
const detBan=M=>`<div class="card"><h3>Mặt hàng đã bán</h3>${M.items.map(i=>R(esc(i.name),i.tot,'',i.qty+' × '+fmt(i.price))).join('')||'<p class="note">Không có.</p>'}</div>
<div class="card"><h3>Lịch sử bán hàng</h3>${[...M.ss].sort((a,b)=>b.ts-a.ts).map(s=>R(s.id+' · '+esc(s.seller||'chưa ghi nhân viên'),s.net,'',dt(s.ts)+' · '+MT[s.method]+(s.bankName?' · '+esc(s.bankName):'')+' · '+s.lines.map(l=>l.qty+'× '+esc(l.name)+' @'+fmt(l.price)).join('; '))).join('')||'<p class="note">Không có.</p>'}</div>
`;
const detSua=M=>`<div class="card"><h3>Máy đã sửa và giao</h3>${M.rp.map(r=>R(esc(r.customer)+' · '+esc(r.model),r.rev,'',dt(r.dts)+(M.own?'':' · vốn '+fmt(r.cogs))+(r.debt?' · nợ '+fmt(r.debt):'')+' · '+(r.parts.filter(p=>p.state=='issued').map(p=>esc(p.name)).join('; ')||'không dùng linh kiện'))).join('')||'<p class="note">Không có.</p>'}</div>
<div class="card"><h3>Linh kiện đã sử dụng</h3>${Object.entries(M.parts).map(([n,q])=>R(esc(n),'× '+q)).join('')||'<p class="note">Không có.</p>'}</div>`;
function hisHTML(M){const by={},add=(k,v)=>by[k]=(by[k]||0)+v;M.ss.forEach(s=>add(s.day,s.net));M.rp.forEach(x=>add(x.dday,x.rev));M.rets.forEach(x=>add(x.day,-x.refundRev));M.jr.forEach(x=>add(x.day,0));M.daysRec.forEach(d=>add(d.date,0));
 return `<div class="card"><h3>Lịch sử theo ngày (không tự xóa)</h3>${Object.keys(by).sort().reverse().map(k=>{const ds=M.daysRec.filter(x=>x.date==k),stt=M.own?'':(ds.map(d=>DN[d.dept]+': '+(d.status!='closed'?'đang làm việc':d.report.diff?'chốt, lệch':'đã chốt')).join(' · ')||'chưa mở ca');return `<div class="item" data-a="rvday" data-id="${k}"><div><b>${vn(k)}</b><small class="${stt.includes('lệch')?'bad':''}">${stt}</small></div><b class="num">${fmt(by[k])}</b></div>`}).join('')||'<p class="note">Không có ngày nào trong kỳ.</p>'}</div>`}
async function vRev(){const M=await model(),o=M.own,sel=(g,v,opts)=>`<select data-g="${g}">${opts.map(([k,l])=>`<option value="${k}" ${v==k?'selected':''}>${l}</option>`).join('')}</select>`;
 const head=`<div class="printonly"><h2>${esc(S.name)} - Báo cáo doanh thu ${vn(M.f)} đến ${vn(M.t)}</h2></div>`;
 const exp=`<div class="row noprint"><button class="sec sm" data-a="rvx" data-k="csv">CSV</button><button class="sec sm" data-a="rvx" data-k="xls">Excel</button><button class="sec sm" data-a="rvx" data-k="pdf">PDF</button></div>`;
 if(RV.day){return `<button class="sec sm noprint" data-a="rvday" data-id="" style="margin-bottom:10px">‹ Lịch sử</button><h2>Báo cáo ngày ${vn(RV.day)}</h2>${head}${sumHTML(M)}${M.daysRec.filter(x=>x.date==RV.day&&x.status=='closed').map(d=>'<h3>Báo cáo chốt sổ '+DN[d.dept]+'</h3>'+repHTML(d)).join('')}${RV.tab!='sua'?detBan(M):''}${RV.tab!='ban'?detSua(M):''}${exp}`}
 const flt=`<div class="card noprint"><label>Thời gian</label>${sel('rvp',RV.p,PER)}${RV.p=='custom'?`<div class="row"><input type="date" data-g="rvfrom" value="${RV.from}"><input type="date" data-g="rvto" value="${RV.to}"></div>`:''}<div class="row"><div><label>Thanh toán</label>${sel('rvm',RV.m,[['','Tất cả'],['cash','Tiền mặt'],['transfer','Chuyển khoản'],['debt','Ghi nợ']])}</div>${o?'':`<div><label>Nhân viên</label>${sel('rvs',RV.sel,[['','Tất cả'],...M.sellers.map(x=>[x,x])])}</div>`}</div></div>`;
 const tabs=`<div class="seg noprint">${[['ban','Bán hàng'],['sua','Sửa chữa'],...(o?[]:[['sum','Tổng hợp chủ']])].map(([k,l])=>`<button class="${RV.tab==k?'on':''}" data-a="rvtab" data-k="${k}">${l}</button>`).join('')}</div>`;
 const body=`<div class="card"><h3>Doanh thu thuần ${vn(M.f)}${M.f!=M.t?' – '+vn(M.t):''}: ${fmt(M.net)}</h3><div class="noprint">${sel('rvg',RV.g,[['auto','Biểu đồ: tự chọn'],['d','Theo ngày'],['m','Theo tháng'],['y','Theo năm']])}</div>${chartSVG(M)}</div>${sumHTML(M)}`+(RV.tab=='sum'?hisHTML(M):RV.tab=='ban'?detBan(M):detSua(M));
 return head+`<h2>Doanh thu</h2>`+tabs+flt+body+exp}
function rowsOf(M){const o=M.own,X=[[S.name+' - Báo cáo doanh thu'],['Từ ngày',vn(M.f),'Đến ngày',vn(M.t)],['Thanh toán',MT[RV.m]||'Tất cả','Nhân viên',RV.sel||'Tất cả'],[],['Chỉ tiêu','Số tiền (VNĐ)'],['Doanh thu bán hàng',M.salesRev],['Doanh thu sửa chữa',M.repRev],['Giảm giá',M.disc],['Hoàn tiền',M.refunds],['Doanh thu thuần',M.net]];
 if(!o)X.push(['Giá vốn',M.cogs],['Lợi nhuận gộp',M.gross],['Chi phí',M.exp],['Lợi nhuận sau chi phí',M.profit],['Tiền mặt thu',M.cashIn],['Tiền mặt chi',M.cashOut],['Chuyển khoản thu',M.bankIn],['Chuyển khoản chi',M.bankOut],['Tiền đặt cọc đã nhận',M.deposit],['Thu công nợ',M.collected],['Công nợ còn lại',M.debt]);
 if(M.shift)X.push(['Tiền đầu ca',M.shift.open],['Bổ sung quỹ',M.shift.top],['Rút két',M.shift.wd],['Tiền cuối ca dự kiến',M.shift.exp],['Tiền thực tế (ngày đã chốt)',M.shift.act],['Chênh lệch',M.shift.diff]);
 X.push([],['Mặt hàng','Số lượng','Đơn giá','Thành tiền'],...M.items.map(i=>[i.name,i.qty,i.price,i.tot]),[],['Thời gian','Mã HĐ','Nhân viên','Sản phẩm','Số lượng','Đơn giá','Phương thức']);
 M.ss.forEach(s=>s.lines.forEach(l=>X.push([dt(s.ts),s.id,s.seller||'',l.name,l.qty,l.price,MT[s.method]])));
 X.push([],['Máy sửa','Khách','Ngày giao','Linh kiện','Doanh thu'],...M.rp.map(r=>[r.model,r.customer,dt(r.dts),r.parts.filter(p=>p.state=='issued').map(p=>p.name).join('; '),r.rev]));return X}
async function rvExport(kind){const M=await model(),X=rowsOf(M),name='bao-cao-'+M.f+'_'+M.t;
 if(kind=='pdf'){document.title=name;window.print();document.title=S.name;return}
 const dl=(t,mime,ext)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:mime}));a.download=name+ext;a.click()};
 if(kind=='csv')dl('\ufeff'+X.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8','.csv');
 else dl('<html><head><meta charset="utf-8"></head><body><table border="1">'+X.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table></body></html>','application/vnd.ms-excel','.xls');toast('Đã tạo file')}
document.addEventListener('change',e=>{const g=e.target.dataset.g;if(!g)return;const v=e.target.value;({rvp:()=>RV.p=v,rvfrom:()=>RV.from=v,rvto:()=>RV.to=v,rvm:()=>RV.m=v,rvs:()=>RV.sel=v,rvg:()=>RV.g=v})[g]();render()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='rvtab'){RV.tab=b.dataset.k;render()}else if(a=='rvday'){RV.day=b.dataset.id||null;render()}else if(a=='rvx')rvExport(b.dataset.k);else if(a=='hrnew'){go('sua');rForm()}});
