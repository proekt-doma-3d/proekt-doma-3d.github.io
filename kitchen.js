import * as T from 'three'
// Compact indoor lighting probe. Rectangles represent windows and luminous strips.
const envs=new Map()
function reflection(night){
 if(envs.has(night))return envs.get(night)
 const w=256,h=128,data=new Uint16Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,i=(y*w+x)*4
  let value=v<.3?.13:v>.72?.54:.24
  if(v>.41&&v<.69&&Math.abs(u-.5)<.2&&Math.abs(u-.5)>.007&&Math.abs(u-.5)%.1>.006)value=night?.09:3.7
  if(v>.69&&v<.703&&u>.69&&u<.91)value=4
  if(v>.78&&v<.83&&Math.abs(u-.25)<.12)value=2
  for(let j=0;j<3;j++)data[i+j]=T.DataUtils.toHalfFloat(value*(night?[.91,.54,.31]:[1,.9,.81])[j])
  data[i+3]=T.DataUtils.toHalfFloat(1)
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true
 envs.set(night,t);return t
}
export function moveSun(sun){
 const angle=+document.getElementById('sunPath').value
 const a=angle*Math.PI/180
 sun.position.set(1700-5900*Math.cos(a)+1990*Math.sin(a),3880-900*Math.abs(a),1460+5900*Math.sin(a)+1990*Math.cos(a))
 sun.shadow.needsUpdate=true
}
export function illuminate(scene,r,sun,night){
 const hemi=scene.children.find(x=>x.isHemisphereLight)
 hemi.intensity=night?.24:.84
 sun.intensity=night?0:2.7
 sun.color.setHex(0xffe6c6)
 moveSun(sun);sun.target.position.set(1700,920,1460)
 scene.add(sun.target)
 r.shadowMap.enabled=!night;r.shadowMap.type=T.PCFSoftShadowMap
 if(!night){
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
  Object.assign(sun.shadow.camera,{left:-3600,right:3600,top:3300,bottom:-3300,near:100,far:10600})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=4;sun.shadow.bias=-.0002
  sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 }
 const probe=reflection(night)
 scene.updateMatrixWorld(true)
 const pos=new T.Vector3()
 scene.traverse(a=>{
  if(!a.isMesh||!a.material.isMeshStandardMaterial)return
  a.getWorldPosition(pos)
  if(pos.y>2900||pos.y< -130||pos.x>3699||pos.z>5432)return
  const m=a.material
  a.receiveShadow=true
  a.castShadow=!m.emissiveMap&&pos.y<2810
  if(a.userData.zone!=null||m.metalness>0||m.roughness<.36){
   m.envMap=probe;m.envMapIntensity=.74
  }
  if(m.metalness>0){m.metalness=.73;m.roughness=.24}
 })
}
export function edge(w,h,d){
 const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal
 const radius=Math.min(3,w*.2,h*.2,d*.2)
 const size=[w,h,d],v=new T.Vector3(),q=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  size.forEach((s,k)=>{
   const a=v.getComponent(k),half=s*.5
   if(Math.abs(a)>0&&Math.abs(a)<half)v.setComponent(k,Math.sign(a)*(half-radius))
   q.setComponent(k,T.MathUtils.clamp(v.getComponent(k),radius-half,half-radius))
  })
  v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z)
  q.addScaledVector(v,radius);p.setXYZ(i,q.x,q.y,q.z)
  const side=Math.floor(i/25)
  g.attributes.uv.setXY(i,.5+(side<2?q.z/d:q.x/w),.5+(side===2||side===3?q.z/d:q.y/h))
 }
 return g
}
export function meter(r,draw,mode){
 const el=id=>document.getElementById(id)
 const b=el('measure'),out=el('score'),copy=el('copyFPS'),hist=el('historyFPS'),past=el('pastFPS')
 const key='dom23-fps-v1'
 let log=[],saved=true
 try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))log=a.filter(v=>typeof v==='string').slice(0,8)}catch{}
 function show(){
  if(!log.length)return
  out.textContent=log[0]+(saved?'\nСохранено в этом браузере':'\nДоступно до перезагрузки')
  copy.hidden=false;hist.hidden=log.length<2;past.textContent=log.slice(1).join('\n\n')
  copy.textContent='Копировать FPS'
 }
 show()
 hist.onclick=()=>{past.hidden=!past.hidden;hist.textContent=past.hidden?'История':'Свернуть'}
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(log[0]);copy.textContent='Скопировано'}
  catch{const range=document.createRange();range.selectNodeContents(out);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent='Нажми Ctrl+C'}
 }
 b.onclick=()=>{
  b.disabled=copy.disabled=true
  const label=mode(),start=performance.now(),frames=[]
  function tick(now){
   if(document.hidden||label!==mode()){
    b.disabled=copy.disabled=false;out.textContent='Тест прерван. Повтори его в одном режиме.';if(log.length)show();return
   }
   if(now-start>450)frames.push(now)
   if(now-start<4500||frames.length<2){
    out.textContent='Идёт тест…';draw();requestAnimationFrame(tick);return
   }
   const fps=(frames.length-1)*1000/(now-frames[0]),info=r.info.render
   log.unshift(fps.toFixed(1)+' FPS · '+r.domElement.width+' × '+r.domElement.height+'\n'+label+' · '+new Date().toLocaleString('ru-RU')+'\n'+info.calls+' вызовов · '+info.triangles.toLocaleString('ru')+' треугольников')
   log.length=Math.min(8,log.length)
   try{localStorage.setItem(key,JSON.stringify(log));saved=true}catch{saved=false}
   b.disabled=copy.disabled=false;show()
  }
  requestAnimationFrame(tick)
 }
}
// One continuous horizontal top, including the 500 mm window return.
export function stoneTop(end){
 const shape=new T.Shape()
 const path=(s,points)=>{points.forEach(([x,z],i)=>s[i?'lineTo':'moveTo'](x,-z));s.closePath()}
 path(shape,[[50,50],[end,50],[end,655],[655,655],[655,2275],[50,2275],[50,2070],[-450,2070],[-450,596],[50,596]])
 const hole=new T.Path()
 path(hole,[[110,970],[110,1585],[520,1585],[520,970]])
 shape.holes.push(hole)
 const g=new T.ExtrudeGeometry(shape,{depth:45,bevelEnabled:false})
 g.rotateX(-Math.PI/2)
 const {position:p,normal:n,uv}=g.attributes
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=45-p.getY(i)
  uv.setXY(i,(x+n.getX(i)*y)/1740,(z+n.getZ(i)*y)/1740)
 }
 return g
}
let marble
export function quartz(){
 if(marble)return marble
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(1024,1024)
 let seed=552
 function noise(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 const grids=[4,8,16,32,64,128,256].map(n=>Float32Array.from({length:n*n},noise))
 function field(x,y,shift){
  let s=0
  for(let j=0;j<7;j++){
   const n=4<<j,u=x*n/1024,v=y*n/1024,i=u|0,k=v|0,a=u-i,b=v-k,g=grids[j]
   const row=o=>g[((o+shift)%n)*n+i]*(1-a)+g[((o+shift)%n)*n+(i+1)%n]*a
   s+=((1-b)*row(k)+b*row(k+1)-.5)/(1<<j)
  }
  return s
 }
 for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
  const n=field(x,y,0),d=Math.abs(Math.sin(Math.PI*((x+2*y)/1024+1.23*n)))
  const vein=56*Math.exp(-d*62)+23*Math.exp(-d*9)
  const v=247+n*22- vein+noise()*4
  im.data.set([v+2,v,v-4,255],4*(x+y*1024))
 }
 ctx.putImageData(im,0,0)
 marble=new T.CanvasTexture(canvas);marble.wrapS=marble.wrapT=T.RepeatWrapping
 marble.colorSpace=T.SRGBColorSpace;marble.anisotropy=4;return marble
}
