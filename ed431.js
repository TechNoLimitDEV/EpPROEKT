// ЭД4М-0431, Ford mondeo (CC BY 4.0). Mesh exported from Rzhd-ed4m.blend.
// Each triangle has three (x, y, z, u, v) tuples of little-endian Int16 values.
// The manifest lists section name, texture number and vertex count in file order.
const trainSections=[["air", 4, 6060], ["back", 6, 27516], ["back", 7, 2592], ["back", 8, 2736], ["back", 9, 864], ["backDoor", 10, 504], ["backDoor", 11, 168], ["body", 0, 13062], ["body", 3, 15240], ["body", 5, 387], ["desk", 0, 7149], ["doors", 2, 204], ["front", 6, 27516], ["front", 7, 2592], ["front", 8, 2736], ["front", 9, 864], ["frontDoor", 10, 576], ["frontDoor", 11, 168], ["glass", 2, 2058], ["glass", 3, 126], ["hood", 0, 1926], ["mate", 0, 3858], ["nose", 0, 8541], ["nose", 1, 1602], ["pilot", 0, 3858], ["roof", 4, 8283], ["salon", 2, 112119], ["support", 0, 291], ["under", 4, 23778], ["valve", 0, 1854], ["windows", 1, 504]]
const carParts={
 body:['Кузов',0,.4,-2.4],roof:['Крыша',0,1.56,0],air:['Крышевое оборудование',0,2.4,.75],
 nose:['Наружное оборудование кабины',-1.6,-.3,1],windows:['Остекление кабины',-1.1,1.3,0],
 glass:['Остекление салона',0,.57,1.9],salon:['Пассажирский салон',0,-.14,.42],
 doors:['Двери в салон',1.31,1,1],frontDoor:['Двери переднего тамбура',-1.32,.19,1.37],
 backDoor:['Двери заднего тамбура',1.32,.19,1.37],front:['Передняя тележка',-1.1,-1.66,0],
 back:['Задняя тележка',1.1,-1.66,0],under:['Подвагонное оборудование',0,-1.47,1.5],
 cab:['Пульт и кресла',-.32,.45,1.85]
}
const cabParts={
 support:['Тумбы пульта',0,-1.1,-.82],desk:['Столешница',0,-.55,1.3],hood:['Козырёк панели',0,1.38,-1.3],
 mate:['Кресло помощника',-1.7,-.3,1.79],pilot:['Кресло машиниста',1.37,-.31,1.98],
 valve:['Кран машиниста',1.86,.24,1.54]
}
// A direct visit to the cab only needs the six interior groups and their atlas.
const cabSections=trainSections.filter(([id])=>cabParts[id])
const file431=name=>'train0431/'+name+'?v=431r2'
let trainAsset,cabAsset,loading431,loadingCab,atlas431
async function trainMesh(cab=false){
 const compressed=!cab&&typeof DecompressionStream==='function'
 const path=cab?'cab.bin':compressed?'mesh.bin':'mesh-raw.bin'
 const response=await fetch(file431(path))
 if(!response.ok)throw Error(response.statusText)
 const bytes=await response.arrayBuffer()
 const raw=compressed&&new Uint8Array(bytes)[0]===31
  ?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :bytes
 const sections=cab?cabSections:trainSections
 if(raw.byteLength!==sections.reduce((s,[,,n])=>s+n*10,0))throw Error('Неполная модель')
 return {data:new Int16Array(raw),sections}
}
async function trainTexture(i){
 const image=new Image()
 image.src=file431(i+'.webp')
 await image.decode()
 if(render)return image
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=image.naturalWidth;c.height=image.naturalHeight
 g.drawImage(image,0,0)
 return g.getImageData(0,0,c.width,c.height)
}
function fetch431(cab=false){
 if(trainAsset)return Promise.resolve(trainAsset)
 if(!atlas431)atlas431=trainTexture(0).catch(error=>{atlas431=null;throw error})
 if(cab){
  if(!loadingCab)loadingCab=Promise.all([trainMesh(true),atlas431])
   .then(([mesh,atlas])=>cabAsset={...mesh,images:[atlas]})
   .catch(error=>{loadingCab=null;throw error})
  return loadingCab
 }
 if(!loading431)loading431=Promise.all([trainMesh(),Promise.all(Array.from({length:12},(_,i)=>i?trainTexture(i):atlas431))])
  .then(([mesh,images])=>trainAsset={...mesh,images})
  .catch(error=>{loading431=null;throw error})
 return loading431
}
function placeAsset(cab){
 const {data,images,sections}=trainAsset||cabAsset,parts=cab?cabParts:carParts,textures=[]
 for(const [key,def] of Object.entries(parts)){
  part(...def)
  let offset=0
  for(const [id,index,count] of sections){
   const start=offset
   offset+=count*5
   if((!cab&&cabParts[id]?'cab':id)!==key)continue
   const positions=new Float32Array(count*3),uv=new Float32Array(count*2)
   for(let j=0,k=start;j<count;j++,k+=5){
    const x=data[k]/3000,y=data[k+1]/3000,z=data[k+2]/3000
    positions[3*j]=cab?-2*x:y*.5
    positions[3*j+1]=cab?2*(z-1.91):(z-2.1)*.5
    positions[3*j+2]=cab?2*(y+9.07):x*.5
    uv[2*j]=data[k+3]/20000;uv[2*j+1]=data[k+4]/20000
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(positions,3))
   geo.setAttribute('uv',new T.BufferAttribute(uv,2))
   geo.computeVertexNormals()
   const obj=mesh(geo,0xffffff,0,0,0)
   obj.userData.train=true
   if(render){
    if(!textures[index]){
     const map=textures[index]=new T.Texture(images[index])
     map.needsUpdate=true;map.colorSpace=T.SRGBColorSpace
     map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
    }
    obj.material.map=textures[index]
   }else obj.userData.face=images[index]
   Object.assign(obj.material,{side:T.DoubleSide,roughness:.65,metalness:.015})
   if(id==='windows')Object.assign(obj.material,{transparent:true,opacity:.85,roughness:.28})
  }
 }
}
