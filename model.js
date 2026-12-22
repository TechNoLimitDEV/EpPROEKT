const T=THREE,view=$('#scene'),world=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.01,100),root=new T.Group()
world.add(root,new T.HemisphereLight(0xffffff,0x8794a2,2))
let back=new T.DirectionalLight(0xc9dfff,1.4);back.position.set(-5,3,-4);world.add(back);let sun=new T.DirectionalLight(0xfff9ed,2.1);sun.position.set(4,8,6);world.add(sun)
camera.position.z=30
let render,canvas,groups=[],active,drag,dirty=true,span
canvas=document.createElement('canvas')
try{
 const options={antialias:true,alpha:true}
 const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options)
 if(context)render=new T.WebGLRenderer({canvas,context,...options})
}catch{canvas=document.createElement('canvas')}
view.append(canvas)
canvas.setAttribute('aria-label','Разборная модель узла')
const steel=0x8493a3,black=0x27323f,red=0xe34521,white=0xe1e6eb,gold=0xffad17,glass=0x416582
function part(name,x,y,z){active=new T.Group();active.name=name;active.delta=new T.Vector3(x,y,z);active.amount=0;active.out=false;root.add(active);groups.push(active)}
function mesh(geo,c,x,y,z){let obj=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.48,metalness:.18}));obj.position.set(x,y,z);active.add(obj);return obj}
function box(x,y,z,w,h,d,c){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z)}
function cyl(x,y,z,r,h,c,axis='z'){let m=mesh(new T.CylinderGeometry(r,r,h,32),c,x,y,z);if(axis==='z')m.rotation.x=Math.PI/2;if(axis==='x')m.rotation.z=Math.PI/2;return m}
function rim(x,y,z,w,h,d,c,t=.13){for(let s of [-1,1]){box(x,y+s*(h-t)/2,z,w,t,d,c);box(x+s*(w-t)/2,y,z,t,h-2*t,d,c)}}
function bogie(x,y){for(let s of [-1,1]){cyl(x+s*.62,y,0,.1,1.95,steel);for(let z of [-.8,.8]){cyl(x+s*.62,y,z,.39,.2,black);cyl(x+s*.62,y,z,.24,.25,steel)}}box(x,y+.27,0,2,.22,1.44,black)}
function make(i){
if(i<3){
part('Крыша',0,1.65,0);box(0,1,0,7.5,.22,2,steel);box(.6,1.18,0,2,.18,1.5,black)
part('Кузов',0,.52,1.6);box(0,0,0,7.5,1.86,2,white)
for(let s of [-1,1]){box(0,-.52,s*1.01,7.5,.13,.04,gold);for(let j=-4;j<=4;j++)box(j*.77,.25,s*1.01,.57,.79,.05,glass)}
if(i===0){part('Лобовая маска',-1.6,.3,0);box(-3.85,0,0,.24,1.88,2,red);box(-3.99,.33,0,.1,.91,1.7,black)}
part('Рама',0,-.28,0);box(0,-1,0,7.65,.21,2.05,black)
part('Передняя тележка',-1,-1.3,0);bogie(-2.44,-1.55)
part('Задняя тележка',1,-1.3,0);bogie(2.44,-1.55)
part(i===2?'Вспомогательное оборудование':'Электрооборудование',0,-1,2);box(0,-1.46,0,2.42,.6,1.7,steel)
}else if(i===3){
part('Основание',0,-1.35,0);box(0,-1.55,0,3.8,.18,2.4,black)
part('Изоляторы',0,-.65,0);for(let x of [-1.4,1.4])for(let z of [-.9,.9])for(let k=0;k<4;k++)cyl(x,-1.4+k*.13,z,k%2?.13:.2,.13,steel,'y')
for(let s of [-1,1]){part(s===1?'Верхняя рама':'Нижняя рама',s*.7,s===1?.93:-.08,0);for(let z of [-.83,.83])box(0,.35+s*.7,z,3.49,.12,.12,red).rotation.z=s*.418;cyl(-1.59,.35,0,.12,1.95,black)}
part('Контактный полоз',0,1.8,0);for(let s of [-1,1])box(1.59+s*.2,1.82,0,.13,.13,3.8,black);box(1.59,1.71,0,.64,.12,2,steel)
}else if(i===4){
part('Вал',-2.6,0,0);cyl(0,0,0,.2,4.8,steel,'x')
part('Якорь',-1.65,1.5,0);cyl(0,0,0,.78,2.4,0xbe6327,'x')
for(let j=0;j<20;j++)box(0,.78*Math.sin(j*.314),.78*Math.cos(j*.314),2.3,.07,.07,gold)
part('Остов',.2,-1.5,0);cyl(0,0,0,1.21,2.55,black,'x');for(let j=-5;j<=5;j++)cyl(j*.2,0,0,1.27,.06,steel,'x')
part('Коллектор',2,1.3,0);cyl(1.56,0,0,.65,.56,0xc77844,'x')
for(let s of [-1,1]){part('Подшипниковый щит '+(s<0?1:2),s*2.7,-.6,0);cyl(s*1.93,0,0,1.12,.16,steel,'x');cyl(s*2.05,0,0,.46,.24,black,'x')}
}else if(i===5){truck()
}else if(i===6){
part('Компрессор',-1.35,1,0);box(-1.9,0,0,1.6,1.3,1.7,steel);for(let j=0;j<7;j++)box(-1.9,.2*j,0,1.28,.09,1.36,black)
part('Воздухопровод',0,1.8,0);cyl(.24,.28,0,.09,2.73,gold,'x')
part('Резервуар',1.45,.8,0);cyl(1.5,.25,0,.77,2.15,steel)
part('Тормозной цилиндр',.5,-1.25,0);cyl(.45,-1,0,.41,2,black,'x')
part('Шток',-1.5,-1,0);cyl(-1,-1,0,.15,1.8,steel,'x')
}else if(i===7){cabin()
}else if(i===8){
part('Поглощающий аппарат',-1.5,0,0);for(let j=0;j<8;j++)box(-2.4+j*.17,0,0,.12,1.32,1.25,black)
part('Хвостовик',0,-1.35,0);box(0,0,0,2.6,.78,.8,steel)
part('Корпус сцепки',1.3,0,0);box(1.48,0,0,.66,1.52,2.1,black);box(2.12,0,-.78,1.3,1.52,.55,black);box(2,0,.86,.75,1.52,.42,black)
part('Замок',.5,1.92,.5);box(2,0,0,.5,1.25,.58,gold)
}else if(i===9){
part('Направляющая',0,1.15,0);box(0,2,0,3.8,.16,.3,black)
for(let s of [-1,1]){part(s<0?'Левая створка':'Правая створка',s*1.3,0,0);box(s*.8,0,0,1.58,3.8,.19,steel);box(s*.8,-.4,0,1.58,.22,.21,gold);part('Стекло '+(s<0?'слева':'справа'),s*1.4,.62,1.9);box(s*.8,.85,.12,.76,1.54,.08,glass)}
part('Порог',0,-.8,0);box(0,-2,0,3.42,.14,.76,black)
}else if(i===10){
part('Корпус',0,0,-2);box(0,0,-.6,4.9,2,1.2,black)
for(let x of [-1.45,0,1.45]){part('Световой модуль '+(groups.length),x*.5,x===0?.85:-.7,.78);cyl(x,0,0,.65,.34,steel);cyl(x,0,.21,.46,.12,0xffe6a1)}
part('Защитное стекло',0,1,2.75);box(0,0,.33,4.7,1.78,.08,glass);active.children[0].material.transparent=true;active.children[0].material.opacity=.34
}else if(i===11){
for(let s of [-1,1]){part('Торцевая рама '+(s<0?1:2),0,0,s*1.6);rim(0,0,s,2.6,4,.15,steel)}
part('Гибкое ограждение',0,.65,0);for(let j=-4;j<=4;j++)rim(0,0,j*.21,2.6,4,.17,black,.23)
part('Переходная площадка',0,-1,0);box(0,-1.81,0,2.24,.15,2.3,steel)
}else{
part('Рама',0,0,-2.5);rim(0,0,-.18,4,2.8,.35,steel,.24)
part('Уплотнитель',0,.5,-.75);rim(0,0,0,3.65,2.45,.2,black)
for(let s of [-1,1]){part(s<0?'Внутреннее стекло':'Наружное стекло',0,0,s<0?.85:2.55);box(0,0,s*.08,3.47,2.29,.08,glass)}
}}
function refresh(){
$('#list').innerHTML=guided()?groups.map((g,i)=>'<div class="cabRow"><button onclick="choose('+i+')">'+g.name+'</button><button aria-label="'+(g.out?'Вернуть ':'Снять ')+g.name+'" onclick="flip('+i+')">'+(g.out?'Вернуть':'Снять')+'</button></div>').join(''):groups.map((g,i)=>'<button onclick="flip('+i+')">'+g.name+'<b>'+(g.out?'Вернуть':'Снять')+'</b></button>').join('')
$('#all').textContent=groups.every(g=>g.out)?'Собрать всё':'Разобрать всё';dirty=true
}
function flip(i){$('#reference').hidden=true;$('#original').textContent='Фото';if(guided()&&magnify>1.8)home();groups[i].out=!groups[i].out;refresh()}
$('#all').onclick=()=>{$('#reference').hidden=true;$('#original').textContent='Фото';let state=groups.some(g=>!g.out);if(guided())home();groups.forEach(g=>g.out=state);refresh()}

let current=0,magnify=1,loop=0,base,spread=0,idleTimer
function size(){
let w=view.clientWidth,h=view.clientHeight;if(!w||!h||!span)return
let r=w/h,fit=isED&&current===0?Math.max(.58,1/r):isED&&current===7?Math.max(.805,.87/r):Math.max(1,1/r)
let k=span/2*fit/magnify
Object.assign(camera,{left:-k*r,right:k*r,top:k,bottom:-k});camera.updateProjectionMatrix();dirty=true
}
function resolution(big){
let r=view.clientWidth/view.clientHeight,L=big?2048:(guided()?600:780),w=Math.round(L*Math.min(r,1)),h=Math.round(L*Math.min(1,1/r))
if(canvas.width!==w||canvas.height!==h){if(render)render.setSize(w,h,false);else{canvas.width=w;canvas.height=h}}
}
new ResizeObserver(size).observe(view)
function home(){
$('#reference').hidden=true;$('#original').textContent='Фото';
root.rotation.set(guided()?.29:.285,guided()?.24:current<3?.69:-.42,0,'YXZ');magnify=1;root.position.set(0,0,0);if(isED&&current===0)root.rotation.set(.329,.673,0,'XYZ');size()
}
function openUnit(i,after){
 if(isED&&!trainAsset&&(i===0||i===7&&!cabAsset)){
  const wait=$('#wait431')
  $('#waitTitle').textContent=i===7?'Загружаем кабину ЭД4М-0431…':'Загружаем ЭД4М-0431…'
  $('#retry431').hidden=true
  if(!wait.open)wait.showModal()
  $('#retry431').onclick=()=>openUnit(i,after)
  return fetch431(i===7).then(()=>{
   if(wait.open){wait.close();openUnit(i,after)}
  },error=>{
   console.error(error)
   $('#waitTitle').textContent='Не удалось загрузить ЭД4М-0431. Проверьте подключение к сети.'
   $('#retry431').hidden=false
  })
 }
current=i;clearTimeout(idleTimer);cancelAnimationFrame(loop)
root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});root.clear();groups=[]
if(isED&&i===0)placeAsset(false)
else if(isED&&i<3)edCar(i)
else if(isED&&i===7)edDesk()
else if(i===13)edRear()
else{make(i);refine(i)}
base=[10.4,9.7,9.7,6.6,6.6,9,6.95,8.35,7.3,5.6,6.2,5.6,5.6,5.8][i]
if(isED&&i<3)base=i===0?10.45:11.6
span=base;spread=0
$('#enterCab').hidden=!isED||![0,7].includes(i)
$('#enterCab').textContent=i===0?'В кабину машиниста →':'← К вагону ЭД4М-0431'
$('#enterCab').onclick=()=>openUnit(i===0?7:0)
$('#unit').textContent=units[i].name;$('#desc').textContent=units[i].text
$('#number').textContent=series+' · 3D · Деталей: '+groups.length
$('#panel').hidden=!guided();$('#original').hidden=!(guided()||i===5&&!isED);$('#reference').hidden=true
$('#original').textContent='Фото';if(i===5&&!isED)$('#reference img').src='bogie.jpg'
$('#credit').hidden=i!==5
if(!dialog.open)dialog.showModal();guideStart();dialog.scrollTop=0;$('aside').scrollTop=0;home();if(guided()){dashboard();$('#marks').setAttribute('aria-pressed','true')}refresh();loop=requestAnimationFrame(draw);after?.()
}
$('#original').onclick=()=>{let el=$('#reference');el.hidden=!el.hidden;$('#original').textContent=el.hidden?'Фото':'В 3D';placeMarks()}
function scaleModel(dir){if(!$('#reference').hidden){$('#reference').hidden=true;$('#original').textContent='Фото'}magnify=Math.min(isED?6:4,Math.max(.5,magnify*dir));size()}
canvas.onwheel=e=>{e.preventDefault();scaleModel(e.deltaY<0?1.12:1/1.12)}
$('#export').onclick=()=>{
if(!$('#reference').hidden){$('#reference').hidden=true;$('#original').textContent='Фото';placeMarks()}
resolution(true);let pic=document.createElement('canvas');pic.width=pic.height=2048
let c=pic.getContext('2d');c.fillStyle='#e3eaf0';c.fillRect(0,0,2048,2048)
if(render)render.render(world,camera);else software()
c.drawImage(canvas,(2048-canvas.width)/2,(2048-canvas.height)/2)
let a=document.createElement('a');a.download='EpPROEKT-'+units[current].name+'.png';a.href=pic.toDataURL();a.click()
}
$('#close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,root.rotation.x,root.rotation.y];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){if(e.shiftKey||e.buttons===2){root.position.x+=e.movementX*(camera.right-camera.left)/canvas.clientWidth;root.position.y-=e.movementY*(camera.top-camera.bottom)/canvas.clientHeight;dirty=true;return}root.rotation.x=drag[2]+(e.clientY-drag[1])*.012;root.rotation.y=drag[3]+(e.clientX-drag[0])*.012;dirty=true}}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
let ray=new T.Raycaster();ray.setFromCamera({x:e.offsetX/canvas.clientWidth*2-1,y:1-e.offsetY/canvas.clientHeight*2},camera)
let hit=ray.intersectObjects(groups,true)[0];if(hit){let i=groups.indexOf(hit.object.parent);if(i>=0){if(guided())choose(i);else flip(i)}}
}drag=null}

function paint(full){resolution(full);if(render)render.render(world,camera);else software();placeMarks()}
function draw(){
if(!dialog.open)return
if(dirty){
dirty=false;let max=0
for(let g of groups){let diff=Number(g.out)-g.amount;if(Math.abs(diff)>.004){g.amount+=diff*.26;dirty=true}else g.amount=Number(g.out);g.position.copy(g.delta).multiplyScalar(g.amount);max=Math.max(max,g.amount)}
span=base+max*(current===5?4.65:guided()?4.8:3.88)
let next=dirty;size();dirty=next
clearTimeout(idleTimer)
if(render)paint(true);else{paint(false);idleTimer=setTimeout(()=>{if(dialog.open)paint(true)},160)}
}
loop=requestAnimationFrame(draw)}

canvas.oncontextmenu=e=>e.preventDefault()
function driverView(){
 dashboard()
 root.rotation.set(.54,.096,0,'XYZ')
 root.position.copy(new T.Vector3(1.37,.23,.381).applyQuaternion(root.quaternion)).negate()
 magnify=Math.min(2.84,2.14*Math.max(1,view.clientWidth/view.clientHeight))
 size()
}
function dashboard(){
$('#reference').hidden=true;$('#original').textContent='Фото';if(current===13){
 root.rotation.set(0,0,0);magnify=1;root.position.set(0,0,0)
}else if(isED){
 root.rotation.set(.49,-.16,0,'XYZ');magnify=1.06;root.position.set(.13,.44,0)
}else{
 root.rotation.set(.407,-.27,-.036,'XYZ');magnify=1.52;root.position.set(0,-.045,0)
}
size()
}

for(const code of isED?['-rear']:['11','12','13','14'])loadCabTexture(code)


// Direct links also work on the GitHub Pages project subpath.
if(isED){
 const target=params.get('view')
 if(target==='train')openUnit(0)
 if(target==='cab')openUnit(7,driverView)
 if(target==='rear')openUnit(13)
}
