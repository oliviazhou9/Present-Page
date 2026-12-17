'use strict';
let online,draft,current=-1,dirty=false,base;
const storeKey='pp-atlas-draft-v1',form=$('#entryForm'),menu=$('#mobileChoice');
const clone=obj=>JSON.parse(JSON.stringify(obj));
const encode=d=>JSON.stringify(d,null,2)+'\n';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function error(e){$('#bad').textContent=e?.message||e||'';if(e)$('#bad').scrollIntoView({block:'center'})}
function difference(){
 const out=[];
 for(const a of draft.assets){let old=online.assets.find(b=>b.id===a.id);if(!old||JSON.stringify(old)!==JSON.stringify(a))out.push((old?'修改 ':'新增 ')+a.id)}
 for(const a of online.assets)if(!draft.assets.some(b=>a.id===b.id))out.push('移除 '+a.id);
 if(['intro','coverage','gaps'].some(k=>JSON.stringify(online[k])!==JSON.stringify(draft[k])))out.push('首页或图表已修改');
 return out
}
function status(){
 const changed=encode(online)!==encode(draft),stale=changed&&base!==encode(online);
 $('#status').textContent=stale?'线上版本已变化，请核对本机草稿':dirty?'表单尚未保存':changed?'本机草稿 · 尚未发布':'与线上目录一致';
 $('#status').classList.toggle('warn',dirty||stale)
}
function buildMenu(){
 const entries=[{id:'总览',title:'首页文字与图表'},...draft.assets];
 $('#list').innerHTML=entries.map((r,i)=>'<button type="button" data-index="'+(i-1)+'" class="'+(current===i-1?'sel':'')+'"><small>'+esc(r.id)+'</small>'+esc(r.title)+'</button>').join('');
 menu.innerHTML=entries.map((r,i)=>'<option value="'+(i-1)+'">'+esc(r.id+' · '+r.title)+'</option>').join('')+(current===-2?'<option value="-2">新增资产</option>':'');menu.value=current
}
function field(k,label,v,style='',wide=false,optional=false,list=[]){
 let type=style==='text'?'text':style||'text';
 const flags='name="'+k+'" '+(optional?'':'required ')+(k==='id'&&current>=0?'readonly ':'')+(k==='id'?'pattern="[A-Za-z0-9][A-Za-z0-9_\\x2D]{0,35}" maxlength="36" ':'')+(type==='number'?'min="0" step="1" ':'');
 let control=type==='area'?'<textarea '+flags+' rows="3">'+esc(v)+'</textarea>':'<input type="'+type+'" '+flags+'value="'+esc(v)+'" '+(list.length?'list="list-'+k+'"':'')+'>';
 if(list.length)control+='<datalist id="list-'+k+'">'+list.map(x=>'<option value="'+esc(x)+'"></option>').join('')+'</datalist>';
 return '<label class="field '+(wide?'wide':'')+'">'+esc(label)+(optional?'（选填）':'')+control+'</label>'
}
function show(i){
 current=i;dirty=false;error();buildMenu();status();
 $('#del').hidden=i<0;
 const r=draft.assets[i]||{};
 $('#fTitle').textContent=i===-1?'首页文字与图表':i===-2?'新增资产':'编辑 '+r.id;
 if(i===-1){
  let content=field('intro','首页简介',draft.intro,'area',true)+field('gaps','数据缺口，每行一条',draft.gaps.join('\n'),'area',true,true);
  if(draft.coverage){
   const c=draft.coverage;
   content+=field('ti','团簇数量，按每簇含 0、1、2、3、4 个 Ti 的次序填写',c.ti.join(', '),'',true)+field('sizes','各组总数，依次为 PE、PP、E/P',c.sizes.join(', '),'',true);
   content+=c.properties.map(([title,...v],j)=>field('prop'+j,title+' · PE / PP / E/P',v.join(', '))).join('')
  }
  $('#fields').innerHTML=content;
  $('#help').textContent='同一行的数字用逗号分隔。只有数据范围确实变化时才调整图表，图表数字与单项计数需要分别维护。'
 }else{
  $('#fields').innerHTML=Object.keys(labels).map(k=>field(k,labels[k],r[k]??'',(['summary','fields','use','limit'].includes(k)?'area':['url','extraUrl'].includes(k)?'url':k==='count'?'number':''),['summary','fields','use','limit','source','url','extra','extraUrl','highlight'].includes(k),['highlight','extra','extraUrl'].includes(k),['kind','stage'].includes(k)?[...new Set(draft.assets.map(x=>x[k]))]:[])).join('');
  $('#help').textContent='编号用于分享链接，创建后保持不变。来源链接请使用 HTTPS。填写首页指标名称即可显示该项数量，首页最多展示 4 项。'
 }
}
function record(newDraft,i,updateDate=true){
 validate(newDraft);
 if(updateDate)newDraft.updated=today();
 draft=newDraft;
 let msg='已保存到当前浏览器，线上内容未变';
 try{localStorage.setItem(storeKey,JSON.stringify({base,draft}))}catch{msg='浏览器存储不可用，请立即导出 JSON 备份'}
 show(i);toast(msg)
}
function numbers(v){
 const cells=v.split(/[,，、]/).map(x=>x.trim());if(cells.some(x=>!/^\d+$/.test(x)))throw Error('图表数据请填写非负整数，用逗号分隔。');
 return cells.map(Number)
}
function apply(){
 if(!dirty&&current!==-2)return true;
 if(!form.reportValidity())return false;
 try{
  const vals=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  let d=clone(draft),i=current;
  if(i===-1){
   d.intro=vals.intro;d.gaps=vals.gaps.split('\n').map(t=>t.trim()).filter(Boolean);
   if(d.coverage){
    d.coverage.ti=numbers(vals.ti);d.coverage.sizes=numbers(vals.sizes);
    d.coverage.properties=d.coverage.properties.map(([k],j)=>[k,...numbers(vals['prop'+j])])
   }
  }else{
   vals.count=Number(vals.count);if(i===-2)i=d.assets.length;d.assets[i]=vals
  }
  record(d,i);return true
 }catch(e){error(e);return false}
}
function choose(i){
 if(dirty&&!confirm('离开将丢弃本表单未保存的改动。要继续吗？')){menu.value=current;return}
 show(i);if(form.getBoundingClientRect().top<68)form.scrollIntoView({block:'start'})
}
form.oninput=()=>{dirty=true;status()};form.onsubmit=e=>{e.preventDefault();if(apply())toast('表单已确认，尚未发布')};
$('#list').onclick=e=>{const b=e.target.closest('button');if(b)choose(Number(b.dataset.index))};
menu.onchange=()=>choose(Number(menu.value));$('#add').onclick=()=>choose(-2);
$('#del').onclick=()=>{if(current<0||!confirm('从本机草稿移除 '+draft.assets[current].id+'？发布后该条目的公开链接将失效。'))return;const d=clone(draft);d.assets.splice(current,1);try{record(d,-1)}catch(e){error(e)}};
$('#reset').onclick=async()=>{
 if(!confirm('重新读取公开目录会清除本机草稿。确认继续？'))return;
 try{online=await getData();draft=clone(online);base=encode(online);localStorage.removeItem(storeKey);show(-1);toast('已载入线上版本')}catch(e){error(e)}
};
function parseCSV(body){
 const rows=[];let row=[],cell='',quoted=false;
 body=body.replace(/^\ufeff/,'');
 for(let i=0;i<body.length;i++){
  let ch=body[i];
  if(ch==='"'&&quoted&&body[i+1]==='"'){cell+='"';i++}
  else if(ch==='"'){quoted=!quoted}
  else if(!quoted&&(ch===','||ch==='\r'||ch==='\n')){
   row.push(cell);cell='';
   if(ch!==','){if(row.some(c=>c.trim()))rows.push(row);row=[];if(ch==='\r'&&body[i+1]==='\n')i++}
  }else cell+=ch
 }
 if(quoted)throw Error('CSV 有未闭合的引号');
 row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
 const names=rows.shift()?.map(s=>s.trim())||[],keys=Object.keys(labels);
 if(new Set(names).size!==names.length||names.length!==keys.length||!Object.values(labels).every(col=>names.includes(col)))throw Error('CSV 表头与模板不同，请下载模板并保留全部列');
 if(!rows.length)throw Error('CSV 没有数据行');
 let seen=new Set();
 return rows.map((cells,i)=>{
  if(cells.length!==keys.length)throw Error('第 '+(i+2)+' 行的列数不正确');
  const o=Object.fromEntries(keys.map(k=>[k,cells[names.indexOf(labels[k])].trim()]));
  if(seen.has(o.id))throw Error('CSV 内有重复编号 '+o.id);
  if(!/^\d+$/.test(o.count))throw Error('请核对 '+o.id+' 的数量');
  seen.add(o.id);o.count=Number(o.count);return o
 })
}
function pick(obj,keys){return Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]))}
function clean(obj){
 validate(obj);
 let data=pick(obj,['updated','intro','assets','coverage','gaps']);
 data.assets=data.assets.map(r=>pick(r,Object.keys(labels)));
 if(data.coverage)data.coverage=pick(data.coverage,['ti','sizes','properties']);
 return data
}
$('#import').onclick=()=>{if(!dirty||apply())$('#infile').click()};
$('#infile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>4*1024*1024)throw Error('仅支持 4 MB 以内的目录摘要。');
  let d=clone(draft),msg;
  let text=await file.text();
  if(/\.json$/i.test(file.name)){
   d=clean(JSON.parse(text.replace(/^\ufeff/,'')));
   msg='将整份本机草稿替换为 '+d.assets.length+' 项的目录？'
  }else if(/\.csv$/i.test(file.name)){
   const records=parseCSV(text);let add=0;
   for(const r of records){let i=d.assets.findIndex(x=>x.id===r.id);if(i<0){add++;d.assets.push(r)}else d.assets[i]=r}
   validate(d);msg='导入将新增 '+add+' 项、替换 '+(records.length-add)+' 项。确认更新本机草稿？'
  }else throw Error('只接受 CSV 或 JSON 文件');
  if(confirm(msg))record(d,-1)
 }catch(err){error(err)}finally{e.target.value=''}
};
$('#template').onclick=()=>saveFile('PP-Atlas-template.csv',csv(draft.assets),'text/csv;charset=utf-8');
function exportJSON(){saveFile('catalog.json',encode(draft),'application/json')}
$('#export').onclick=()=>{if(!dirty||apply())exportJSON()};
$('#alt').onclick=e=>{e.preventDefault();exportJSON()};
$('#preview').onclick=()=>{
 if(dirty&&!apply())return;
 try{sessionStorage.setItem('pp-atlas-preview',JSON.stringify(draft));$('#previewFrame').src='./index.html?preview='+Date.now();$('#previewBox').showModal()}catch{error('预览需要允许本网站使用浏览器会话存储。')}
};
$('#phone').onclick=()=>$('#previewFrame').style.width='min(390px,100%)';
$('#desktop').onclick=()=>$('#previewFrame').style.width='100%';
$('#previewBox').onclose=()=>{$('#previewFrame').removeAttribute('src');sessionStorage.removeItem('pp-atlas-preview')};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#prep').onclick=async()=>{
 if(dirty&&!apply())return;
 try{
  validate(draft);let fresh=await getData();
  if(encode(fresh)===encode(draft)){toast('草稿与线上目录一致，无需提交');online=fresh;base=encode(fresh);status();return}
  if(encode(fresh)!==base){online=fresh;status();if(!confirm('线上目录已变化。请先导出草稿并检查差异，以免覆盖其他修改。仍要查看发布步骤吗？'))return}
  const c=draft.coverage;
  if(c){
   const inconsistencies=[['ZN-01',c.ti.reduce((a,b)=>a+b,0)],['ZN-02',c.ti.reduce((a,b,i)=>a+i*b,0)],['MD-01',c.sizes.reduce((a,b)=>a+b,0)]].filter(([id,count])=>draft.assets.find(x=>x.id===id)?.count!==count);
   if(inconsistencies.length&&!confirm('这些条目与图表统计范围可能不一致，建议核对首页图表。\n'+inconsistencies.map(([id,n])=>id+'，图表合计 '+n).join('\n')+'\n仍要查看发布步骤吗？'))return
  }
  const changes=difference();$('#review').textContent=draft.assets.length+' 项资产 · '+(changes.join('、')||'目录顺序或日期有变化')+'。本页不会自动提交。';$('#copytext').hidden=true;
  $('#copy').textContent='复制并打开 GitHub';$('#publish').showModal()
 }catch(e){error(e)}
};
$('#copy').onclick=async()=>{
 const t=encode(draft);
 try{await navigator.clipboard.writeText(t);$('#copy').textContent='已复制 · 在 GitHub 代码框中全选粘贴';$('#manual').click()}
 catch{$('#copytext').hidden=false;$('#copytext').value=t;$('#copytext').select();$('#copy').textContent='请手动复制下方内容，再打开 GitHub 编辑器'}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
(async()=>{
 try{
  online=await getData();draft=clone(online);base=encode(online);
  try{
   const saved=JSON.parse(localStorage.getItem(storeKey)||'null');
   if(saved&&encode(saved.draft)!==saved.base&&encode(saved.draft)!==base){draft=clean(saved.draft);base=saved.base}
  }catch{toast('无法读取本机草稿，已加载线上目录')}
  $('#controls').hidden=false;show(-1)
 }catch(e){$('#status').textContent='无法打开目录，请刷新重试。'+e.message}
})();
