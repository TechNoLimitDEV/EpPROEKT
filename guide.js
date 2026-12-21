const explanations={
'Ключ и замок':'Замок служит для включения органов управления пульта в рабочей кабине.',
'Сигнальные приборы у стекла':'Установлены над панелью в поле зрения машиниста. Маркировку этих приборов по фото определить нельзя.',
'Левая кнопочная панель':'Утопленная кнопка расположена у края столешницы. Её назначение по фотографии не подтверждено.',
'Левый контроллер · тяга и ЭДТ':'Левой рукояткой машинист задаёт тягу при разгоне и электродинамическое торможение (ЭДТ) при замедлении. В режиме ЭДТ тяговые двигатели работают как генераторы и создают тормозной момент.',
'Правый контроллер · КПТ':'КПТ — контроллер пневматического тормоза. Через него машинист управляет пневматическим и электропневматическим торможением. На пульте он выполняет привычную функцию рукоятки крана № 395. В описанной комплектации ЭП2Д для резервного управления остаётся кран № 394М-01.',
'Манометр ТЦ':'Манометр тормозных цилиндров (ТЦ) показывает давление воздуха, которое приводит в действие механический тормоз. По стрелке машинист видит, как наполняются и опорожняются цилиндры.',
'Манометр УР и ТМ':'Чёрная стрелка показывает давление в уравнительном резервуаре (УР), красная — в тормозной магистрали (ТМ). По двум стрелкам сравнивают заданное давление и фактическое давление в магистрали.',
'Манометр ПМ и ТЦ':'Чёрная стрелка показывает давление в питательной магистрали (ПМ), откуда сжатый воздух поступает к оборудованию. Красная — в тормозных цилиндрах (ТЦ) передней тележки головного вагона.',
'Поездная радиостанция':'Служит для переговоров с диспетчером, дежурными по станциям и другими машинистами. Клавиши и экран помогают выбрать канал связи.',
'Спиральный шнур':'Соединяет трубку с радиостанцией. Витки растягиваются, когда машинист подносит трубку к лицу.',
'Основной дисплей':'Выводит основные данные о движении поезда. Изображение на экране взято с присланной фотографии. Показания статичны.',
'Вспомогательный дисплей':'Предназначен для информации о состоянии оборудования и диагностических сообщений. Состав данных зависит от комплектации.',
'Световая сигнализация':'Цветные индикаторы сообщают о работе систем и предупреждают об изменении их состояния.',
'Кнопки и переключатели':'С этой панели машинист подаёт команды вспомогательным системам. Надписи на отдельных кнопках на снимке неразборчивы.',
'Блок клавиш':'Группа клавиш для выбора команд. Подписи отдельных клавиш на фотографии не читаются.',
'Правая кнопочная панель':'Кнопки и тумблеры сгруппированы под правой рукой машиниста. Точные обозначения отдельных цепей на фото не видны.',
'Кресло машиниста':'Поддерживает спину и руки машиниста и позволяет работать с пультом сидя.',
'Верхняя панель':'В верхней части кабины размещены светильники и крепления штор.',
'Пол и обшивка':'Пол служит основанием для кресла и пульта, а обшивка закрывает внутренние элементы кабины.',
'Панорамное стекло':'Через лобовое стекло машинист наблюдает за путём и сигналами. Щётки очищают зону обзора от осадков.',
'Столешница':'Несёт контроллеры и кнопочные панели. Изогнутая кромка оставляет место перед креслом машиниста.',
'Тумбы пульта':'Поддерживают столешницу. За крышками расположено оборудование пульта, а прорези обеспечивают вентиляцию.',
'Вставка пульта':'Служит монтажным основанием для обеих рукояток и отделяет их рабочую зону от светлой столешницы.',
'Козырёк панели':'Затеняет экраны и стекло приборов, уменьшая блики.'
}
function explain(name){
 if(name.startsWith('Солнцезащитная'))return 'Штора закрывает верхнюю часть лобового стекла от прямого солнечного света.'
 if(name.startsWith('Боковое'))return 'Позволяет наблюдать за платформой и обстановкой сбоку от кабины.'
 return explanations[name]
}
const keyParts=[
 ['Левый контроллер · тяга и ЭДТ','Тяга и ЭДТ',[-.826,-.27,.064],[.449,.743]],
 ['Правый контроллер · КПТ','КПТ',[1.06,-.255,-.068],[.634,.673]],
 ['Манометр ТЦ','ТЦ',[-1.437,.14,-.484],[.279,.628]],
 ['Манометр УР и ТМ','УР / ТМ',[1.415,.19,-.522],[.588,.537]],
 ['Манометр ПМ и ТЦ','ПМ / ТЦ',[1.783,.19,-.42],[.63,.532]]
]
let chosen='',marks=true
function guideStart(){
 chosen=keyParts[0][0];marks=true;shotIndex=0;$('#angles').hidden=current!==7;$('#angle').textContent='1 / 5'
 $('#help').hidden=$('#marks').hidden=current!==7
 $('#desc').hidden=current===7
 $('#scene>span').textContent=current===7?'Выберите прибор на модели или в списке':'Перетащите для вращения · Нажмите на деталь'
 $('#scene').classList.toggle('driving',current===7)
 $('#pins3d').innerHTML=current===7?keyParts.map(([name],i)=>'<button aria-label="'+name+'" title="'+name+'" onclick="choose('+groups.findIndex(g=>g.name===name)+')">'+(i+1)+'</button>').join(''):''
 $('#choices').innerHTML=current===7?keyParts.map(([name,label],i)=>'<button onclick="choose('+groups.findIndex(g=>g.name===name)+')">'+(i+1)+' · '+label+'</button>').join(''):''
 if(current===7)choose(groups.findIndex(g=>g.name===chosen))
}
function choose(index){
 chosen=groups[index].name
 $('#partTitle').textContent=chosen;$('#explain').textContent=explain(chosen)
 $('#focusPart').hidden=!keyParts.find(k=>k[0]===chosen)
 for(let sel of ['#pins3d','#choices'])Array.from($(sel).children).forEach((el,i)=>el.setAttribute('aria-pressed',String(keyParts[i][0]===chosen)))
 $('aside').scrollTop=0
}
function locate(){
 let k=keyParts.find(p=>p[0]===chosen);if(!k)return
 dashboard()
 let group=groups.find(g=>g.name===chosen)
 let center=new T.Vector3(...k[2]).add(group.position).applyQuaternion(root.quaternion)
 root.position.copy(center).negate()
 magnify=4;size()
}
function placeMarks(){
 if(current!==7)return
 let isPhoto=!$('#reference').hidden
 let W=view.clientWidth,H=view.clientHeight,points=positions[shotIndex],S=Math.min(W/1536,H/points[0])
 let nodes=$('#pins3d').children
 for(let j=0;j<keyParts.length;j++){
 let [name,,point,photo]=keyParts[j],node=nodes[j],g=groups.find(g=>g.name===name)
 let p=new T.Vector3(...point).applyMatrix4(g.matrixWorld).project(camera)
 let x=isPhoto?W/2+(points[j+1][0]-768)*S:(1+p.x)*W/2
 let y=isPhoto?H/2+(points[j+1][1]-points[0]/2)*S:(1-p.y)*H/2
 let delta=j<2?1:-1
 let dx=[-12,12,0,-15,15][j]
 let dy=delta*(isPhoto?Math.max(28,S*81):Math.min(90,Math.max(31,W*magnify*.036)))
 if(y+dy<17||y+dy>H-17)dy=-dy;node.hidden=!marks||x<0||x>W||y<0||y>H
 node.style.left=x+'px';node.style.top=y+'px'
 node.style.setProperty('--dx',dx+'px');node.style.setProperty('--dy',dy+'px')
 node.style.setProperty('--len',Math.hypot(dx,dy)+'px');node.style.setProperty('--ang',Math.atan2(-dx,dy)+'rad')
 }
}
$('#marks').onclick=()=>{marks=!marks;$('#marks').setAttribute('aria-pressed',String(marks));placeMarks()}
let shotIndex=0
const positions=[
 [912,[502,436],[883,532],[486,229],[1157,301],[1241,343]],
 [1157,[686,853],[972,777],[426,722],[899,618],[969,612]],
 [1024,[745,623],[1041,557],[533,507],[997,405],[1052,410]],
 [957,[855,658],[1252,623],[553,501],[1188,439],[1262,438]],
 [873,[815,769],[1345,690],[504,505],[1220,409],[1332,418]]
]
function photoStep(n){
 shotIndex=(shotIndex+5+n)%5
 $('#reference img').src='cab'+shots[shotIndex]+'.webp'
 $('#angle').textContent=(shotIndex+1)+' / 5'
 placeMarks()
}
$('#reference img').onclick=e=>{
 if(current!==7)return
 let H=positions[shotIndex][0],s=Math.min(view.clientWidth/1536,view.clientHeight/H)
 let x=(e.offsetX-view.clientWidth/2)/s+768,y=(e.offsetY-view.clientHeight/2)/s+H/2
 let ds=positions[shotIndex].slice(1).map(([a,b])=>Math.hypot(x-a,y-b)),d=Math.min(...ds)
 if(d<93)choose(groups.findIndex(g=>g.name===keyParts[ds.indexOf(d)][0]))
}
