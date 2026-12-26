import * as T from 'three'

const vec=(...a)=>new T.Vector3(...a), tau=2*Math.PI
const noise=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const swatches=new Map()
function weave(kind){
 if(swatches.has(kind))return swatches.get(kind)
 const n=512,pixels=new Uint8Array(n*n*4),rand=noise(7232)
 const tufts=Uint8Array.from({length:128*128},()=>rand()*255)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(x+n*y)*4
  let v
  if(kind==='mat'){
   const r=tau*(y*36/n+.055*Math.cos(x*tau/6))
   const t=tau*x/4+Math.sin(r)
   v=184+33*Math.sin(t)+29*Math.cos(r)+rand()*26
  }else if(kind==='linen'){
   v=211+20*rand()+11*Math.cos(y*tau/4)+10*Math.sin(x*tau/4)
  }else if(kind==='ceramic'){
   v=rand()<.015?120+rand()*55:236+rand()*18
  }else{
   const u=x+.81*Math.sin(y*tau/16),w=y+.67*Math.sin(x*tau/16)
   const knot=tufts[((u>>2)&127)+128*((w>>2)&127)]
   v=177+37*rand()+knot*.18+16*Math.sin(u*1.57)+16*Math.cos(w*1.57)
  }
  pixels[i]=pixels[i+1]=pixels[i+2]=Math.min(255,v)
  pixels[i+3]=255
 }
 const t=new T.DataTexture(pixels,n,n)
 t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
 t.magFilter=T.LinearFilter;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true
 swatches.set(kind,t)
 return t
}

// Rings describe the profile of a cushion or the rolled edge of a slab.
function upholstered(w,d,h,r,lip,bow=0){
 const points=[],uv=[],index=[],n=8,stride=(n+1)*4+1
 const profile=[[.37,-.5],[1,-.5],[.4,-.452],[.06,-.31],[0,0],[.06,.31],[.4,.452],[1,.5],[.37,.5]]
 for(let j=0;j<profile.length;j++){
  const center=j===0||j===profile.length-1
  const [shrink,height]=profile[j]
  for(let i=0;i<stride;i++){
   const k=i%(stride-1),corner=Math.floor(k/(n+1)),a=(corner+(k%(n+1))/n)*tau/4
   const x=(w/2-r)*(corner===0||corner===3?1:-1)+Math.cos(a)*(r-lip*shrink)
   const z=(d/2-r)*(corner<2?1:-1)+Math.sin(a)*(r-lip*shrink)
   points.push(center?0:x,height*h+(center&&j>0?bow:0),center?0:z)
   uv.push((x*(center?0:1)+height*h*.43)/450,(z*(center?0:1)+height*h*.31)/450)
   if(i&&j){
    const p=j*stride+i
    if(j!==1)index.push(p-stride-1,p-1,p-stride)
    if(j!==profile.length-1)index.push(p-1,p,p-stride)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

// Sewn backrest. Sweep a rounded piping at the join of the two padded faces.
function chairBack(){
 const p=[],uv=[],faces=[],path=[],steps=48
 function bend(u,v,t){return vec(t+v*.112-77*(u/233)**2,v,u)}
 const profile=[[-1,.1],[-.96,.5],[-.89,.8],[-.77,.91],[-.48,.99],[-.1,1],[0,.992],[.1,1],[.5,.99],[.83,.93],[.93,.77],[.98,.49],[1,.1]]
 for(let j=0;j<profile.length;j++){
  const [offset,r]=profile[j]
  for(let i=0;i<=steps;i++){
   const a=tau*(i%steps)/steps
   const c=Math.cos(a),s=Math.sin(a)
   const ra=r/Math.pow(c**5*c+s**5*s,1/6)
   const u=ra*c*233,v=ra*s*210
   const q=bend(u,v,offset*47)
   p.push(...q.toArray());uv.push(u/373+offset*.148,v/373+offset*.106)
   if(j===6&&i<steps)path.push(bend(u*1.01,v*1.01,0))
   if(i&&j){const k=p.length/3-1;faces.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1)}
  }
 }
 for(const i of [0,(profile.length-1)*(steps+1)])for(let k=1;k<steps-1;k++){
  if(i)faces.push(i,i+k+1,i+k)
  else faces.push(i,i+k,i+k+1)
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(p,3))
 shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shell.setIndex(faces);shell.computeVertexNormals()
 const piping=new T.TubeGeometry(new T.CatmullRomCurve3(path,true),96,2.4,6,true)
 return [shell,piping]
}

// A rolled linen napkin, with a gathered centre, turned hems and open layered ends.
function linenRoll(){
 const v=[],uv=[],idx=[],rows=20,cols=56
 for(let j=0;j<=rows;j++){
  const f=j/rows*2-1,gather=Math.pow(Math.abs(f),.8)
  for(let i=0;i<=cols;i++){
   const t=i/cols,a=t*tau*2.35+.8+.38*f,edge=Math.sin(a*3+f)
   const r=(.35+.66*t**.48)*(24.2+6.6*gather+edge*gather*3.1)
   const w=Math.sin(a)*r*(.94+.23*gather)
   const y=Math.cos(a)*r*(1.015-.18*gather)+4*Math.abs(f)-5*f*f
   const z=f*(114+Math.sin(a+f)*3.2)+10*(t-.5)
   v.push(w,y,z);uv.push(t*1.85,j/rows)
   if(i&&j){const k=v.length/3-1;idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

// Individual turned handles taper to the blade and tines.
function utensil(fork){
 const p=[],uv=[],idx=[]
 function ribbon(rows){
  for(let j=0;j<rows.length;j++){
   const [x,y,z,rz,ry]=rows[j]
   for(let i=0;i<=8;i++){
    const a=tau*i/8
    p.push(x,y+ry*Math.sin(a),z+rz*Math.cos(a))
    uv.push(x/210,i/8)
    if(i&&j){const k=p.length/3-1;idx.push(k-10,k-1,k,k-10,k,k-9)}
   }
  }
 }
 ribbon([[-100,2,0,0,0],[-97,2.2,0,5,1.8],[-87,2.2,0,6,2.2],[-30,2,0,4.7,1.95],[20,3.8,0,3.1,1.5],[39,4,0,3.6,1.6],[42,4,0,3.3,1.3]])
 if(fork){
  ribbon([[39,4,0,3,1.4],[46,3,0,8,1.4],[57,1.5,0,11,1.45],[60,1.7,0,10.8,1]])
  for(const z of [-8,-2.7,2.7,8])ribbon([[57,1.6,z,2.5,1],[72,2.7,z,1.7,.93],[91,7,z,1,.6],[97,9,z,.12,.1]])
 }else ribbon([[39,4,0,3,1.4],[44,3.8,3,7,1.4],[65,2.6,4,8.7,1.2],[104,2.1,3,7.5,1],[119,1.3,-1,2.9,.88],[120,1,-1,.1,.3]])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();return g
}

export function dining({obj,contact,texture,metal,oak,night,quartz}){
 const lathe=(x,y,z,profile,color,n=40)=>obj(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),color,x,y,z)
 const cylinder=(x,y,z,r,h,c,n=32)=>obj(new T.CylinderGeometry(r,r,h,n),c,x,y,z)
 const beam=(a,b,ra,rb,color)=>{
  const d=b.clone().sub(a),center=a.clone().lerp(b,.5)
  const m=obj(new T.CylinderGeometry(rb,ra,d.length(),12),color,...center.toArray())
  m.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return m
 }
 function finish(m,type,bump){
  const mat=m.material
  mat.map=mat.bumpMap=weave(type);mat.bumpScale=bump;mat.roughness=type==='ceramic'?.42:.89
  return m
 }
 function cushion(x,y,z,w,d,h,r,col,lip=20){
  return finish(obj(upholstered(w,d,h,r,lip,6),col,x,y,z),'boucle',1.25)
 }
 // Floating bench on a recessed oak plinth under the window.
 contact(93,3058,607,2225,3)
 obj(upholstered(542,2110,253,36,6),oak,376,133,4175)
 cushion(395,298,4175,625,2240,115,62,0xd4bea6)
 for(let z of [3620,4730]){
  cushion(440,408,z,546,1106,122,52,0xffefd9)
  const back=cushion(165,620,z,515,1105,117,57,0xffefd9)
  back.rotation.z=-Math.PI*.46
 }
 for(let sign of [-1,1]){
  const z=4175+sign*1076
  cushion(398,503,z,622,99,364,42,0xf5dfc2,14)
  const pillow=cushion(324,621,z-sign*254,380,392,141,52,sign===1?0x927c63:0x70705a,32)
  pillow.rotation.set(.16*sign,-.22*sign,-1.23)
 }
 // Curved backs with a continuous welt and tapered oak legs.
 for(const z of [3760,4530]){
  for(const a of [-1,1])for(const b of [-1,1]){
   const x=1829+a*179,k=z+b*173
   beam(vec(x,8,k),vec(1829+a*147,433,z+b*148),13,24,0x71523a)
   cylinder(x,10,k,13.4,16,metal,14)
  }
  cushion(1829,441,z,455,443,94,105,0xffead1,29)
  const [back,seam]=chairBack()
  finish(obj(back,0xffefd9,2013,648,z),'boucle',1.25)
  obj(seam,0xd4bea6,2013,648,z)
 }
 contact(955,3860,378,590,2)
 // Soft-square limestone top, bronze reveal and pedestal.
 const base=obj(upholstered(308,535,683,134,3),oak,1142,369,4160)
 const uv=base.geometry.attributes.uv,p=base.geometry.attributes.position
 for(let i=0;i<p.count;i++)uv.setXY(i,Math.atan2(p.getZ(i),p.getX(i))/Math.PI*2,p.getY(i)/710)
 obj(upholstered(319,543,28,133,6),metal,1142,14,4160)
 obj(upholstered(764,1353,12,30,3),metal,1142,709,4160)
 const top=obj(upholstered(805,1400,42,34,4),0xf3e6d6,1142,736,4160)
 top.material.map=quartz?quartz():texture('stone')
 top.material.roughness=.29
 const tUV=top.geometry.attributes.uv,tp=top.geometry.attributes.position
 for(let i=0;i<tp.count;i++)tUV.setXY(i,tp.getX(i)/1740,tp.getZ(i)/1740)
 for(let z of [3710,4570])for(let x of [947,1337]){
  const mat=finish(lathe(x,757,z,[[0,0],[160,0],[166,1],[166,4],[160,6],[1,6]],0xe3c49d,42),'mat',.64)
  const m=mat.geometry.attributes.uv,mp=mat.geometry.attributes.position
  for(let i=0;i<m.count;i++)m.setY(i,Math.hypot(mp.getX(i),mp.getZ(i))/165)
  const plate=lathe(x,763,z,[[0,4],[68,4],[69,0],[73,0],[75,4],[99,6],[120,12],[134,20],[136,23],[134,25],[128,23],[116,17],[95,12],[71,9],[0,9]],0xf8efdf,52)
  plate.material.roughness=.18
  lathe(x,787,z,[[135,-2],[136,0],[134,1.6]],metal,52)
  const bowl=lathe(x,772,z,[[0,2],[36,2],[39,0],[44,0],[45,3],[64,9],[85,26],[94,42],[93,45],[91,44],[83,30],[63,14],[38,6],[0,6]],0xe9d5b9,52)
  bowl.material.roughness=.21
  lathe(x,815,z,[[92,0],[94,0],[93,1.5]],metal,52)
  for(const fork of [true,false]){
   const sign=x<1142?1:-1
   const tool=obj(utensil(fork),metal,x,763.5,z+(fork?-147:147)*sign)
   if(sign<0)tool.rotation.y=Math.PI
   tool.material.roughness=.2
  }
  if(x===947){
   const tilt=z<4100?.26:-.09
   const cloth=finish(obj(linenRoll(),0xfdf1d9,x,840,z),'linen',.62)
   cloth.rotation.y=tilt
   const ring=lathe(x,840,z,[[24.8,-10],[25,-12],[26,-12.5],[27.5,-11],[27,-9],[27,9],[27.5,11],[26,12.5],[25,12],[24.8,10],[24.8,-10]],metal,40)
   ring.rotation.order='YXZ';ring.rotation.set(Math.PI/2,tilt,0)
   ring.material.roughness=.19
  }
 }
 // Pendant lights with turned collars, cut-back diffusers and warm emitters.
 for(let [z,y] of [[3860,1600],[4430,1510]]){
  cylinder(1140,2810,z,46,19,0x383432)
  cylinder(1140,(y+317+2803)/2,z,3.8,2803-y-317,0x2d2925,10)
  cylinder(1140,y+314,z,14,34,metal)
  const shell=lathe(1140,y,z,[[46,8],[46,0],[51,0],[52,2],[52,295],[51,300],[47,302],[1,302]],0xe0c7a6)
  shell.material.metalness=.22;shell.material.roughness=.37
  const diffuser=cylinder(1140,y+6,z,47,7,0xffe6bf)
  diffuser.material.emissive.setHex(0xffcd86);diffuser.material.emissiveIntensity=night?2:1.35
 }
 const jar=lathe(1135,757,4140,[[0,0],[68,0],[80,4],[89,10],[96,18],[101,32],[103,48],[102,67],[98,90],[91,109],[81,126],[67,148],[59,161],[54,174],[51,187],[51,195],[53,204],[52,208],[50,209],[45,208],[45,192],[42,155]],0xf9e6d4,60)
 finish(jar,'ceramic',.52)
 cylinder(1135,937,4140,45,2,0x352615)
 // Folded, tapered olive leaves. One geometry for all leaves.
 const rng=noise(9876),points=[],colors=[],idx=[],uvLeaf=[]
 function leaf(origin,dir,width){
  const a=vec(rng()-.5,rng(),rng()-.5).cross(dir).normalize()
  const b=dir.clone().cross(a).normalize()
  const base=points.length/3,shade=new T.Color([0x70774b,0xa6a879,0x697349,0x626947,0x8e9162][Math.floor(rng()*5)])
  for(let j=0;j<5;j++)for(let k=-1;k<=1;k++){
   const f=j/4,s=Math.sin(f*Math.PI)
   const r=origin.clone().addScaledVector(dir,f).addScaledVector(a,width*k*(.03+s)).addScaledVector(b,s*(7-Math.abs(k)*4))
   points.push(...r.toArray());colors.push(...shade.clone().multiplyScalar((k===0?1.12:.9)*(.72+f*.42)).toArray());uvLeaf.push(.5+.5*k,f)
   if(k<1&&j<4){const i=base+3*j+k+1;idx.push(i,i+1,i+3,i+1,i+4,i+3)}
  }
 }
 const stems=[[.65,349,125],[.3,183,300],[1.27,247,247],[2.5,368,254],[3.21,173,356],[4.54,266,379],[5.29,220,286]]
 const origin=vec(1135,953,4140)
 for(const [a,height,radius] of stems){
  const v=vec(Math.cos(a),0,Math.sin(a)),side=vec(-Math.sin(a),0,Math.cos(a))
  const stem=new T.CatmullRomCurve3([
   v.clone().multiplyScalar(5).setY(-22),v.clone().multiplyScalar(27).setY(28),
   v.clone().multiplyScalar(radius*.39).addScaledVector(side,(rng()-.5)*68).setY(height*.58),
   v.clone().multiplyScalar(radius*.72).setY(height*.77),v.clone().multiplyScalar(radius).setY(height)])
  obj(new T.TubeGeometry(stem,22,2.3,6,false),0x6a5433,...origin.toArray())
  for(let j=0;j<10;j++){
   const t=.28+.72*j/10,sgn=j%2?-1:1,dir=a+sgn*(.52+rng()*.52)
   const o=stem.getPoint(t).add(origin)
   leaf(o,vec(Math.cos(dir),-.1+.94*rng(),Math.sin(dir)).normalize().multiplyScalar(62+32*rng()),8+5*rng())
   if(j===1||j===4||j===8){
    const l=dir+.32*sgn
    const offset=vec(Math.cos(l)*92,17+rng()*95,Math.sin(l)*92)
    beam(o,o.clone().add(offset),1.6,.7,0x755d3c)
    for(let k=1;k<=5;k++){
     const b=l+(k%2?1:-1)*.86
     leaf(o.clone().addScaledVector(offset,k/5),vec(Math.cos(b)*54,-7+rng()*67,Math.sin(b)*54),9)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,val,s] of [['position',points,3],['color',colors,3],['uv',uvLeaf,2]])g.setAttribute(key,new T.Float32BufferAttribute(val,s))
 g.setIndex(idx);g.computeVertexNormals()
 const plant=obj(g,0xffffff,0,0,0)
 plant.material.vertexColors=true;plant.material.roughness=.64
}
