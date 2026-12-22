// Пульт и расположенный за креслом щит показаны отдельными сборками.
const deskMarks=[
 ['Контроллер машиниста','Тяга',[1.11,.233,.42],'Рукояткой машинист задаёт режим тяги или электрического торможения. На снимках контроллер легко узнать по чёрному шару на конце рычага.'],
 ['Кран машиниста','Кран',[2.57,.26,.99],'Кран справа от пульта связан с пневматическим тормозом. Положение рукоятки влияет на давление в тормозной магистрали.'],
 ['Манометры','Давление',[2.28,.29,.344],'Стрелочные приборы показывают давление воздуха в тормозных цепях. В разных исполнениях кабины их число и расположение различаются.'],
 ['Блок индикации','Индикация',[1.59,.31,-.033],'Экран перед машинистом выводит сведения о движении и состоянии систем. Клавиши под ним служат для выбора данных.'],
 ['Поездная радиостанция','Связь',[.14,.31,.397],'С помощью радиостанции локомотивная бригада связывается с диспетчером и дежурными по станциям.'],
 ['Переключатели пульта','Тумблеры',[1.83,.07,.29],'Ряд тумблеров справа от контроллера собран на отдельной панели. За креслом находится ещё один блок переключателей.']
]
const rearMarks=[
 ['Верхние приборы','Приборы',[-.32,1.66,.25],'Пара приборов со шкалами расположена в верхней части щита. На снимке не видны точные значения и единицы измерения.'],
 ['Верхний ряд тумблеров','Верхний ряд',[-.79,.89,.23],'В первом ряду семь переключателей. Под двумя из них видны красные индикаторы.'],
 ['Средняя панель','Средний ряд',[.52,.265,.24],'На второй панели видны пять тумблеров и зелёный индикатор. Справа расположен отдельный выключатель.'],
 ['Нижний ряд тумблеров','Нижний ряд',[.17,-.278,.23],'Три рычажных переключателя размещены справа от двух круглых элементов панели.'],
 ['Клавишные выключатели','Клавиши',[-.18,-.984,.22],'Пять оранжевых клавиш образуют отдельную группу. Каждая клавиша переключается нажатием на один из её краёв.'],
 ['Поворотные переключатели','Рукоятки',[.735,-1.78,.24],'Внизу справа видны две поворотные рукоятки. Их положения и назначение отдельных цепей по фотографии не установлены.']
]
const deskShots=[
 [863,[921,418],[1355,466],[1076,345],[1017,348],[720,369],[1100,420]],
 [899,[683,474],[1015,367],[767,285],[674,338],[446,505],[825,419]],
 [1024,[561,575],[1027,477],[882,441],[432,493],[252,836],[792,531]]
]
const rearShots=[[865,[704,81],[608,258],[879,374],[812,478],[741,619],[919,767]]]
// Build each cluster in its own panel plane, keeping clickable meshes directly under the part.
function instruments(x,y,z,tilt,turn,build){
 const start=active.children.length
 build()
 const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,turn,0,'YXZ')).setPosition(x,y,z)
 for(const m of active.children.slice(start))m.applyMatrix4(matrix)
}
function edDesk(){
 placeAsset(true)
 const inkBlue=0x203445,slate=0x4c7085
 // The valve body and its original handle are part of the imported model.
 active=groups.find(g=>g.name===deskMarks[1][0])
 ring(2.57,.28,.99,.15,.012,chrome,'y')
 cyl(2.57,.294,.99,.146,.018,edge,'y')
 for(const s of side)bolt(2.57+s*.073,.24,1.123,.013)
 part('Пол и обшивка',0,-1.69,0)
 plate(0,-1.666,1.042,6.1,.111,3.396,.049,iron)
 box(0,-.498,-.267,5.935,2.25,.134,inkBlue)
 for(let x of [-1.946,1.404]){
  cyl(x,-1.58,1.706,.243,.095,graphite,'y')
  for(let n=-4;n<5;n++)box(x+.086*n,-1.599,.54,.049,.015,.696,black)
  box(x,-1.54,.487,.18,.083,.32,edge).rotation.x=.26
 }
 part('Панорамное стекло',0,1.92,-1.73)
 instruments(0,1.237,-.662,.253,0,()=>{
  for(const s of side){
   const x=s*1.467
   plate(x,0,0,2.95,1.41,.138,.113,edge)
   plate(x,0,.065,2.81,1.291,.08,.105,rubber)
   face(x,0,.109,2.732,1.212,g=>{
    let sky=g.createLinearGradient(0,0,225,970)
    sky.addColorStop(0,'#83adc9');sky.addColorStop(1,'#e1f3fc')
    g.fillStyle=sky;g.fillRect(0,0,1000,1000)
    for(let n of [298,451,867]){
     g.fillStyle='#ffffff2b';g.beginPath();g.moveTo(n,0);g.lineTo(n+93,0);g.lineTo(n-241,1000);g.lineTo(n-334,1000);g.fill()
    }
   })
   cyl(x-.5,-.563,.139,.048,.062,graphite)
   rod([x-.5,-.563,.149],[x+.017,.003,.15],.016,graphite)
   rod([x-.052,-.445,.164],[x+.09,.421,.164],.02,black)
   box(x,.49,.138,2.764,.189,.057,0x40525e)
   cyl(x,.387,.154,.021,2.765,steel,'x')
  }
 })
 part('Пульт помощника',-1.91,.73,.68)
 instruments(-1.366,-.06,.008,-.36,0,()=>{
  for(let x of [-.329,.329]){
   plate(x,.321,0,.628,.576,.103,.037,inkBlue)
   screen(x,.36,.056,.525,.385,true)
   for(let j=-3;j<=3;j++)box(x+.065*j,.108,.061,.045,.032,.017,steel)
   for(let s of side)bolt(x+s*.272,.569,.041,.013)
  }
  for(let i=0;i<6;i++)cyl(.783,.108+i*.08,.047,.024,.024,i===5?red:edge)
 })
 rod([-2.305,-.064,.309],[-2.305,.125,.309],.028,chrome)
 ring(-2.305,.122,.309,.217,.022,edge,'y')
 part(deskMarks[0][0],-.37,.86,1.65)
 plate(1.11,.011,.384,.526,.035,.507,.015,graphite)
 for(let s of side)for(let t of side)cyl(1.11+s*.225,.033,.384+t*.211,.013,.012,edge,'y')
 cyl(1.11,.055,.381,.137,.318,rubber,'x')
 for(let x of [.965,1.078,1.142,1.255])cyl(x,.055,.381,.142,.014,chrome,'x')
 rod([1.11,.164,.381],[1.11,.371,.48],.018,chrome)
 mesh(new T.SphereGeometry(.055,24,16),rubber,1.11,.373,.48)
 part(deskMarks[2][0],1.683,1.28,.85)
 instruments(2.47,.289,.222,-.289,-.977,()=>{
  plate(0,0,.015,.669,.592,.091,.032,inkBlue)
  dial(-.142,.131,.126,'ТМ',[-.74,.81])
  dial(-.142,-.134,.115,'ТЦ',[-1.28])
  dial(.134,-.134,.115,'ПМ',[.59])
  for(let j=-1;j<2;j++)cyl(.135+j*.061,.107,.079,.023,.048,j?graphite:0x00b27b)
 })
 part(deskMarks[3][0],.21,1.55,.61)
 instruments(1.587,.285,-.092,-.403,0,()=>{
  plate(0,0,0,1.32,.596,.059,.022,inkBlue)
  // Static training display. The source photos remain available under «Фото».
  plate(-.291,.021,.036,.57,.465,.025,.014,rubber)
  face(-.291,.024,.051,.502,.394,g=>{
   const grad=g.createLinearGradient(0,0,350,930)
   grad.addColorStop(0,'#1f3a4b');grad.addColorStop(1,'#0b1722')
   g.fillStyle=grad;g.fillRect(0,0,1000,1000)
   g.fillStyle='#7794a7'
   for(let j=0;j<=32;j++){
    const a=(j-16)*.136
    g.save();g.translate(500,537);g.rotate(a)
    g.fillStyle=j<27?'#c6e7ff':'#fa866e';g.fillRect(-4,-372,j%4?7:13,j%4?19:42);g.restore()
    if(j%4===0)ink(g,String(j*5),500+Math.sin(a)*283,537-Math.cos(a)*283,42,'#e1f4ff')
   }
   ink(g,'0',500,508,178,'#fcfff5');ink(g,'км/ч',500,636,47,'#afdae2')
   ink(g,'ЭД4М-0431',500,888,58,'#86e5e8')
  },480)
  plate(.308,.032,.036,.532,.438,.026,.015,graphite)
  screen(.303,.081,.052,.44,.276,true)
  for(let n=0;n<2;n++)for(let j=0;j<7;j++)box(.123+.061*j,-.097-n*.048,.056,.046,.032,.02,steel)
  for(let j=0;j<5;j++)cyl(.014,.117-j*.067,.057,.015,.029,j===4?red:iron)
  for(let j=-7;j<=7;j++)box(.077*j,-.247,.044,.055,.039,.033,iron)
  for(let s of side)for(let t of side)bolt(.63*s,.257*t,.018,.012)
  for(let j=0;j<4;j++)cyl(-.487+.048*j,.214,.042,.012,.014,j===3?red:0x8bee78)
 })
 part(deskMarks[4][0],-1.35,1.21,.95)
 instruments(.142,.29,.338,-.404,0,()=>{
  plate(0,0,0,.568,.519,.063,.029,black)
  plate(-.044,.009,.034,.435,.399,.025,.015,graphite)
  face(-.044,.108,.05,.384,.102,g=>{
   g.fillStyle='#0c1918';g.fillRect(0,0,1000,1000)
   g.scale(1,3.8);ink(g,'КАНАЛ  01',500,134,126,'#b4efac')
  },256)
  for(let n=0;n<3;n++)for(let j=0;j<4;j++)box(-.17+j*.061,-.008-n*.061,.056,.047,.039,.037,edge)
  for(let n=0;n<2;n++)cyl(.089,-.026-n*.096,.067,.039,.063,rubber)
  plate(.207,.006,.078,.075,.366,.083,.031,rubber)
  for(let s of side)plate(.207,.163*s,.088,.103,.107,.136,.029,graphite)
 })
 const cord=[]
 for(let j=0;j<=96;j++)cord.push([.351-.412*j/96+.025*Math.cos(j),.13-.089*Math.sin(j/96*Math.PI),.56+.025*Math.sin(j)])
 line3(cord,.009,rubber,168)
 part(deskMarks[5][0],1.336,1.737,1.376)
 plate(1.823,.012,.337,.79,.026,.451,.011,slate)
 for(let j=0;j<7;j++){
  const x=1.521+j*.101
  cyl(x,.044,.237,.035,.038,rubber,'y')
  rod([x,.049,.237],[x,.126,j%3?.192:.274],.014,chrome)
  cyl(x,.125,j%3?.192:.274,.022,.028,black,'y')
  cyl(x,.042,.407,.031,.034,graphite,'y')
  cyl(x,.064,.407,.023,.022,j===6?red:j===1?0x48a687:rubber,'y')
 }
 active=groups.find(g=>g.name==='Столешница')
 ring(.106,.011,1.005,.113,.017,steel,'y')
 cyl(.106,.009,1.005,.103,.013,inkBlue,'y')
 part('Световая сигнализация',-.6,1.59,1.38)
 instruments(.695,.291,.121,-.323,.79,()=>{
  plate(0,0,0,.567,.512,.077,.022,slate)
  for(let j=-2;j<=2;j++){
   cyl(.098*j,.139,.052,.027,.037,j>0?0xc44e39:0x67c595)
   for(let n=0;n<3;n++)box(.098*j,.035-.082*n,.063,.063,.051,.041,graphite)
  }
 })
}
function edRear(){
 // Keep the original label strips. Several inscriptions are too small to transcribe.
 const strip=(x,y,w,h,x0,y0,x1,y1)=>{
  box(x,y,.126,w,h,.018,0xe5e2d7)
  const decal=veneer(x,y,.137,w,h,'-rear',[x0,y0,x1,y0,x1,y1,x0,y1])
  decal.material.color.setHex(0xe5e2d7)
  if(decal.material.map)decal.material.color.setHex(0xffffff)
 }
 const lamp=(x,y,c)=>{
  cyl(x,y,.149,.087,.07,iron)
  ring(x,y,.183,.076,.008,edge)
  mesh(new T.SphereGeometry(.072,20,12),c,x,y,.177).scale.z=.54
 }

 part('Корпус щита',0,0,-1.41)
 plate(0,0,-.214,3.8,4.522,.54,.073,iron)
 plate(0,0,.068,3.711,4.429,.088,.033,0xb7bdc3)
 for(let x of [-1.73,1.73])for(let y of [-2.08,2.08])bolt(x,y,.124,.044)
 for(const y of [-1.76,1.32]){
  cyl(1.47,y,.128,.063,.029,rubber)
  bolt(1.47,y,.148,.041,edge)
 }
 face(1.393,-.48,.118,.41,.37,g=>{
  g.beginPath();g.moveTo(500,55);g.lineTo(950,930);g.lineTo(50,930);g.closePath()
  g.fillStyle='#ffbe1e';g.fill();g.lineWidth=57;g.strokeStyle='#191a19';g.stroke()
  g.beginPath();g.moveTo(537,266);g.lineTo(389,570);g.lineTo(500,548)
  g.lineTo(460,782);g.lineTo(626,449);g.lineTo(501,482);g.closePath()
  g.fillStyle='#191a19';g.fill()
 },144)
 part(rearMarks[0][0],0,1.21,.66)
 for(let x of [-.331,.415]){
  plate(x,1.755,.214,.566,.496,.19,.03,0xd3cbb5)
  box(x,1.779,.318,.183,.24,.033,black)
  face(x,1.779,.337,.165,.222,g=>{
   g.fillStyle='#262b2c';g.fillRect(0,0,1000,1000)
   for(let j=0;j<13;j++){
    g.fillStyle=j%3?'#bdad83':'#f3d9a1';g.fillRect(90,99+j*64,j%3?107:183,12)
   }
   for(let i=0;i<3;i++){
    g.fillStyle='#928c74';g.fillRect(340+i*208,119,24,754)
    g.fillStyle='#f8edd2';g.fillRect(303+i*208,350+i*146,95,24)
   }
  },128)
  for(const a of [-.106,.108]){
   cyl(x+a,1.474,.214,.051,.097,iron,'y')
   ring(x+a,1.449,.214,.047,.009,steel,'y')
  }
  cyl(x+.138,1.304,.178,.083,.156,graphite)
  box(x+.138,1.305,.257,.018,.116,.016,chrome).rotation.z=.51
 }
 const toggle=(x,y)=>{
  bolt(x,y,.147,.079,steel)
  ring(x,y,.173,.055,.013,chrome)
  cyl(x,y,.176,.041,.046,black)
  rod([x,y,.182],[x-.021,y-.081,.337],.022,edge)
  mesh(new T.SphereGeometry(.029,12,8),chrome,x-.021,y-.081,.337)
 }
 for(let j=0;j<3;j++){
  part(rearMarks[1+j][0],(j-1)*1.327,.53-j*.498,1.165+j*.411)
  let y=[.884,.269,-.285][j]
  const cuts=[[499,210,988,236],[555,315,1044,342],[561,422,911,450]]
  strip([-.133,.131,-.127][j],y+.177,[2.61,2.62,1.881][j],.139,...cuts[j])
  for(let i=[-3,-2,0][j];i<=[3,2,2][j];i++)toggle(i*.361-.12,y)
  if(j===0)for(let x of [-.842,-.481])lamp(x,.73,0xd2292a)
  if(j===1){lamp(.601,.121,0x009b5e);box(1.28,.295,.168,.184,.314,.113,rubber);plate(1.28,.34,.261,.134,.139,.117,.02,graphite).rotation.x=.26}
  if(j===2)for(let x of [-.93,-.497]){cyl(x,y,.178,.122,.112,graphite);ring(x,y,.237,.099,.016,rubber);cyl(x,y,.235,.072,.022,iron)}
 }
 part(rearMarks[4][0],-1.356,-.812,1.283)
 strip(-.13,-.704,1.884,.147,556,545,913,573)
 for(let j=-2;j<=2;j++){
  let x=-.13+j*.327
  box(x,-.991,.17,.202,.392,.11,rubber)
  box(x,-.991,.249,.157,.341,.104,0xd9540f).rotation.x=.225
  box(x,-.927,.321,.108,.022,.014,0xffbb39)
  for(let n=0;n<3;n++)box(x,-1.06-n*.031,.298-n*.006,.124,.012,.014,0xfd8025)
 }
 part(rearMarks[5][0],1.385,-1.136,1.231)
 strip(-.437,-1.55,.367,.114,648,713,717,734)
 toggle(-1.217,-1.79);toggle(-.873,-1.79);cyl(-.437,-1.79,.164,.12,.132,black)
 for(let x of [.034,.742]){
  box(x,-1.79,.137,.502,.45,.041,0xbe8179)
  cyl(x,-1.79,.191,.11,.144,rubber)
  ring(x,-1.79,.227,.122,.014,iron)
  for(const y of [-1.57,-2.015])bolt(x,y,.17,.026,steel)
  plate(x,-1.79,.312,.083,.527,.109,.025,black).rotation.z=.111
 }
}
