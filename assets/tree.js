(()=>{
const el=id=>document.getElementById(id)
const query=new URLSearchParams(location.search)
let mode=Object.hasOwn(strategies,query.get('plan'))?query.get('plan'):'learn'
let budget=Math.min(31,Math.max(0,parseInt(query.get('points')??6)||0)),order,pin
el('choice').selectedIndex=query.get('bonus')==='1'?1:0
function describe(id){
 const [name,effect,req]=info[id]||small
 const i=order.indexOf(id)
 el('step').textContent=!i?'СТАРТ':('ШАГ '+i+' / 31  ·  '+(info[id]?(id===21420?'КЛЮЧЕВОЕ':'ЗНАЧИМОЕ'):'МАЛОЕ'))
 el('passive').textContent=name
 el('effect').textContent=effect
 el('require').textContent=req?'Условие · '+gate[req]:''
 el('keystone').hidden=id!==21420
 el('go').textContent=i?'Показать план до шага '+i:'Сбросить очки'
 el('go').onclick=()=>draw(i)
}
function select(id){
 pin=id
 document.querySelectorAll('#tree g').forEach(g=>g.classList.toggle('pinned',g.id==='n'+id))
 describe(id)
}
function sync(){
 const url=new URL(location.href)
 url.search=new URLSearchParams({plan:mode,points:budget,bonus:el('choice').selectedIndex})
 history.replaceState(null,'',url)
}
el('choice').onchange=sync
for(const [key,[title]] of Object.entries(strategies)){
 let b=document.createElement('button')
 b.textContent=title;b.id=key
 b.onclick=()=>{mode=key;draw(budget)}
 el('modes').append(b)
}
function draw(count){
 budget=Math.min(31,Math.max(0,Number(count)))
 order=route(mode)
 for(const key of Object.keys(strategies)){
  el(key).classList.toggle('active',mode===key)
  el(key).setAttribute('aria-pressed',mode===key)
 }
 el('why').textContent=strategies[mode][1]
 el('budget').value=budget
 el('total').textContent=budget+' / 31'
 el('prev').disabled=!budget;el('next').disabled=budget===31
 const spent=order.slice(0,budget+1),up=order[budget+1]
 el('bonus').textContent='Малых узлов '+spent.filter(id=>!info[id]).length+' из 16. Увеличение шанса Большого зеркала +'+spent.filter(id=>!info[id]).length*5+'% относительно базы.'
 const svg=el('tree')
 svg.innerHTML=edges.map(([a,b])=>{
  const [x,y]=coords[a],[u,v]=coords[b]
  const cls=spent.includes(a)&&spent.includes(b)?'lit':(a===up&&spent.includes(b)||b===up&&spent.includes(a))?'soon':''
  return '<line class="'+cls+'" x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"/>'
 }).join('')
 el('order').replaceChildren()
 order.forEach((id,i)=>{
  const [x,y]=coords[id],r=id===21420?36:info[id]?29:21
  const [name,,req]=info[id]||small
  const g=document.createElementNS(svg.namespaceURI,'g')
  g.id='n'+id
  g.setAttribute('transform','translate('+x+' '+y+')')
  g.setAttribute('class',i<=budget?'used':id===up?'up':'')
  g.setAttribute('tabindex','0');g.setAttribute('role','button')
  g.setAttribute('aria-label',i+' '+name)
  g.innerHTML='<circle r="34" fill="transparent"/>'+(info[id]?'<circle class="halo" r="'+(r+5)+'"/>':'')+'<circle class="orb" r="'+r+'"/><text y="-1">'+(i||'◆')+'</text>'
  g.onmouseenter=g.onfocus=()=>describe(id)
  g.onmouseleave=g.onblur=()=>describe(pin)
  g.onclick=()=>{
   select(id)
   if(innerWidth<=850 && el('effect').getBoundingClientRect().bottom>innerHeight)
    el('effect').scrollIntoView({block:'end'})
  }
  g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(id)}}
  svg.append(g)
  if(!i)return
  const b=document.createElement('button')
  b.className=i<=budget?'done':id===up?'current':''
  b.innerHTML='<b>'+i+'</b><div>'+name+(req?'<span>'+gate[req]+'</span>':'')+'</div>'
  b.onclick=()=>{draw(i);select(id);svg.scrollIntoView({block:'center'})}
  el('order').append(b)
 })
 select(up||order[31]);sync()
}
el('prev').onclick=()=>draw(budget-1)
el('next').onclick=()=>draw(budget+1)
el('budget').oninput=e=>draw(e.target.value)
draw(budget)
})()
