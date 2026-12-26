// The walkthrough shares the renderer, kitchen controls and finish presets with the floor plan.
const css=`
body.visiting{--rim:clamp(16px,2.4vw,36px);--bottom:max(var(--rim),env(safe-area-inset-bottom));background:#221f1c;overflow:hidden}
.visiting header,.visiting :is(#views,#hint,#flight),.visiting aside:not(.vd-open),.visiting aside>:not(#studio,#prefs,.vd-head,.vd-footer){display:none!important}
.visiting main,.visiting section{display:block;position:fixed;inset:0;height:100dvh;background:#221f1c}
.visiting section{z-index:0}
#visitHud{position:fixed;inset:0;pointer-events:none;z-index:2;color:#fff;user-select:none;-webkit-user-select:none;
 background:linear-gradient(180deg,#1b141040,transparent 125px),linear-gradient(0deg,#1b141033,transparent 120px)}
#visitHud button,#visitHud a,.visiting #pad button{pointer-events:auto;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#visitHud button,.visiting #pad button{display:inline-flex;justify-content:center;align-items:center;gap:8px;
 height:38px;min-width:38px;padding:0 15px;border-radius:32px;background:transparent;color:inherit;white-space:nowrap;
 font:500 14px/1 system-ui;transition:background .16s,color .16s}
#visitHud svg,.vd-head svg{width:18px;height:18px;flex-shrink:0;vertical-align:middle}
#visitHud .vd-glass,.visiting #pad{display:flex;align-items:center;gap:1px;border-radius:40px;padding:4px;
 color:#fff;background:rgba(31,29,25,.72);backdrop-filter:blur(19px);-webkit-backdrop-filter:blur(19px);
 box-shadow:0 1px 5px #1c110b1c,0 6px 22px #1c110b18,inset 0 0 0 1px #ffffff38}
#visitHud button.vd-icon{padding:0}
#visitHud .vd-top{position:absolute;top:max(var(--rim),env(safe-area-inset-top));left:var(--rim);right:var(--rim);
 display:flex;align-items:center;gap:10px}
#visitHud .vd-home{display:flex;align-items:center;gap:12px;margin-right:auto;text-decoration:none;color:#fff;
 font:600 16px system-ui;letter-spacing:-.3px;white-space:nowrap;padding:9px 0;text-shadow:0 1px 8px #0009}
#visitHud .vd-home span{font-size:14px;font-weight:450;opacity:.93;letter-spacing:0;border-left:1px solid #fff9;padding-left:13px}
#visitHud .vd-home svg{width:20px;height:20px;filter:drop-shadow(0 1px 3px #0006)}
#visitHud .vd-nav{position:absolute;bottom:var(--bottom);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px}
#visitHud .vd-play{color:#2c241d;background:#fff6e8;height:46px;padding:0 20px;box-shadow:0 4px 16px #2c201933}
#visitHud .vd-play svg{width:15px;height:15px}
#visitHud .vd-help{position:absolute;left:var(--rim);bottom:calc(var(--bottom) + 4px);font:500 12px/1.65 system-ui;text-shadow:0 1px 5px #000b}
#visitHud .vd-help b{font-weight:650;letter-spacing:.6px}
#visitHud button[aria-pressed=true]:not(.vd-play){background:#fffaf0;color:#28231f}
#visitHud button:focus-visible,#visitHud a:focus-visible{outline:2px solid #ffe4ae;outline-offset:3px}
#visitHud .vd-split{width:1px;height:16px;background:#fff4;margin:0 2px}
@media(hover:hover){
 #visitHud button:not([aria-pressed=true],.vd-play):hover,.visiting #pad button:hover{background:#ffffff20}
 #visitHud .vd-play:hover{background:white}
 #visitHud .vd-home:hover{opacity:.82}
}
.visiting #pad{display:none!important;width:max-content;bottom:var(--bottom);left:var(--rim);z-index:1}
.visiting #pad button{height:42px;width:42px;padding:0;box-shadow:none;touch-action:none;user-select:none;-webkit-user-select:none}
.visiting #pad button:active{background:#fff3}
.visiting #pad svg{pointer-events:none}
.visiting.vd-clear :is(#visitHud,#pad),.visiting.vd-drawer :is(#visitHud,#pad){display:none!important}
.visiting aside.vd-open{position:fixed;top:12px;right:12px;bottom:12px;width:min(380px,100% - 24px);z-index:4;
 overflow:auto;overscroll-behavior:contain;color:#332c24;background:#fbf9f5;border-radius:22px;box-shadow:0 10px 40px #241b1538;
 padding:0 18px 22px;scrollbar-width:thin;scrollbar-color:#d6cdbf transparent}
.vd-head{display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:1;
 padding:14px 0;background:#fbf9f5;border-bottom:1px solid #ded9d0}
.vd-head b{font:500 23px/1.1 Georgia,serif}
.visiting .vd-head button{padding:8px;border-radius:50%}
.visiting #studio{background:transparent!important;padding:0!important;margin:0!important}
.visiting #studio summary,.visiting #showKitchen{display:none}
.visiting #studio button,.visiting aside select,.visiting .vd-head button{background:#ede8df;color:#31271f;font-size:13px}
.visiting #studio button:hover,.visiting .vd-head button:hover{background:#e2d9cb}
.visiting #studio .on,.visiting #studio #conceptOpen{color:white;background:#4b4035!important}
.visiting #studio .line button{flex:1}
.visiting #studio .line:has(>[hidden]:only-child){display:none}
.visiting #studio p{display:flex;align-items:center;gap:8px}
.visiting #studio p:before{content:'Вариант отделки';margin-right:auto}
.visiting #studio p button{min-width:40px}
.visiting aside input{accent-color:#795c3f!important}
.visiting #prefs{gap:4px}
.visiting aside input[type=checkbox]{width:auto;margin:0 6px 0 0}.visiting aside label{margin:6px 0;font-size:14px}
.visiting aside small,.vd-footer{color:#675d52;font-size:13px}
.visiting #score{background:#eee9e1!important}
.visiting .surface{grid-template-columns:1fr 45px 96px}
.visiting .surface input{min-width:30px}
.visiting .surface input::-webkit-color-swatch{border:none;border-radius:6px}
.visiting .vd-footer{display:block;border-top:1px solid #ded9d0;padding-top:14px;margin-top:12px}
@media(max-width:980px){#visitHud .vd-help{display:none}}
@media(any-pointer:coarse),(max-width:760px){
 .visiting #pad:not([hidden]){display:flex!important}
 #visitHud .vd-help{display:none}
 #visitHud .vd-nav{left:auto;right:var(--rim);transform:none}
}
@media(max-width:790px){
 #visitHud .vd-top{gap:6px}
 #visitHud .vd-light span,#visitHud .vd-home span,#visitHud #vd-settings span{display:none}
 #visitHud button#vd-settings,#visitHud .vd-light button{padding:0}
 #visitHud .vd-nav{left:50%;right:auto;transform:translateX(-50%);gap:8px}
 #visitHud .vd-nav button{padding:0 11px;font-size:13px}
 .visiting #pad{bottom:calc(var(--bottom) + 58px)}
 #visitHud .vd-play{height:44px}
}
@media(max-width:620px){
 body.visiting{--rim:12px}
 #visitHud .vd-home{gap:7px;font-size:15px}
 #visitHud .vd-nav{width:calc(100% - 24px);justify-content:center}
 #visitHud .vd-nav .vd-glass{flex:1;max-width:380px}
 #visitHud .vd-nav .vd-glass button{flex:1;padding:0 4px;font-size:clamp(11px,3.3vw,13px)}
 #visitHud button.vd-play{width:46px;padding:0}
 #visitHud .vd-play span{display:none}
 .visiting #pad{padding:3px}
 .visiting #pad button{height:38px;width:38px}
 .visiting aside.vd-open{top:auto;bottom:0;right:0;width:100%;height:52dvh;border-radius:20px 20px 0 0;padding-bottom:calc(16px + env(safe-area-inset-bottom))}
}
@media(max-height:500px) and (min-width:630px){
 body.visiting{--rim:10px}
 .visiting #pad{bottom:var(--bottom)}
 #visitHud .vd-nav{right:var(--rim);left:auto;transform:none}
 #visitHud .vd-nav button{font-size:12px;padding:0 9px}
}
@media(max-width:360px){#visitHud .vd-home svg{display:none}#visitHud .vd-top{gap:5px}}
`

const paths={
 house:'<path d="M3 20V9l9-6 9 6v11h-7v-7h-4v7Z"/>',
 light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 dark:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
 settings:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 hide:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
 play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" fill="currentColor" rx="2"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 arrow:'<path d="m6 13 6-6 6 6M12 7v12"/>'
}
const icon=name=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'

export function visit({resize,toggleTour,viewpoint,exitPointer,walkLink}){
 const params=new URLSearchParams(location.search)
 if(!params.has('visit'))return {tourState(){}}
 const id=k=>document.getElementById(k),body=document.body,drawer=document.querySelector('main>aside'),canvas=document.querySelector('section canvas')
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 body.classList.add('visiting')
 const hud=document.createElement('div')
 hud.id='visitHud'
 hud.innerHTML=`
 <div class="vd-top">
 <a href="./" class="vd-home" title="Открыть основной проект дома" aria-label="Дом 23 · Весь проект">${icon('house')}Дом 23<span>Кухня</span></a>
 <div class="vd-glass vd-light" role="group" aria-label="Освещение">
 <button id="vd-day" title="День" aria-label="День">${icon('light')}<span>День</span></button>
 <button id="vd-night" title="Вечер" aria-label="Вечер">${icon('dark')}<span>Вечер</span></button>
 </div>
 <div class="vd-glass">
 <button id="vd-settings" aria-label="Отделка и техника" title="Отделка, техника и тест FPS" aria-controls="vd-drawer" aria-expanded="false">${icon('settings')}<span>Настройки</span></button>
 <i class="vd-split"></i><button id="vd-hide" class="vd-icon" title="Скрыть интерфейс · вернуть клавишей H или касанием" aria-label="Скрыть интерфейс">${icon('hide')}</button>
 </div>
 </div>
 <div class="vd-help"><b>WASD</b>　Ходить　 ·　 <b>Esc</b>　Курсор<br>Клик по комнате для обзора</div>
 <div class="vd-nav">
 <div role="group" aria-label="Ракурс" class="vd-glass">
 ${['Общий','Мойка','Стол','Техника'].map((name,i)=>'<button data-view="'+i+'">'+name+'</button>').join('')}
 </div>
 <button id="vd-tour" class="vd-play"></button>
 </div>`
 body.append(hud)
 drawer.id='vd-drawer';drawer.setAttribute('aria-label','Настройки кухни')
 drawer.insertAdjacentHTML('afterbegin','<div class="vd-head"><b>Отделка и техника</b><button id="vd-close" aria-label="Закрыть настройки">'+icon('close')+'</button></div>')
 drawer.insertAdjacentHTML('beforeend','<a class="vd-footer" href="./">Открыть основной проект дома ↗</a>')
 const settings=id('vd-settings'),studio=id('studio'),button=id('vd-tour')
 studio.open=true
 // Keep the existing, wired controls and prioritize materials over diagnostics.
 const grid=studio.querySelector('div'),target=id('real').parentElement
 grid.prepend(id('finishes'))
 const share=document.createElement('button')
 share.textContent='Скопировать ссылку на этот вариант'
 share.className='on'
 share.onclick=async()=>{
  const text=walkLink()
  try{
   await navigator.clipboard.writeText(text)
   share.textContent='Ссылка скопирована'
   setTimeout(()=>share.textContent='Скопировать ссылку на этот вариант',2300)
  }catch{window.prompt('Скопируй ссылку на кухню',text)}
 }
 id('finishes').after(share,id('island').parentElement,id('door').parentElement)
 id('conceptOpen').textContent='Сравнить с визуализациями'

 grid.append(target,id('score'),id('copyFPS').parentElement,id('pastFPS'))
 const cams=[...hud.querySelectorAll('[data-view]')]
 let active=false,hidden=false
 function select(i){cams.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))}
 function tourState(on){
  active=!!on
  if(active)select(-1)
  button.title=active?'Остановить экскурсию':'Экскурсия по кухне · 20 секунд'
  button.setAttribute('aria-label',button.title)
  button.setAttribute('aria-pressed',String(active))
  button.innerHTML=icon(active?'stop':'play')+'<span>'+(active?'Остановить':'Экскурсия')+'</span>'
 }
 function light(){
  const night=id('light').textContent.trim()==='День'
  id('vd-day').setAttribute('aria-pressed',String(!night))
  id('vd-night').setAttribute('aria-pressed',String(night))
 }
 function open(show){
  if(show){exitPointer();if(active)toggleTour()}
  body.classList.toggle('vd-drawer',show)
  drawer.classList.toggle('vd-open',show)
  settings.setAttribute('aria-expanded',String(show))
  ;(show?id('vd-close'):settings).focus({preventScroll:true})
 }
 function visibility(){body.classList.toggle('vd-clear',hidden||document.pointerLockElement===canvas)}
 function clean(on){hidden=on;visibility()}
 function resetView(){if(!active)select(-1)}
 settings.onclick=()=>open(true)
 id('vd-close').onclick=()=>open(false)
 id('vd-hide').onclick=()=>clean(true)
 button.onclick=()=>{exitPointer();toggleTour()}
 cams.forEach((b,i)=>b.onclick=()=>{exitPointer();if(active)toggleTour();viewpoint(i);select(i)})
 for(const name of ['vd-day','vd-night'])id(name).onclick=()=>{if(id(name).getAttribute('aria-pressed')!=='true')id('light').click()}
 new MutationObserver(light).observe(id('light'),{childList:true,characterData:true,subtree:true})
 document.addEventListener('pointerlockchange',visibility)
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||document.querySelector('dialog[open]'))return
  if(e.code==='Escape'){
   if(drawer.classList.contains('vd-open'))open(false)
   clean(false)
  }
  if(e.code==='KeyH'&&!drawer.classList.contains('vd-open')){
   if(document.pointerLockElement){exitPointer();clean(false)}
   else clean(!hidden)
  }
  if(/^Key[WASDEQFC]$/.test(e.code))resetView()
 })
 canvas.addEventListener('pointerdown',e=>{
  if(drawer.classList.contains('vd-open')||hidden){
   if(drawer.classList.contains('vd-open'))open(false)
   clean(false)
   e.stopImmediatePropagation()
   // Do not turn the same click into pointer lock.
   const swallow=ev=>{ev.stopImmediatePropagation();unhook()}
   const unhook=()=>canvas.removeEventListener('click',swallow,true)
   canvas.addEventListener('click',swallow,true);setTimeout(unhook,550)
  }else resetView()
 },true)
 id('pad').querySelectorAll('button').forEach((b,i)=>{
  b.setAttribute('aria-label',['Влево','Вперёд','Назад','Вправо'][i])
  b.innerHTML=icon('arrow')
  b.firstChild.style.transform='rotate('+[-90,0,180,90][i]+'deg)'
 })
 id('pad').addEventListener('pointerdown',resetView)
 drawer.addEventListener('click',e=>{
  if(e.target.closest('#sinkTop,#worktop,#sinkView,#coldView,#showKitchen,#openHot,#openCold,#single,#pair,#twins,#back3')){resetView();open(false)}
 })
 id('back3').addEventListener('click',()=>{resetView();open(false)})
 select(params.has('sink')?1:0);light();tourState(false);resize()
 return {tourState}
}
