const welcome=document.getElementById('welcome')
const finishIntro=()=>welcome.remove()
document.getElementById('skipIntro').onclick=finishIntro
welcome.addEventListener('animationend',e=>{if(e.animationName==='fadeIntro')finishIntro()})
setTimeout(finishIntro,3600)
const support=document.getElementById('support'),hideSupport=document.getElementById('hideSupport')
let since=Date.now()
try{
 since=Number(sessionStorage.getItem('ep-visit'))||since
 sessionStorage.setItem('ep-visit',String(since))
 support.hidden=sessionStorage.getItem('ep-hide')==='1'
}catch{support.hidden=false}
const unlock=()=>{hideSupport.hidden=false}
setTimeout(unlock,Math.max(0,60000-(Date.now()-since)))
hideSupport.onclick=()=>{support.hidden=true;try{sessionStorage.setItem('ep-hide','1')}catch{}}
