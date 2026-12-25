const welcome=document.getElementById('welcome')
function finishIntro(){welcome.hidden=true}
function startIntro(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;welcome.hidden=false;setTimeout(finishIntro,3900)}
document.getElementById('skipIntro').onclick=finishIntro
welcome.addEventListener('animationend',e=>{if(e.target===welcome&&e.animationName==='fadeIntro')finishIntro()})
document.getElementById('replay').onclick=startIntro
try{if(!sessionStorage.getItem('ep-welcome-v2')){sessionStorage.setItem('ep-welcome-v2','1');startIntro()}}catch{startIntro()}
