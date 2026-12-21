// Small, procedural instrument faces shared by the GPU and CPU renderers.
function face(x,y,z,w,h,paint,px=512,flat=false){
 const surface=document.createElement('canvas')
 surface.width=px;surface.height=Math.max(16,Math.round(px*h/w))
 const g=surface.getContext('2d',{willReadFrequently:true})
 g.scale(surface.width/1000,surface.height/1000)
 paint(g)
 const tex=new T.CanvasTexture(surface);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const m=mesh(new T.PlaneGeometry(w,h),0xffffff,x,y,z)
 m.material.dispose()
 m.material=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.3})
 if(!render)m.userData.face=g.getImageData(0,0,surface.width,surface.height)
 if(flat)m.rotation.x=-Math.PI/2
 return m
}
function ink(g,t,x,y,size,color='#e7e9ef'){
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='600 '+size+'px Arial,sans-serif';g.fillText(t,x,y)
}
function tag(t,x,y,z,width,height,flat=false){
 face(x,y,z,width,height,g=>{g.scale(1,width/height);ink(g,t,500,500*height/width,Math.min(1500/t.length,810*height/width))},256,flat)
}
function screen(x,y,z,width,height,bright=false){
 face(x,y,z,width,height,g=>{
 let fill=g.createLinearGradient(0,0,940,690)
 for(let [n,color] of [[0,'#0d131b'],[.46,'#131e28'],[.69,'#1d2b37'],[1,'#111921']])fill.addColorStop(n,color)
 g.fillStyle=fill;g.fillRect(0,0,1000,1000)
 g.fillStyle=bright?'#a7c7d325':'#a7c7d30c';g.beginPath();g.moveTo(1000,300);g.lineTo(1000,1000);g.lineTo(310,1000);g.fill()
 for(let j=0;j<1000;j+=6){g.fillStyle='#080d1410';g.fillRect(0,j,1000,2)}
 })
}
function dial(x,y,r,label,angles){
 const z=.143
 cyl(x,y,z,r,.118,0x101419)
 ring(x,y,z+.053,r*.93,.014,0x3e454c)
 cyl(x,y,z+.057,r*.84,.016,0xe3e1d6)
 face(x,y,z+.067,r*1.71,r*1.71,g=>{
 let fill=g.createRadialGradient(530,560,20,500,500,500)
 fill.addColorStop(0,'#f8f6ea');fill.addColorStop(.82,'#e1e2d9');fill.addColorStop(1,'#777e85')
 g.fillStyle=fill;g.beginPath();g.arc(500,500,500,0,7);g.fill()
 for(let n=0;n<=50;n++){
 let a=n*Math.PI*1.5/50-Math.PI*.75
 g.save();g.translate(500,500);g.rotate(a);g.fillStyle='#10151c';g.fillRect(-4,-445,n%5?7:13,n%5?38:77);g.restore()
 if(n%5===0)ink(g,String(n/5),500+Math.sin(a)*306,500-Math.cos(a)*306,61,'#131921')
 }
 ink(g,'кгс/см²',500,638,43,'#242d32');ink(g,label,500,753,58,'#30363b')
 })
 angles.forEach((a,i)=>{
 let c=i?0xb71b1c:0x15181c
 let d=z+.079+i*.009
 rod([x-Math.sin(a)*r*.17,y-Math.cos(a)*r*.17,d],[x+Math.sin(a)*r*.68,y+Math.cos(a)*r*.68,d],.005,c)
 })
 cyl(x,y,z+.095,.019,.016,0x12161a);cyl(x,y,z+.108,.008,.009,steel)
}
function consoleCab(){
 const dark=0x20252d,metal=0xa7acb4,ebony=0x10141b
 function screw(x,y,z){
 cyl(x,y,z,.014,.009,metal);box(x,y,z+.005,.019,.003,.002,graphite).rotation.z=.62
 }
 function lamp(x,y,c,r=.051){
 cyl(x,y,.115,r*1.14,.026,rubber);ring(x,y,.134,r,.008,chrome);cyl(x,y,.141,r*.83,.028,c)
 cyl(x,y,.157,r*.63,.004,c)
 }
 function keypad(x,y,n,m,step,z=.202){
 for(let j=0;j<m;j++)for(let l=0;l<n;l++){
 let u=x+l*step,v=y-j*step
 plate(u,v,z,step*.745,step*.687,.027,.006,0x545c64)
 box(u,v,z+.016,.021,.005,.003,chrome)
 }}
 function switcher(x,y){
 plate(x,y,.124,.112,.112,.031,.009,steel);cyl(x,y,.164,.043,.071,ebony)
 box(x,y,.203,.013,.067,.022,iron).rotation.z=.26
 }
 const arc=a=>[5.46*Math.sin(a),-.81+5.46*(1-Math.cos(a))]
 const segments=[-3.18,-2.085,-1.206,.124,1.23,2.25,3.18]
 function moduleAt(i,name,draw,move=[(i-2.5)*.81,1.13,1.4+Math.abs(i-2.5)*.54]){
 const a=(segments[i]+segments[i+1])/10.92,[x,z]=arc(a),w=segments[i+1]-segments[i]
 part(name,...move)
 draw(w)
 const rot=new T.Quaternion().setFromEuler(new T.Euler(-.409,-a,0,'YXZ'))
 for(let m of active.children){
 m.position.applyQuaternion(rot).add(new T.Vector3(x,-.133,z))
 m.quaternion.premultiply(rot)
 }}
 function board(w){
 plate(0,0,0,w-.007,1.044,.193,.018,dark)
 for(let a of side)for(let b of side)screw(a*(w*.5-.041),b*.475,.104)
 }
 for(let i=0;i<6;i++)moduleAt(i,['Поездная радиостанция','Световая сигнализация','Основной дисплей','Вспомогательный дисплей','Кнопки и переключатели','Блок клавиш'][i],w=>{
 board(w)
 if(i===0){
 plate(.045,.136,.143,.867,.385,.083,.04,ebony)
 plate(-.096,.154,.191,.371,.211,.024,.009,iron)
 veneer(-.096,.154,.212,.315,.16,'14',[30,654,142,608,166,658,50,710],1.22)
 keypad(.135,.249,5,4,.065)
 lamp(-.459,.204,0x149a6a)
 plate(.048,-.208,.174,.824,.119,.131,.045,rubber)
 for(let a of side)plate(.048+a*.332,-.208,.208,.172,.209,.179,.077,ebony)
 for(let j=0;j<2;j++)lamp(-.338+.149*j,-.403,black,.046)
 }else if(i===1){
 for(let a of [-.322,-.166]){lamp(a,.254,0x74212a,.052);tag('●',a,.124,.103,.057,.032)}
 lamp(-.322,.033,0xab2332);lamp(-.166,.033,ebony)
 switcher(.239,-.191)
 const flag=mesh(new T.CircleGeometry(.058,3),0xf1c62b,.374,.095,.123);flag.rotation.z=Math.PI/2
 plate(-.038,-.339,.159,.59,.185,.102,.017,black)
 veneer(-.038,-.339,.214,.53,.129,'14',[457,678,582,645,599,683,475,733],.8)
 plate(0,-.331,.101,.806,.011,.009,.003,iron)
 }else if(i===2||i===3){
 const dx=i===2?-.022:.06,ww=w-(i===2?.14:.221)
 plate(dx,.094,.127,ww+.053,.721,.086,.036,ebony)
 plate(dx,.126,.177,ww-.028,.536,.027,.013,0x070b0f)
 veneer(dx,.127,.192,ww-.065,.495,'11',i===2?[627,212,762,220,717,328,579,308]:[885,235,1053,266,1018,389,844,353],1.06)
 for(let j=0;j<8;j++)box(dx+ww*.5-.006,.337-j*.059,.191,.021,.033,.014,iron)
 for(let n=0;n<10;n++){
 let u=dx+(n-4.5)*(ww-.08)/10
 plate(u,-.201,.182,.065,.044,.026,.008,0x30363c)
 box(u,-.196,.197,.025,.005,.002,edge)
 }
 for(let n=0;n<10;n++){
 let u=(n-4.5)*(w-.143)/10
 plate(u,-.371,.136,.072,.118,.053,.009,rubber);if(i===2&&[1,2,4,8].includes(n))box(u,-.353,.164,.052,.04,.011,[0,0xd99029,0xb0be64,0,0x519880,0,0,0,0xbb2c24][n])
 box(u,-.401,.164,.04,.008,.005,iron)
 }
 if(i===3){for(let j=0;j<4;j++)box(-.468,.299-j*.085,.129,.1,.047,.044,[0x485453,0x897941,0x994836,0x712528][j])
 lamp(-.469,-.126,0xbd1726,.065)}
 }else if(i===4){
 for(let j=0;j<5;j++){
 let x=-.366+.177*j
 lamp(x,-.094,[0x2466a5,0x101119,0xa4182b,0x13181c,0x101218][j])
 box(x,.02,.103,.099,.051,.009,edge);box(x,.02,.112,.055,.013,.01,graphite)
 veneer(x,.022,.119,.104,.09,'13',[1175,475,1203,472,1208,493,1181,495],1.2)
 }
 switcher(-.107,-.343);lamp(.324,-.33,ebony,.047)
 }else{
 plate(-.053,.151,.137,.659,.35,.064,.019,rubber)
 keypad(-.314,.251,8,4,.074,.18)
 veneer(-.058,.145,.2,.594,.284,'13',[1364,446,1456,448,1459,501,1368,501],1.1)
 for(let j=0;j<3;j++){switcher(-.261+j*.225,-.266);box(-.261+j*.225,-.127,.106,.102,.042,.016,steel)}
 }
 })
 moduleAt(1,'Манометр ТЦ',()=>dial(.139,.19,.207,'ТЦ',[-1.95]),[-1.6,2.18,2.2])
 moduleAt(4,'Манометр УР и ТМ',()=>dial(-.237,.264,.17,'УР / ТМ',[-.2,.11]),[.88,2.43,2.35])
 moduleAt(4,'Манометр ПМ и ТЦ',()=>dial(.158,.264,.17,'ПМ / ТЦ',[1.28,-2.03]),[2,2.41,2.74])
 part('Спиральный шнур',-2,-.92,1.82)
 line3(Array.from({length:350},(_,j)=>{
 let t=j/349,u=2*Math.PI*26*t
 return [-1.912+.188*Math.sin(6.28*t)+.028*Math.cos(u),-.42-.19*Math.sin(Math.PI*t)+.032*Math.sin(u),.1+.62*Math.sin(Math.PI*t)+.024*Math.cos(u)+.054*t]
 }),.012,ebony,360)
 part('Козырёк панели',0,1.77,1.27)
 const upper=[]
 for(let j=0;j<=54;j++){let a=(j-27)*.022,[x,z]=arc(a);upper.push([x,.403,z-.131])}
 line3(upper,.087,0xc0c9d1,72)
 for(let j=0;j<54;j++){
 let a=(j-26.5)*.022,[x,z]=arc(a)
 box(x,.337,z-.343,.135,.11,.44,0xacb7c1).rotation.y=-a
 }
 part('Вставка пульта',0,-1.5,1.25)
 for(let j=-1;j<2;j++){
 let x=j*1.08
 plate(x,-.639,-.029,1.072,.048,.916,.02,0x30343a)
 veneer(x,-.613,-.029,1.061,.907,'11',[654,431,741,456,683,557,572,528],.72,true)
 for(let s of side)for(let t of side)cyl(x+.489*s,-.612,.021+.353*t,.014,.009,chrome,'y')
 }
 for(let s of side){
 part(s<0?'Левый контроллер · тяга и ЭДТ':'Правый контроллер · КПТ',s*.83,-.65,2.37)
 let x=s<0?-.826:1.034
 const y=-.593
 if(s<0){
 plate(x,y,.084,.524,.048,.396,.023,rubber)
 cyl(x,y+.031,.078,.152,.39,ebony,'x')
 for(let a of side){cyl(x+a*.178,y+.031,.078,.155,.037,0x282e35,'x');cyl(x+a*.199,y+.031,.078,.094,.017,black,'x')}
 cyl(x,y+.035,.078,.156,.059,chrome,'x')
 rod([x,y+.143,.071],[x,y+.429,.041],.022,chrome)
 cyl(x,y+.421,.041,.045,.086,rubber,'y')
 cyl(x,y+.47,.041,.079,.049,ebony,'y')
 cyl(x,y+.497,.041,.059,.009,metal,'y')
 }else{
 plate(x,y,.068,.295,.039,.482,.017,ebony)
 cyl(x,y+.01,.062,.121,.254,0x222730,'x')
 cyl(x,y+.021,.062,.122,.043,chrome,'x')
 for(let a of side)cyl(x+.129*a,y+.013,.062,.092,.019,black,'x')
 plate(x,y+.032,.068,.111,.032,.428,.016,iron)
 box(x,y+.049,.068,.062,.015,.41,rubber)
 rod([x,y+.05,.028],[x+.026,y+.314,-.068],.022,chrome)
 cyl(x+.026,y+.328,-.068,.058,.137,ebony,'x')
 for(let a of side)cyl(x+.026+.065*a,y+.328,-.068,.051,.015,steel,'x')
 }
 let tx=x+(s<0?.294:.183)
 for(let j=-4;j<=4;j++)box(tx,-.609,.079+j*.049,j===0?.092:.043,.006,.009,chrome)
 tag(s<0?'ТЯГА   /   ЭДТ':'КПТ',x,-.607,.355,.37,.056,true)
 }
 part('Правая кнопочная панель',2.45,-1.25,1.68)
 plate(2.291,-.642,.547,1.203,.053,.613,.024,graphite).rotation.y=-.14
 for(let j=0;j<4;j++)for(let n=0;n<2;n++){
 let x=1.881+.181*j,z=.396+n*.186+j*.026
 veneer(x+.063,-.61,z-.063,.092,.081,'13',[1175,475,1203,472,1208,493,1181,495],1.32,true)
 }
 for(let j=0;j<5;j++)for(let n=0;n<2;n++){
 let x=1.881+.181*j,z=.396+n*.186+j*.026
 cyl(x,-.589,z,.05,.058,steel,'y')
 rod([x,-.554,z],[x,-.453,z-.032],.022,steel);cyl(x,-.448,z-.032,.033,.064,ebony,'y')
 }
 cyl(2.747,-.553,.701,.073,.122,rubber,'y')
 cyl(2.747,-.474,.701,.093,.051,0xc42028,'y')
}
