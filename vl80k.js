
(()=>{"use strict";
const by=id=>document.getElementById(id),active=new URLSearchParams(location.search).get("train")?.toLowerCase()==="vl80k";
if(!active)return;
const hero=by("vlHero"), viewer=by("vlViewer"), state=by("vlState"), status=by("vlStatus"), local=by("vlLocal"), localBtn=by("vlLocalButton"), retry=by("vlRetry"), section=by("vlPage");
document.body.classList.add("vl80k-active");section.hidden=false;document.title="ВЛ80К · EpPROEKT — устройство электровоза";document.querySelector("footer .series").textContent="ВЛ80К";by("vlFooter").hidden=false;
document.querySelectorAll("nav a").forEach((a,i)=>{a.href=["#model","#vlFacts","#vlDevice","#vlManual"][i];if(i===3)a.textContent="Учебник"});
const search=by("vlSearch"),chapters=[...by("vlChapters").querySelectorAll(".vl-chapter")];
search.oninput=()=>{const q=search.value.toLocaleLowerCase("ru").trim().replaceAll("ё","е");chapters.forEach(c=>c.hidden=!c.textContent.toLocaleLowerCase("ru").replaceAll("ё","е").includes(q));by("vlEmpty").hidden=chapters.some(c=>!c.hidden)};
for(const id of ["gallery","quick","facts","device","manual"]){const e=by(id);if(e)e.hidden=true}
by("cabShortcut").hidden=true;
document.body.classList.remove("ed");
window.dispatchEvent(new Event("scroll"));
const views=[["35deg 74deg 105%","auto auto auto"],["0deg 90deg 100%","auto auto auto"],["90deg 85deg 100%","auto auto auto"],["-90deg 85deg 100%","auto auto auto"],["0deg 18deg 110%","auto auto auto"]];
let loaded=false,loading=false,objectURL=null,libPromise=null,chosen=0,markers=true,expanded=false;
function setStatus(title,body,show=true){by("vlStateTitle").textContent=title;status.textContent=body;state.hidden=!show}
function go(orbit,target,idx){viewer.setAttribute("camera-target",target);viewer.setAttribute("camera-orbit",orbit);chosen=idx;by("vlViews").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===idx)));if(viewer.jumpCameraToGoal)viewer.jumpCameraToGoal()}
function view(i){if(views[i])go(...views[i],i)}
by("vlViews").querySelectorAll("button").forEach((b,i)=>b.onclick=()=>view(i));
by("vlReset").onclick=()=>view(0);
by("vlRotate").onclick=()=>{const x=viewer.hasAttribute("auto-rotate");viewer.toggleAttribute("auto-rotate",!x);by("vlRotate").setAttribute("aria-pressed",String(!x));by("vlRotate").textContent=x?"Автовращение":"Остановить вращение"};
by("vlMarks").onclick=()=>{markers=!markers;viewer.querySelectorAll("[slot^=hotspot]").forEach(b=>b.hidden=!markers);by("vlMarks").setAttribute("aria-pressed",String(markers))};
function setExpanded(v){expanded=v;hero.classList.toggle("vl-expanded",v);by("vlFull").textContent=v?"Свернуть":"На весь экран";by("vlFull").setAttribute("aria-pressed",String(v))}
by("vlFull").onclick=async()=>{if(document.fullscreenElement===hero){await document.exitFullscreen();return}if(expanded){setExpanded(false);return}if(hero.requestFullscreen){try{await hero.requestFullscreen();return}catch{}}setExpanded(true)};
document.addEventListener("fullscreenchange",()=>{by("vlFull").textContent=document.fullscreenElement===hero?"Свернуть":"На весь экран";by("vlFull").setAttribute("aria-pressed",String(document.fullscreenElement===hero||expanded))});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&expanded)setExpanded(false)});
const parts=[["-4.86m 4.8m 0m","0deg 38deg 45%","Токоприёмник и крышевое оборудование"],["3.62m 0.75m 0m","0deg 87deg 50%","Ходовая часть и тележка"],["-8m 0.85m 0m","-90deg 85deg 45%","Автосцепка и буферный брус"],["0m 2.75m 1.5m","0deg 83deg 65%","Кузов и боковое оборудование"]];
function focusPart(i){const p=parts[i];if(!p)return;go(p[1],p[0],-1);by("vlFocus").textContent="Рассматриваем: "+p[2];hero.scrollIntoView({behavior:"smooth",block:"start"})}
document.querySelectorAll("[data-vl-part]").forEach(b=>b.onclick=()=>focusPart(Number(b.dataset.vlPart)));
function lib(){if(customElements.get("model-viewer"))return Promise.resolve();if(!libPromise)libPromise=new Promise((resolve,reject)=>{const s=document.createElement("script");s.type="module";s.src="https://cdn.jsdelivr.net/npm/@google/model-viewer@4.1.0/dist/model-viewer.min.js";s.onload=()=>customElements.whenDefined("model-viewer").then(resolve);s.onerror=()=>{libPromise=null;reject(Error("viewer library"))};document.head.append(s)});return libPromise}
viewer.addEventListener("load",()=>{loaded=true;loading=false;setStatus("","",false);view(0);by("vlFocus").textContent="Перетащите для вращения · Колесо или жест для масштаба"});
viewer.addEventListener("error",()=>{loading=false;loaded=false;retry.hidden=localBtn.hidden=false;setStatus("Модель не открылась","Проверьте соединение и повторите загрузку либо выберите исходный GLB-файл.")});
async function loadRemote(){if(loading||loaded)return;loading=true;retry.hidden=localBtn.hidden=true;setStatus("Загружаем ВЛ80К","При первом открытии загружается около 23 МБ; затем используется кэш браузера.");try{await lib();const url=new URL("vl80k.glb?asset=1",location.href);url.hash="";viewer.removeAttribute("src");viewer.setAttribute("src",url.href)}catch{loading=false;retry.hidden=localBtn.hidden=false;setStatus("Не удалось загрузить модель","Проверьте соединение и повторите загрузку.")}}
retry.onclick=()=>{retry.textContent="Повторить загрузку";loadRemote()};localBtn.onclick=()=>local.click();
local.onchange=async()=>{const f=local.files?.[0];if(!f)return;local.value="";if(!f.name.toLowerCase().endsWith(".glb")){setStatus("Неверный формат","Выберите файл с расширением .glb.");return}setStatus("Открываем локальный файл","Файл не отправляется на сервер.");try{await lib();if(objectURL)URL.revokeObjectURL(objectURL);objectURL=URL.createObjectURL(f);viewer.setAttribute("src",objectURL)}catch{setStatus("Не удалось открыть просмотрщик","Проверьте подключение к интернету.")}};
const startWhenAuthorized=()=>{if(!document.documentElement.classList.contains("ep-gated")){observer.disconnect();if(matchMedia("(max-width: 760px)").matches){viewer.setAttribute("shadow-intensity","0.35")}if(navigator.connection?.saveData){setStatus("ВЛ80К · экономия трафика","Включён режим экономии трафика. Нажмите для загрузки модели.");retry.textContent="Загрузить 3D-модель"}else if("IntersectionObserver" in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();if(!document.documentElement.classList.contains("ep-gated"))loadRemote()}},{rootMargin:"180px"});io.observe(hero)}else loadRemote()}};
const observer=new MutationObserver(startWhenAuthorized);observer.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});startWhenAuthorized();
})();
