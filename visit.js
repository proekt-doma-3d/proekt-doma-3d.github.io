// The walkthrough shares the renderer, kitchen controls and finish presets with the floor plan.
const css=`
body.visiting{--rim:clamp(16px,2.4vw,36px);--bottom:max(var(--rim),env(safe-area-inset-bottom));background:#221f1c;overflow:hidden}
.visiting header,.visiting :is(#views,#hint,#flight),.visiting aside:not(.vd-open),.visiting aside>:not(#studio,.vd-head,.vd-footer){display:none!important}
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
body.visiting:is(.vd-clear,.vd-drawer) :is(#visitHud,#pad){display:none!important}
/* Keep the selectors, tab bar and share action reachable on short screens. */
.visiting aside.vd-open{--paper:#fbf9f5;--ink:#332c24;--line:#e4ddd4;--muted:#6d6359;--wash:#efeae3;--accent:#503d2c;--pad:18px;
 display:grid;grid-template-rows:auto minmax(0,1fr) auto;position:fixed;top:12px;right:12px;width:min(378px,100% - 24px);max-height:calc(100dvh - 24px);
 z-index:4;overflow:hidden;padding:0;color:var(--ink);background:var(--paper);border-radius:22px;box-shadow:0 10px 40px #241b1538;font-size:14px}
#vd-drawer :is(button,a,select,input):focus-visible{outline:2px solid #946d48;outline-offset:1px}
#vd-drawer :is(button,select,a){font:500 13px/1.26 system-ui;color:inherit;background:var(--wash);padding:9px;border-radius:10px;transition:background .16s}
#vd-drawer :is(button,a){display:flex;align-items:center;justify-content:center;gap:7px;min-height:36px;text-decoration:none}
#vd-drawer :is(button,select,a):hover{background:#e5ded4}
#vd-drawer button:disabled{opacity:.55;cursor:default}
.vd-head{display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;padding:14px var(--pad) 12px}
.vd-head b{font:500 23px/1.1 Georgia,serif;letter-spacing:-.3px}
#vd-drawer #vd-close{grid-row:1;grid-column:2;padding:9px;border-radius:50%}
.vd-tabs,.vd-switch{display:flex;padding:3px;background:var(--wash);border-radius:12px;gap:2px}
.vd-tabs{grid-column:1/-1}
#vd-drawer :is(.vd-tabs,.vd-switch) button{flex:1;background:transparent!important;color:var(--muted);padding:6px;min-height:32px;white-space:nowrap}
#vd-drawer :is(.vd-tabs,.vd-switch) button:is([aria-selected=true],[aria-pressed=true]){
 background:#fff!important;color:var(--ink);box-shadow:0 1px 5px #3425111a;font-weight:600}
#vd-drawer .vd-switch button{min-width:36px}
#vd-drawer #studio{background:transparent!important;padding:0 var(--pad) 14px!important;margin:0!important;min-height:0;
 overflow:auto;overscroll-behavior:contain;border-radius:0!important;scrollbar-width:thin;scrollbar-color:#d6cdbf transparent}
#vd-drawer #studio summary,#vd-drawer #showKitchen{display:none}
#vd-drawer .vd-group{display:grid;gap:7px}
#vd-drawer .vd-group+.vd-group{margin-top:13px;border-top:1px solid var(--line);padding-top:13px}
#vd-drawer .vd-caption{font-weight:600;margin:1px 0 3px}
#vd-drawer .vd-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#vd-drawer :is(label,.vd-variant){display:flex;align-items:center;justify-content:space-between;font-size:14px;gap:7px;min-height:32px;margin:0;cursor:pointer}
#vd-drawer .vd-variant{cursor:default}
#vd-drawer .vd-variant span{font-weight:600}
#vd-drawer small{color:var(--muted);font:400 12.5px/1.46 system-ui}
#vd-drawer select{max-width:60%;min-width:0;padding:8px 6px}
#vd-drawer :is(#palette,#stoneTone,#format,#door,#island){width:54%}
#vd-drawer input{accent-color:#795c3f;cursor:pointer}
#vd-drawer input[type=checkbox]{order:1;appearance:none;flex:none;width:36px!important;height:21px;border-radius:24px;
 margin:0;padding:3px;background:#d7d0c8;transition:background .16s}
#vd-drawer input[type=checkbox]::before{content:"";display:block;width:15px;height:15px;border-radius:50%;background:white;
 box-shadow:0 1px 3px #0001;transition:transform .16s}
#vd-drawer input[type=checkbox]:checked{background:#73563d}
#vd-drawer input[type=checkbox]:checked::before{transform:translateX(15px)}
#vd-drawer input[type=range]{margin:0;height:22px}
#vd-drawer #sunPanel{display:block}
#vd-drawer #sunPath{display:block;margin-top:3px}
#vd-drawer .swatches{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin:1px 0 9px;gap:3px}
#vd-drawer .swatches button{display:flex;flex-direction:column;justify-content:flex-start;gap:5px;border:none;padding:5px 0;
 font-size:11.5px;line-height:1.13;background:transparent}
#vd-drawer .swatches button:hover{background:#f3eee7}
#vd-drawer .swatches i{width:32px;height:32px;border:1px solid #463c311a}
#vd-drawer .swatches button:is(:hover,[aria-pressed=true]) i{outline:1.5px solid #7e6650;outline-offset:2px}
#vd-drawer .surface{grid-template-columns:minmax(0,1fr) 44px 100px;margin:0;gap:6px}
#vd-drawer .surface+.surface{margin-top:6px}
#vd-drawer .surface select{max-width:100%}
#vd-drawer .surface input{min-width:0;padding:0;height:33px;border-radius:8px;overflow:hidden}
#vd-drawer .surface input::-webkit-color-swatch-wrapper{padding:0}
#vd-drawer .surface input::-webkit-color-swatch{border:1px solid #463c311a;border-radius:8px}
#vd-drawer #conceptOpen{color:var(--accent)!important;background:transparent!important;border:1px solid #d5ccc0;margin-top:6px}
#vd-drawer #conceptOpen:hover{background:#f5f0e9!important}
#vd-drawer #score{background:var(--wash)!important}
#vd-drawer #pastFPS{overflow-wrap:anywhere}
#vd-drawer .vd-footer{display:flex;gap:8px;padding:12px var(--pad) 15px;border-top:1px solid var(--line)}
#vd-drawer .vd-footer svg,#vd-drawer #conceptOpen svg{width:18px;height:18px}
#vd-drawer .vd-footer a{width:40px;height:40px}
#vd-drawer #vd-share{flex:1;color:white;background:var(--accent);font-weight:550}
#vd-drawer #vd-share:hover{background:#64503e}
@media(max-height:650px),(max-width:620px){
 .visiting aside.vd-open{--pad:13px}
 .vd-head{gap:8px;padding:11px var(--pad) 10px}
 .vd-head b{display:none}
 .vd-tabs{grid-row:1;grid-column:1}
 #vd-drawer .vd-tabs button{font-size:12px;padding:4px 5px}
 #vd-drawer .vd-footer{padding:8px var(--pad) max(9px,env(safe-area-inset-bottom))}
 #vd-drawer .vd-group+.vd-group{padding-top:9px;margin-top:10px}
}
@media(max-width:370px),(max-height:500px){
 #vd-drawer .surface{font-size:13px;grid-template-columns:minmax(0,1fr) 38px 86px}
 #vd-drawer :is(button,select,label,.vd-variant){font-size:13px}
 #vd-drawer .swatches button{font-size:11px}
 #vd-drawer :is(.vd-tabs,.vd-switch) button{padding:4px 2px}
 #vd-drawer .vd-pair button{padding:8px 5px}
}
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
 .visiting aside.vd-open{top:auto;bottom:0;right:0;width:100%;height:min(64dvh,640px);max-height:none;border-radius:20px 20px 0 0}
}
@media(max-height:500px) and (min-width:510px){
 .visiting aside.vd-open{top:6px;bottom:auto;right:6px;width:318px;height:auto;max-height:calc(100dvh - 12px);border-radius:16px}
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
 camera:'<path d="M4 6.5h3l1.7-3h6.6l1.7 3h3a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
 link:'<path d="m9 15 6-6m-2-2 2-2a4.25 4.25 0 0 1 6 6l-3 3a4.25 4.25 0 0 1-6 0M11 17l-2 2a4.25 4.25 0 0 1-6-6l3-3a4.25 4.25 0 0 1 6 0"/>',
 done:'<path d="m4 12 5 5L20 6"/>',
 photo:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 4-4 3 3 5-6 5 6"/>',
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

// Move the actual controls into the walkthrough. Their handlers and IDs stay shared with the plan.
function mountDrawer(drawer,id,walkLink){
 const tabs=[['finishes','Отделка'],['kitchen','Кухня'],['graphics','Графика']]
 const studio=id('studio')
 drawer.id='vd-drawer'
 drawer.setAttribute('aria-label','Настройки кухни')
 drawer.insertAdjacentHTML('afterbegin',`
 <div class="vd-head">
  <b>Настройки кухни</b>
  <div class="vd-tabs" role="tablist" aria-label="Раздел">
   ${tabs.map(([key,label])=>`<button role="tab" id="vd-tab-${key}" aria-controls="vd-${key}">${label}</button>`).join('')}
  </div>
  <button id="vd-close" aria-label="Закрыть настройки">${icon('close')}</button>
 </div>`)
 drawer.insertAdjacentHTML('beforeend',`
 <div class="vd-footer">
  <button id="vd-share" title="Скопировать ссылку с текущим ракурсом и отделкой" aria-live="polite">${icon('link')}Скопировать ссылку</button>
  <a href="./" title="Открыть основной проект дома" aria-label="Открыть основной проект дома">${icon('house')}</a>
 </div>`)
 const share=id('vd-share'),initial=share.innerHTML
 let timer
 share.onclick=async()=>{
  const text=walkLink()
  try{
   await navigator.clipboard.writeText(text)
   share.innerHTML=icon('done')+'Ссылка скопирована'
   clearTimeout(timer)
   timer=setTimeout(()=>share.innerHTML=initial,2300)
  }catch{window.prompt('Скопируй ссылку на кухню',text)}
 }
 studio.open=true
 const panels=tabs.map(([key])=>{
  const panel=document.createElement('div')
  panel.id='vd-'+key
  panel.setAttribute('role','tabpanel')
  panel.setAttribute('aria-labelledby','vd-tab-'+key)
  return panel
 })
 const triggers=tabs.map(([key])=>id('vd-tab-'+key))
 function activate(index){
  panels.forEach((panel,i)=>{
   panel.hidden=i!==index
   triggers[i].setAttribute('aria-selected',String(index===i))
   triggers[i].tabIndex=i===index?0:-1
  })
  studio.scrollTop=0
 }
 triggers.forEach((button,i)=>{
  button.onclick=()=>activate(i)
  button.onkeydown=e=>{
   const n=tabs.length
   const j={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key]
   if(j===undefined)return
   e.preventDefault();activate(j);triggers[j].focus()
  }
 })
 // Keep Space, arrows and type-to-select inside the panel, away from walking controls.
 drawer.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()})
 const [finishes,kitchen,graphics]=panels
 // Preserve ID lookup while reparenting controls.
 studio.append(...panels)
 function wrap(tag,cls,...nodes){
  const el=document.createElement(tag)
  el.className=cls;el.append(...nodes)
  return el
 }
 const row=(cls,...nodes)=>wrap('div',cls,...nodes)
 const group=(panel,...nodes)=>panel.append(row('vd-group',...nodes))
 const caption=text=>row('vd-caption',text)
 const field=(key,text)=>wrap('label','',text,id(key))
 const pair=(a,b)=>row('vd-pair',id(a),id(b))
 function pressed(keys,index){keys.forEach((key,i)=>id(key).setAttribute('aria-pressed',String(i===index)))}
 const variants=['va','vb']
 const swatches=[...id('finishes').querySelectorAll('button')]
 const mark=b=>swatches.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
 variants.forEach((key,i)=>id(key).addEventListener('click',()=>{pressed(variants,i);mark(null)}))
 pressed(variants,0)
 swatches.forEach(b=>b.addEventListener('click',()=>mark(b)))
 id('finishes').addEventListener('input',()=>mark(null))
 const variant=row('vd-variant',wrap('span','','Вариант отделки'),row('vd-switch',...variants.map(id)))
 variant.title='Оба варианта сохраняются в этом браузере'
 group(finishes,variant,id('finishes'))
 id('conceptOpen').innerHTML=icon('photo')+'Сравнить с визуализациями'
 group(finishes,field('palette','Обои во всём доме'),field('stoneTone','Плитка на полу'),field('format','Размер, мм'),
  field('rotateTile','Повернуть плитку на 90°'),id('conceptOpen'))

 const fridge=['single','pair','twins']
 fridge.forEach((key,i)=>{
  const button=id(key)
  button.textContent=['Один','Двойной','Два по 60 см'][i]
  button.addEventListener('click',()=>pressed(fridge,id('fridge').selectedIndex))
 })
 pressed(fridge,id('fridge').selectedIndex)
 group(kitchen,caption('Встроенный холодильник'),row('vd-switch',...fridge.map(id)),pair('openCold','openHot'),id('clearance'))
 group(kitchen,field('island','Полуостров'),field('door','Вход в кухню'),id('sunPanel'))
 id('sinkTop').textContent='Мойка и подоконник'
 id('worktop').textContent='Рабочая зона'
 group(kitchen,caption('Рассмотреть ближе'),pair('sinkTop','worktop'),pair('sinkView','coldView'))

 const refine=document.createElement('input')
 refine.type='checkbox';refine.id='refine';refine.checked=!matchMedia('(pointer:coarse)').matches
 group(graphics,caption('Качество изображения'),id('reflect').parentNode,id('contactLight').parentNode,
  wrap('label','','Повышенная чёткость в покое',refine),id('real'))
 group(graphics,drawer.querySelector('label[for="sens"]'),id('sens'))
 const copy=id('copyFPS'),history=pair('copyFPS','historyFPS')
 history.hidden=copy.hidden
 new MutationObserver(()=>history.hidden=copy.hidden).observe(copy,{attributes:true,attributeFilter:['hidden']})
 group(graphics,caption('Производительность'),id('measure'),id('score'),history,id('pastFPS'))
 // Keep the original programmatic entrypoint for camera presets and the concept dialog.
 id('showKitchen').hidden=true
 studio.replaceChildren(studio.querySelector('summary'),id('showKitchen'),...panels)
 activate(0)
}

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
 <button id="vd-settings" aria-label="Настройки кухни" title="Отделка, кухня и графика" aria-controls="vd-drawer" aria-expanded="false">${icon('settings')}<span>Настройки</span></button>
 <i class="vd-split"></i><button id="downloadShot" class="vd-icon" title="Сохранить кадр" aria-label="Сохранить кадр">${icon('camera')}</button>
 <button id="vd-hide" class="vd-icon" title="Скрыть интерфейс · вернуть клавишей H или касанием" aria-label="Скрыть интерфейс">${icon('hide')}</button>
 </div>
 </div>
 <div class="vd-help"><b>WASD</b>　Ходить　 ·　 <b>Esc</b>　Курсор<br>Клик · обзор　 <b>E</b> · действие</div>
 <div class="vd-nav">
 <div role="group" aria-label="Ракурс" class="vd-glass">
 ${['Общий','Мойка','Стол','Техника'].map((name,i)=>'<button data-view="'+i+'">'+name+'</button>').join('')}
 </div>
 <button id="vd-tour" class="vd-play"></button>
 </div>`
 body.append(hud)
 const settings=id('vd-settings'),button=id('vd-tour')
 mountDrawer(drawer,id,walkLink)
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
