import * as T from 'three'
import {edge} from './kitchen.js?v=22'

// Small repeatable graphics, generated only once per browser session.
const maps=new Map()
function decal(id,w,h,draw){
 if(maps.has(id))return maps.get(id)
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d')
 draw(g)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 maps.set(id,t);return t
}
const pi=Math.PI
function coffee(){
 return decal('coffee',384,384,g=>{
  const grad=g.createRadialGradient(193,190,20,192,192,194)
  ;['#d79b5e','#d4924e','#9f4d18','#e5b97d','#c99760'].forEach((v,i)=>grad.addColorStop([0,.72,.92,.975,1][i],v))
  g.fillStyle=grad;g.fillRect(0,0,384,384)
  let seed=835
  const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  for(let i=0;i<6000;i++){
   const a=rnd()*2*pi,r=186*(1-Math.pow(rnd(),4))
   g.beginPath();g.arc(192+Math.cos(a)*r,192+Math.sin(a)*r,.4+rnd()*1.7,0,2*pi)
   g.fillStyle=i%2?'#fff5db52':'#6d250e47';g.fill()
  }
  g.translate(192,190)
  for(let i=0;i<8;i++){
   const w=142-i*11,y=118-i*23
   g.beginPath();g.moveTo(0,y)
   for(let s of [-1,1]){
    g.moveTo(0,y)
    g.bezierCurveTo(s*w*.25,y-22,s*w*1.1,y-43,s*w*.68,y-122+i*10)
    g.bezierCurveTo(s*w*.8,y-52,s*w*.15,y-91+i*6,0,y-18)
    g.fillStyle='#fff5de';g.fill()
   }
  }
  g.beginPath();g.moveTo(-2,144);g.quadraticCurveTo(-3,4,-6,-93)
  g.bezierCurveTo(-89,-156,-8,-155,0,-128);g.bezierCurveTo(8,-155,89,-156,6,-93)
  g.quadraticCurveTo(3,8,-2,144);g.fill()
 })
}
function hob(){
 return decal('hob',1024,720,g=>{
  const grad=g.createLinearGradient(235,0,690,720)
  grad.addColorStop(0,'#292929');grad.addColorStop(.52,'#151616');grad.addColorStop(.53,'#1c1e20');grad.addColorStop(1,'#0e1114')
  g.fillStyle=grad;g.fillRect(0,0,1024,720)
  g.strokeStyle='#878888';g.lineWidth=1.4
  for(let [x,z,r] of [[255,162,130],[751,162,121],[255,478,155],[751,467,146]]){
   for(let j=0;j<4;j++){
    g.beginPath();g.arc(x,z,r,j*pi/2+.065,(j+1)*pi/2-.065);g.stroke()
   }
   for(let [w,h] of [[24,0],[0,24]]){
    g.beginPath();g.moveTo(x-w,z-h);g.lineTo(x+w,z+h);g.stroke()
   }
  }
  for(let i of [0,1]){
   const x=268+285*i
   g.fillStyle='#ddd';g.font='23px sans-serif';g.fillText('−',x,670);g.fillText('+',x+185,670)
   for(let j=0;j<14;j++)g.fillRect(x+34+j*10,662-j*.56,5,4+j*.56)
  }
  g.beginPath();g.arc(907,657,11,-pi*.31,pi*1.31);g.moveTo(907,641);g.lineTo(907,656);g.stroke()
 })
}
function glass(isOven){
 return decal(isOven?'door':'microwave',720,480,g=>{
  const grad=g.createLinearGradient(0,0,350,480)
  grad.addColorStop(0,'#444341');grad.addColorStop(.43,'#242328')
  grad.addColorStop(.44,'#19191b');grad.addColorStop(1,'#080b0f')
  g.fillStyle=grad;g.fillRect(0,0,720,480)
  g.strokeStyle='#151412';g.lineWidth=14;g.strokeRect(9,9,702,462)
  if(isOven)for(let y of [170,300,401]){
   g.fillStyle='#0e1013';g.fillRect(34,y,652,9)
   g.fillStyle='#79746a';g.fillRect(34,y,652,2)
   for(let i=0;i<25;i++)g.fillRect(37+i*26,y+1,2,4)
  }
  g.fillStyle='#fff9dc0d'
  for(let x of [36,164])g.fillRect(x,16,115,426)
  g.fillStyle='#00000039'
  for(let x=0;x<720;x+=5)for(let y=0;y<480;y+=5)g.fillRect(x,y,2,2)
 })
}

export function appliances({obj,box,contact,metal,oak,night,island,hotOpen,type,hinges,group,level,panel}){
 const black=0x171719,champagne=0xc8a16b,steel=0xaba8a0
 function material(a,roughness=.32,metalness=0){
  a.material.roughness=roughness;a.material.metalness=metalness
  return a
 }
 const turn=(x,y,z,profile,color,n=32)=>obj(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),color,x,y,z)
 const disc=(x,y,z,r,h,c,n=32)=>obj(new T.CylinderGeometry(r,r,h,n),c,x,y,z)
 const trim=(x,y,z,w,h,d,c)=>obj(edge(w,h,d),c,x+w*.5,y+h*.5,z+d*.5)
 function art(x,y,z,w,h,t,face='x'){
  const a=material(obj(new T.PlaneGeometry(w,h),0xffffff,x,y,z),.14)
  a.material.map=t
  if(face==='x')a.rotation.y=pi/2
  else a.rotation.x=-pi/2
  return a
 }
 // Oven and microwave with a recessed cavity and individually hinged oven front.
 if(type){
  box(62,0,2290,534,70,580,0x423e37)
  panel(2,55,70,2280,600,1430,19)
  panel(2,55,70,2861,600,1430,19)
  panel(2,55,1450,2299,600,50,562)
  panel(2,55,70,2299,568,376,562)
  panel(2,630,74,2301,24,369,558)
  box(631,425,2300,22,18,560,0x58452d)
  box(55,446,2299,80,1004,562,black)
  box(135,446,2299,518,29,562,black)
  box(135,940,2299,518,510,562,black)
  for(let z of [2300,2840])box(135,475,z,514,465,20,black)
  for(let y of [550,735]){
   box(165,y,2330,454,8,500,0x484749)
   material(box(603,y,2330,16,11,500,steel),.23,.7)
  }
  function applianceFace(y,h,isOven){
   const door=new T.Group()
   door.position.set(654,y+level,2580);group.add(door)
   const part=a=>{door.add(a);a.position.sub(door.position);return a}
   part(material(trim(654,y,2301,24,h,558,black),.18))
   part(art(679,y+h*.45,2580,462,h*.72,glass(isOven)))
   part(material(box(678,y+8,2304,2,3,552,steel),.22,.7))
   for(let z of [2364,2780])part(material(trim(677,y+h-59,z,44,17,16,steel),.28,.8))
   part(material(trim(708,y+h-61,2350,19,21,460,steel),.24,.7))
   if(isOven){
    door.rotation.z=hotOpen?-pi*.5:0
    hinges.push({node:door,axis:'z',sign:-1,kind:'hot'})
   }
  }
  applianceFace(454,495,true);applianceFace(1058,384,false)
  material(trim(654,952,2301,24,99,558,black),.2)
  for(let z of [2392,2768]){
   material(turn(679,1000,z,[[0,0],[29,0],[29,4],[24,5],[24,23],[21,25],[0,25]],steel),.3,.77).rotation.z=-pi/2
   material(disc(704.5,1000,z,19,1,black),.27).rotation.z=pi/2
   box(705,1010,z-1,2,8,2,0xe9e5d7)
  }
  const clock=art(679,1000,2580,134,42,decal('clock',268,84,g=>{
   g.fillStyle='#07080b';g.fillRect(0,0,268,84)
   g.fillStyle='#fff6d8';g.font='54px monospace';g.textAlign='center';g.fillText('12:00',134,61)
  }))
  clock.material.emissiveMap=clock.material.map;clock.material.emissive.setScalar(.85)
 }
 // Induction ceramic, canisters and double recessed outlets.
 material(trim(998,920,180,610,8,430,black),.16)
 art(1303,928.6,395,605,425,hob(),'top')
 for(let x of [725,1810]){
  material(trim(x,1060,68,165,90,9,0x353639),.48)
  for(let offset of [43,122]){
   turn(x+offset,1105,77,[[0,1],[25,1],[27,6],[31,6],[34,2],[34,0]],0x191b1d).rotation.x=pi/2
   for(let h of [-9.5,9.5])disc(x+offset+h,1105,79,3.8,1,0x020304,12).rotation.x=pi/2
  }
 }
 for(const [x,z,r,h] of [[1950,300,65,215],[2100,300,59,158],[2250,305,58,128]]){
  material(turn(x,920,z,[[0,0],[r-8,0],[r-2,3],[r,10],[r,h-10],[r-2,h-4],[r-6,h],[0,h]],0xf4eee2),.36)
  turn(x,920+h,z,[[0,0],[r,0],[r+1,4],[r+1,14],[r-2,17],[0,17]],oak)
  contact(x-r,z-r,r*2,r*2,921)
 }
 // Sink rim sits directly below the 410 × 615 cut-out.
 const basin=0x303032
 for(let [z,d] of [[655,315],[1585,690]])box(55,740,z,478,135,d,basin)
 box(109,739,969,412,16,617,basin)
 for(let x of [108,514])box(x,755,969,8,119,617,basin)
 for(let z of [968,1579])box(116,755,z,398,119,8,basin)
 material(turn(315,755,1280,[[0,1],[39,1],[44,4],[48,4],[51,0]],steel),.24,.74)
 disc(315,756,1280,38,2,0x101010)
 material(disc(315,759,1280,30,4,steel),.19,.74)
 const tap=new T.CatmullRomCurve3([[48,1010],[48,1145],[82,1247],[181,1280],[280,1247],[315,1150]].map(([x,y])=>new T.Vector3(x,y,1280)))
 material(obj(new T.TubeGeometry(tap,42,13,16,false),champagne,0,0,0),.21,.78)
 material(turn(48,920,1280,[[0,0],[32,0],[32,4],[30,6],[24,6],[24,117],[22,120],[15,120],[15,126],[0,126]],champagne),.25,.78)
 material(disc(48,1007,1313,18,41,champagne),.26,.78).rotation.x=pi/2
 material(disc(48,1047,1329,5,86,champagne),.26,.78)
 material(turn(315,1115,1280,[[0,0],[15,0],[16,2],[16,41],[15,43],[0,43]],champagne),.25,.8)
 disc(315,1115,1280,12,2,black)
 for(let y of [1122,1153])disc(315,y,1280,16.3,1,0x664a2b)
 // Wheel-thrown stoneware, walnut saucers and flat whites.
 if(island)for(const [x,z,yaw] of [[2470,2280,.2],[2960,2280,-.17],[3420,2280,-.45]]){
  contact(x-98,z-98,196,196,926)
  turn(x,925,z,[[0,0],[80,0],[101,7],[106,11],[106,16],[103,19],[91,16],[68,13],[0,13]],0x70533c,42)
  material(turn(x,938,z,[[0,0],[39,0],[42,4],[43,8],[54,14],[66,28],[71,51],[72,88],[71,91],[68,92],[66,89],[65,57],[56,36],[44,24],[0,20]],0xfff5df,40),.2)
  const handle=new T.CatmullRomCurve3([[65,73],[93,75],[101,56],[88,34],[62,29]].map(([r,h])=>new T.Vector3(r*Math.cos(yaw),h,-r*Math.sin(yaw))))
  material(obj(new T.TubeGeometry(handle,18,7.5,10,false),0xfff5df,x,938,z),.2)
  const foam=material(obj(new T.CircleGeometry(66,48),0xffffff,x,1019,z),.46)
  foam.rotation.set(-pi/2,0,yaw);foam.material.map=coffee()
 }
}
