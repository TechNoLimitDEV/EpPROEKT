// Промежуточные вагоны ЭД4М. Условные размеры в координатах учебной сцены.
function edCar(type){
 const ruby=0xe52221, dark=0x202733, silver=0xd0d5da, frame=0x434d5b
 const end=4.6, l=4.6+end, c=(4.6-end)/2
 part('Рама',0,-.55,0)
 box(c,-.73,0,l,.19,1.51,dark)
 part('Кузов',0,.32,1.6)
 box(c,.025,0,l,1.45,1.6,silver)
 for(let s of side){
  box(c,.69,.8*s,l,.11,.02,ruby)
  box(c,-.57,.8*s,l,.27,.02,frame)
  for(let j=0;j<3;j++)box(c,-.235-j*.052,.804*s,l,.017,.023,chrome)
  for(let j=0;j<9;j++){
   let x=c+(j-4)*.694
   plate(x,.23,.816*s,.567,.642,.034,.064,graphite)
   plate(x,.23,.834*s,.504,.581,.026,.049,0x132339)
   box(x,.377,.85*s,.509,.019,.016,steel)
   box(x,.41,.85*s,.476,.016,.009,0x536176)
  }
  for(let a of side){
   let x=c+a*(l/2-.725)
   box(x,.04,.822*s,1.45,1.205,.036,ruby)
   box(x,-.525,.824*s,1.45,.21,.03,frame)
  }
 }
 part('Крыша и вентиляция',0,1.74,0)
 let roof=plate(c,.748,0,1.62,.365,l,.179,0x637084)
 roof.geometry.center();roof.position.z=0;roof.rotation.y=Math.PI/2
 for(let j=-1;j<2;j++){
  const x=c+2.86*j
  plate(x,.973,0,1.42,.18,1.09,.04,steel)
  for(let k=-7;k<=7;k++)box(x+.08*k,1.067,0,.033,.014,.85,graphite)
  for(let a of side)for(let k=-1;k<=1;k++)box(x,.942+k*.042,a*.55,1.124,.016,.02,graphite)
 }
 for(let a of side)rod([c-3.63,.917,.47*a],[c+3.63,.917,.47*a],.022,chrome)
 if(type===1){
  part('Токоприёмник',0,1.92,-.8)
  for(let a of side){
   let z=.425*a
   rod([-2.7,1.084,z],[-1.95,1.87,z],.032,ruby)
   rod([-1.95,1.87,z],[-2.81,2.52,z],.028,ruby)
   rod([-2.81,2.52,z],[-3.4,1.87,z],.022,ruby)
   rod([-3.4,1.87,z],[-2.7,1.084,z],.025,ruby)
   rod([-2.81+a*.06,2.52,-.96],[-2.81+a*.06,2.52,.96],.027,dark)
  }
 }
 for(let a of side){
  let x=c+a*(l/2-.725)
  part('Тамбур '+(a<0?'1':'2'),a,.24,2.2*a)
  for(let s of side){
   box(x,-.028,.849*s,.86,1.325,.03,dark)
   for(let b of side){
    let u=x+.208*b
    box(u,-.033,.868*s,.401,1.283,.028,b===-1?0xc41519:ruby)
    plate(u,.2,.889*s,.259,.592,.023,.042,dark)
    plate(u,.2,.905*s,.212,.53,.012,.038,0x243749)
    box(u,-.61,.885*s,.393,.111,.025,frame)
    rod([x+b*.453,-.41,.907*s],[x+b*.453,.16,.907*s],.013,chrome)
   }
   for(let n=0;n<3;n++)box(x,-.738-.083*n,(.832-.035*n)*s,.875,.033,.16,iron)
  }
  part(a<0?'Передняя тележка':'Задняя тележка',a,-1.27,0)
  x=3.12*a;box(x,-.887,0,1.83,.24,1.37,dark)
  for(let b of side){
   cyl(x+.522*b,-1.104,0,.082,1.4,black)
   for(let s of side){
    let u=x+.522*b
    cyl(u,-1.104,s*.595,.246,.13,rubber)
    ring(u,-1.104,s*.66,.223,.022,iron)
    plate(x,-.954,s*.708,1.665,.16,.125,.043,graphite)
    cyl(u,-1.08,s*.747,.104,.116,frame);bolts(u,-1.08,s*.81,.071,6,.012)
    spring(x+.219*b,-1.102,s*.73,.084,.244,5)
   }
  }
  part('Переход '+(a<0?'1':'2'),a*1.7,-.31,a)
  for(let j=0;j<5;j++)box(a*(4.63+j*.054),0,0,.044,1.26,.9,j%2?black:rubber)
  box(a*4.9,.05,0,.041,1.16,.736,steel)
  box(a*4.93,.243,0,.04,.46,.484,dark)
 }
 part(type===1?'Силовое оборудование':'Вспомогательное оборудование',0,-1.4,1.1)
 for(let j=0;j<5;j++){
  let x=j*.827-1.6
  box(x,-.963,0,.76,.35,1.36,j%2?iron:frame)
  for(let s of side){plate(x,-.963,s*.697,.671,.29,.035,.032,graphite)
   for(let k=0;k<6;k++)box(x,-.87-.035*k,.72*s,.505,.017,.022,iron)}
 }
}
