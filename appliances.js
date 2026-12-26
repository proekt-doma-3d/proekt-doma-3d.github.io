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
// Stamped steel bowl, built as successive loops from the mounting flange down
// to the drain. The underside of the slab stays at y = 875, including corners.
function bowl(){
 const positions=[],indices=[],uv=[],colors=[],steps=10,N=4*(steps+1)
 const loops=[
  [207,309.5,2,874.7,.50],[204,306.5,21,874.7,.87],
  [202,304.5,24,874.2,1],[200,302.5,25,871,.63],
  [199,301.5,25,863,.61],[198,300.5,25,837,.89],
  [196,298.5,25,801,1],[195,297.5,25,785,.72],
  [193.6,296.1,23.6,778,.70],[189.7,292.2,19.7,772.3,.77],
  [184,286.5,14,768.4,.87],[177,279.5,7,767,1],
  [53,53,53,758,.94],[48,48,48,757,.57]
 ]
 for(const [w,d,r,y,light] of loops){
  const start=positions.length/3
  for(let corner=0;corner<4;corner++)for(let j=0;j<=steps;j++){
   const i=positions.length/3,a=(corner+j/steps)*pi*.5
   const sx=corner===0||corner===3?1:-1,sz=corner<2?1:-1
   const x=sx*(w-r)+r*Math.cos(a),z=sz*(d-r)+r*Math.sin(a)
   positions.push(x,y,z)
   const u=(x+207)/414,v=(z+310)/620
   uv.push(u,(875-y)*.003+v*.54)
   const shade=light*(.985-.28*Math.sin(j/steps*pi))
   colors.push(shade,shade,shade)
   if(start){
    const next=start+(i+1-start)%N
    indices.push(i-N,i,next-N,next-N,i,next)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,arr,width] of [['position',positions,3],['uv',uv,2],['color',colors,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(arr,width))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
function brushed(){
 return decal('brushed',512,1024,g=>{
  g.fillStyle='#eeeeed';g.fillRect(0,0,512,1024)
  let seed=127
  const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  for(let i=0;i<13000;i++){
   g.fillStyle=rnd()>.5?'#ffffff52':'#67676616'
   g.fillRect(rnd()*768-256,rnd()*1024,24+rnd()*200,1)
  }
 })
}
// One mesh for all the round bars in a rack, no draw call per wire.
function ovenRack(){
 const pos=[],normal=[],uv=[]
 function rod(ax,ay,az,bx,by,bz,r){
  const start=new T.Vector3(ax,ay,az),end=new T.Vector3(bx,by,bz)
  const axis=end.clone().sub(start),mid=start.lerp(end,.5)
  const g=new T.CylinderGeometry(r,r,axis.length(),10,1,true).toNonIndexed()
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
  g.translate(...mid.toArray());pos.push(...g.attributes.position.array)
  normal.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array)
 }
 for(const x of [180,605])rod(x,0,-253,x,0,253,4)
 for(const z of [-253,253])rod(180,0,z,605,0,z,4)
 for(let i=-11;i<=11;i++)rod(180,5.6,i*21,605,5.6,i*21,2.1)
 rod(180,24,-253,180,24,253,3)
 for(const z of [-253,253])rod(180,0,z,180,24,z,3)
 const g=new T.BufferGeometry()
 for(const [key,a,w] of [['position',pos,3],['normal',normal,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,w))
 return g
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
  const rack=ovenRack()
  for(let y of [550,735]){
   for(const z of [2320,2827])material(trim(165,y-13,z,452,11,13,0x777777),.31,.64)
   material(obj(rack,0xe3e2dd,0,y,2580),.21,.84)
  }
  // Rear convection fan and enamel frame.
  art(136,706,2580,350,350,decal('fan',512,512,g=>{
   g.fillStyle='#171719';g.fillRect(0,0,512,512);g.translate(256,256)
   g.lineWidth=7
   for(const r of [43,214,228]){
    g.strokeStyle='#434345';g.beginPath();g.arc(0,0,r,0,2*pi);g.stroke()
   }
   for(let j=0;j<28;j++){
    g.rotate(pi/14)
    for(let i=0;i<3;i++){
     g.beginPath();g.moveTo(60+i*50,-3);g.lineTo(99+i*50,8)
     g.strokeStyle='#434245';g.stroke();g.translate(0,-2);g.strokeStyle='#050608';g.stroke();g.translate(0,2)
    }
   }
  }))
  for(const z of [2305,2837])material(trim(646,477,z,6,460,18,0x343338),.34)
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
    // Closed inner glazing faces -X. Both lips and gasket tilt with the door.
    part(material(trim(643,y+32,2324,12,435,512,0x333234),.2,.3))
    part(material(trim(639,y+43,2333,7,411,494,0x09090a),.56))
    part(material(trim(636,y+53,2344,6,391,472,0x242429),.14))
    const inner=art(635.6,y+248,2580,456,375,decal('inner',512,400,g=>{
     const grad=g.createLinearGradient(0,360,485,0)
     for(const [t,c] of [[0,'#101114'],[.56,'#252629'],[.57,'#393b3e'],[1,'#141517']])grad.addColorStop(t,c)
     g.fillStyle=grad;g.fillRect(0,0,512,400)
     g.strokeStyle='#0a0a0b';g.lineWidth=12;g.strokeRect(6,6,500,388)
     g.fillStyle='#060606a8'
     for(let i=0;i<512;i+=5)for(let k=0;k<400;k+=5)
      if(i<39||i>473||k<38||k>362)g.fillRect(i,k,3,3)
    }))
    inner.rotation.y=-pi/2;part(inner)
    for(const z of [2324,2819])part(material(trim(634,y+22,z,19,14,17,steel),.29,.68))
    door.rotation.z=hotOpen?-pi*.5:0
    hinges.push({node:door,axis:'z',sign:-1,kind:'hot'})
   }
  }
  applianceFace(454,495,true);applianceFace(1058,384,false)
  material(trim(654,952,2301,24,99,558,black),.2)
  for(let z of [2392,2768]){
   art(678.6,1000,z,94,94,decal('controls',192,192,g=>{
    g.fillStyle='#171719';g.fillRect(0,0,192,192);g.translate(96,96)
    g.fillStyle='#d5d3cf'
    for(let j=0;j<24;j++){
     if(j<10||j>14)g.fillRect(-1.5,-77,3,j%3?5:12)
     g.rotate(pi/12)
    }
   }))
   material(turn(679,1000,z,[[0,0],[29,0],[29,4],[24,5],[24,23],[21,25],[0,25]],steel),.3,.77).rotation.z=-pi/2
   material(disc(704.5,1000,z,19,1,black),.27).rotation.z=pi/2
   box(705,1010,z-1,2,8,2,0xe9e5d7)
  }
  for(const [i,z] of [2472,2500,2660,2688].entries()){
   material(disc(679.5,1000,z,10.5,2,0x38393a),.3,.4).rotation.z=pi/2
   art(681,1000,z,18,18,decal('key'+i,64,64,g=>{
    g.fillStyle='#38393a';g.fillRect(0,0,64,64);g.fillStyle='#efeee7'
    g.font='54px sans-serif';g.textAlign='center';g.fillText(['−','+','◷','⏻'][i],32,50)
   }))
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
 for(let [z,d] of [[655,315],[1585,690]])box(55,740,z,478,135,d,0x303032)
 const stainless=0xe0e4e6
 const sink=material(obj(bowl(),stainless,315,0,1277.5),.34,.68)
 sink.material.vertexColors=true;sink.material.map=brushed()
 sink.material.bumpMap=sink.material.map;sink.material.bumpScale=.016
 sink.material.emissive.setHex(night?0x171312:0x282e33)
 sink.userData.sink=true
 // The strainer sits inside the recess, below the pressed lip.
 material(turn(315,747,1277.5,[[0,0],[32,0],[39,9],[42,11],[48,11],[51,10.5],[53,9]],0xbec5ce,48),.24,.74)
 disc(315,751,1277.5,36,3,0x0d0e10)
 material(turn(315,752,1277.5,[[0,0],[34,0],[36,1.5],[36,3],[34,4],[0,4]],stainless,48),.24,.76)
 const strainer=art(315,756.2,1277.5,69,69,decal('drain',192,192,g=>{
  g.fillStyle='#b8b8b6';g.beginPath();g.arc(96,96,96,0,2*pi);g.fill()
  g.translate(96,96);g.lineCap='round'
  for(let j=0;j<20;j++){
   g.rotate(pi/10);g.beginPath();g.moveTo(48,0);g.lineTo(84,0)
   g.strokeStyle='#eeede6';g.lineWidth=12;g.stroke()
   g.strokeStyle='#111418';g.lineWidth=9;g.stroke()
  }
 }),'top')
 strainer.material.alphaTest=.4;strainer.material.metalness=.65
 material(turn(315,756,1277.5,[[0,0],[10,0],[8,6],[12,7],[12,9],[11,10],[0,10]],steel),.17,.73)
 material(trim(115.5,824,1235,5,21,85,stainless),.31,.72)
 trim(120.5,829,1241,1,9,73,0x0a0c0c)
 const tap=new T.CatmullRomCurve3([[48,1010],[48,1145],[82,1247],[181,1280],[280,1247],[315,1150]].map(([x,y])=>new T.Vector3(x,y,1280)))
 material(obj(new T.TubeGeometry(tap,42,13,16,false),champagne,0,0,0),.21,.78)
 material(turn(48,920,1280,[[0,0],[32,0],[32,4],[30,6],[24,6],[24,117],[22,120],[15,120],[15,126],[0,126]],champagne),.25,.78)
 material(disc(48,1007,1313,18,41,champagne),.26,.78).rotation.x=pi/2
 material(disc(48,1047,1329,5,86,champagne),.26,.78)
 material(turn(315,1115,1280,[[0,0],[15,0],[16,2],[16,41],[15,43],[0,43]],champagne),.25,.8)
 disc(315,1115,1280,12,2,black)
 for(let y of [1122,1153])disc(315,y,1280,16.3,1,0x664a2b)
 // Amber glass, cream paper label and a brass pump on the left window return.
 const dx=16,dz=1712
 const footprint=art(dx,920.9,dz,125,125,decal('bottle-shadow',128,128,g=>{
  const grad=g.createRadialGradient(64,64,28,64,64,64)
  grad.addColorStop(0,'#1d0f09d9');grad.addColorStop(.33,'#28100472');grad.addColorStop(1,'#37160000')
  g.fillStyle=grad;g.fillRect(0,0,128,128)
 }),'top')
 footprint.material=new T.MeshBasicMaterial({map:footprint.material.map,transparent:true,depthWrite:false})
 const amber=material(turn(dx,920,dz,[[0,0],[29,0],[35,2],[38,6],[39,13],[39,120],[38,127],[34,132],[28,135],[16,138],[15,148],[0,148]],0x79320e,48),.12)
 amber.material.emissive.setHex(night?0x1b0700:0x3c1602)
 material(turn(dx,920,dz,[[36,2],[39,4],[39.3,8],[39,9]],0x371407),.15)
 const label=obj(new T.CylinderGeometry(39.35,39.35,71,36,1,true,.1,2.50),0xfdf4de,dx,986,dz)
 label.material.map=decal('soap',448,324,g=>{
  g.fillStyle='#f9f4e3';g.fillRect(0,0,448,324);g.fillStyle='#27231e';g.textAlign='center'
  g.font='24px sans-serif';g.fillText('N° 03',224,50)
  g.font='bold 54px serif';g.fillText('NEROLI',224,141)
  g.font='18px sans-serif';g.fillText('M A N D A R I N   •   S A G E',224,177)
  g.fillRect(164,205,120,2);g.fillText('HAND WASH',224,247);g.fillText('500 ml',224,285)
 })
 material(turn(dx,1061,dz,[[0,0],[17,0],[18,1],[18,21],[16,23],[6,23],[6,40],[14,40],[14,48],[12,50],[0,50]],champagne),.24,.75)
 const pump=new T.CatmullRomCurve3([[0,1106],[35,1106],[59,1103],[66,1099],[68,1091]].map(([x,y])=>new T.Vector3(dx+x,y,dz-x*.42)))
 material(obj(new T.TubeGeometry(pump,16,4,10,false),champagne,0,0,0),.24,.75)
 // Folded, woven cotton. Displace the layers independently for soft edges.
 const cloth=decal('linen',512,512,g=>{
  g.fillStyle='#ebdfc9';g.fillRect(0,0,512,512)
  g.fillStyle='#504d45';for(const x of [31,43,60,448,460,477])g.fillRect(x,0,x===43||x===460?8:3,512)
  for(let j=0;j<512;j+=3){
   g.fillStyle='#3328173c';g.fillRect(0,j,512,1);g.fillRect(j,0,1,512)
   g.fillStyle='#fffffc48';g.fillRect(0,j+1,512,1)
  }
 })
 contact(127,1784,315,226,921)
 for(let k=0;k<3;k++){
  const g=new T.BoxGeometry(290,8,208,42,4,28),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=p.getY(i)
   const sag=1.6*Math.sin(x*.069+z*.023)+1.4*Math.cos(x*.019-z*.074)
   const wave=.72*Math.sin(x*.21+z*.022)+.52*Math.cos(z*.13+x*.042)
   const fold=3.6*(1-Math.sqrt(Math.max(0,1-h*h/16)))
   const sideX=Math.abs(x)>144?Math.sign(x):0,sideZ=Math.abs(z)>103?Math.sign(z):0
   const offset=(sag+wave)*(k?1:(h+4)/8)+k*.44*Math.cos(x*.078+z*.033)
   p.setXYZ(i,x+Math.sin(z*.067+k)*1.3-sideX*fold,h+offset,z+Math.sin(x*.064+k)*1.5-sideZ*fold)
   g.attributes.uv.setXY(i,.5+x/290,.5+(z+Math.abs(h)*sideZ)/220)
  }
  g.computeVertexNormals()
  const a=material(obj(g,0xfffcf4,285+k*2,924+k*8,1892+k*3),.87)
  a.material.map=cloth;a.material.bumpMap=cloth;a.material.bumpScale=.08
  a.rotation.y=.108+k*.017
 }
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
