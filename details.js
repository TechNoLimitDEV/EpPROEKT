const graphite=0x32383e,iron=0x596068,edge=0xa9b1b8,chrome=0xc6cdd1,rubber=0x181b21,blue=0x10549a,side=[-1,1]
function line3(pts,r,c,steps=12){let p=pts.map(a=>new T.Vector3(...a));return mesh(new T.TubeGeometry(p.length===2?new T.LineCurve3(...p):new T.CatmullRomCurve3(p),steps,r,8,false),c,0,0,0)}
function rod(a,b,r,c){return line3([a,b],r,c,1)}
function ring(x,y,z,r,d,c,ax='z'){let m=mesh(new T.TorusGeometry(r,d,8,36),c,x,y,z);if(ax==='y')m.rotation.x=Math.PI/2;if(ax==='x')m.rotation.y=Math.PI/2;return m}
function plate(x,y,z,w,h,d,r,c){r=Math.min(r,w*.49,h*.49);let f=new T.Shape(),a=w/2-r,b=h/2-r;f.moveTo(-a,-h/2);f.lineTo(a,-h/2);f.absarc(a,-b,r,-Math.PI/2,0);f.absarc(a,b,r,0,Math.PI/2);f.absarc(-a,b,r,Math.PI/2,Math.PI);f.absarc(-a,-b,r,Math.PI,1.5*Math.PI);f.closePath();let e=Math.min(d*.15,r*.2);return mesh(new T.ExtrudeGeometry(f,{depth:d-2*e,bevelSegments:2,steps:1,bevelSize:e,bevelThickness:e,curveSegments:3}),c,x,y,z-d/2+e)}
function bolt(x,y,z,r=.037,c=edge){let m=mesh(new T.CylinderGeometry(r,r,.04,6),c,x,y,z);m.rotation.x=Math.PI/2}
function bolts(x,y,z,r,n=6,s=.035){for(let j=0;j<n;j++){let t=j*2*Math.PI/n;bolt(x+r*Math.cos(t),y+r*Math.sin(t),z,s)}}
function spring(x,y,z,r,h,n){let pts=[];for(let j=0;j<=n*14;j++){let t=j*Math.PI/7;pts.push([x+r*Math.cos(t),y+h*j/(n*14),z+r*Math.sin(t)])}line3(pts,r*.177,graphite,n*20);for(let a of [y,y+h])cyl(x,a,z,r*1.23,.076,iron,'y')}
function wheel(x,z,s){
let pts=[[.12,-.17],[.24,-.17],[.26,-.1],[.49,-.045],[.55,-.075],[.58,-.16],[.73,-.16],[.74,.116],[.79,.15],[.79,.19],[.6,.19],[.54,.1],[.26,.08],[.23,.19],[.12,.19],[.12,-.17]]
let m=mesh(new T.LatheGeometry(pts.map(([u,v])=>new T.Vector2(u,v)),56),graphite,x,-.32,z);m.rotation.x=-s*Math.PI/2
cyl(x,-.32,z,.742,.266,edge);cyl(x,-.32,z+s*.14,.595,.03,graphite);cyl(x,-.32,z+s*.16,.28,.05,iron);ring(x,-.32,z+s*.155,.57,.018,black);ring(x,-.32,z+s*.18,.24,.02,steel)
}
function truck(){
part('Сварная рама',0,1.9,0)
for(let s of side){
let z=s*1.49
plate(0,.51,z,6.36,.41,.38,.09,iron)
for(let h of [.31,.72])box(0,h,z,6.4,.046,.46,steel)
for(let x of [-2.7,-1.7,-.9,.9,1.7,2.7])box(x,.51,z+s*.2,.04,.39,.066,iron)
plate(0,.5,z+s*.2,.45,.14,.026,.02,edge);for(let j=0;j<3;j++)box(0,.46+.035*j,z+s*.217,.31,.009,.012,graphite)
for(let x of [-.62,.62])box(x,.41,0,.32,.44,2.96,graphite)
box(s*3,.44,0,.22,.35,2.96,iron)
}
let k=0
for(let d of side){
let x=d*2.15
part('Ось '+(d<0?1:2),d*1.52,-1.3,0);cyl(x,-.32,0,.16,3.54,steel);for(let s of side)cyl(x,-.32,s*.82,.192,.33,iron)
for(let s of side){
let z=s*1.56;k++
part('Колесо '+k,d*.83,-1.58,s*.86);wheel(x,s*1.08,s)
part('Букса '+k,d*1.42,-.22,s*1.52)
cyl(x,-.32,z,.31,.56,iron);cyl(x,-.32,z+s*.29,.289,.058,steel);plate(x,-.32,z+s*.34,.41,.46,.085,.064,iron);plate(x,-.32,z+s*.394,.26,.33,.046,.03,steel)
bolts(x,-.32,z+s*.371,.251,8,.029)
box(x,-.32,z,1.35,.17,.38,iron)
part('Буксовые пружины '+k,d*.8,.92,s*1.25)
for(let a of side){let u=x+a*.48;spring(u,-.24,z,.19,.52,4);cyl(u,.04,z,.061,.55,steel,'y');box(u,-.345,z,.42,.09,.43,steel)}
part('Колодка и подвеска '+k,d*2.16,.22,s*.4)
let u=x+d*.84
plate(u,-.27,s*1.08,.16,.68,.26,.07,0x413b35).rotation.z=-d*.1
rod([u,.59,s*1.11],[u,-.39,s*1.22],.067,iron);cyl(u,.46,s*1.56,.128,.51,graphite);bolt(u,.46,s*1.83,.07)
}
part('Тяговый двигатель '+(d<0?1:2),d*.2,-1.65,d*.85)
let u=d*1.27
cyl(u,-.17,0,.48,1.44,iron);for(let j=0;j<16;j++){let a=j*Math.PI/8;box(u+.48*Math.cos(a),-.17+.48*Math.sin(a),0,.05,.058,1.13,graphite)}
for(let s of side){cyl(u,-.17,s*.69,.51,.084,steel);bolts(u,-.17,s*.74,.409)}
part('Редуктор '+(d<0?1:2),d*1.05,-1.67,-d*.61)
plate(d*1.76,-.28,-d*.73,1.36,.77,.39,.31,graphite);cyl(x,-.32,-d*.73,.43,.45,iron);bolts(x,-.32,-d*.96,.34,8)
}
part('Надрессорный брус и пятник',0,2.55,0)
plate(0,.68,0,.85,.39,3.23,.065,steel);cyl(0,.91,0,.61,.12,iron,'y');cyl(0,.997,0,.38,.1,graphite,'y');ring(0,1.04,0,.295,.042,steel,'y')
for(let s of side){
let z=s*1.6,suf=s===1?' · справа':' · слева'
part('Люлька'+suf,0,-1.8,s*1.43)
plate(0,-.8,z,1.54,.19,.61,.08,iron);for(let a of side){let x=a*.77;box(x,-.27,z,.096,1.14,.18,steel);for(let y of [-.74,.2]){cyl(x,y,z,.114,.36,iron);bolt(x,y,z+s*.192,.06)}}
part('Центральные пружины'+suf,0,-.55,s*2.46)
for(let a of side){spring(a*.32,-.65,z,.25,.89,5);spring(a*.32,-.65,z,.14,.89,6)}
part('Гидрогаситель'+suf,.4,.85,s*2.57)
rod([0,-.56,s*1.93],[.17,.54,s*1.93],.056,chrome);rod([.08,-.05,s*1.93],[.17,.46,s*1.93],.098,steel)
for(let a of side){let x=a*.79;part('Продольная тяга '+(a<0?'1':'2')+suf,a*.94,-.65,s*2.28)
cyl(x,-.27,s*2.02,.054,1.26,steel,'x');for(let j of side){let u=x+j*.62;for(let r of [-.11,0,.11])cyl(u+r,-.27,s*2.02,r?.13:.16,.087,r?steel:graphite,'x');bolt(u,-.27,s*2.18,.061)}}
part('Тормозной цилиндр'+suf,-s*1.5,-1.1,s*1.45)
let x=-s*3.23
cyl(x,-.16,z,.29,.46,iron,'x');for(let r of side){cyl(x+r*.204,-.16,z,.31,.052,steel,'x');ring(x+r*.17,-.16,z,.29,.02,rubber,'x')}
cyl(x+s*.36,-.16,z,.09,.49,chrome,'x')
rod([x+s*.55,-.24,z],[x+s*.55,.53,z],.086,steel)
part('Шланги и кабели'+suf,0,1.16,s*2.4)
for(let d of side)line3([[d*2.19,-.31,s*1.98],[d*1.47,-.37,s*2],[d*1.57,.48,s*1.97],[d*1.29,.79,s*1.6],[d*.63,.8,s*1.3]],.033,rubber,30)
}
}
function cabin(){
part('Пол и обшивка',0,-2.61,0)
plate(0,-2.28,.6,6.52,.133,4.23,.061,graphite)
for(let j=0;j<24;j++)box(0,-2.202,-.79+j*.14,6.21,.021,.025,iron)
for(let s of side){plate(s*3.19,-1.07,0,.18,2.38,2.712,.082,steel);box(s*3.18,-.07,0,.154,.194,2.71,iron)}
part('Верхняя панель',0,2.1,-.8)
plate(0,2.61,-.77,6.58,.211,2.3,.085,0xc0c9d2)
for(let s of side){cyl(s*2.35,2.469,-.39,.181,.116,black,'y');cyl(s*2.35,2.403,-.39,.13,.033,chrome,'y')}

let shell=0xb9c4ca,panel=0x252c34,off=0x101d28
part('Панорамное стекло',0,1.45,-1.7)
plate(0,1.31,-1.56,6.52,2.52,.146,.26,rubber).rotation.x=-.19
plate(0,1.34,-1.46,6.25,2.25,.075,.22,0xacc4d0).rotation.x=-.19
veneer(0,1.35,-1.407,6.097,2.09,'14',[3,1,993,1,789,299,5,333],1.04).rotation.x=-.19
for(let s of side){
rod([s*.32,.24,-1.14],[s*1.73,.65,-1.21],.021,rubber);rod([s*.78,.58,-1.2],[s*2.39,.58,-1.2],.03,rubber)
part('Боковое окно '+(s<0?'слева':'справа'),s*1.9,.35,0)
plate(s*3.23,1.27,-.24,2.68,2.63,.18,.27,shell).rotation.y=Math.PI/2
plate(s*3.12,1.31,-.24,2.32,2.2,.09,.19,rubber).rotation.y=Math.PI/2
plate(s*3.06,1.31,-.24,2.14,2.03,.04,.16,0x8ca6b7).rotation.y=Math.PI/2
veneer(s*3.032,1.31,-.24,2.101,1.99,'12',[1285,163,1533,155,1533,500,1241,462],.93).rotation.y=-s*Math.PI/2
box(s*3.02,1.31,.27,.055,2.1,.07,rubber)
plate(s*3.02,1,-.57,.56,.97,.09,.12,black).rotation.y=Math.PI/2
plate(s*2.96,1,-.57,.49,.87,.045,.09,steel).rotation.y=Math.PI/2
rod([s*3,.27,-1.25],[s*2.12,2.5,-1.66],.167,shell)
part('Солнцезащитная штора '+(s<0?'1':'2'),s*.5,2.35,.2)
cyl(s*1.36,2.44,-1.35,.095,2.65,iron,'x')
let h=s<0?.98:.56
box(s*1.36,2.42-h/2,-1.31,2.54,h,.044,0x55595e);cyl(s*1.36,2.4-h,-1.29,.033,2.58,black,'x');ring(s*1.36,2.34-h,-1.28,.051,.016,black)
}
part('Тумбы пульта',0,-2,-1)
for(let s of side){plate(s*2.46,-1.48,-.17,1.41,1.57,2.2,.1,iron);plate(s*2.46,-1.47,.95,1.21,1.29,.038,.06,steel);box(s*2.46,-1.04,.99,.31,.05,.083,black);for(let n=0;n<8;n++)box(s*2.46,-1.55-.05*n,.991,.77,.022,.021,graphite)}
plate(0,-1.48,-1.14,4.22,1.54,.21,.08,graphite)
part('Столешница',0,-1.2,.89)
let shape=new T.Shape();shape.moveTo(-3.23,1.4);shape.lineTo(3.23,1.4);shape.lineTo(3.23,-1.31);shape.bezierCurveTo(1.7,-1.38,1.96,-.48,1.13,-.48);shape.lineTo(-1.13,-.48);shape.bezierCurveTo(-1.96,-.48,-1.7,-1.38,-3.23,-1.31);shape.closePath()
mesh(new T.ExtrudeGeometry(shape,{depth:.15,bevelSize:.062,bevelThickness:.063,bevelSegments:5}),shell,0,-.87,0).rotation.x=-Math.PI/2
ring(-2.6,-.64,.94,.228,.039,steel,'y');cyl(-2.6,-.65,.94,.21,.03,black,'y')
consoleCab();cabAccents()
part('Кресло машиниста',1.8,-1.25,1.48)
cyl(.46,-2.16,1.8,.51,.074,black,'y');cyl(.46,-1.88,1.8,.151,.57,steel,'y')
plate(.46,-1.53,1.8,1.36,.32,1.2,.149,blue);plate(.46,-.91,2.36,1.32,1.52,.31,.147,blue).rotation.x=.12
plate(.46,-.88,2.53,1.17,1.37,.13,.06,graphite).rotation.x=.12
for(let s of side){plate(.46+s*.6,-1.37,1.82,.23,.27,1.14,.106,blue);plate(.46+s*.735,-.965,1.89,.16,.13,.81,.062,black);box(.46+s*.735,-1.25,2.15,.074,.53,.1,iron)}
}
function refine(i){
let p=j=>active=groups[j]
if(i<3){
p(0);for(let x of [-2.4,.6,2.4]){plate(x,1.21,0,1.31,.23,1.52,.08,steel);for(let j=0;j<14;j++)box(x-.52+j*.08,1.332,0,.041,.013,1.26,graphite)}
p(1);for(let s of side){
for(let j=-4;j<=4;j++){let x=j*.77;plate(x,.24,s*1.044,.634,.854,.04,.067,rubber);plate(x,.24,s*1.071,.55,.758,.022,.051,0x243849);box(x,.426,s*1.088,.553,.027,.02,steel)}
box(0,-.766,s*1.033,7.5,.293,.051,iron)}
for(let x of [-2.31,2.31]){part('Тамбур '+(x<0?1:2),x*.5,.1,x<0?2.5:-2.5);for(let s of side)for(let a of side){plate(x+a*.184,-.03,s*1.115,.36,1.78,.063,.024,steel);plate(x+a*.184,.27,s*1.156,.22,.85,.047,.063,rubber);box(x+a*.184,-.516,s*1.156,.36,.105,.05,gold)}}
if(!i){p(2);active.clear();nose()}
for(let g of groups){for(let m of g.children){if(g===groups[2]&&!i||g.name==="Сцепное устройство"||g.name==="Путеочиститель"){m.position.x=-3.75+(m.position.x+3.75)*.735}m.position.y*=.735;m.position.z*=.735;m.scale.multiplyScalar(.735);if(m.geometry.type==='BoxGeometry'&&m.geometry.parameters.width>m.geometry.parameters.height)m.scale.x=1;else if(m.geometry.type==='ExtrudeGeometry'&&g!==groups[2]&&g!==groups[0]&&g.name!=='Передняя тележка'&&g.name!=='Задняя тележка')m.scale.x=1}}
for(let s of side){part('Торцевое оборудование '+(s<0?'1':'2'),s*1.7,-.42,1.1*s);let x=s*3.79;if(i||s>0){for(let j=0;j<6;j++){for(let a of side){box(x+s*j*.05,0,a*.48,.04,1.33,.092,graphite);box(x+s*j*.05,a*.62,0,.04,.09,.96,black)}};plate(x,-.01,0,.84,1.24,.15,.046,steel).rotation.y=Math.PI/2;box(x+s*.11,.17,0,.04,.5,.38,glass)}for(let j=0;j<9;j++)box(s*(1.15+j*.068),.612,.745,.03,.146,.025,black)}
for(let g of groups.filter(g=>g.name.includes('тележка'))){active=g;let x=g.name.startsWith('П')?-2.44:2.44;for(let s of side){plate(x,-.985,s*.69,1.97,.153,.143,.044,iron);for(let a of side){spring(x+a*.175,-1.27,s*.706,.094,.217,4);cyl(x+a*.62,-1.14,s*.734,.108,.122,iron);bolts(x+a*.62,-1.14,s*.8,.11,5,.018)}}}
}else if(i===3){
p(0);for(let s of side)for(let a of side){box(s*1.4,-1.409,a*.9,.52,.139,.46,steel);cyl(s*1.4,-1.26,a*.9,.09,.57,black,'y')}
for(let j of [2,3]){p(j);for(let s of side){cyl(-1.59,.35,s*.98,.176,.118,steel);bolt(-1.59,.35,s*1.05,.08);rod([1.59,j===2?-1.05:1.75,s*.82],[-1.59,.35,-s*.82],.036,red)}}
p(4);for(let s of side)line3([[1.59,1.76,s*1.49],[1.59,1.71,s*1.97],[1.59,1.39,s*2.35]],.059,steel)
part('Подъёмный механизм',-1.42,.22,1.8);cyl(-.78,-1.26,0,.19,1.35,iron,'x');cyl(.32,-1.26,0,.062,.92,chrome,'x');rod([.79,-1.26,0],[.57,-.61,0],.061,red)
}else if(i===4){
p(2);plate(0,.92,.89,1.14,.65,.59,.071,iron);for(let s of side)for(let a of side)bolt(s*.46,.92+a*.21,1.2,.049)
for(let j=0;j<28;j++){let a=j*.2244; p(3);box(1.56,.65*Math.cos(a),.65*Math.sin(a),.52,.019,.019,rubber);p(2);box(0,1.28*Math.cos(a),1.28*Math.sin(a),2.32,.035,.057,iron).rotation.x=a}
for(let s of side){p(s<0?4:5);ring(s*2.032,0,0,.88,.056,chrome,'x');for(let j=0;j<12;j++){let a=j*.5236;cyl(s*2.036,.991*Math.cos(a),.991*Math.sin(a),.059,.12,graphite,'x')}}
part('Крыльчатка охлаждения',-1.56,2.25,1.7);for(let n=0;n<16;n++){let a=n*.3927;box(-1.54,.643*Math.cos(a),.643*Math.sin(a),.16,.71,.07,steel).rotation.set(a,.42,0)}
}else if(i===6){
p(0);for(let s of side){cyl(-1.9,0,s*.86,.59,.13,graphite);bolts(-1.9,0,s*.94,.49,10,.052)}
p(2);for(let s of side){cyl(1.5,.25,s*1.08,.72,.127,iron);ring(1.5,.25,s*.69,.782,.047,black)}
p(3);for(let s of side){cyl(.45+s*.97,-1,0,.47,.14,steel,'x');ring(.45+s*.85,-1,0,.411,.026,chrome,'x')}
part('Арматура и трубопроводы',0,.86,1.8);line3([[-2,1.29,0],[-1.6,1.6,0],[1.5,1.59,0],[1.5,1,0]],.045,0x976441);line3([[1.5,.25,1.17],[1.5,-1,1.16],[.73,-1,.45]],.061,black)
}else if(i===8){
p(1);ring(-.56,0,0,.53,.077,iron,'x');p(2);plate(1.54,0,1.06,.57,1.26,.089,.04,steel);bolts(1.54,0,1.13,.205)
part('Валик подъёмника',.7,-1.6,1.6);cyl(1.49,-.41,0,.098,2.7,steel);rod([1.49,-.41,1.33],[.82,-.67,1.36],.053,black);ring(.82,-.67,1.36,.108,.038,iron)
}else if(i===9){
for(let s of side){p(s<0?1:3);box(.78*s,0,.106,.064,3.8,.051,rubber);rim(.8*s,.85,.108,.86,1.64,.055,rubber,.062);for(let j=0;j<7;j++)box(.8*s,-1.28+j*.068,.108,.77,.024,.021,iron);buttonSeal(1.29*s,-.067,.14)}
p(5);for(let j=0;j<8;j++)box(0,-1.92,-.31+.087*j,3.4,.035,.033,iron)
part('Дверной привод',0,1.63,.88);cyl(0,2.21,0,.069,3.64,chrome,'x');for(let s of side)plate(s*1.34,2.18,0,.55,.27,.39,.052,graphite)
}else if(i===10){
for(let j=1;j<=3;j++){p(j);let x=(j-2)*1.45;ring(x,0,.26,.56,.052,chrome);bolts(x,0,.22,.598,8,.021);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(a*a+b*b<=5)cyl(x+.15*a,.15*b,.286,.061,.042,0xfffcdd)}
}else if(i===11){
for(let s of side){p(s<0?0:1);for(let n=-6;n<=6;n++)for(let a of side)bolt(a*1.24,n*.275,s*1.09,.033)}
p(3);for(let j=0;j<14;j++)box(0,-1.723,-1+j*.151,2.21,.032,.061,iron)
}else if(i===12){
p(0);rim(0,0,-.33,4.14,2.96,.14,black,.093);for(let s of side)for(let j=-4;j<=4;j++)bolt(j*.39,s*1.28,.018,.032)
part('Форточка',0,1.65,.99);rim(0,.77,.21,3.58,.81,.087,black,.06);plate(0,.41,.286,.59,.121,.113,.048,steel)
}}
function buttonSeal(x,y,z){cyl(x,y,z,.114,.044,rubber);cyl(x,y,z+.038,.087,.043,0x28a368)}
function nose(){
let rows=[[-1.16,-5.07,.72,iron],[-1.04,-5.04,.81,iron],[-.71,-4.99,.91,iron],[-.41,-4.96,.97,iron],[-.32,-4.945,.99,red],[-.095,-4.9,1,red],[.01,-4.866,1,iron],[.16,-4.817,1,iron],[.81,-4.407,.97,iron],[.986,-4.22,.91,iron],[1.09,-4,.79,steel]]
for(let n=1;n<rows.length;n++){
let verts=[],idx=[]
for(let j of [n-1,n]){
let [y,x,w]=rows[j];for(let [u,v] of [[-3.71,-1],[x+.43,-w],[x+.145,-w*.91],[x+.045,-w*.78],[x,-w*.48],[x,w*.48],[x+.045,w*.78],[x+.145,w*.91],[x+.43,w],[-3.71,1]])verts.push(u,y,v)}
for(let j=0;j<9;j++)idx.push(j,j+1,j+10,j+1,j+11,j+10)
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();let obj=mesh(g,rows[n][3],0,0,0);obj.material.side=T.DoubleSide
}
plate(-4.65,.48,0,1.56,.958,.074,.036,rubber).rotation.set(0,-Math.PI/2,-.55,'ZYX')
plate(-4.69,.48,0,1.44,.828,.052,.025,0x203345).rotation.set(0,-Math.PI/2,-.55,'ZYX')
for(let s of side){
plate(-4.068,.376,s*.994,.567,.63,.039,.019,rubber)
plate(-4.066,.379,s*1.024,.491,.553,.027,.012,0x213749)
rod([-4.94,.09,0],[-4.886,.188,s*.694],.014,rubber)
rod([-4.1,.12,s*1.03],[-4.19,.25,s*1.17],.026,graphite)
plate(-4.19,.364,s*1.17,.094,.218,.088,.035,rubber)
for(let j=0;j<2;j++){let z=s*(.57+j*.167);cyl(-4.97,-.503,z,.083,.061,black,'x');cyl(-5.011,-.503,z,.059,.03,chrome,'x')}
plate(-5.123,-.81,s*.634,.39,.244,.33,.06,iron);for(let n=0;n<5;n++)box(-5.326,-.88+n*.037,s*.634,.02,.018,.304,graphite)}
plate(-4.427,-1.07,0,1.283,.126,1.54,.038,iron);plate(-4.325,.969,0,.261,.146,.49,.038,black)
for(let j=-3;j<=3;j++)cyl(-4.464,.978,.053*j,.019,.016,chrome,'x')
part('Сцепное устройство',-2,-1,0);box(-5.008,-.853,0,.53,.27,.54,black);box(-5.32,-.85,0,.4,.19,.175,iron);box(-5.53,-.85,0,.161,.236,.249,steel)
part('Путеочиститель',-1,-1.8,0);plate(-5.05,-1.286,0,.105,.208,1.663,.041,red).rotation.z=-.29
}
