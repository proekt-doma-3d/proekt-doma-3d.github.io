import * as T from 'three'
import {edge} from './kitchen.js?v=22'

// Two flush integrated doors. Dimensions in millimetres, fronts at z = 655.
export function fridge({obj,box,panel,group,metal,hinges,coldOpen,end,type}){
 const width=3640-end,half=width/2,w=half-4
 const white=0xe5e8e5,liner=0xc6cece,trim=0x9ca9ab,steel=0xabb2b2
 const interior=new T.Group()
 interior.visible=coldOpen
 group.add(interior)
 function into(parent,m){parent.add(m);return m}
 function shell(x,y,z,a,b,c,color){return into(interior,box(x,y,z,a,b,c,color))}
 function round(x,y,z,a,b,c,color,parent=interior){
  const m=into(parent,obj(edge(a,b,c),color,x+a/2,y+b/2,z+c/2))
  m.material.roughness=.28
  return m
 }
 function lit(m,l=.22){
  m.material.emissive.copy(m.material.color).multiplyScalar(l)
  return m
 }
 function glass(m){
  m.material.transparent=true;m.material.opacity=.32
  m.material.depthWrite=false;m.material.roughness=.14
  return m
 }
 function vessel(x,y,z,profile,color){
  const m=into(interior,obj(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),24),color,x,y,z))
  m.material.roughness=.22
  return lit(m,.12)
 }
 // Structural elements leave the full central volume clear.
 box(end+14,0,55,width-14,70,540,0x443d36)
 box(end+14,70,55,width-14,1855,45,0x494647)
 box(end+14,1925,55,width-14,925,568,0x403931)
 panel(0,end,0,55,14,2850,575)
 panel(0,3626,70,100,14,1855,530)
 box(end+14,70,100,width-28,32,524,0x564f49)
 box(end+14,1890,100,width-28,35,524,0x554e49)
 // Deep appliance cavity with a slightly cool, self-lit liner.
 const left=end+41,right=3599
 lit(shell(end+14,102,100,width-28,1788,18,liner),.30)
 for(let x of [end+14,right]){
  lit(shell(x,102,118,27,1788,509,white),.19)
  lit(shell(x===right?right-2:left,163,455,2,1630,14,0xe3f6ff),1.04)
 }
 for(let y of [102,1865])lit(shell(left,y,118,right-left,25,507,white))
 if(type===2)lit(shell(end+half-20,127,118,40,1738,509,white))
 const bays=type===2?[[left,end+half-20],[end+half+20,right]]:[[left,right]]
 for(const [x,X] of bays){
  const span=X-x
  lit(round(x+20,1722,119,span-40,102,28,white))
  for(let i=0;i<5;i++)shell(x+55,1740+i*13,147,span-110,4,2,0x616d70)
  lit(shell(x+12,1846,148,span-24,18,228,0xe2f3ff),.84)
  for(const y of [545,841,1160,1462]){
   glass(shell(x+1,y,120,span-2,8,355,0xb4dddd))
   lit(round(x+1,y-7,475,span-2,20,17,steel))
  }
  for(const y of [131,338]){
   lit(round(x+4,y,135,span-8,192,330,liner))
   lit(round(x+4,y+154,465,span-8,38,28,white))
   lit(round(x+8,y+7,466,span-16,141,11,0x8c9fa0),.12)
  }
  for(let [index,col] of [0xc1ddd7,0x6a937b,0x477260].entries()){
   const bx=x+65+index*88
   vessel(bx,1171,330,[[0,0],[32,0],[37,8],[37,149],[34,160],[15,188],[15,227],[0,227]],col)
   vessel(bx,1396,330,[[0,0],[17,0],[17,19],[0,19]],steel)
   vessel(bx,1227,330,[[37.4,0],[37.4,66]],0xf8f2db)
  }
  for(let j=0;j<2;j++)vessel(x+span*.60,852+j*61,341,[[0,0],[59,0],[76,12],[99,58],[101,64],[94,64],[85,49],[52,10],[0,10]],0xe9dfca)
 }
 for(const isLeft of [true,false]){
  panel(0,(isLeft?end:end+half)+2,1930,630,w,918,25)
  const door=new T.Group()
  group.add(door);door.position.set(isLeft?end+2:3638,0,655)
  hinges.push({node:door,axis:'y',sign:isLeft?-1:1,kind:'cold',interior})
  door.rotation.y=coldOpen?(isLeft?-1:1)*Math.PI/2:0
  const dx=isLeft?0:-w
  into(door,panel(0,dx,65,-25,w,1860,25))
  const hx=isLeft?w-38:26
  for(const y of [684,1376])round(hx,y,0,11,15,28,metal,door)
  round(hx,666,25,11,745,11,metal,door)
  // Recessed racks stop at z=531, leaving a 38 mm minimum gap to the drawers.
  lit(round(dx+44,128,-47,w-88,1732,22,white,door),.09)
  for(const y of [241,762,1285]){
   round(dx+55,y,-124,w-110,14,77,liner,door)
   glass(round(dx+55,y+14,-124,w-110,73,6,0xc4e3e3,door))
   round(dx+55,y+87,-124,w-110,8,7,trim,door)
   for(const offset of [55,w-62])round(dx+offset,y+14,-117,7,81,70,white,door)
  }
 }
}
