// One cube atlas per viewpoint. No WebGL renderer is needed.
const views=[
 ['Общий',.395,-.16],
 ['Мойка',1.08,-.535],
 ['Стол',2.01,-.21],
 ['Вечер',.395,-.16]
]
// Face order in the 3 × 2 atlas. CSS has a downward Y axis.
const faces=['rotateY(0deg)','rotateY(-90deg)','rotateY(180deg)','rotateY(90deg)','rotateX(-90deg)','rotateX(90deg)']
const css=`
body.pano{margin:0;overflow:hidden;background:#27221d;color:#fffaf0;font:500 14px/1.35 system-ui,sans-serif;
 user-select:none;-webkit-user-select:none;--edge:clamp(16px,2.4vw,36px);--veil:rgba(31,29,25,.75)}
.pano *{box-sizing:border-box}
#panoView,#panoOverlay{position:fixed;inset:0;overflow:hidden}
#panoView{cursor:grab;touch-action:none;overscroll-behavior:none;outline:none}
#panoView:active{cursor:grabbing}
#panoCube{position:absolute;top:50%;left:50%;width:0;height:0;transform-style:preserve-3d;will-change:transform}
#panoCube canvas{position:absolute;left:var(--offset);top:var(--offset);width:var(--side);height:var(--side);
 background-image:var(--atlas);background-size:300% 200%;background-repeat:no-repeat;backface-visibility:hidden}
#panoOverlay{pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;
 padding:max(var(--edge),env(safe-area-inset-top)) max(var(--edge),env(safe-area-inset-right)) max(var(--edge),env(safe-area-inset-bottom)) max(var(--edge),env(safe-area-inset-left));
 background:linear-gradient(180deg,#1b141045,transparent 125px),linear-gradient(0deg,#18120e9c,transparent 155px)}
.pano-top,.pano-home,.pano-tray,.pano-footer,.pano-note{display:flex;align-items:center}
.pano-top{justify-content:space-between}
.pano-home{gap:12px;font:600 16px system-ui;letter-spacing:-.3px;text-shadow:0 1px 8px #000b}
.pano-home svg{filter:drop-shadow(0 1px 3px #0007)}
.pano-home span{font-size:14px;font-weight:450;opacity:.93;letter-spacing:0;border-left:1px solid #fff9;padding-left:13px}
.pano-tray{pointer-events:auto;background:var(--veil);border-radius:40px;padding:4px;gap:1px;
 backdrop-filter:blur(19px);-webkit-backdrop-filter:blur(19px);
 box-shadow:0 1px 5px #1c110b1c,0 6px 22px #1c110b18,inset 0 0 0 1px #ffffff38}
.pano-tray button{display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:38px;
 border:0;border-radius:32px;background:transparent;color:inherit;padding:0;cursor:pointer;touch-action:manipulation;
 font:500 14px/1 system-ui;transition:background .16s,color .16s;-webkit-tap-highlight-color:transparent}
.pano-tray button[aria-pressed=true]{background:#fffaf0;color:#28231f}
.pano-tray button:focus-visible{outline:2px solid #ffe4ae;outline-offset:3px}
.pano-tray svg{width:18px;height:18px}
.pano-tray i{width:1px;height:16px;background:#fff4;margin:0 2px}
@media(hover:hover){.pano-tray button:not([aria-pressed=true]):hover{background:#ffffff20}}
.pano-footer{flex-direction:column;gap:13px}
.pano-footer button{padding:0 17px}
.pano-note{font:450 13px/1.45 system-ui;text-shadow:0 1px 5px #0009;text-align:center;gap:11px}
.pano-note span{font-weight:620;white-space:nowrap;padding-right:11px;border-right:1px solid #fff7}
#panoMessage{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);white-space:nowrap;
 font-size:14px;background:var(--veil);border-radius:32px;padding:11px 20px}
@media(max-width:620px){
 body.pano{--edge:12px}
 .pano-footer{gap:10px}
 .pano-footer .pano-tray{width:min(100%,360px)}
 .pano-footer button{flex:1;padding:0 5px;font-size:13px}
 .pano-note{flex-direction:column;gap:2px;max-width:310px;font-size:12px;text-wrap:balance}
 .pano-note span{font-size:13px;border:none;padding:0}
 .pano-home{gap:8px}
}
@media(max-width:385px){.pano-home span{display:none}}
@media(max-height:460px){
 body.pano{--edge:10px}
 .pano-footer{gap:7px}
 .pano-note{display:inline;max-width:100%;font-size:12px}
 .pano-note span{margin-right:8px}
}
`
const icon=path=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))

export function panorama(){
 const params=new URLSearchParams(location.search)
 document.title='Кухня · Панорама 360° · Дом 23'
 document.body.className='pano'
 document.body.innerHTML=`
 <style>${css}</style>
 <div id="panoView" tabindex="0" role="region" aria-label="Обзор панорамы. Вращай мышью, пальцем или стрелками. Масштаб меняется колёсиком, жестом или кнопками.">
  <div id="panoCube" aria-hidden="true">${faces.map((turn,i)=>`<canvas style="transform:${turn} translateZ(var(--depth));background-position:${i%3*50}% ${i<3?0:100}%"></canvas>`).join('')}</div>
 </div>
 <div id="panoOverlay">
  <div class="pano-top">
   <div class="pano-home">${icon('M3 20V9l9-6 9 6v11h-7v-7h-4v7Z')}Дом 23<span>Кухня</span></div>
   <div class="pano-tray" role="group" aria-label="Масштаб и направление">
    <button id="panoOut" title="Отдалить" aria-label="Отдалить">${icon('M5 12h14')}</button>
    <button id="panoIn" title="Приблизить" aria-label="Приблизить">${icon('M5 12h14M12 5v14')}</button>
    <i></i><button id="panoReset" title="Исходный ракурс" aria-label="Исходный ракурс">${icon('M3 10a9 9 0 1 1 2 8M3 4v6h6')}</button>
   </div>
  </div>
  <div id="panoMessage" role="status">Загружаем панораму…</div>
  <div class="pano-footer">
   <div class="pano-tray" role="group" aria-label="Выбрать панораму">
    ${views.map(([label],i)=>`<button data-pano="${i}">${label}</button>`).join('')}
   </div>
   <div class="pano-note"><span>Панорама 360°</span>Для свободного движения и смены отделки нужен WebGL 2.</div>
  </div>
 </div>`
 const id=k=>document.getElementById(k)
 const stage=id('panoView'),cube=id('panoCube'),message=id('panoMessage')
 const buttons=[...document.querySelectorAll('[data-pano]')]
 let yaw=0,pitch=0,zoom=1,focal=1,selected=-1,requested=-1
 function pose(){
  pitch=clamp(pitch,-Math.PI/2,Math.PI/2)
  yaw%=Math.PI*2
  // Place the eye at the CSS perspective origin, then invert the YXZ camera.
  cube.style.transform=`translateZ(${focal}px) rotateX(${pitch}rad) rotateY(${-yaw}rad)`
 }
 function resize(){
  const {clientWidth:w,clientHeight:h}=stage
  const fov=w<h?77:56
  focal=Math.max(1,.5*h/Math.tan(fov*Math.PI/360))*zoom
  stage.style.perspective=focal+'px'
  pose()
 }
 function scale(factor){zoom=clamp(zoom*factor,.68,2.6);resize()}
 function reset(){
  if(selected<0)return
  yaw=views[selected][1];pitch=views[selected][2];zoom=1
  resize()
 }
 window.addEventListener('resize',resize)
 if(window.ResizeObserver)new ResizeObserver(resize).observe(stage)
 id('panoIn').onclick=()=>scale(1.2)
 id('panoOut').onclick=()=>scale(1/1.2)
 id('panoReset').onclick=reset

 const images=[]
 function load(i){
  if(images[i])return images[i]
  const img=new Image()
  img.src='./room25-'+i+'.webp'
  images[i]=img
  return img
 }
 async function choose(i){
  requested=i
  const mark=index=>buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(index===k)))
  mark(i)
  if(i===selected){message.hidden=true;reset();return}
  const img=load(i)
  message.textContent='Загружаем панораму…';message.hidden=img.complete
  try{
   await img.decode()
   if(requested!==i)return
   const side=img.naturalWidth/3
   if(side*2!==img.naturalHeight)throw Error('Invalid panorama atlas')
   cube.style.setProperty('--side',side+'px')
   cube.style.setProperty('--offset',-side/2+'px')
   // Subpixel overlap prevents hairline cracks between adjacent faces.
   cube.style.setProperty('--depth',(-side/2+.6)+'px')
   // Slice once so bilinear filtering cannot sample pixels from unrelated edges.
   // CSS does every camera move, no per-frame pixel work.
   Array.from(cube.children).forEach((face,n)=>{
    if(face.width!==side||face.height!==side)face.width=face.height=side
    const ctx=face.getContext('2d',{alpha:false})
    if(ctx)ctx.drawImage(img,n%3*side,n<3?0:side,side,side,0,0,side,side)
    else cube.style.setProperty('--atlas',`url("${img.src}")`)
   })
   selected=i;reset();message.hidden=true
   views.forEach((_,n)=>load(n))
  }catch{
   if(requested!==i)return
   images[i]=null;mark(selected)
   message.textContent='Не загрузилось. Выбери другой ракурс.'
   message.hidden=false
  }
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i))

 const pointers=new Map()
 function gesture(){
  const [a,b]=pointers.values()
  if(!b)return [a.x,a.y,0]
  return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]
 }
 stage.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return
  stage.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 stage.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  const [x,y,d]=gesture()
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const [nx,ny,nd]=gesture()
  yaw+=(nx-x)/focal;pitch+=(ny-y)/focal
  if(d>2&&nd>2)scale(nd/d)
  else pose()
 }
 stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>pointers.delete(e.pointerId)
 stage.addEventListener('wheel',e=>{
  e.preventDefault()
  scale(Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1),-180,180)*.0011))
 },{passive:false})
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const step=.046/zoom
  switch(e.key){
   case 'ArrowLeft':yaw+=step;break
   case 'ArrowRight':yaw-=step;break
   case 'ArrowUp':pitch+=step;break
   case 'ArrowDown':pitch-=step;break
   case '+':case '=':scale(1.1);break
   case '-':scale(1/1.1);break
   case 'Home':case '0':reset();break
   default:return
  }
  e.preventDefault();pose()
 })
 choose(params.has('evening')?3:params.has('sink')?1:0)
}
