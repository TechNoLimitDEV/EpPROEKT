// Orthographic depth buffer for devices without WebGL.
function software(quick=false){
const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h),pixels=im.data,depth=new Float32Array(w*h).fill(-1000)
world.updateMatrixWorld();camera.updateMatrixWorld()
let sx=w/(camera.right-camera.left),sy=h/(camera.top-camera.bottom)
const layers=[[],[]];root.traverse(o=>{if(o.isMesh&&o.parent.visible)layers[+o.material.transparent].push(o)})
for(let layer of layers)for(let obj of layer){
let tex=obj.userData.face,uv=obj.geometry.attributes.uv?.array;let geo=obj.geometry,m=obj.matrixWorld.elements,arr=geo.attributes.position.array,idx=geo.index?.array,norm=geo.attributes.normal.array,opacity=obj.material.opacity,color=obj.material.color.getHex(),R=color>>16,G=color>>8&255,B=color&255
let v=obj.userData.coords??=new Float32Array(arr.length),vlight=obj.userData.light??=new Float32Array(arr.length/3)
for(let i=0;i<arr.length;i+=3){
let x=arr[i],y=arr[i+1],z=arr[i+2]
v[i]=(m[0]*x+m[4]*y+m[8]*z+m[12])*sx+w/2;v[i+1]=h/2-(m[1]*x+m[5]*y+m[9]*z+m[13])*sy;v[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14]
x=norm[i];y=norm[i+1];z=norm[i+2]
let nx=m[0]*x+m[4]*y+m[8]*z,ny=m[1]*x+m[5]*y+m[9]*z,nz=m[2]*x+m[6]*y+m[10]*z
vlight[i/3]=.55+.18*ny+.49*Math.max(0,.35*nx+.78*ny+.5*nz)+.44*Math.pow(Math.max(0,.22*nx+.43*ny+.875*nz),24)+.2*Math.max(0,-nx)
}
for(let j=0;j<(idx?idx.length:v.length/3);j+=3){
let a=(idx?idx[j]:j)*3,b=(idx?idx[j+1]:j+1)*3,c=(idx?idx[j+2]:j+2)*3
let ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1],u=bx-ax,t=by-ay,p=cx-ax,q=cy-ay,det=u*q-t*p
if(obj.userData.train?Math.abs(det)<.000001:det>=-.000001)continue
let xmin=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),xmax=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),ymin=Math.max(0,Math.ceil(Math.min(ay,by,cy))),ymax=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
let l=((x-ax)*q-(y-ay)*p)/det,k=(u*(y-ay)-t*(x-ax))/det,f=1-l-k
if(l<-.00001||k<-.00001||f<-.00001)continue
let pos=x+y*w,z=v[a+2]*f+v[b+2]*l+v[c+2]*k;if(depth[pos]>z)continue
if(tex){
let A=a/3*2,Bb=b/3*2,C=c/3*2
let U=uv[A]*f+uv[Bb]*l+uv[C]*k,V=uv[A+1]*f+uv[Bb+1]*l+uv[C+1]*k
if(obj.userData.train){U-=Math.floor(U);V-=Math.floor(V)}
let off=(Math.min(tex.width-1,Math.floor(U*tex.width))+tex.width*Math.min(tex.height-1,Math.floor((1-V)*tex.height)))*4
let alpha=tex.data[off+3]/255*opacity
if(alpha<.25)continue
let ix=pos*4,light=obj.userData.train ? .79+.27*Math.min(1.2,vlight[a/3]):1
for(let n=0;n<3;n++)pixels[ix+n]=alpha*light*tex.data[off+n]+(1-alpha)*pixels[ix+n]
pixels[ix+3]=255;depth[pos]=z;continue
}
depth[pos]=z;let s=(vlight[a/3]*f+vlight[b/3]*l+vlight[c/3]*k)*opacity,o=pos*4
pixels[o]=pixels[o]*(1-opacity)+s*R;pixels[o+1]=pixels[o+1]*(1-opacity)+s*G;pixels[o+2]=pixels[o+2]*(1-opacity)+s*B;pixels[o+3]=255
}
}
}
ctx.putImageData(im,0,0)
}
