import * as T from 'three'
import {size,charts} from './charts.js?v=24'
const cache=new Map()
let invalidate=()=>{}
export function sample(name){
 if(cache.has(name))return cache.get(name)
 const t=new T.TextureLoader().load('./'+name+'.webp',()=>{t.userData.ok=true;invalidate()})
 t.anisotropy=4
 if(['atlas25','bare25'].includes(name)){
  t.flipY=false;t.minFilter=T.LinearFilter;t.generateMipmaps=false
 }else{
  t.colorSpace=T.SRGBColorSpace;t.wrapT=t.wrapS=T.MirroredRepeatWrapping
 }
 cache.set(name,t);return t
}
const light={value:null},strength={value:0}
const up=new T.Vector3(0,1,0),mirror=new T.PerspectiveCamera()
const map={value:null},projection={value:new T.Matrix4()},available={value:0}
let buffer=null,sideBuffer=null
const sideMap={value:null},sideProjection={value:new T.Matrix4()},sideOn={value:0},softRotation={value:.785398}
const towardRoom=new T.Vector3(1,0,0)
const oven=new T.Box3(new T.Vector3(650,445,2295),new T.Vector3(725,1450,2860))
const glazing=new T.Box3(new T.Vector3(-500,900,588),new T.Vector3(-465,2380,4789))
// Each atlas chart describes a real surface in room coordinates. Paint stays editable.
export function setAtlas(scene,island,update,fridge){
 invalidate=update
 light.value=sample(island?'atlas25':'bare25')
 const p=new T.Vector3(),n=new T.Vector3(),mat=new T.Matrix3()
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial)return
  const g=o.geometry,ps=g.attributes.position,ns=g.attributes.normal
  if(!ns||!ps)return
  const uv=new Float32Array(ps.count*3)
  g.setAttribute('irradianceUv',new T.BufferAttribute(uv,3))
  o.getWorldPosition(p)
  if(p.y< -150||p.y>2910||p.z>6000||p.x>4800)return
  mat.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<ps.count;i++){
   p.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld)
   n.fromBufferAttribute(ns,i).applyMatrix3(mat).normalize()
   const axis=Math.abs(n.x)>.95?0:Math.abs(n.y)>.95?1:Math.abs(n.z)>.95?2:-1
   if(axis===-1)continue
   const dir=Math.sign(n.getComponent(axis))*(axis+1)
   const a=p.getComponent(axis),b=axis===0?p.y:p.x,d=axis===2?p.y:p.z
   for(const [sign,c,left,right,top,bottom,w,h,x,y] of charts){
    if(dir!==sign||Math.abs(c-a)>.55||b<left-210||b>right+210||d<top-155||d>bottom+155)continue
    if(fridge!==1&&((sign===3&&c===655)||(sign===-1&&c===2690)))continue
    uv[3*i]=(x+.5+(b-left)*(w-1)/(right-left))/size[0]
    uv[3*i+1]=(y+.5+(d-top)*(h-1)/(bottom-top))/size[1]
    uv[3*i+2]=1
    break
   }
  }
 })
}
export function attach(shader){
 Object.assign(shader.uniforms,{irradianceMap:light,giAmount:strength,mirrorTex:map,mirrorMatrix:projection,mirrorOn:available,sideMap,sideProjection,sideOn,softRotation})
 shader.vertexShader='attribute vec3 irradianceUv; varying vec3 atlasUV;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n atlasUV=irradianceUv;')
 shader.fragmentShader='varying vec3 atlasUV; uniform float giAmount,mirrorOn,sideOn,softRotation; uniform sampler2D irradianceMap,mirrorTex,sideMap; uniform mat4 mirrorMatrix,sideProjection;\n'+shader.fragmentShader
}
export const bounce=`
  if(atlasUV.z>.001 && giAmount>.0){
   vec4 packGI=texture2D(irradianceMap,atlasUV.xy/atlasUV.z);
   float fixtures=max(0.,(packGI.a-.22)/.78);
   vec3 directWarm=diffuseColor.rgb*vec3(1.,.69,.40)*fixtures*fixtures;
   float aoGI=clamp(packGI.r,0.,1.);
   float skyGI=packGI.g*packGI.g*.513;
   float bounceGI=packGI.b*packGI.b*.2;
   float ambientGI=.48+.52*aoGI;
   vec3 giRGB=vec3(.89,.94,1.)*skyGI*2.7+vec3(1.,.844,.677)*bounceGI*3.1;
   vec3 base=outgoingLight*vec3(.84,.80,.77)*ambientGI*ambientGI;
   vec3 lit=base+diffuseColor.rgb*(giRGB+.125*aoGI)*ambientGI+directWarm*.16;
   vec3 nightLit=outgoingLight*ambientGI*ambientGI*.82+vec3(.098,.072,.054)*diffuseColor.rgb*aoGI+directWarm*.63;
   outgoingLight=mix(outgoingLight,mix(nightLit,lit,step(.7,giAmount)),min(1.,giAmount*2.)*smoothstep(.0,.8,atlasUV.z));
  }
`
export const shine=`
  if(mirrorOn>.0 && wn.y>.94 && roughnessFactor<.53 && (abs(P.y-920.)<1.||abs(P.y-925.)<1.||abs(P.y-928.6)<.2)){
   vec4 mirrorCoord=mirrorMatrix*vec4(P,1.);
   vec2 st=mirrorCoord.xy/mirrorCoord.w*.5+.5;
   float gloss=1.-smoothstep(.12,.52,roughnessFactor);
   if(mirrorCoord.w>.0 && min(st.x,st.y)>.0 && max(st.x,st.y)<1.){
    vec3 reflection=texture2D(mirrorTex,st,roughnessFactor*5.).rgb;
    float angle=1.-clamp(normalize(cameraPosition-P).y,0.,1.);
    outgoingLight=mix(outgoingLight,reflection,gloss*((P.y>928.?.19:.115)+.58*pow(angle,2.7)));
   }
  }

  // The door glass and windows face into the room along the X axis.
  bool ovenPanel=abs(P.x-679.)<.6 && P.z>2300. && P.z<2860. && P.y>450. && P.y<1450. && abs(P.y-1000.)>54.;
  bool glassPanel=abs(P.x+482.5)<.2 && P.y>900. && P.y<2380.;
  if(wn.x>.98 && ((sideOn==1. && ovenPanel)||(sideOn==2. && glassPanel))){
   vec4 m=sideProjection*vec4(P,1.);
   vec2 st=m.xy/m.w*.5+.5;
   if(m.w>0. && min(st.x,st.y)>.0 && max(st.x,st.y)<1.){
    vec3 other=texture2D(sideMap,st,.7).rgb;
    float angle=1.-clamp(normalize(cameraPosition-P).x,0.,1.);
    if(ovenPanel)outgoingLight=outgoingLight*.61+other*(.115+.21*pow(angle,2.3));
    else outgoingLight+=other*(.175+.32*pow(angle,3.));
   }
  }
`
function mirrorTarget(r,c,target,limit){
 const w=Math.min(limit,r.domElement.width,Math.round(limit*1.25*c.aspect)),h=Math.max(1,Math.round(w/c.aspect))
 if(!target)target=new T.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 else target.setSize(w,h)
 return target
}
// Clip the reflected camera to the visible side of the polished surface.
// No recursive sampling, even if a window is reflected by the kitchen counter.
function reflectedView(r,scene,c,n,level,offset,project,target){
 const f=c.getWorldDirection(new T.Vector3()).reflect(n)
 mirror.position.copy(c.position).addScaledVector(n,2*(level-c.position.dot(n)))
 mirror.up.set(0,1,0).applyQuaternion(c.quaternion).reflect(n)
 mirror.lookAt(mirror.position.clone().add(f))
 mirror.updateMatrixWorld()
 mirror.projectionMatrix.copy(c.projectionMatrix)
 project.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 const plane=new T.Plane(n.clone(),-(level+offset)).applyMatrix4(mirror.matrixWorldInverse)
 const clip=new T.Vector4(...plane.normal.toArray(),plane.constant)
 const P=mirror.projectionMatrix.elements
 const q=new T.Vector4(Math.sign(clip.x)/P[0],Math.sign(clip.y)/P[5],-1,(1+P[10])/P[14])
 const divisor=clip.dot(q)
 if(divisor<.01)return false
 clip.multiplyScalar(2/divisor)
 P[2]=clip.x;P[6]=clip.y;P[10]=clip.z+1;P[14]=clip.w
 const prior=r.getRenderTarget()
 r.setRenderTarget(target)
 try{r.render(scene,mirror)}finally{r.setRenderTarget(prior)}
 return true
}
export function reflectKitchen(r,scene,c,night,enabled,index=0){
 strength.value=light.value?.userData.ok?(night?.5:1):0
 softRotation.value=.785398+2.39996*index
 // Reuse both reflection passes for successive subpixel samples.
 if(index)return
 available.value=sideOn.value=0
 map.value=sideMap.value=null
 const p=c.position
 if(!enabled||p.x>4100||p.y<940||p.y>2890||p.z>5920||p.z<0)return
 c.updateMatrixWorld()
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
 const vertical=frustum.intersectsBox(night?glazing:oven)&&p.x>(night?0:740)
 let sideReady=false
 if(vertical){
  sideBuffer=mirrorTarget(r,c,sideBuffer,night?830:650)
  sideReady=reflectedView(r,scene,c,towardRoom,night?-482.5:679,3,sideProjection,sideBuffer)
 }
 buffer=mirrorTarget(r,c,buffer,1152)
 if(reflectedView(r,scene,c,up,920,6,projection,buffer)){
  map.value=buffer.texture
  available.value=1
 }
 if(sideReady){
  sideMap.value=sideBuffer.texture
  sideOn.value=night?2:1
 }
}
// Replaces the direct sun filter in the pinned r160 shader. A disk on the
// shadow plane gives the window frame a soft penumbra. The tree canopy
// projects along the same vector as the sun, even while rotating the light.
export function softDaylight(shader){
 const shadow=T.ShaderChunk.shadowmap_pars_fragment
 const pos=shadow.indexOf('if ( frustumTest ) {',shadow.indexOf('float getShadow('))
 if(pos<0)return
 const patch=`
  if(frustumTest){
   vec2 stepSize=vec2(4.5)/shadowMapSize;
   vec2 spin=vec2(cos(softRotation),sin(softRotation));
   float vis=0.;
   for(int k=0;k<16;k++){
    vec2 shift=spin*sqrt((float(k)+.5)/16.)*stepSize;
    vis+=texture2DCompare(shadowMap,shadowCoord.xy+shift,shadowCoord.z-.0005);
    spin=mat2(-.73737,.67549,-.67549,-.73737)*spin;
   }
   vec3 L=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
   vec3 leaf=roomPos+L*((-2200.-roomPos.x)/min(-.12,L.x));
   vec2 uv=1.-abs(mod(vec2(.26,.36)+leaf.zy/13100.,2.)-1.);
   float sky=texture2D(grove,uv,1.2).g;
   return vis*(.49+.54*smoothstep(.04,.44,sky))/16.;
  }
 `
 shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',shadow.slice(0,pos)+patch+shadow.slice(pos))
}
