
(()=>{"use strict";
const by=id=>document.getElementById(id),toggle=by("epMenuToggle"),nav=document.querySelector("header>nav"),tools=by("portalTools");if(!toggle||!nav||!tools)return;
const e=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const menu=e("dialog");menu.id="epSideMenu";menu.setAttribute("aria-label","Меню EpPROEKT");const head=e("div",null,"ep-menu-head"),title=e("strong","EpPROEKT"),close=e("button","×","round");close.type="button";close.setAttribute("aria-label","Закрыть меню");head.append(title,close);menu.append(head);
const group=(label,node)=>{const section=e("section",null,"ep-menu-group");section.append(e("small",label),node);menu.append(section);return section};
const links=e("div",null,"ep-trainlinks"),train=new URLSearchParams(location.search).get("train")||"ed4m";for(const [v,label] of [["ep2d","ЭП2Д"],["ed4m","ЭД4М"],["vl80k","ВЛ80К"]]){const a=e("a",label);a.href="?train="+v+"#model";if(v===train)a.setAttribute("aria-current","page");links.append(a)}
group("Подвижной состав",links);group("Разделы",nav);group("Аккаунт и инструменты",tools);
const opts=e("div",null,"ep-trainlinks");for(const [id,label] of [["sound","Звук"],["weather","Снег"]]){const b=e("button",label,"portal-btn");b.type="button";const update=()=>{b.textContent=label+" · "+(by(id).getAttribute("aria-pressed")==="true"?"вкл.":"выкл.")};update();b.onclick=()=>{by(id).click();update()};opts.append(b)}group("Настройки",opts);
document.body.append(menu);
function hide(){if(menu.open)menu.close()}
toggle.onclick=()=>{if(document.documentElement.classList.contains("ep-gated"))return;if(menu.open)hide();else{menu.showModal();toggle.setAttribute("aria-expanded","true")}};
close.onclick=hide;menu.addEventListener("close",()=>{toggle.setAttribute("aria-expanded","false");if(!document.querySelector("dialog[open]"))toggle.focus()});
menu.addEventListener("click",ev=>{if(ev.target===menu)hide();const link=ev.target.closest("a");if(link){hide();return}const b=ev.target.closest("button");if(b&&tools.contains(b))hide()},true);
new MutationObserver(()=>{if(document.documentElement.classList.contains("ep-gated"))hide()}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
window.epMenuBadge=n=>{const x=by("epMenuCount");n=Number(n)||0;x.hidden=n<=0;x.textContent=n>99?"99+":String(n);toggle.setAttribute("aria-label",n?"Открыть меню · "+n+" новых событий":"Открыть меню")};
window.dispatchEvent(new Event("scroll"));
})();
