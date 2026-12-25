
(()=>{"use strict";
const by=id=>document.getElementById(id), config=window.EP_PORTAL_CONFIG||{}, active=!!config.enabled;
const read=(key,fallback=null)=>{try{return JSON.parse(localStorage.getItem("ep-portal-"+key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem("ep-portal-"+key,JSON.stringify(value))}catch{}};
const themes=["blue","violet","mint","amber","rose"];
const applyTheme=t=>{if(!themes.includes(t))t="blue";if(t==="blue")delete document.documentElement.dataset.epTheme;else document.documentElement.dataset.epTheme=t;by("portalTheme").value=t;write("theme",t)};
applyTheme(read("theme","blue"));by("portalTheme").onchange=e=>applyTheme(e.target.value);
const gate=by("portalGate"), status=by("portalGateStatus"), authForm=by("portalAuth"), surveyForm=by("portalSurvey"), profileForm=by("portalProfile");
let client=null,user=null,registration=false,busy=false,profile=null,admin=false;
const message=(s)=>{status.textContent=s||""};
const gateMode=mode=>{document.documentElement.classList.toggle("ep-gated",mode!=="none");gate.hidden=mode==="none";authForm.hidden=mode!=="auth";surveyForm.hidden=mode!=="survey";profileForm.hidden=mode!=="profile";by("portalAuthTitle").textContent=({auth:"Вход в EpPROEKT",survey:"Настроим маршрут",profile:"Ваш профиль",loading:"Подключаемся",error:"Нет подключения"})[mode]||"";message("");};
const surveyOptions=["learn","explore","review","play","skip"];
function authMode(signup){registration=signup;by("epRegistrationNameLabel").hidden=!signup;by("epRegistrationName").required=signup;by("epRegistrationName").disabled=!signup;by("portalAuthTitle").textContent=signup?"Создать аккаунт":"Вход в EpPROEKT";by("portalSubmit").textContent=signup?"Зарегистрироваться":"Войти";by("portalSwitch").textContent=signup?"Уже есть аккаунт":"Создать аккаунт";by("portalPassword").autocomplete=signup?"new-password":"current-password";message("")}
by("portalSwitch").onclick=()=>authMode(!registration);
const rpc=async(name,args={})=>{const {data,error}=await client.rpc(name,args);if(error)throw error;return data};
const errors={invalid_credentials:"Неверная почта или пароль.",email_not_confirmed:"Подтвердите адрес электронной почты.",weak_password:"Используйте более сложный пароль.",over_email_send_rate_limit:"Слишком много запросов. Попробуйте позже.",23505:"Этот логин уже занят."};
const errorText=e=>e?.message==="Invalid username"?"Ник: 3–20 латинских букв, цифр или подчёркиваний.":errors[e?.code]||"Не удалось выполнить действие. Проверьте данные и попробуйте ещё раз.";
function publicMode(){by("portalAccount").hidden=true;by("portalAdmin").hidden=true;by("portalLeaderboardCaption").textContent="Локальный результат · общий рейтинг появится после подключения аккаунтов.";if(!read("survey"))gateMode("survey");else gateMode("none");renderDemo()}
async function connect(){
 gateMode("loading");
 try{
  if(!config.url||!config.key)throw Error("config");
  await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";s.onload=resolve;s.onerror=reject;document.head.append(s)});
  client=window.supabase.createClient(config.url,config.key);
  const {data,error}=await client.auth.getUser();
  if(error||!data.user){gateMode("auth");authMode(false)}else await enter(data.user);
  client.auth.onAuthStateChange((event)=>{if(event==="SIGNED_OUT"){window.epCommunityExit?.();window.epModelExit?.();user=null;profile=null;admin=false;by("portalAdmin").hidden=true;by("portalAccount").hidden=true;gateMode("auth");authMode(false)}});
 }catch(e){gateMode("error");message("Сервис аккаунтов недоступен. Обновите страницу позже.");}
}
async function enter(u){
 user=u;
 if(!u.email_confirmed_at){await client.auth.signOut();gateMode("auth");message("Подтвердите адрес почты перед входом.");return}
 try{
  const {data,error}=await client.from("ep_profiles").select("username,survey,role,verified").eq("id",u.id).maybeSingle();if(error)throw error;
  profile=data;by("portalAccount").hidden=false;by("portalAccountName").textContent=data?.username||"Аккаунт";
  if(!profile){const preferred=u.user_metadata?.preferred_username;by("portalUsername").value=typeof preferred==="string"&&/^[A-Za-z0-9_]{3,20}$/.test(preferred)?preferred:"";gateMode("profile");return}
  if(!profile.survey){gateMode("survey");return}
  admin=await rpc("ep_is_admin");
  gateMode("none");by("portalAdmin").hidden=!admin;by("portalLeaderboardCaption").textContent="Общий рейтинг по результатам викторины.";
  window.epRefreshLeaderboard=loadBoard;
  window.epCommunityProfile=async()=>{const {data,error}=await client.from("ep_profiles").select("username,survey,role,verified").eq("id",user.id).single();if(error)throw error;return data};
  window.epModelEnter?.(client,rpc,admin);
  await Promise.allSettled([loadBoard(),loadQuiz(),window.epCommunityEnter?.(rpc,profile,admin)]);
 }catch(e){gateMode("error");message("Не удалось загрузить профиль. Проверьте подключение базы данных.")}
}
authForm.onsubmit=async e=>{
 e.preventDefault();if(busy||!client)return;busy=true;by("portalSubmit").disabled=true;
 try{
  const email=by("portalEmail").value.trim(),password=by("portalPassword").value;
  const result=registration?await client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname,data:{preferred_username:by("epRegistrationName").value.trim()}}}):await client.auth.signInWithPassword({email,password});
  if(result.error)throw result.error;
  by("portalPassword").value="";
  if(result.data.session&&result.data.user)await enter(result.data.user);
  else{authMode(false);message("Если регистрация прошла успешно, подтвердите почту по ссылке из письма, затем войдите.")}
 }catch(err){message(errorText(err))}finally{busy=false;by("portalSubmit").disabled=false}
};
profileForm.onsubmit=async e=>{
 e.preventDefault();if(busy||!user)return;busy=true;
 try{await rpc("ep_create_profile",{p_username:by("portalUsername").value.trim()});await rpc("ep_set_role",{p_role:by("epSignupRole").value});await enter(user)}catch(err){message(errorText(err))}finally{busy=false}
};
surveyForm.onsubmit=async e=>{
 e.preventDefault();if(busy)return;const v=by("portalPurpose").value;if(!surveyOptions.includes(v)){message("Выберите вариант.");return}
 busy=true;try{if(active){await rpc("ep_save_survey",{p_survey:v});await enter(user)}else{write("survey",v);gateMode("none");renderDemo()}}catch(err){message(errorText(err))}finally{busy=false}
};
by("portalLogout").onclick=async()=>{try{const {error}=await client.auth.signOut();if(error)throw error}catch{by("portalQuizStatus").textContent="Не удалось выйти."}};
const questionBox=by("portalQuestion"), answersBox=by("portalAnswers"), quizStatus=by("portalQuizStatus"), nextBtn=by("portalNext"), board=by("portalBoard");
const demo=[
 ["Как называется устройство для соединения вагонов?",["Автосцепка","Токоприёмник","Компрессор"],0],
 ["Для чего нужен токоприёмник?",["Для охлаждения","Для съёма тока с контактного провода","Для закрытия дверей"],1],
 ["Что поддерживает кузов вагона и направляет колёсные пары?",["Пантограф","Межвагонный переход","Тележка"],2],
 ["Как называется кабина, из которой управляют поездом?",["Кабина машиниста","Тамбур","Салон"],0],
 ["Какой элемент передаёт вращение от двигателя колёсной паре?",["Фара","Редуктор","Дверь"],1],
 ["Что смягчает удары от пути?",["Подвеска","Автосцепка","Стеклопакет"],0],
 ["Какое устройство создаёт запас сжатого воздуха?",["Фара","Компрессор","Стеклоочиститель"],1],
 ["Какой ток используют ЭП2Д и ЭД4М?",["Переменный","Постоянный","Только аккумуляторный"],1]
];
let demoIndex=0,demoScore=0,answering=false,currentQuestion=null;
function renderQuestion(q,opts,handler){questionBox.textContent=q;answersBox.replaceChildren();quizStatus.textContent="";nextBtn.hidden=true;answering=false;opts.forEach((opt,i)=>{const b=document.createElement("button");b.type="button";b.textContent=opt;b.onclick=()=>handler(i);answersBox.append(b)})}
function disableAnswers(){answersBox.querySelectorAll("button").forEach(b=>b.disabled=true)}
function renderDemo(){if(active)return;if(demoIndex>=demo.length){questionBox.textContent="Маршрут завершён!";answersBox.replaceChildren();quizStatus.textContent="Результат: "+demoScore+" / "+demo.length;nextBtn.hidden=false;nextBtn.textContent="Начать заново";return}
 const [q,opts,correct]=demo[demoIndex];renderQuestion(q,opts,i=>{if(answering)return;answering=true;disableAnswers();if(i===correct){demoScore++;quizStatus.textContent="Верно! +1 балл"}else quizStatus.textContent="Правильный ответ: "+opts[correct];write("best",Math.max(read("best",0),demoScore));demoIndex++;nextBtn.hidden=false;nextBtn.textContent="Следующий вопрос";localBoard()});localBoard()
}
function localBoard(){board.replaceChildren();addRow(board,["Ваш лучший результат",read("best",0)+" / "+demo.length])}
function addRow(container,values){const tr=document.createElement("tr");values.forEach(v=>{const td=document.createElement("td");td.textContent=String(v);tr.append(td)});container.append(tr)}
async function loadBoard(){try{const data=await rpc("ep_leaderboard");board.replaceChildren();if(!data?.length)addRow(board,["Пока нет результатов","—"]);else data.forEach((r,i)=>addRow(board,[(i+1)+". "+r.username,r.score]))}catch{board.replaceChildren();addRow(board,["Рейтинг недоступен","—"])}}
async function loadQuiz(){
 try{const data=await rpc("ep_next_question");currentQuestion=data?.[0];if(!currentQuestion){questionBox.textContent="Вы прошли все задания!";answersBox.replaceChildren();quizStatus.textContent="Результат сохранён в рейтинге.";nextBtn.hidden=true;return}
 const q=currentQuestion;renderQuestion(q.prompt,q.options,async i=>{if(answering)return;answering=true;disableAnswers();try{const result=await rpc("ep_answer",{p_question:q.id,p_choice:i});quizStatus.textContent=result?"Верно! +1 балл":"Ответ принят. Балл не начислен.";nextBtn.hidden=false;nextBtn.textContent="Следующий вопрос";await loadBoard()}catch{quizStatus.textContent="Не удалось сохранить ответ. Обновите вопрос.";nextBtn.hidden=false;nextBtn.textContent="Обновить вопрос"}})
 }catch{questionBox.textContent="Викторина недоступна";answersBox.replaceChildren();nextBtn.hidden=false;nextBtn.textContent="Повторить"}
}
nextBtn.onclick=()=>{if(active)loadQuiz();else{if(demoIndex>=demo.length){demoIndex=0;demoScore=0}renderDemo()}};
by("portalAdmin").onclick=async()=>{
 if(!admin)return;
 const dlg=by("portalAdminDialog");dlg.showModal();by("portalAdminStatus").textContent="Загрузка…";
 try{const result=await rpc("ep_admin_overview");by("portalAdminStatus").textContent="Аккаунтов: "+result.users+" · Профилей: "+result.profiles+" · Ответов: "+result.answers;
 const t=by("portalAdminData");t.replaceChildren();const labels={learn:"Изучение устройства",explore:"3D-галерея",review:"Оценка проекта",play:"Викторина",skip:"Без ответа"};Object.entries(result.survey||{}).forEach(([k,v])=>addRow(t,[labels[k]||k,v]));
 }catch{by("portalAdminStatus").textContent="Нет доступа или ошибка подключения."}
};
by("portalAdminClose").onclick=()=>by("portalAdminDialog").close();
if(active)connect();else{gateMode("error");message("Сервис аккаунтов временно недоступен.");}
})();
