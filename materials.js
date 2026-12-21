const shots=['11','09','12','13','14']
const sources=new Map()
function loadCabTexture(code){
 const img=new Image()
 img.onload=()=>{
 let tmp=document.createElement('canvas');tmp.width=img.naturalWidth;tmp.height=img.naturalHeight
 let c=tmp.getContext('2d');c.drawImage(img,0,0)
 sources.set(code,c.getImageData(0,0,tmp.width,tmp.height))
 if(current===7&&dialog.open){
 for(const g of groups)for(const m of g.children)if(m.userData.sample?.code===code)mapInstrument(m)
 dirty=true
 }
 }
 img.src='cab'+code+'.webp'
}
function mapInstrument(m){
 const {code,uv,width,height,tint}=m.userData.sample
 const src=sources.get(code);if(!src)return
 const target=document.createElement('canvas');target.width=width;target.height=height
 const g=target.getContext('2d'),img=g.createImageData(width,height)
 for(let y=0;y<height;y++){
 let t=y/height,lx=uv[0]*(1-t)+uv[6]*t,rx=uv[2]*(1-t)+uv[4]*t,ly=uv[1]*(1-t)+uv[7]*t,ry=uv[3]*(1-t)+uv[5]*t
 for(let x=0;x<width;x++){
 let k=x/width,s=lx+(rx-lx)*k,b=ly+(ry-ly)*k,ix=s|0,iy=b|0,fx=s-ix,fy=b-iy,j=(iy*src.width+ix)*4,d=src.data,n=(y*width+x)*4
 for(let i=0;i<3;i++){
 let top=d[j+i]*(1-fx)+d[j+4+i]*fx,bot=d[j+src.width*4+i]*(1-fx)+d[j+src.width*4+4+i]*fx
 img.data[n+i]=((1-fy)*top+fy*bot)*tint
 }
 img.data[n+3]=255
 }}
 g.putImageData(img,0,0)
 const tex=new T.CanvasTexture(target);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 m.material.dispose();m.material=new T.MeshBasicMaterial({map:tex})
 if(!render)m.userData.face=img
}
function veneer(x,y,z,w,h,code,uv,tint=1,flat=false){
 const m=mesh(new T.PlaneGeometry(w,h),0x212933,x,y,z)
 m.userData.sample={code,uv,tint,width:Math.min(1024,Math.max(128,Math.round(430*w))),height:Math.min(768,Math.max(64,Math.round(430*h)))}
 if(flat)m.rotation.x=-Math.PI/2
 mapInstrument(m);return m
}
function cabAccents(){
 part('Ключ и замок',-.72,1.96,2)
 cyl(.11,.33,-.77,.062,.157,steel)
 ring(.11,.32,-.674,.045,.009,chrome)
 rod([.105,.34,-.67],[.069,.34,-.58],.016,chrome)
 plate(.045,.353,-.494,.084,.049,.23,.021,rubber).rotation.y=-.28
 line3([[.14,.33,-.66],[.174,.244,-.59],[.176,.174,-.56],[.112,.205,-.576],[.096,.294,-.635]],.009,chrome)
 part('Сигнальные приборы у стекла',-1,2.1,0)
 for(let j=0;j<2;j++){
 let x=-1.42+j*.36
 plate(x,.474,-1.035,.316,.172,.31,.036,black)
 cyl(x,.595,-1.035,.065,.136,iron,'y')
 cyl(x,.735,-1.035,.136,.277,graphite)
 ring(x,.735,-.891,.119,.021,0x13191d)
 cyl(x,.735,-.895,.108,.023,0x243140)
 }
 part('Левая кнопочная панель',-1.6,-1.2,1.86)
 plate(-1.911,-.61,1.033,.317,.141,.46,.057,0x13181f)
 cyl(-1.911,-.588,1.266,.101,.07,0xa2a8b2)
 cyl(-1.911,-.588,1.317,.077,.068,0x851621)
 for(let i=0;i<4;i++)box(-2.01+.063*i,-.531,1.056,.044,.008,.072,0x50545c)
}
