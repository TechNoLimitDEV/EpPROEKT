const $=s=>document.querySelector(s), icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>',plus='M5 12h14M12 5v14',cube='M12 2 2 7.5v10L12 23l10-5.5v-10zM2 7.5l10 5.6 10-5.6M12 13v10',audioPath='M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',lens='M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6'
units.push(...[
['Автосцепка СА-3','Соединяет вагоны и передаёт продольные усилия. Замок удерживает корпуса сцепок в зацеплении.'],
['Входные двери','Две створки отходят от кузова и сдвигаются вдоль борта. Датчики контролируют закрытие.'],
['Головные фары','Оптика направляет свет вперёд. Защитное стекло закрывает световой модуль от осадков.'],
['Межвагонный переход','Гибкое ограждение соединяет торцы соседних вагонов, сохраняя проход на поворотах.'],
['Окно салона','Рама удерживает стеклопакет в проёме кузова. Уплотнители защищают салон от воды и шума.']
].map(([name,text])=>({name,text,tag:'Детали'})))
const points=[[[26,33,7],[15,75,8],[34,66,10],[55,80,5],[69,54,9],[81,24,3],[91,49,2]],[[20,42,7],[14,77,8],[31,66,10],[51,83,4],[64,66,6],[78,42,3],[88,57,1]],[[11,68,11],[24,40,3],[30,71,9],[48,56,12],[64,63,5],[79,31,1],[89,17,3]],[[80,41,7],[87,78,8],[75,66,10],[59,51,9],[47,73,4],[31,46,12],[22,20,3],[12,37,11]]]
let index=0,z=1,x=0,y=0,muted=false,ctx,start,visible=true
const frame=$('#frame'),gal=$('#gallery'),dialog=$('dialog')
function zoom(v){z=Math.max(1,Math.min(4,v));x=Math.max(-frame.clientWidth*(z-1)/2,Math.min(frame.clientWidth*(z-1)/2,x));y=Math.max(-frame.clientHeight*(z-1)/2,Math.min(frame.clientHeight*(z-1)/2,y));frame.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+z+')';$('#zoom').textContent=Math.round(z*100)+'%';frame.querySelectorAll('button').forEach(b=>b.style.transform='translate(-50%,-50%) scale('+1/z+')')}
function show(n,play=true){
index=(n+4)%4;$('#photo').src=[2,3,5,4][index]+'.webp';$('#photo').alt=$('#title').textContent=photos[index].title;$('#counter').textContent='ЭП2Д  /  ФОТО 0'+(index+1)+' ИЗ 04'
$('#pins').innerHTML=points[index].map(([a,b,i])=>'<button class="pin" aria-label="'+units[i].name+'" style="left:'+a+'%;top:'+b+'%" onclick="openUnit('+i+')">'+icon(plus)+'</button>').join('')
$('#dots').innerHTML=photos.map((p,i)=>'<button aria-label="'+p.title+'" class="'+(i===index?'on':'')+'" onclick="show('+i+')"></button>').join('');zoom(1)
if(play&&!muted&&window.AudioContext){ctx??=new AudioContext();let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.connect(g).connect(ctx.destination);o.frequency.setValueAtTime(340,t);o.frequency.exponentialRampToValueAtTime(830,t+.13);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.start();o.stop(t+.17)}
}
$('#tools').innerHTML=[['Назад','M15 5l-7 7 7 7','show(index-1)'],null,['Уменьшить',lens,'zoom(z-.25)'],'zoom',['Увеличить',lens+'M10 7v6','zoom(z+.25)'],['Сбросить масштаб','M3 9V3h6M3 3l7 7M21 15v6h-6m6 0-7-7','zoom(1)'],null,['Вперёд','M9 5l7 7-7 7','show(index+1)']].map(a=>!a?'<i></i>':a==='zoom'?'<span id="zoom"></span>':'<button aria-label="'+a[0]+'" onclick="'+a[2]+'">'+icon(a[1])+'</button>').join('')
function settings(){$('#toggle').innerHTML=icon(cube)+(visible?'Скрыть детали':'Показать детали');$('#pins').hidden=!visible;$('#sound').innerHTML=icon(muted?'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6':audioPath)+(muted?'Без звука':'Звук включён');for(let id of ['toggle','sound'])$('#'+id).ariaLabel=$('#'+id).textContent}
$('#toggle').onclick=()=>{visible=!visible;settings()};$('#sound').onclick=()=>{muted=!muted;settings()};settings();show(0,false)
gal.onwheel=e=>{if(e.ctrlKey||z>1||e.deltaY<0&&scrollY===0){e.preventDefault();zoom(z-Math.sign(e.deltaY)*.25)}}
gal.ondblclick=e=>{if(!e.target.closest('button'))zoom(z===1?2:1)}
gal.onpointerdown=e=>{if(!e.target.closest('button')){start=[e.clientX,e.clientY,x,y];gal.setPointerCapture(e.pointerId)}}
gal.onpointermove=e=>{if(start&&z>1){x=start[2]+e.clientX-start[0];y=start[3]+e.clientY-start[1];zoom(z)}}
gal.onpointerup=e=>{if(start&&z===1&&Math.abs(e.clientX-start[0])>48)show(index+Math.sign(start[0]-e.clientX));start=null};gal.onpointercancel=()=>start=null
document.onkeydown=e=>{if(!dialog.open&&['ArrowLeft','ArrowRight'].includes(e.key))show(index+(e.key==='ArrowRight'?1:-1))}
$('#tips').innerHTML=[[cube,'Нажмите «+», чтобы разобрать узел'],[lens+'M10 7v6','Колесо или двойное нажатие для зума'],['M2 12h20M7 7l-5 5 5 5m10-10 5 5-5 5','Листайте кнопками или свайпом']].map(([d,t])=>'<span>'+icon(d)+t+'</span>').join('')
$('#cards').innerHTML=facts.map((f,i)=>'<article><small>ЭП2Д &nbsp; / &nbsp; '+String(i+1).padStart(2,'0')+'</small><h3>'+f.title+'</h3><p>'+f.text+'</p></article>').join('')
$('#parts').innerHTML=units.map((u,i)=>'<button class="card" onclick="openUnit('+i+')"><small>'+u.tag+'</small><h3>'+u.name+'</h3><p>'+u.text+'</p><span class="more">'+icon(cube)+' &nbsp; Разобрать в 3D ↗</span></button>').join('')
$('dl').innerHTML=spec.map(s=>'<dt>'+s.label+'</dt><dd>'+s.value+'</dd>').join('')
$('#chapters').innerHTML=book.map(c=>'<details><summary><b>'+String(c.number).padStart(2,'0')+'</b>'+c.title+'</summary><p>'+c.summary+'</p><ul>'+c.points.map(p=>'<li>'+p+'</li>').join('')+'</ul></details>').join('')
onscroll=()=>{let a=[...document.querySelectorAll('nav a')],cur=a.filter(l=>$(l.hash).getBoundingClientRect().top<=115).pop();a.forEach(l=>l.classList.toggle('active',cur===l))};onscroll()
units[5].name='Моторная тележка ЭП2Д'
units[5].text='Реконструкция по фотографии ЭП2Д-0002. Два двигателя передают вращение колёсным парам через редукторы. Пружины подвески смягчают удары от пути.'
units[7].text='Изучите пульт в 3D или сравните его с пятью снимками. Нажмите на метку, чтобы узнать назначение прибора.'
$('#parts').children[5].querySelector('h3').textContent=units[5].name
for(let n of [5,7])$('#parts').children[n].querySelector('p').textContent=units[n].text
show(0,false)
let snowing=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{snowing=JSON.parse(localStorage.getItem('ep-snow'))??snowing}catch{}
function snow(){ $('#snow').hidden=!snowing;$('#weather').setAttribute('aria-pressed',String(snowing));$('#weather').title=snowing?'Выключить снег':'Включить снег';$('#weather').textContent='❄ Снег '+(snowing?'вкл.':'выкл.')}
$('#weather').onclick=()=>{snowing=!snowing;snow();try{localStorage.setItem('ep-snow',JSON.stringify(snowing))}catch{}}
$('#snow').innerHTML=Array.from({length:72},()=>'<i style="left:'+Math.random()*100+'%;width:'+(2+Math.random()*4)+'px;animation-duration:'+(7+Math.random()*13)+'s;animation-delay:-'+Math.random()*20+'s"></i>').join('')
$('#garland').innerHTML=Array.from({length:36},(_,i)=>'<i style="--d:'+Math.round(Math.abs(Math.sin(i*.48))*10)+'px;animation-delay:-'+(i%5)*.57+'s"></i>').join('')
snow()
