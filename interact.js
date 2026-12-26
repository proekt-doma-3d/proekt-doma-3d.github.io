import * as T from 'three'

// Pick only the foremost visible surface. Hidden fridge interiors and the
// transparent proxy shadows must not catch taps intended for the floor.
const ray=new T.Raycaster(),ndc=new T.Vector2()
const $=id=>document.getElementById(id)
export function pickSurface(scene,camera,x=0,y=0){
 camera.updateMatrixWorld()
 scene.updateMatrixWorld()
 ray.setFromCamera(ndc.set(x,y),camera)
 ray.near=camera.near
 ray.far=6400
 const objects=[]
 scene.traverseVisible(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)objects.push(o)})
 const hit=ray.intersectObjects(objects,false)[0]
 if(!hit)return
 let node=hit.object,zone
 while(node){
  if(node.userData.touch)return node.userData.touch
  if(node.userData.zone!=null)zone=node.userData.zone
  node=node.parent
 }
 return ['lower',null,'upper',null,'stone'][zone]
}
export function interaction({canvas,camera,scene,toggle,caption,canInteract}){
 const style=document.createElement('style')
 style.textContent=`
 #vd-cursor{pointer-events:none;position:fixed;left:50%;top:50%;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;
 background:#fffa;box-shadow:0 0 0 1px #20160e70,0 1px 5px #0005;z-index:3}
 #vd-cursor span{position:absolute;top:24px;left:50%;transform:translateX(-50%);white-space:nowrap;
 background:#231f1dda;box-shadow:0 2px 6px #0002;color:#fff;border-radius:23px;padding:8px 14px;font:13px system-ui}
 #vd-cursor span:empty{display:none}
 .vd-attention{outline:2px solid #987647;outline-offset:3px;border-radius:6px}
 `
 document.head.append(style)
 const aim=document.createElement('div'),tip=document.createElement('span')
 aim.id='vd-cursor';aim.hidden=true;aim.append(tip);document.body.append(aim)
 const reaches=()=>document.pointerLockElement===canvas&&canInteract()
 let timer
 function choose(action){
  if(!action||!canInteract())return
  if(action==='cold'||action==='hot'){
   toggle(action)
   return
  }
  const i=['lower','upper','stone'].indexOf(action)
  const field=i<0?$(action==='wall'?'palette':'stoneTone'):document.querySelectorAll('.surface')[i]
  if(!field)return
  $('vd-settings').click();$('vd-tab-finishes').click()
  document.querySelectorAll('.vd-attention').forEach(el=>el.classList.remove('vd-attention'))
  field.classList.add('vd-attention');field.scrollIntoView({block:'center',behavior:'instant'})
  clearTimeout(timer);timer=setTimeout(()=>field.classList.remove('vd-attention'),3500)
 }
 function pick(){return pickSurface(scene,camera)}
 let last=0
 function update(force=false){
  if(!reaches()){aim.hidden=true;return}
  if(!force&&performance.now()-last<65)return
  last=performance.now();aim.hidden=false
  const label=caption(pick())
  tip.textContent=label?'E　·　'+label:''
 }
 document.addEventListener('pointerlockchange',()=>update(true))
 document.addEventListener('keydown',e=>{
  if(e.code!=='KeyE'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||!canInteract())return
  choose(pick())
 })
 let touch
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.pointerType==='pen'){
   touch={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now()}
  }else if(e.button===0&&reaches()){
   choose(pick())
   // The same click must not re-lock the pointer after opening settings.
   const ignore=e=>{e.stopImmediatePropagation();unhook()}
   const unhook=()=>canvas.removeEventListener('click',ignore,true)
   canvas.addEventListener('click',ignore,true);setTimeout(unhook,600)
  }
 })
 canvas.addEventListener('pointermove',e=>{
  if(touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>9)touch=null
 })
 canvas.addEventListener('pointercancel',()=>touch=null)
 canvas.addEventListener('pointerup',e=>{
  const t=touch;touch=null
  if(!t||t.id!==e.pointerId||performance.now()-t.time>500||Math.hypot(e.clientX-t.x,e.clientY-t.y)>9)return
  const b=canvas.getBoundingClientRect()
  choose(pickSurface(scene,camera,(t.x-b.left)*2/b.width-1,1-(t.y-b.top)*2/b.height))
 })
 return update
}
