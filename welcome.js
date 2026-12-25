const welcome=document.getElementById('welcome')
let welcomeTimer
function finishIntro(){clearTimeout(welcomeTimer);welcome.hidden=true}
function startIntro(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;clearTimeout(welcomeTimer);welcome.hidden=true;void welcome.offsetWidth;welcome.hidden=false;welcomeTimer=setTimeout(finishIntro,3900)}
document.getElementById('skipIntro').onclick=finishIntro
welcome.addEventListener('animationend',e=>{if(e.target===welcome&&e.animationName==='fadeIntro')finishIntro()})
document.getElementById('replay').onclick=startIntro
try{if(!sessionStorage.getItem('ep-welcome-v2')){sessionStorage.setItem('ep-welcome-v2','1');startIntro()}}catch{startIntro()}
