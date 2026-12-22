const welcome=document.getElementById('welcome')
function finishIntro(){welcome.hidden=true}
document.getElementById('skipIntro').onclick=finishIntro
welcome.addEventListener('animationend',e=>{if(e.animationName==='fadeIntro')finishIntro()})
document.getElementById('replay').onclick=()=>{welcome.hidden=false;document.getElementById('skipIntro').focus()}
