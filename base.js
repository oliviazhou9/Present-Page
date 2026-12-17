'use strict';
const $ = s=>document.querySelector(s);
const esc = t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n=>Number(n).toLocaleString('en-US');
const icons={
 share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>',
 box:'<path d="M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 22V12m-4.5-7.5 9 5"/>',
 date:'<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16"/>',
 search:'<circle cx="10.8" cy="10.8" r="7.4"/><path d="m16.4 16.4 5 5"/>',
 filter:'<path d="M3 7h5m4 0h9M3 17h9m4 0h5"/><circle cx="10" cy="7" r="2.3"/><circle cx="14" cy="17" r="2.3"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
 arrow:'<path d="m9 6 6 6-6 6"/>',up:'<path d="M12 21V4m-7 7 7-7 7 7"/>',
 ext:'<path d="M6 18 18 6M7 6h11v11"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',
 site:'<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="3" r="1.8"/><circle cx="4" cy="16.5" r="1.8"/><circle cx="20" cy="16.5" r="1.8"/><path d="M12 5v4M6 15.5l4-2.3m4 0 4 2.3M5 12a7 7 0 0 1 3.5-6M19 12a7 7 0 0 0-3.5-6M8 18a7 7 0 0 0 8 0"/>',
 rings:'<path d="m2 9 5-3 5 3v6l-5 3-5-3zM12 9l5-3 5 3v6l-5 3-5-3M7 6V2m10 16v4M4.8 10.5 7 9m12.5 4.5L17 15"/>',
 flask:'<path d="M8 3h8m-6 0v7L4 19q-1 2 1.5 2h13q2.5 0 1.5-2l-6-9V3M7 14q2-1 5 0t5 0"/><path d="M11 17h.1m3 1h.1"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
 chart:'<path d="M3 3v18h18M7 16v-5m5 5V6m5 10V9"/>',plus:'<path d="M12 4v16M4 12h16"/>',
 upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>'
};
function icon(i){return '<svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[i]+'</svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
let timer;
function toast(t){let el=$('#toast');el.hidden=false;el.textContent=t;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3600)}
function saveFile(name,s,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)}
const labels={id:'编号',stage:'研究方向',kind:'数据类型',title:'资产名称',count:'数量',unit:'单位',summary:'数据简介',fields:'主要字段',use:'适用范围',limit:'使用限制',source:'来源',url:'来源链接',extra:'补充来源',extraUrl:'补充链接',highlight:'首页指标名称'};
function csv(items){
 const quote=s=>{s=String(s??'');if(/^[\s\u0000-\u001F]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 return '\ufeff'+[Object.values(labels),...items.map(r=>Object.keys(labels).map(k=>r[k]))].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n'
}
function validUrl(text){try{let u=new URL(text);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}
function ext(name,url,cls=''){return validUrl(url)?'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+icon('ext')+'</a>':esc(name)}
function validate(d){
 if(!d||!Array.isArray(d.assets)||!d.assets.length||typeof d.intro!=='string'||!d.intro.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(d.updated)||!Array.isArray(d.gaps)||!d.gaps.every(x=>typeof x==='string'))throw Error('目录格式有误，请使用完整的 catalog.json');
 let known=new Set();
 for(const r of d.assets){
  if(!r||!/^[a-z0-9][a-z0-9_-]{0,35}$/i.test(r.id)||known.has(r.id)||typeof r.id!=='string') throw Error('编号重复或格式无效，请使用英文字母、数字、横线或下划线。');
  known.add(r.id);
  for(const k in labels)if(!['extra','extraUrl','highlight','count'].includes(k)&&(typeof r[k]!=='string'||!r[k].trim())) throw Error(r.id+' 缺少'+labels[k]);
  if(!Number.isSafeInteger(r.count)||r.count<0)throw Error(r.id+' 的数量应为非负整数');
  if(!validUrl(r.url)||!!r.extraUrl!==!!r.extra||r.extraUrl&&!validUrl(r.extraUrl))throw Error(r.id+' 需要合法的 HTTPS 来源，补充来源及链接应同时填写');
 }
 if(d.assets.filter(a=>a.highlight).length>4)throw Error('首页最多显示 4 项指标');
 const c=d.coverage;
 if(c && (!Array.isArray(c.ti)||!c.ti.length||!c.ti.every(v=>Number.isSafeInteger(v)&&v>=0)||!Array.isArray(c.sizes)||c.sizes.length!==3||!c.sizes.every(v=>Number.isSafeInteger(v)&&v>0)||!Array.isArray(c.properties)||!c.properties.every(row=>Array.isArray(row)&&row.length===4&&typeof row[0]==='string'&&row.slice(1).every((n,i)=>Number.isSafeInteger(n)&&n>=0&&n<=c.sizes[i]))))throw Error('请核对图表数字和各列分母');
 return d
}
async function getData(){const res=await fetch('catalog.json',{cache:'no-cache'});if(!res.ok)throw Error('当前无法读取目录');return validate(await res.json())}
