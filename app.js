'use strict';
let data, stage='', page=1, listed=[], showing='';
const batch=6, dlg=$('#detail'), siteURL=location.href.split(/[?#]/)[0];
const group=k=>['计算数据','文献实验','衍生数据'].indexOf(k)<0?3:['计算数据','文献实验','衍生数据'].indexOf(k);
const symbol=id=>({'ZN-01':'box','ZN-02':'site','ZN-03':'layers','ZN-04':'rings','ZN-06':'layers','ZN-07':'box','ZN-08':'site','ZN-12':'layers','ZN-13':'grid','ID-01':'rings','ID-02':'flask','KT-02':'site','PP-01':'box','MD-01':'layers'})[id]||'chart';
const tab=t=>'<button data-stage="'+esc(t)+'" aria-pressed="'+(!t)+'" class="'+(!t?'selected':'')+'">'+esc(t||'全部')+'</button>';
const uniq=field=>[...new Set(data.assets.map(a=>a[field]))];
function render(d){
 data=d;
 $('#intro').textContent=data.intro;
 $('#stamp').append('更新于 '+data.updated.replaceAll('-','.'));
 $('#total').textContent=data.assets.length;
 const metrics=data.assets.filter(a=>a.highlight);
 $('#metrics').hidden=!metrics.length;
 $('#metrics').innerHTML=metrics.map(a=>'<button class="metric" data-entry="'+a.id+'"><span class="tile">'+icon(symbol(a.id))+'</span><span><b>'+fmt(a.count)+'</b><small>'+esc(a.highlight)+'</small></span></button>').join('');
 $('#tabs').innerHTML=['',...uniq('stage')].map(tab).join('');
 $('#kind').innerHTML='<option value="">全部类型</option>'+uniq('kind').map(s=>'<option>'+esc(s)+'</option>').join('');
 plots(); filter(); navigate(); updateNav()
}
function plots(){
 const c=data.coverage;
 document.querySelectorAll('#screening [data-entry]').forEach(button=>{
  button.hidden=!data.assets.some(item=>item.id===button.dataset.entry)
 });
 if(!c){$('#plots').hidden=true;return}
 let n=c.ti.reduce((a,b)=>a+b,0),max=Math.max(1,...c.ti);
 const bars=c.ti.map((v,i)=>'<div style="height:'+v/max*92+'%" title="每簇 '+i+' 个 Ti · '+v+' 个构型"><b>'+fmt(v)+'</b><span>'+i+'</span></div>').join('');
 const body=c.properties.map(([name,...nums])=>'<tr><th scope="row">'+esc(name)+'</th>'+nums.map((a,i)=>{const pct=Math.round(100*a/c.sizes[i]);return '<td title="'+pct+'%" style="'+(a?'background:rgba(0,120,99,'+(.08+.85*pct/100)+');color:'+(pct>57?'white':'#17473d'):'')+'">'+a+'/'+c.sizes[i]+'</td>'}).join('')+'</tr>').join('');
 $('#plots').innerHTML='<article class="plot"><h3>团簇中 Ti 原子数的分布</h3><p>每个团簇含 0–'+(c.ti.length-1)+' 个 Ti 原子，共 '+fmt(n)+' 个构型</p><div class="bars" role="img" aria-label="'+c.ti.map((v,i)=>i+' 个 Ti 为 '+v+' 个构型').join('，')+'">'+bars+'</div><small>横轴为每簇 Ti 原子数，柱高表示构型数。灰色表示不含 Ti 的构型。</small></article><article class="plot"><h3>PolyOmics 物性字段完整率</h3><p>各组具有有效数值的模拟记录数 / 组内记录数</p><table><thead><tr><th scope="col">物性字段</th><th>PE</th><th>PP</th><th>E/P</th></tr></thead><tbody>'+body+'</tbody></table><small>E/P 为周期结构候选。空缺表示缺少有效记录，不能按物性值为零处理。</small></article>'
}
function norm(s){return s.normalize('NFKC').toLowerCase().replace(/[\s·–−-]/g,'')}
function filter(){
 const words=$('#q').value.trim().split(/\s+/).map(norm);
 listed=data.assets.filter(a=>(!stage||a.stage===stage)&&(!$('#kind').value||a.kind===$('#kind').value)&&words.every(q=>norm(Object.values(a).join(' ')).includes(q)));
 page=1;table()
}
function setStage(t){stage=t;document.querySelectorAll('[data-stage]').forEach(b=>{b.classList.toggle('selected',b.dataset.stage===stage);b.setAttribute('aria-pressed',b.dataset.stage===stage)});filter()}
function table(){
 const first=(page-1)*batch, end=Math.min(first+batch,listed.length), pages=Math.ceil(listed.length/batch);
 $('#records').innerHTML=listed.slice(first,end).map(a=>'<button class="row" data-entry="'+a.id+'"><span class="name"><span class="mini k'+group(a.kind)+'">'+icon(symbol(a.id))+'</span><span><b>'+esc(a.title)+'</b><small>'+a.id+'　/　'+esc(a.stage)+'</small></span></span><span class="type k'+group(a.kind)+'">'+esc(a.kind)+'</span><span class="amount"><b>'+fmt(a.count)+'</b>'+esc(a.unit)+'</span>'+icon('arrow')+'</button>').join('')||'<div class="empty">没有找到匹配的数据资产。<button id="reset" class="btn light">清空筛选</button></div>';
 const btn=(p,txt,tag,cls='')=>'<button aria-label="'+tag+'" data-p="'+p+'" class="'+cls+'" '+(p===page?'aria-current="page"':'')+(p>pages||p<1?' disabled':'')+'>'+txt+'</button>';
 $('#pages').innerHTML='<small role="status">'+(end?first+1+'–'+end+' / '+listed.length+' 项':'0 项')+'</small>'+(pages>1?btn(page-1,icon('arrow'),'上一页','back')+Array.from({length:Math.min(3,pages)},(_,i)=>i+Math.max(1,Math.min(pages-2,page-1))).map(p=>btn(p,p,'第 '+p+' 页',p===page?'current':'')).join('')+btn(page+1,icon('arrow'),'下一页'):'')
}
function modal(meta,html){
 $('#dMeta').textContent=meta;$('#body').innerHTML=html;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
function entry(a){
 showing=a.id;
 modal(a.id+'　/　'+a.stage,'<h2 id="sheetTitle">'+esc(a.title)+'</h2><div class="dnum"><b>'+fmt(a.count)+' '+esc(a.unit)+'</b><span class="type k'+group(a.kind)+'">'+esc(a.kind)+'</span></div><p>'+esc(a.summary)+'</p>'+[['主要字段',a.fields],['适用范围',a.use],['使用限制',a.limit]].map(([k,t])=>'<h3>'+k+'</h3><p>'+esc(t)+'</p>').join('')+'<div class="dfoot"><button id="link" class="btn solid">'+icon('share')+'复制条目链接</button><button id="one" class="btn light">'+icon('download')+'下载摘要</button></div>');
 $('#link').onclick=()=>share(siteURL+'#asset/'+a.id,true);
 $('#one').onclick=()=>download([a],a.id)
}
function navigate(){
 const id=location.hash.match(/^#asset\/([a-z0-9_-]+)$/i)?.[1],a=data.assets.find(r=>r.id===id);
 if(a)entry(a);
 else if(dlg.open){showing='';dlg.close()}
 else if(id)toast('目录中没有该编号，请重新检索');
}
function download(rows,name){saveFile('PP-Atlas-'+name+'.csv',csv(rows),'text/csv;charset=utf-8')}
async function share(url,detail=false){
 try{await navigator.clipboard.writeText(url);if(detail){$('#link').textContent='链接已复制';setTimeout(()=>{if($('#link'))$('#link').innerHTML=icon('share')+'复制条目链接'},2500)}else toast('已复制公开页面链接')}
 catch{
  if(!detail)modal('PP Atlas','<h2 id="sheetTitle">分享页面</h2>');
  if(!$('#url'))$('#body').insertAdjacentHTML('beforeend','<p>请复制下面的链接</p><input id="url" class="copyfield" readonly aria-label="分享链接">');
  $('#url').value=url;$('#url').select()
 }
}
function updateNav(){
 const links=[...document.querySelectorAll('nav a')];let idx=0;
 links.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<=Math.max(145,window.innerHeight*.3))idx=i});
 if(window.scrollY>0&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3)idx=links.length-1;
 links.forEach((a,i)=>{a.classList.toggle('active',i===idx);if(i===idx)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
$('#share').onclick=()=>share(siteURL);
$('#download').onclick=()=>{if(data)download(data.assets,data.updated)};
$('#q').oninput=filter;$('#kind').onchange=filter;
$('#close').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}});
dlg.onclose=()=>{if(showing&&location.hash==='#asset/'+showing)history.replaceState(null,'',location.pathname+location.search+(history.state?.fromCoverage?'#coverage':'#catalog'));showing=''};
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.hasAttribute('data-stage'))setStage(el.dataset.stage);
 if(el.id==='reset'){$('#q').value='';$('#kind').value='';setStage('')}
 if(el.dataset.p){page=+el.dataset.p;table();$('#catalog').scrollIntoView({block:'start'});$('.pages .current')?.focus({preventScroll:true})}
 if(el.dataset.entry){history.pushState(el.closest('#screening')?{fromCoverage:true}:null,'','#asset/'+el.dataset.entry);navigate()}
});
window.addEventListener('hashchange',()=>{if(data)navigate()});window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
$('#model').onclick=async()=>{
 modal('三维结构  /  8MgCl2_2TiCl4_0','<h2 id="sheetTitle">(MgCl₂)₈(TiCl₄)₂ 团簇</h2><canvas id="spin" tabindex="0" aria-label="团簇模型，拖动或使用方向键旋转"></canvas><div class="rot"><span>拖动或按方向键旋转</span><button id="restore">复位</button></div><p>绿色为 Mg，银灰色为 Cl，橙色为 Ti。连线按金属与 Cl 之间 3.0 Å 的距离截断绘制。球的大小仅用于区分元素。</p><p>模型基于 DFT 优化结构，经平移、旋转和重新渲染，保留原子间的相对位置。</p>');
 try{const m=await (await fetch('model.json')).json();if($('#spin'))viewer(m)}catch{if($('#spin'))$('#spin').outerHTML='<img src="cluster.webp" alt="团簇结构">';if($('.rot'))$('.rot').hidden=true}
};
function viewer(m){
 const el=$('#spin'),g=el.getContext('2d');
 let xyz=m.atoms.map(a=>a.slice(1)),pt;
 const colors={Mg:['#8ad6c2','#058877','#03463f'],Cl:['white','#c2d2d7','#779096'],Ti:['#ffe0a8','#f3903b','#a44e10']};
 function draw(){
  let W=el.width=1200,H=el.height=760,s=H/16.1;
  let pos=xyz.map(([x,y,z])=>[x*s+W/2,H/2-y*s,z]);
  let queue=pos.map(([x,y,z],i)=>[z,()=>{let t=m.atoms[i][0],r=s*m.radius[t],c=colors[t];const gr=g.createRadialGradient(x-r*.36,y-r*.44,1,x,y,r);gr.addColorStop(0,c[0]);gr.addColorStop(.55,c[1]);gr.addColorStop(1,c[2]);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}]);
  for(const [i,j] of m.bonds){
   for(let k=0;k<12;k++){
    const point=f=>pos[i].map((n,d)=>n+(pos[j][d]-n)*(k+f)/12);
    const [x,y,z]=point(0),[u,v,w]=point(1);queue.push([(z+w)/2-.65,()=>{g.strokeStyle='#93a9ac';g.lineWidth=s*.26;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}])
   }
  }
  queue.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]())
 }
 function rotate(a,b){let c=Math.cos(a),s=Math.sin(a),d=Math.cos(b),q=Math.sin(b);xyz=xyz.map(([x,y,z])=>{let f=z*c-x*s;return [x*c+z*s,y*d-f*q,f*d+y*q]});draw()}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pt=[e.clientX,e.clientY]};el.onlostpointercapture=()=>pt=null;
 el.onpointermove=e=>{if(pt){rotate((e.clientX-pt[0])*.012,(e.clientY-pt[1])*.012);pt=[e.clientX,e.clientY]}};
 el.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();rotate(({ArrowRight:.16,ArrowLeft:-.16})[e.key]||0,({ArrowDown:.16,ArrowUp:-.16})[e.key]||0)}};
 $('#restore').onclick=()=>{xyz=m.atoms.map(a=>a.slice(1));draw()};draw()
}
(async()=>{
 try{
  const preview=new URLSearchParams(location.search).has('preview')&&window.parent!==window;
  if(preview){const pending=JSON.parse(sessionStorage.getItem('pp-atlas-preview')||'null');if(pending){render(clean(pending));$('#share').hidden=true;$('#stamp').prepend('本地预览 · ');return}}
  render(await getData());
  if(/^#(catalog|coverage|completeness|architecture)$/.test(location.hash)){
   const hash=location.hash;
   // Align once the dynamic rows and coverage plots have taken up their space.
   requestAnimationFrame(()=>{
    if(location.hash!==hash)return;
    $(hash).scrollIntoView({behavior:'instant',block:'start'});
    updateNav()
   })
  }
 }catch(e){$('#failure').hidden=false;$('#failure').innerHTML=esc(e.message)+'。请刷新，或直接查看 <a href="catalog.json">目录文件</a>。'}
 finally{requestAnimationFrame(()=>document.documentElement.classList.add('anchors-ready'))}
})();
