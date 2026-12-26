// One cube atlas per viewpoint. No WebGL renderer is needed.
const views=[
 ['Общий',.395,-.16],
 ['Мойка',1.08,-.535],
 ['Стол',2.01,-.21],
 ['Вечер',.395,-.16]
]
const css=`
body.pano{margin:0;overflow:hidden;background:#27221d;color:#fffaf0;font:500 14px/1.35 system-ui,sans-serif;
 user-select:none;-webkit-user-select:none;--edge:clamp(16px,2.4vw,36px);--veil:rgba(31,29,25,.75)}
.pano *{box-sizing:border-box}
#panoView,#panoOverlay{position:fixed;inset:0;overflow:hidden}
#panoView{cursor:grab;touch-action:none;overscroll-behavior:none;outline:none}
#panoView:active{cursor:grabbing}
#panoCube{display:block;width:100%;height:100%}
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
  <canvas id="panoCube" aria-hidden="true"></canvas>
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
 // Map camera rays to the 3 × 2 atlas in a single canvas. This works even
 // when the browser drops CSS 3D faces during software compositing.
 const ctx=cube.getContext('2d',{alpha:false})
 let pixels=null,side=0,frame=null,redraw=0,settle=0
 function paint(moving){
  if(!pixels)return
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  const scale=Math.min(devicePixelRatio||1,Math.sqrt((moving?430000:2440000)/(w*h)))
  const nx=Math.max(1,Math.round(w*scale)),ny=Math.max(1,Math.round(h*scale))
  if(!frame||cube.width!==nx||cube.height!==ny){
   cube.width=nx;cube.height=ny
   frame=ctx.createImageData(nx,ny)
  }
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
  const dx=w/nx*cy,dz=w/nx*sy,x0=.5-.5*nx
  const out=frame.data,source=pixels,row=side*12,mid=(side-1)*.5
  let k=0
  for(let j=0;j<ny;j++){
   const up=h*(.5-(j+.5)/ny),y=up*cp+focal*sp,forward=focal*cp-up*sp,ay=Math.abs(y)
   let x=x0*dx-forward*sy,z=x0*dz+forward*cy
   for(let i=0;i<nx;i++,x+=dx,z+=dz){
    const ax=Math.abs(x),az=Math.abs(z)
    let u,v,dist,col,band
    if(az>=ax&&az>=ay){
     u=z>=0?x:-x;v=-y;dist=az;col=z>=0?0:2;band=0
    }else if(ax>=ay){
     u=x>=0?-z:z;v=-y;dist=ax;col=x>=0?1:0;band=x>=0?0:1
    }else{
     u=x;v=y>=0?z:-z;dist=ay;col=y>=0?1:2;band=1
    }
    const m=side*.5/dist
    const a=Math.min(side-1.00001,Math.max(0,mid+u*m))
    const b=Math.min(side-1.00001,Math.max(0,mid+v*m))
    const ix=a|0,iy=b|0,p=(iy+band*side)*row+(ix+col*side)*4
    const lr=a-ix,tb=b-iy
    const tl=(1-lr)*(1-tb),tr=lr*(1-tb),bl=(1-lr)*tb,br=lr*tb
    for(let c=0;c<3;c++){
     const n=p+c
     out[k++]=source[n]*tl+source[n+4]*tr+source[n+row]*bl+source[n+row+4]*br
    }
    out[k++]=255
   }
  }
  ctx.putImageData(frame,0,0)
 }
 function pose(moving=true){
  pitch=clamp(pitch,-Math.PI/2,Math.PI/2)
  yaw%=Math.PI*2
  if(!pixels)return
  clearTimeout(settle)
  if(!moving){
   cancelAnimationFrame(redraw);redraw=0;paint(false)
   return
  }
  if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;paint(true)})
  settle=setTimeout(()=>pose(false),110)
 }
 function resize(moving=true){
  const {clientWidth:w,clientHeight:h}=stage
  const fov=w<h?77:56
  focal=Math.max(1,.5*h/Math.tan(fov*Math.PI/360))*zoom
  pose(moving)
 }
 function scale(factor){zoom=clamp(zoom*factor,.68,2.6);resize()}
 function reset(){
  if(selected<0)return
  yaw=views[selected][1];pitch=views[selected][2];zoom=1
  resize(false)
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
   const n=img.naturalWidth/3
   if(n*2!==img.naturalHeight||!Number.isInteger(n))throw Error('Invalid panorama atlas')
   const source=document.createElement('canvas')
   source.width=img.naturalWidth;source.height=img.naturalHeight
   const read=source.getContext('2d',{alpha:false,willReadFrequently:true})
   read.drawImage(img,0,0)
   pixels=read.getImageData(0,0,source.width,source.height).data
   side=n
   source.width=source.height=0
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
