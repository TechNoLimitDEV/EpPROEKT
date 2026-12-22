const $=s=>document.querySelector(s), icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>',plus='M5 12h14M12 5v14',cube='M12 2 2 7.5v10L12 23l10-5.5v-10zM2 7.5l10 5.6 10-5.6M12 13v10',audioPath='M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',lens='M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6'
const isED=new URLSearchParams(location.search).get('train')?.toLowerCase()==='ed4m'
const series=isED?'ЭД4М':'ЭП2Д'
const [photos,facts,units,spec,book]=isED?edData:epData
document.title=series+' · EpPROEKT — устройство электропоезда'
document.body.classList.toggle('ed',isED)
document.querySelectorAll('.series').forEach(el=>el.textContent=series)
$(isED?'#ed':'#ep').setAttribute('aria-current','page')
$('#epSource').hidden=isED
$('#edSource').hidden=$('#sources').hidden=!isED
if(!isED){
units.push(...[
['Автосцепка СА-3','Соединяет вагоны и передаёт продольные усилия. Замок удерживает корпуса сцепок в зацеплении.'],
['Входные двери','Две створки отходят от кузова и сдвигаются вдоль борта. Датчики контролируют закрытие.'],
['Головные фары','Оптика направляет свет вперёд. Защитное стекло закрывает световой модуль от осадков.'],
['Межвагонный переход','Гибкое ограждение соединяет торцы соседних вагонов, сохраняя проход на поворотах.'],
['Окно салона','Рама удерживает стеклопакет в проёме кузова. Уплотнители защищают салон от воды и шума.']
].map(([name,text])=>({name,text,tag:'Детали'})))

units[5].name='Моторная тележка ЭП2Д'
units[5].text='Реконструкция по фотографии ЭП2Д-0002. Два двигателя передают вращение колёсным парам через редукторы. Пружины подвески смягчают удары от пути.'
units[7].text='Изучите пульт в 3D или сравните его с пятью снимками. Нажмите на метку, чтобы узнать назначение прибора.'

}
const points=isED?[
 [[16,40,7],[9,75,8],[24,64,10],[47,73,5],[54,41,9],[73,26,12],[88,39,0]],
 [[22,27,7],[12,73,8],[32,53,10],[55,78,5],[66,45,9],[83,35,12]],
 [[16,22,7],[24,42,5],[44,46,12],[60,71,9],[78,80,11],[61,32,0]],
 [[83,46,7],[92,73,8],[79,62,10],[60,76,5],[51,44,9],[28,35,12],[8,32,0]]
]:[
 [[22,35,7],[15,75,8],[34,66,10],[55,80,5],[70,48,9],[82,24,3],[90,47,12]],
 [[22,42,7],[14,77,8],[31,66,10],[51,83,5],[68,59,9],[80,42,3],[90,61,12]],
 [[11,68,11],[24,40,3],[30,71,9],[48,56,12],[64,63,5],[79,31,1],[89,17,3]],
 [[80,41,7],[87,78,8],[75,66,10],[59,51,9],[47,73,5],[31,46,12],[22,20,3],[12,37,11]]
]
function readPref(key,fallback=false){try{return JSON.parse(localStorage.getItem('ep-'+key))??fallback}catch{return fallback}}
function savePref(key,value){try{localStorage.setItem('ep-'+key,JSON.stringify(value))}catch{}}
let index=0,z=1,x=0,y=0,muted=readPref('muted'),ctx,start,visible=readPref('pins',true)
const frame=$('#frame'),gal=$('#stage'),dialog=$('#unitDialog')
function zoom(v){
 z=Math.max(1,Math.min(4,v))
 let dx=Math.max(0,(frame.clientWidth*z-gal.clientWidth)/2),dy=Math.max(0,(frame.clientHeight*z-gal.clientHeight)/2)
 x=Math.max(-dx,Math.min(dx,x));y=Math.max(-dy,Math.min(dy,y))
 frame.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+z+')'
 $('#zoom').textContent=Math.round(z*100)+'%'
 frame.style.setProperty('--pinScale',1/z)
 gal.style.touchAction=z>1?'none':'pan-y'
 gal.classList.toggle('zoomed',z>1)
}
new ResizeObserver(()=>zoom(z)).observe(gal)
function show(n,play=true){
 index=(n+photos.length)%photos.length
 $('#photo').src=photos[index].src
 $('#photo').alt=series+' · '+photos[index].title
 $('#title').textContent=photos[index].title
 $('#counter').textContent='0'+(index+1)+' / 04'
 $('#pins').innerHTML=points[index].map(([a,b,i])=>'<button class="pin" aria-label="'+units[i].name+'" style="left:'+a+'%;top:'+b+'%" onclick="openUnit('+i+')">'+icon(plus)+'</button>').join('')
 $('#dots').innerHTML=photos.map((p,i)=>'<button aria-label="'+p.title+'" aria-pressed="'+(i===index)+'" onclick="show('+i+')"><img alt="" src="'+p.src+'"></button>').join('')
 zoom(1)
 if(play&&!muted&&window.AudioContext){ctx??=new AudioContext();let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.connect(g).connect(ctx.destination);o.frequency.setValueAtTime(340,t);o.frequency.exponentialRampToValueAtTime(830,t+.13);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.start();o.stop(t+.17)}
}

function settings(){
 $('#toggle').setAttribute('aria-pressed',String(visible));$('#pins').hidden=!visible
 $('#sound').innerHTML=icon(muted?'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6':audioPath)
 $('#sound').ariaLabel=$('#sound').title=muted?'Включить звук':'Выключить звук'
 $('#sound').setAttribute('aria-pressed',String(!muted))
}
$('#toggle').onclick=()=>{visible=!visible;settings();savePref('pins',visible)}
$('#sound').onclick=()=>{muted=!muted;settings();savePref('muted',muted)}
settings();show(0,false)
gal.onwheel=e=>{if(e.ctrlKey||z>1){e.preventDefault();zoom(z-Math.sign(e.deltaY)*.25)}}
gal.ondblclick=e=>{if(!e.target.closest('button'))zoom(z===1?2:1)}
gal.onpointerdown=e=>{if(!e.target.closest('button')){start=[e.clientX,e.clientY,x,y];gal.setPointerCapture(e.pointerId)}}
gal.onpointermove=e=>{if(start&&z>1){x=start[2]+e.clientX-start[0];y=start[3]+e.clientY-start[1];zoom(z)}}
gal.onpointerup=e=>{if(start&&z===1&&Math.abs(e.clientX-start[0])>48)show(index+Math.sign(start[0]-e.clientX));start=null};gal.onpointercancel=()=>start=null

function expand(){
 let expanded=$('#gallery').classList.toggle('expanded')
 document.body.classList.toggle('expanded',expanded)
 $('#full').ariaLabel=$('#full').title=expanded?'Свернуть галерею':'Развернуть галерею'
 $('#full path').setAttribute('d',expanded?'M4 4l16 16M20 4 4 20':'M4 9V4h5M15 4h5v5M4 15v5h5m6 0h5v-5')
 zoom(1)
}
$('#full').onclick=expand
document.addEventListener('keydown',e=>{
 if(e.target.matches('input')||document.querySelector('dialog[open]'))return
 if(e.key==='Escape'){
  if(!$('#news').hidden)news(false)
  else if(document.body.classList.contains('expanded'))expand()
 }
 if(['ArrowLeft','ArrowRight'].includes(e.key))show(index+(e.key==='ArrowRight'?1:-1))
})
const sketch=$('#sketch')
$('#main3d').onclick=()=>{
 if(!isED||!render)return openUnit(0)
 showSketch()
}
function showSketch(){
 sketch.showModal()
 sketch.querySelector('iframe').src='https://sketchfab.com/models/43c433d5c9df4b6fb6432ded7e4792a2/embed?autostart=1'
}
sketch.onclose=()=>sketch.querySelector('iframe').removeAttribute('src')
$('#local').onclick=()=>{sketch.close();openUnit(0)}
const quick=isED?[[7,'Кабина машиниста','cab-wide.webp'],[13,'Задний блок тумблеров','cab-rear.webp'],[5,'Моторная тележка','truck.webp']]:
 [[7,'Кабина машиниста','cab11.webp'],[5,'Моторная тележка','truck.webp'],[3,'Токоприёмник','pantograph.webp']]
$('#quick').innerHTML=quick.map(([id,name,src])=>'<button class="glass" onclick="openUnit('+id+')"><img class="'+(id===7||id===13?'snapshot':'')+'" src="'+src+'" alt=""><span><small>'+icon(cube)+' 3D</small>'+name+'</span>'+icon('M6 18 18 6M6 6h12v12')+'</button>').join('')
$('#cards').innerHTML=facts.map((f,i)=>'<article><small>'+series+' &nbsp; / &nbsp; '+String(i+1).padStart(2,'0')+'</small><h3>'+f.title+'</h3><p>'+f.text+'</p></article>').join('')
$('#parts').innerHTML=units.map((u,i)=>'<button class="card" onclick="openUnit('+i+')"><small>'+u.tag+'</small><h3>'+u.name+'</h3><p>'+u.text+'</p><span class="more">'+icon(cube)+' &nbsp; Разобрать в 3D ↗</span></button>').join('')
$('dl').innerHTML=spec.map(s=>'<dt>'+s.label+'</dt><dd>'+s.value+'</dd>').join('')
$('#chapters').innerHTML=book.map(c=>'<details><summary><b>'+String(c.number).padStart(2,'0')+'</b>'+c.title+'</summary><p>'+c.summary+'</p><ul>'+c.points.map(p=>'<li>'+p+'</li>').join('')+'</ul></details>').join('')
onscroll=()=>{let a=[...document.querySelectorAll('nav a')],cur=a.filter(l=>$(l.hash).getBoundingClientRect().top<=144).pop();cur??=a[0];a.forEach(l=>l.classList.toggle('active',cur===l))};onscroll()

$('#search').oninput=e=>{
 const q=e.target.value.trim().toLowerCase().replaceAll('ё','е')
 const chapters=Array.from($('#chapters').children)
 for(const el of chapters)el.hidden=!el.textContent.toLowerCase().replaceAll('ё','е').includes(q)
 $('#empty').hidden=chapters.some(el=>!el.hidden)
}
function news(open){
 $('#news').hidden=!open
 $('#bell').setAttribute('aria-expanded',String(open))
 if(open){savePref('seen-ed4m',true);$('#bell').classList.remove('unread')}
}
$('#bell').classList.toggle('unread',!readPref('seen-ed4m'))
$('#bell').onclick=()=>news($('#news').hidden)
$('#dismiss').onclick=()=>{news(false);$('#bell').focus()}
document.addEventListener('click',e=>{if(!e.target.closest('#news,#bell'))news(false)})
let snowing=readPref('snow')
function snow(){
 $('#snow').hidden=$('#garland').hidden=!snowing
 $('#weather').setAttribute('aria-pressed',String(snowing))
 $('#weather').ariaLabel=$('#weather').title=snowing?'Выключить снег':'Включить снег'
}
$('#weather').onclick=()=>{snowing=!snowing;snow();savePref('snow',snowing)}
$('#snow').innerHTML=Array.from({length:72},()=>'<i style="left:'+Math.random()*100+'%;width:'+(2+Math.random()*4)+'px;animation-duration:'+(7+Math.random()*13)+'s;animation-delay:-'+Math.random()*20+'s"></i>').join('')
$('#garland').innerHTML=Array.from({length:36},(_,i)=>'<i style="--d:'+Math.round(Math.abs(Math.sin(i*.48))*10)+'px;animation-delay:-'+(i%5)*.57+'s"></i>').join('')
snow()

$('#gallery').addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||z>1)return
 const bounds=e.currentTarget.getBoundingClientRect()
 e.currentTarget.style.setProperty('--light-x',e.clientX-bounds.left+'px')
 e.currentTarget.style.setProperty('--light-y',e.clientY-bounds.top+'px')
})
