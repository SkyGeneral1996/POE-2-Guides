const $=s=>document.querySelector(s),root=document.body.dataset.base
function link(url,title){let a=document.createElement('a');a.href=url;a.textContent=title;return a}
document.querySelectorAll('article h2').forEach((h,i)=>{
 h.id ||= 'part'+i
 $('#toc').append(link('#'+encodeURIComponent(h.id),h.textContent))
})
document.querySelectorAll('article a[href]').forEach(a=>{
 if(a.origin===location.origin)a.pathname=a.pathname.replace(/README\.(md|html)$/,'').replace(/\.md$/,'.html')
})
let pages
function results(){
 let box=$('#results'),q=$('#query').value.trim().toLowerCase()
 box.replaceChildren()
 if(!pages)return
 for(let p of pages){
 let i=p.text.toLowerCase().indexOf(q)
 if(i<0)continue
 let a=link(p.url,p.text.split('\n')[0].replace(/^# /,'')),s=document.createElement('span')
 s.textContent=p.text.slice(Math.max(0,i-32),i+95)+'…'
 a.append(s);a.onclick=()=>$('dialog').close();box.append(a)
 }
 if(!box.children.length)box.textContent='Совпадений нет. Попробуйте часть слова.'
}
$('#search').onclick=async()=>{
 $('dialog').showModal();$('#query').focus()
 try{
 pages ||= (await (await fetch(root+'search.json')).json()).filter(Boolean).map(p=>({...p,text:p.text.replace(/!?\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/<[^>]*>/g,'').trim()}))
 results()
 }catch{$('#results').textContent='Не удалось загрузить индекс поиска.'}
}
$('#query').oninput=results
$('#close').onclick=()=>$('dialog').close()
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.matches('input')){e.preventDefault();$('#search').click()}})
if($('#calc')){
 const calc=$('#calc')
 calc.onsubmit=e=>e.preventDefault()
 calc.oninput=()=>{
 if(!calc.checkValidity())return $('#profit').textContent='Проверьте значения полей'
 const [rev,cost,min,n]=Array.from(calc.elements,x=>x.valueAsNumber),v=rev-cost
 $('#profit').innerText=['Прибыль группы','За час на группу','За час на игрока'].map((t,i)=>t+' · '+[v,v*60/min,v*60/min/n][i].toLocaleString('ru',{maximumFractionDigits:2})).join('\n')
 };calc.oninput()
 const tips=['От старта идите вправо вверх до малого узла.','Возьмите крупный узел на развилке.','Продолжайте вверх по внутренней дуге.','Выберите крупный узел над третьим.','Вернитесь к развилке и идите вправо на внешнее кольцо.']
 const points=[[646,497],[669,438],[718,364],[690,287],[788,405]]
 const img=$('#map'),box=document.createElement('div')
 box.style='position:relative;max-width:380px;margin:auto';img.before(box);box.append(img)
 const ring=document.createElement('div')
 ring.style='position:absolute;width:7%;aspect-ratio:1;border:3px solid #ffe684;border-radius:100%;box-shadow:0 0 12px orange;transform:translate(-50%,-50%);pointer-events:none'
 box.append(ring)
 points.forEach(([x,y],i)=>{
 let b=document.createElement('button');b.textContent=i+1
 b.onclick=()=>{document.querySelectorAll('#steps button').forEach(el=>el.classList.toggle('active',el===b));$('#tip').textContent=tips[i];ring.style.left=x/960*100+'%';ring.style.top=y/715*100+'%'}
 $('#steps').append(b);if(!i)b.click()
 })
}
