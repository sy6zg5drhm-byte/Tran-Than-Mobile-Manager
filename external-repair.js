// Theo dõi máy gửi sửa bên ngoài — bổ sung vào store repairs hiện có, không đổi cấu trúc DB.
const OUT_STATUS=['Chờ gửi sửa','Đã gửi sửa','Đang sửa','Đã sửa xong','Đã nhận lại máy','Không sửa được - đã trả máy'];
function outDate(ts){return ts?new Date(ts).toLocaleDateString('vi-VN'):'—'}
function outRows(){
 const rows=(st.rs||[]).filter(r=>[r.customer,r.phone,r.model,r.shop,r.issue,r.id].join(' ').toLowerCase().includes((st.q||'').toLowerCase()));
 return rows.map(r=>`<div class="item"><div><b>${esc(r.model)} · ${esc(r.customer||'Chưa nhập khách')}</b><small>${esc(r.shop||'Chưa có nơi sửa')} · Gửi: ${outDate(r.sentAt||r.ts)}</small><small>${esc(r.issue||'')}${r.cost?` · Chi phí ${fmt(r.cost)}`:''}</small><small class="${r.status==='Đã nhận lại máy'?'ok':r.status.startsWith('Không sửa được')?'warn':'note'}">${esc(r.status)}</small></div><button class="sm" data-a="out-open" data-id="${r.id}">Chi tiết</button></div>`).join('')||'<p class="note">Chưa có máy gửi sửa.</p>';
}
function outForm(r={}){
 sheet(`<h2>${r.id?'Cập nhật máy gửi sửa':'Thêm máy gửi sửa'}</h2>
 <label>Tên máy / dòng máy *</label><input id="out_model" value="${esc(r.model||'')}">
 <label>Tên khách hàng</label><input id="out_customer" value="${esc(r.customer||'')}">
 <label>Số điện thoại</label><input id="out_phone" value="${esc(r.phone||'')}">
 <label>Nơi gửi sửa / kỹ thuật viên</label><input id="out_shop" value="${esc(r.shop||'')}">
 <label>Lỗi cần sửa</label><textarea id="out_issue">${esc(r.issue||'')}</textarea>
 <label>Ngày gửi sửa</label><input id="out_sent" type="date" value="${r.sentAt?new Date(r.sentAt).toISOString().slice(0,10):new Date().toISOString().slice(0,10)}">
 <label>Chi phí gửi sửa</label><input id="out_cost" type="number" min="0" value="${r.cost||''}">
 <label>Trạng thái</label><select id="out_status">${OUT_STATUS.map(x=>`<option ${r.status===x?'selected':''}>${x}</option>`).join('')}</select>
 <label>Ngày nhận lại máy</label><input id="out_return" type="date" value="${r.returnAt?new Date(r.returnAt).toISOString().slice(0,10):''}">
 <label>Ghi chú</label><textarea id="out_note">${esc(r.note||'')}</textarea>
 <div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="out-save" data-id="${r.id||''}">Lưu thông tin</button></div>`);
}
async function outSave(id){
 const val=x=>document.getElementById('out_'+x).value.trim(), model=val('model');
 if(!model)throw Error('Vui lòng nhập tên máy');
 const old=id?await DB.get('repairs',id):null, now=Date.now(), status=val('status');
 const dateVal=x=>{const v=val(x);return v?new Date(v+'T12:00:00').getTime():0};
 const r=old||{id:uid('NGS'),kind:'outsourced',ts:now,history:[]};
 Object.assign(r,{kind:'outsourced',model,customer:val('customer'),phone:val('phone'),shop:val('shop'),issue:val('issue'),sentAt:dateVal('sent')||now,cost:num(val('cost')),status,returnAt:dateVal('return'),note:val('note'),updatedAt:now});
 if(!old||old.status!==status)r.history.push({ts:now,s:status});
 if(['Đã nhận lại máy','Không sửa được - đã trả máy'].includes(status)&&!r.returnAt)r.returnAt=now;
 await DB.put('repairs',r);sheet();toast('Đã lưu tình trạng máy gửi sửa');await render();
}
function outDetail(r){
 return `<button class="sec sm" data-a="out-list">‹ Danh sách máy gửi sửa</button><div class="card"><h2>${esc(r.model)}</h2><p>Khách: ${esc(r.customer||'—')} · ${esc(r.phone||'—')}</p><p>Nơi sửa: <b>${esc(r.shop||'—')}</b></p><p>Lỗi: ${esc(r.issue||'—')}</p><p>Ngày gửi: ${outDate(r.sentAt||r.ts)}</p><p>Chi phí: <b>${fmt(r.cost)}</b></p><p>Ngày nhận lại: <b>${outDate(r.returnAt)}</b></p><p>Trạng thái: <b>${esc(r.status)}</b></p><p>Ghi chú: ${esc(r.note||'—')}</p><button data-a="out-edit" data-id="${r.id}">Cập nhật trạng thái / thông tin</button></div><h3>Lịch sử theo dõi</h3><div class="card">${(r.history||[]).map(h=>`<div class="item"><span>${esc(h.s)}</span><small>${dt(h.ts)}</small></div>`).join('')||'Chưa có lịch sử'}</div>`;
}
async function vSua(){
 if(st.rmode==='outsourced'){
  if(st.rid){const r=await DB.get('repairs',st.rid);return r?.kind==='outsourced'?outDetail(r):'<p>Không tìm thấy phiếu.</p>'}
  st.rs=(await DB.all('repairs')).filter(r=>r.kind==='outsourced').sort((a,b)=>(b.updatedAt||b.ts)-(a.updatedAt||a.ts));
  return `<div class="tiles"><button class="sec" data-a="v6rep" data-k="active">Máy chưa giao</button><button class="sec" data-a="v6rep" data-k="received">Lịch sử sửa chữa</button></div><div class="row"><input data-q="outsourced" placeholder="Tìm máy, khách, nơi sửa…" value="${esc(st.q)}"><button class="fit" data-a="out-new">+ Gửi sửa</button></div><div class="card" id="list">${outRows()}</div>`;
 }
 if(st.rid){const r=await DB.get('repairs',st.rid);return r?.kind==='outsourced'?outDetail(r):repDetail(r)}
 st.rs=(await DB.all('repairs')).filter(r=>!r.kind&& (st.rmode=='received'?repairRange(r):(r.status!='Đã giao máy'&&r.status!='Đã hủy'))).sort((a,b)=>(st.rmode=='delivered'?b.dts-a.dts:b.ts-a.ts));
 return v6RepairNav()+`<div class="row"><button class="sec" data-a="out-list">Theo dõi máy gửi sửa bên ngoài</button></div>`+(st.rmode==='received'?repairFilter():'')+`<div class="row"><input data-q="sua" placeholder="Tìm tên, SĐT, dòng máy, mã phiếu…" value="${esc(st.q)}"><button class="fit" data-a="rnew">Tiếp nhận</button></div><div class="card" id="list">${listSua()}</div>`;
}
document.addEventListener('input',e=>{if(e.target.dataset.q==='outsourced'){st.q=e.target.value;const el=document.querySelector('#list');if(el)el.innerHTML=outRows()}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
 try{
  if(a==='out-list'){st.rid=null;st.rmode='outsourced';st.q='';await render()}
  else if(a==='out-new')outForm()
  else if(a==='out-open'){st.rid=id;await render()}
  else if(a==='out-edit'){outForm(await DB.get('repairs',id))}
  else if(a==='out-save')await outSave(id||null);
 }catch(err){toast(err.message||'Không thể lưu');}
});
