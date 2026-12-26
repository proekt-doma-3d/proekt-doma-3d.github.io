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
   const r=tau*(y*42/n+.012*Math.cos(x*tau/32))
   const t=tau*x/8+Math.sin(r)
   v=190+23*Math.sin(t)+23*Math.cos(r)+rand()*20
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
  function bent(width,height,thickness,x,y,shade){
   const g=upholstered(height,width,thickness,Math.min(88,thickness*2.9),Math.min(19,thickness*.18),3)
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),s=p.getZ(i)
    p.setXYZ(i,v+.108*u-72*Math.pow(s/(width*.5),2),-u,s)
   }
   g.computeVertexNormals()
   return finish(obj(g,shade,x,y,z),'boucle',1.4)
  }
  bent(463,418,84,2013,648,0xffead1)
  bent(468,423,5.5,2014,648,0xbca48a)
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
  const plate=lathe(x,763,z,[[1,4],[68,4],[69,0],[73,0],[74,4],[100,7],[135,19],[136,22],[133,23],[102,13],[71,9],[1,9]],0xfff4e3,44)
  plate.material.roughness=.22
  lathe(x,785,z,[[134,-1],[136,0],[134,1]],metal,44)
  const bowl=lathe(x,772,z,[[1,2],[36,2],[39,0],[44,0],[45,3],[64,9],[85,26],[94,42],[93,45],[91,44],[83,30],[63,14],[38,6],[1,6]],0xf8e8d0,44)
  bowl.material.roughness=.26
  lathe(x,815,z,[[92,0],[94,0],[93,1.5]],metal)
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
 const jar=lathe(1135,757,4140,[[1,0],[63,0],[81,7],[97,22],[104,53],[99,96],[85,125],[60,169],[52,198],[54,209],[49,211],[46,206],[44,144]],0xf3dfc5,52)
 finish(jar,'ceramic',.52)
 cylinder(1135,937,4140,45,2,0x352615)
 // Folded, tapered olive leaves. One draw call for every leaf on the tree.
 const rng=noise(9876),points=[],colors=[],idx=[],uvLeaf=[]
 function leaf(origin,dir,width){
  const a=vec(rng()-.5,rng(),rng()-.5).cross(dir).normalize()
  const b=dir.clone().cross(a).normalize()
  const base=points.length/3,shade=new T.Color([0x58613b,0x8e955a,0x646e42,0x4f5936,0x767d53][Math.floor(rng()*5)])
  for(let j=0;j<5;j++)for(let k=-1;k<=1;k++){
   const f=j/4,s=Math.sin(f*Math.PI)
   const r=origin.clone().addScaledVector(dir,f).addScaledVector(a,width*k*(.03+s)).addScaledVector(b,s*(7-Math.abs(k)*4))
   points.push(...r.toArray());colors.push(...shade.clone().multiplyScalar((k===0?1.12:.9)*(.72+f*.42)).toArray());uvLeaf.push(.5+.5*k,f)
   if(k<1&&j<4){const i=base+3*j+k+1;idx.push(i,i+1,i+3,i+1,i+4,i+3)}
  }
 }
 for(let i=0;i<7;i++){
  const a=i*2.4,v=vec(Math.cos(a),0,Math.sin(a))
  const height=210+155*rng(),radius=100+150*rng()
  const stem=new T.CatmullRomCurve3([vec(0,-29,0),v.clone().multiplyScalar(23).setY(36),v.clone().multiplyScalar(radius*.52).setY(height*.58),v.clone().multiplyScalar(radius).setY(height)])
  obj(new T.TubeGeometry(stem,13,2.1,6,false),0x6a5433,1135,953,4140)
  for(let j=0;j<12;j++){
   const t=.18+.8*j/12,dir=a+(j%2?-1:1)*(.59+rng())
   const o=stem.getPoint(t).add(vec(1135,953,4140))
   leaf(o,vec(Math.cos(dir),.21+rng(),Math.sin(dir)).normalize().multiplyScalar(63+42*rng()),8+7*rng())
   if(j===3||j===7){
    const offset=vec(Math.cos(dir)*73,51+rng()*60,Math.sin(dir)*73)
    beam(o,o.clone().add(offset),1.6,.7,0x755d3c)
    for(let k=1;k<=4;k++){
     const l=dir+(k%2?1:-1)*.86
     leaf(o.clone().addScaledVector(offset,k/4),vec(Math.cos(l)*61,40+rng()*38,Math.sin(l)*61),10)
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
