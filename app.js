import {interaction} from './interact.js?v=25'
import {fridge} from './fridge.js?v=25'
import {cameraOffset,renderRoom,present,allowsRefine} from './lens.js?v=25'
import {visit} from './visit.js?v=25'
import {softDaylight,sample,setAtlas,attach,bounce,shine,reflectKitchen} from './radiance.js?v=25'
const visiting=new URLSearchParams(location.search).has('visit')
import {dining} from './dining.js?v=25'
import {appliances} from './appliances.js?v=25'
import {illuminate,edge,meter,stoneTop,moveSun} from './kitchen.js?v=22'
let premium=visiting||new URLSearchParams(location.search).has('studio'),hq=false
import {editor} from './palette.js?v=20'
import {texture,sky as skyDome,garden} from './atmos.js?v=19'
import * as T from 'three'
import {OrbitControls} from './examples/jsm/controls/OrbitControls.js'
const $=s=>document.getElementById(s),can=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas:can,antialias:true,powerPreference:visiting?'high-performance':'default'}),scene=new T.Scene,c=new T.PerspectiveCamera(65,1,40,70000),o=new OrbitControls(c,can)
r.setPixelRatio(Math.min(2,devicePixelRatio));o.maxPolarAngle=1.56;o.minDistance=250;o.maxDistance=34000
let mode=1,view=0,night=false,hidden=false,level=0,group,dirty=true,front,side,top,part=[],keys={},yaw=0,pitch=0
const init={w:1600,s:0,d:480,b:300,angle:0,a:930,e:1810,t:550,u:350,p:1295,h:830,swap:false}
let m={...init};
const white=0xfaf9f4,stone=0xc9bbab,metal=0x9d784c
const maps=new Map
let kFinishes=[[0,0,1,false],[1,2,2,true]],variant=0
try{
 const saved=JSON.parse(localStorage.getItem('kitchen17'))
 if(saved?.length===2&&saved.every(a=>Array.isArray(a)&&[0,1,2].includes(a[0])&&[0,1,2].includes(a[1])&&[0,1,2,3].includes(a[2])&&typeof a[3]==='boolean'))kFinishes=saved
}catch{}
const finishes=editor($('finishes'),()=>{scene.traverse(a=>{if(a.userData.zone!=null)coat(a,a.userData.zone)});dirty=true;photoLink()})
function photoLink(){$('photoLink').href='./design.html?finish='+finishes.query()+(night?'&evening':'')}
function coat(a,zone){
 a.userData.zone=zone
 const m=a.material, color=finishes.value[zone],kind=finishes.value[zone+1]
 m.color.set(color)
 m.map=['oak','stone'].includes(kind)?texture(kind):null
 if(hq&&kind==='stone')m.map=sample('calacatta')
 if(hq&&kind==='oak')m.map=sample('veneer')
 if(kind==='oak')m.color.multiply(hq?new T.Color(1.38,1.64,1.94):new T.Color(1.35,1.56,1.86))
 m.roughness=({oak:.44,stone:.23,metal:.29,matte:.76,gloss:.095})[kind]
 m.metalness=kind==='metal'?.44:0
 if(hq&&kind==='oak'){m.bumpMap=m.map;m.bumpScale=.25}
 else if(hq){m.bumpMap=null}
 m.needsUpdate=true
 return a
}
function panel(zone,...dims){
 const a=box(...dims,0xffffff)
 if(hq){
 a.geometry.dispose();a.geometry=edge(...dims.slice(3))
 if(zone===4||zone===2||zone===0){
  const g=a.geometry.attributes,p=g.position,n=g.normal
  for(let i=0;i<p.count;i++){
   const [x,y,z]=[p.getX(i)+a.position.x,p.getY(i)+a.position.y,p.getZ(i)+a.position.z]
   const scale=zone===4?1740:1480
   g.uv.setXY(i,(Math.abs(n.getX(i))>.55?z:x)/scale,(Math.abs(n.getY(i))>.55?z:y)/scale)
  }
 }
}
 return coat(a,zone)
}
let outside=false, tone=kFinishes[0][0], sensitivity=.00086
o.rotateSpeed=.43
function silk(){
 if(maps.has('silk'))return maps.get('silk')
 const el=document.createElement('canvas');el.width=el.height=512
 const ctx=el.getContext('2d'),im=ctx.createImageData(512,512)
 let seed=217,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const fields=[4,8,16,32,64,128].map(n=>[n,Float32Array.from({length:n*n},rand)])
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 let v=241+9*(rand()-.5)
 for(let [n,a] of fields){
 const u=x*n/512,w=y*n/512,i=u|0,j=w|0,s=u-i,t=w-j
 const row=k=>a[k*n+i]*(1-s)+a[k*n+(i+1)%n]*s
 v+=(row(j)*(1-t)+row((j+1)%n)*t-.5)*9}
 im.data.set([v,v,v,255],4*(512*y+x))}
 ctx.putImageData(im,0,0)
 const t=new T.CanvasTexture(el);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;maps.set('silk',t);return t
}
function facade(){
 const slate=0x343e45,edge=0x252f35
 box(-35000,-490,-35000,80000,120,80000,0xd3dce4)
 box(-650,-370,-650,10500,70,11000,0xbfb8ab)
 box(1810,-370,10000,4930,70,3600,0xbfb8ab)
 box(-550,-300,-90,10350,300,9880,slate);box(1900,-300,9650,4800,300,3450,slate)
 for(let y of [2820,5880]){
 box(-610,y,-120,10460,160,9970,0x803e25);box(1800,y,9710,4980,160,3450,0x803e25)}
 function beam(a,b,r,col){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),mid=p.lerp(q,.5)
 let m=obj(new T.CylinderGeometry(r,r,v.length(),8),col,mid.x,mid.y,mid.z)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())}
 function hip(x,z,w,d,y,h){
 let a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d],u=[x+w*.28,y+h,z+d/2],v=[x+w*.72,y+h,z+d/2]
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,u,v,a,v,b,b,v,c,c,v,u,c,u,e,e,u,a].flat(),3));g.computeVertexNormals();obj(g,slate,0,0,0)
 for(let [p,q] of [[a,b],[b,c],[c,e],[e,a],[u,v],[a,u],[b,v],[c,v],[e,u]])beam(p,q,64,edge)
 for(let i=1;i<d/2;i+=420){
 let f=i/(d/2)
 for(let s of [0,1])beam([x+w*.28*f,y+h*f,z+(s?d-i:i)],[x+w*(1-.28*f),y+h*f,z+(s?d-i:i)],18,edge)}
 }
 hip(-870,-530,10980,10760,6060,1530);hip(1590,8220,5450,5250,6050,1120)
 garden(box,obj,night)

}

function finish(kind){
 if(maps.has(kind))return maps.get(kind)
 let el=document.createElement('canvas');el.width=el.height=512
 let g=el.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,512)
 for(let i=0;i<3500;i++){
 let x=Math.random()*512,y=Math.random()*512
 g.fillStyle='rgba(62,43,29,'+Math.random()*.16+')'
 g.fillRect(x,y,kind==='wood'?1:3,kind==='wood'?Math.random()*190:3)}
 if(kind==='plank'){
for(let i=0;i<24;i++)for(let j=-1;j<5;j++){
let x=i*512/24,y=j*128+(i*49)%128
g.fillStyle='rgba(104,62,29,'+(.03+Math.random()*.17)+')';g.fillRect(x,y,22,128)
g.strokeStyle='#c9b498';g.lineWidth=.65;g.strokeRect(x,y,512/24,128)
for(let k=0;k<14;k++){g.fillStyle='rgba(102,61,24,0.06)';g.fillRect(x+Math.random()*21,y,.6,125)}
}}
if(kind==='tile'){g.strokeStyle='#c2bcb3';g.lineWidth=2;for(let i=0;i<6;i++)for(let j=0;j<6;j++)g.strokeRect(i*86,j*86,86,86)}
 let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;maps.set(kind,t);return t
}
let shadeMap
function contact(x,z,w,d,y){
 if(!shadeMap){
 const data=new Uint8Array(128*128*4).fill(255)
 for(let i=0;i<16384;i++){
 let u=Math.abs((i%128-63.5)/64),v=Math.abs(((i>>7)-63.5)/64)
 data[4*i+3]=130*Math.min(1,5*(1-u))**2*Math.min(1,5*(1-v))**2
 }
 shadeMap=new T.DataTexture(data,128,128);shadeMap.magFilter=T.LinearFilter;shadeMap.needsUpdate=true
 }
 let m=new T.Mesh(new T.PlaneGeometry(w*1.25,d*1.25),new T.MeshBasicMaterial({map:shadeMap,color:0x372319,transparent:true,depthWrite:false,side:T.DoubleSide}))
 m.rotation.x=-Math.PI/2;m.position.set(x+w/2,y+level,z+d/2);group.add(m)
}
function couch(x,z,w,d,n){
 contact(x,z,w,d,3)
 let fabric=0xf5ebdd
 box(x,45,z,w,245,d,0xc0ad98)
 for(let i=0;i<n;i++){
 let p=x+i*w/n
 box(p+4,290,z,w/n-8,165,d-140,fabric)
 box(p+4,290,z+d-145,w/n-8,570,145,fabric)
 oval(p+w/n/2,640,z+d-187,w/n-18,440,175,fabric).rotation.x=.16
 }
 for(let a of [x-6,x+w-89])box(a,200,z-8,95,440,d+16,fabric)
 for(let a of [x+290,x+w-290])oval(a,615,z+d-320,385,385,165,0x809589).rotation.z=.34
}
function pendant(x,z,h){
 box(x, h+310,z,7,2850-h-310,7,0x323132)
 let shade=obj(new T.CylinderGeometry(82,110,310,32),0xffe6bf,x,h+155,z)
 shade.material.emissive.setHex(0x936536)
}
function obj(g,col,x,y,z){let a=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.55,side:T.DoubleSide}));if([0xb08a65,0xb8926b,0x70533c,0x856448].includes(col))a.material.map=finish('wood')
if(col===0xf5ebdd)a.material.map=finish('cloth')
if(col===0xbadbe7||col===0x304659){
 a.material.map=a.material.emissiveMap=texture(night?'dark':'day');a.material.color.setHex(0x617487);a.material.emissive.setScalar(night?.82:1.05)
}
if(a.material.map===maps.get('wood')&&a.material.map){a.material.map=texture('oak');a.material.color.setHex(0xe4c3a2);a.material.roughness=.46}
if(col===0x485052){a.material.color.setHex(0x536562);a.material.roughness=.46}
if(col===0x9d784c){a.material.metalness=.45;a.material.roughness=.29}
if(!outside&&mode&&view>=2){
 a.material.onBeforeCompile=roomLight
}
if(outside){a.castShadow=true;a.receiveShadow=true}a.position.set(x,y+level,z);group.add(a);return a}
function box(x,y,z,w,h,d,col){let soft=[0xf5ebdd,0xc0ad98,0xb78d87,0x597a91,0xa09486].includes(col)&&Math.min(w,h,d)>32
let g=soft?new T.BoxGeometry(w,h,d,8,8,8):new T.BoxGeometry(w,h,d)
if(soft){
 const rad=Math.min(36,h*.42,w*.42,d*.42),p=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<p.count;i++){
 let v=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3(w/2,h/2,d/2).addScalar(-rad)
 let q=v.clone().clamp(b.clone().negate(),b)
 v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,rad);p.setXYZ(i,q.x,q.y,q.z)
 }
}
let mesh=obj(g,col,x+w/2,y+h/2,z+d/2)
if(col===0xd6d4ca){
 mesh.userData.touch='wall'
 const uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?p.getZ(i)+z+d/2:p.getX(i)+x+w/2)/1450,(p.getY(i)+y+h/2)/1450)
 mesh.material=new T.MeshPhysicalMaterial({color:[0xe6cfaf,0xf2e9da,0xcabeae][tone],map:silk(),bumpMap:silk(),bumpScale:.85,sheen:.38,sheenColor:0xffe2bd,sheenRoughness:.65,roughness:.79})
}
if(!outside&&mode&&view>=2)mesh.material.onBeforeCompile=roomLight;return mesh}
function oval(x,y,z,w,h,d,col){let a=obj(new T.SphereGeometry(1,48,24),col,x,y,z);a.scale.set(w/2,h/2,d/2);return a}
function tub(x,y,z,w,h,d){let points=[[0,0],[.73,0],[.8,.04],[.92,.36],[1,.93],[.99,1],[.93,1],[.89,.94],[.76,.28],[.66,.19],[0,.19]].map(([a,b])=>new T.Vector2(a,b));let a=obj(new T.LatheGeometry(points,80),white,x,y,z);a.scale.set(w/2,h,d/2);return a}
const variants=[
['А · простор',{w:1600,d:480,s:0,a:930,e:1810,swap:false,angle:0},'Тумба 1600 по центру входа. Писсуар отодвинут от угла.'],
['Б · стояк',{w:1400,d:450,s:100,a:960,e:1840,swap:true,angle:0},'Унитаз ближе к стояку. Тумба короче и смещена к ванне на 100 мм.'],
['В · угол',{w:1500,d:470,s:80,a:930,e:1810,swap:false,angle:12},'Правый торец ванны ближе к дальней стене. Проверить место для уборки и смесителя.'],
['Было',{w:1600,d:500,s:0,a:700,e:1650,swap:false,angle:0},'Исходная расстановка для сравнения.']]
function plan(){
const {a,e,d,w,b,s,t,u,p,h,swap,angle}=m,W=2357,L=3698,mid=p+h/2,start=mid+s-w/2
const rad=angle*Math.PI/180,depth=Math.hypot(900*Math.sin(rad),410*Math.cos(rad)),z=L-100-depth,fz=z+900*Math.sin(rad)
let active=variants.findIndex(v=>Object.entries(v[1]).every(([k,n])=>m[k]===n))
buttons('options',variants.map(v=>v[0]),active,i=>{Object.assign(m,variants[i][1]);sliders();refresh()})
$('desc').textContent=variants[active]?.[2]||'Своя расстановка'
let svg='',warn=[]
function rect(x,y,l,r,color,round=0){svg+='<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+r+'" rx="'+round+'" fill="'+color+'"/>'}
function label(x,y,str){svg+='<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#183f36" font-size="108" font-weight="550">'+str+'</text>'}
rect(0,0,W,L,'white');rect(0,0,W,b,'#d3b694');label(W/2,b/2+38,'Шкаф · стояк слева')
rect(0,start,d,w,'#dabf9f',30);label(d/2,start+w/2+145,w)
rect(W-40,p,80,h,'#719699');rect(d,mid-6,W-d,12,'#719699');label(W-236,mid-65,'Вход')
for(let [x,iswc] of [[a,swap],[e,!swap]]){
let width=iswc?914:760,run=iswc?762:1220,reach=iswc?t:u,name=iswc?'Унитаз':'Писсуар'
let hit=x-width/2<d&&start<b+reach+run&&start+w>b+reach
let bad=hit||x+width/2>W||x-width/2<0
if(bad)warn.push(name+': зона заходит на '+(hit?'тумбу':'стену'))
rect(x-width/2,b+reach,width,run,bad?'#da684d88':'#53b89655',44)
rect(x-200,b,400,reach,'#dde4e2',175);label(x,b+reach+142,name)
}
if(e-a<837)warn.push('Зоны приборов перекрываются')
if(e-a<358)warn.push('Приборы пересекаются')
if(start<b)warn.push('Тумба заходит на шкаф')
svg+='<ellipse cx="1178.5" cy="'+z+'" rx="900" ry="410" transform="rotate('+(-angle)+' 1178.5 '+z+')" fill="#e1e9e9" stroke="#8ba8a4" stroke-width="16"/>'
rect(165,fz,220,32,'#96733c');label(1180,z+40,'1800 × 820');label(1180,-100,'Вид от ванны · мм')
label(1180,3890,'Зелёный — свободно · красный — помеха')
$('map').innerHTML=svg
let gap=Math.round(z-depth-start-w)
$('gap').innerHTML='<b>От оси '+(swap?'унитаза':'писсуара')+' до линии тумбы: '+(a-d)+' мм</b><br>Между осями: '+(e-a)+' мм · Справа до стены: '+(W-e)+' мм<br>От тумбы до габарита ванны по длине: '+gap+' мм<br>'+(gap<0?'Проверь наложение габаритов ванны и тумбы. ':'')+(warn.length?'<strong style="font-size:15px;color:#963824">'+warn.join('. ')+'</strong>':'Тумба не заходит в зоны подхода.')+'<details><summary>Как проверяем</summary>Перед унитазом примеряем 914 × 762 мм, перед писсуаром 760 × 1220 мм. Это ориентиры, не строительные нормы. Считаем от переднего края, без открытых ящиков. Ванна — по охватывающему прямоугольнику.</details>'
return {z,fz,rad}
}
let up=false
const defaults={depth:1000,width:1200,bath:750,rail:350,shift:0,closed:false}
let q={...defaults}

function upstairs(shell){
const W=2370,L=3700,H=3030,D=q.depth,Z=L-q.width,R=q.rail,G=W-q.bath-D,X=D+(G-R)/2+q.shift
const oak=[0xb8926b,0x755043,0x495252][$('style').selectedIndex],tile=0xe6ded3
if(shell){
if(view>=2)box(0,2890,0,W,28,L,white)
box(0,-90,0,W,90,L,stone)
side=box(-75,0,0,75,H,L,tile);front=box(0,0,L,W,H,70,tile)
top=[box(W,0,0,70,H,379,tile),box(W,0,1229,70,H,L-1229,tile),box(W,2150,379,70,880,850,tile)]
box(W,0,379,850,2100,36,oak)
}
for(let i=0;i<5;i++)box(i*474,0,0,470,H,300,oak)
box(0,0,300,170,H,580,oak)
box(535,240,300,320,165,180,white);oval(695,315,570,370,290,540,white);oval(695,450,570,370,48,540,white);box(585,950,300,220,140,12,metal)
box(0,300,960,495,530,1200,oak);box(0,830,960,500,40,1200,white)
oval(260,870,1500,350,18,610,0xabc0bf);box(65,870,1480,30,220,30,metal);box(65,1060,1480,175,30,30,metal)
box(0,1020,910,36,1260,1250,0x96aeb2);for(let z of [915,2140])box(38,1020,z,12,1260,14,white).material.emissive.setHex(0xffdeb1)
box(W-q.bath,0,1900,q.bath,565,1800,white);oval(W-q.bath/2,562,2800,q.bath-96,30,1610,0xbacccc)
box(0,1,Z,D,4,q.width,0xb8afa5);box(80,6,Z+90,55,6,q.width-180,0x596262)
box(0,2130,Z+q.width/2,420,26,25,metal);oval(420,2110,Z+q.width/2,320,30,320,metal);box(0,1060,Z+q.width/2,65,66,210,metal)
for(let i of [0,R-22])box(X+i,450,L-90,22,1450,26,metal)
for(let i=0;i<13;i++)box(X,470+i*113,L-102,R,18,22,metal)
box(0,H-40,Z,D,30,20,metal);box(D,H-40,Z,20,30,q.width,metal)
for(let i=0;i<60;i++){
let l=(i+.5)*(q.closed?(D+q.width):310)/60,j=l<D
let a=box(j?l-22:D-15+14*Math.sin(i*2),28,j?Z-15+14*Math.sin(i*2):Z+l-D-22,j?46:30,H-62,j?30:46,i%2?0xd4c9b9:0xe9e1d5)
}
$('curtain').textContent=q.closed?'Раздвинуть штору':'Задвинуть штору'
$('clear').innerHTML='<b>Между ванной и душем: '+G+' мм</b><br>От сушителя до шторы: '+(X-D)+' мм<br>До ванны: '+(W-q.bath-X-R)+' мм'+(Math.min(X-D,W-q.bath-X-R)<0?'<br>Пересечение габаритов!':'')

}
function upControls(){
$('ranges').replaceChildren()
for(let [k,n,a,b] of [['width','Душ вдоль стены',1000,1400],['depth','Глубина душа',1000,1200],['bath','Ширина ванны',700,850],['rail','Ширина сушителя',300,450],['shift','Сдвиг к ванне',-150,150]]){
let l=document.createElement('label');l.innerHTML=n+'<output>'+q[k]+'</output><input type=range min='+a+' max='+b+' step=10 value='+q[k]+'>'
l.lastChild.oninput=e=>{l.querySelector('output').textContent=q[k]=+e.target.value;refresh()};$('ranges').append(l)}
}
$('curtain').onclick=()=>{q.closed=!q.closed;refresh()}
upControls()
let grove
function gardenTexture(){
 if(!grove){
  grove=new T.TextureLoader().load('./garden.webp',()=>{dirty=true})
  grove.colorSpace=T.SRGBColorSpace;grove.wrapS=T.MirroredRepeatWrapping
 }
 return grove
}
let solar=null,hinges=[],movement=null
function build(){
 solar=null;hinges=[];movement=null
hq=premium&&!outside&&mode===3&&view>=2
$('sunPanel').hidden=!hq||night
$('real').textContent=premium?'Вернуть базовый вид':'Свет и детали'
$('real').className=premium?'on':''

dirty=true;scene.traverse(a=>{a.shadow?.dispose();a.geometry?.dispose();a.material?.dispose()});scene.clear();group=new T.Group;scene.add(group);level=0;part=[]
scene.fog=null;scene.background=new T.Color(night?0x28333b:0xe7edea)
let sun=new T.DirectionalLight(night?0xffcd94:0xfff4e3,night?(outside?.62:.45):1.66);sun.position.set(4,8,4);scene.add(sun,new T.HemisphereLight(night?(outside?0x8cacff:0xffe6c9):0xfffaff,0xc0b8b2,night?(outside?.45:.76):1.52))
if(view>=2&&mode===3){
 for(let [x,y,z,power,color] of [[1550,1470,370,310000,0xffd69a],[1140,1580,4100,610000,0xffcb83],[660,1860,1440,night?180000:hq?870000:1700000,0xe1ecff]]){
 let light=new T.PointLight(color,hq&&x===1550?0:power,2600,2);light.position.set(x,y,z);scene.add(light)}

 for(let [x,y,z] of [[1670,2450,2080],[4480,2380,8050],[6700,2400,2730],[2500,5350,2600],[6600,5350,2630]]){
 if(visiting&&x!==1670)continue
 let light=new T.PointLight(0xffdfb5,night?2300000:1140000,3700,2);light.position.set(x,y,z);scene.add(light)}
}
r.shadowMap.enabled=outside
if(outside){
 skyDome(scene,night);facade()
 sun.position.set(16500,12500,3000);sun.target.position.set(4500,0,6000);scene.add(sun.target)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12800,right:12800,top:12800,bottom:-12800,near:100,far:46000});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=7;r.shadowMap.type=T.PCFSoftShadowMap
 if(night)for(let [x,y,z] of [[10900,900,5700],[10000,1150,12300],[7480,1200,14400]]){
 let p=new T.PointLight(0xffbf75,3700000,4500,2);p.position.set(x,y,z);scene.add(p)}
 return
}
if(up)return upstairs(true)
if(mode===5)return basement()
if(!visiting&&mode===3){level=-2250;basement();level=0}
if(mode){if(mode!=2)floor(false);if(!visiting&&mode>=2){level=mode==3?2950:0;floor(true);let root=group;group=new T.Group;root.add(group);group.position.set(45,0,6000);upstairs(false);group=root}if(mode==2)return;level=0;let room=new T.Group;group.add(room);group=room;group.position.set(44,0,5952);if(hq){solar=sun;illuminate(scene,r,sun,night);setAtlas(scene,!opt('island'),()=>dirty=true,opt('fridge'))}
 if(visiting)for(const {node,kind,interior} of hinges){
  node.userData.touch=kind
  if(interior)interior.userData.touch=kind
 }
}
const W=2357,L=3698,H=2960,{p,h,w,s,b,d,a,e,t,u,swap}=m,mid=p+h/2,start=mid+s-w/2,wood=[0xb8926b,0x755043,0x495252][$('style').selectedIndex],wall=0xe6ded3
if(!mode){box(0,-90,0,W,90,L,0xaaa49b)
for(let x=0;x<W;x+=600)for(let z=0;z<L;z+=1200)box(x,-4,z,Math.min(W-x,598),6,Math.min(L-z,1198),stone)
side=box(-70,0,0,70,H,L,wall);front=box(0,0,L,W,H,70,wall)
top=[box(W,0,0,70,H,p,wall),box(W,0,p+h,70,H,L-p-h,wall),box(W,2150,p,70,H-2150,h,wall)]
box(W,0,p,h,2060,38,wood)}
box(0,0,0,W,H,b-12,wood)
for(let i=0;i<5;i++)for(let [y,ht] of [[0,1180],[1186,H-1186]])box(i*W/5,y,b-12,W/5-6,ht,12,wood)
let wc=swap?a:e,ur=swap?e:a
box(wc-145,240,b,290,170,155,white);oval(wc,305,b+t/2,370,310,t,white);oval(wc,445,b+t/2,370,54,t,white);box(wc-110,950,b,220,146,12,metal)
box(ur-157,630,b,314,525,85,white);tub(ur,435,b+u/2,345,300,u);box(ur-35,1230,b,70,70,12,metal)
box(0,285,start,d-5,540,w,wood);for(let i=0;i<2;i++)for(let j=0;j<2;j++)box(d-5,285+i*270,start+j*w/2,5,265,w/2-5,wood)
box(0,825,start,d,45,w,white);oval(d/2,870,mid,d*.74,15,645,0xb7c7c7);box(64,870,mid-15,30,225,30,metal);box(64,1065,mid-15,175,30,30,metal)
box(0,1020,mid-700,40,1300,1400,0x92acb2)
for(let i of [-1,1])box(41,1040,mid+i*670,10,1260,14,0xfff8d3)
let {z,fz,rad}=plan();tub(W/2,3,z,1800,600,820).rotation.y=rad;box(165,0,fz,32,880,32,metal);box(165,850,fz,240,30,32,metal)
if(!mode&&view==1)box(0,1120,mid,2357,10,12,0x008fac)
let reach=swap?t:u,dx=a-(swap?185:172.5)-d,dz=start-b-reach
$('order').textContent='От ванны: слева '+(swap?'унитаз, справа писсуар':'писсуар, справа унитаз')


}
let coldOpen=false,hotOpen=false
let furnished=true
const opt=id=>$(id).selectedIndex
function layout(f){
const oak=0xb08a65,linen=0xf5ebdd,ink=0x293539,sage=0x78968a
if(!f||mode===2){
let save=level;if(f)level=-2950
let step=(i,x,z,w,d)=>{
let y=i*2950/17
box(x,y-60,z,w,60,d,oak)
box(x+6,y-174,z+6,w-12,114,d-12,0xbfb5aa)
box(x+2,y-66,z+2,w-4,6,d-4,0x594733)
}
for(let i=1;i<=6;i++)step(i,6722+(i-1)*250,8570,249,1020)
step(7,8222,8570,895,1020)
for(let i=1;i<=5;i++)step(7+i,8222,8570-i*300,895,299)
step(13,8222,6050,895,1020)
for(let i=1;i<=3;i++)step(13+i,8222-i*317,6050,316,1020)
level=save}
if(!furnished)return
function block(x,z,sign,fn){
let root=group;group=new T.Group;root.add(group);group.position.set(x,0,z);group.scale.x=sign;fn();group=root}
function wardrobe(x,z,n,w,h){
for(let i=0;i<n;i++){let p=x+i*w;box(p,0,z,w-5,h,600,0xd1c4b4);box(p+(i%2?25:w-48),750,z+600,16,750,22,metal)}}
function desk(x,z,w,d){
box(x,720,z,w,45,d,oak)
for(let a of [x+30,x+w-90])box(a,0,z+40,60,720,d-80,ink)
box(x+w/2-30,765,z+d-240,60,260,55,ink)
box(x+w/2-330,910,z+d-250,660,385,38,ink)
box(x+w/2-220,766,z+110,440,14,145,ink)
box(x+120,0,z+80,230,550,480,ink)
box(x+w/2-240,0,z-580,480,460,465,sage);box(x+w/2-240,460,z-580,480,490,65,sage)
box(x+w/2-440,2220,z+d-225,880,300,215,white);box(x+w/2-400,2250,z+d-228,800,25,8,ink)}
function bedroom(width,depth,adult,color){
let w=adult?2000:1800,z=depth/2-w/2,h=adult?[520,390,470][opt('bedH')]:500
box(50,0,z-420,2560,14,w+840,0xd8cfc0)
box(60,0,z-80,105,1070,w+160,color)
let inset=adult&&opt('bedH')===2?210:25
contact(160,z,2000,w,17)
box(160,15,z+inset,2010-inset,h-230,w-inset*2,oak)
box(160,h-215,z,2000,215,w,linen);box(880,h,z,1280,52,w,color)
for(let i of [0,1]){
oval(500,h+50,z+w*(.25+i*.5),400,140,720,white)
box(90,20,i?z+w+100:z-590,435,440,490,oak);pendant(315,i?z+w+340:z-350,1080)}
if(adult&&opt('panels'))for(let i=0;i<9;i++)box(50,0,660+i*521,45,2840,515,0xbba998)
wardrobe(adult?60:width/2-1200,85,adult?10:4,adult?(width-120)/10:600,adult?2850:2250)
desk(width-(adult?1950:1750),depth-(adult?860:810),adult?1800:1600,adult?800:750)
let tv=adult?[1660,1880,1440][opt('screen')]:1107
if(adult){box(width-690,0,depth/2-1020,450,460,2040,oak);box(width-425,460,depth/2-45,50,680,90,ink)}
let face=width-(adult?470:100),base=adult?590:1130
box(face,base,depth/2-tv/2,45,tv*.5625,tv,0x151719)
box(face-3,base+12,depth/2-tv/2+12,3,tv*.5625-24,tv-24,0x263342)}
if(f){
block(4376,0,-1,()=>bedroom(4331,5424,false,0xb78d87))
block(4376,0,1,()=>bedroom(4866,5424,false,0x597a91))
return}
block(3699,0,1,()=>bedroom(5516,5432,true,0xa09486))

let type=opt('fridge'),end=[2440,2690,2440][type],tower=end
function oven(x,z,side){
box(x,0,z,600,side?1500:2850,600,oak)
for(let [y,h] of [[455,590],[1060,380]]){
box(x+(side?600:0),y,z+(side?0:600),side?15:590,h,side?590:15,ink)
box(x+(side?615:0),y+h-90,z+(side?0:615),side?20:580,22,side?580:20,metal)}}
if(!hq&&type){
 // The tall unit faces into the kitchen, beside the sink.
 panel(2,55,0,2280,575,1500,600)
 panel(2,630,0,2280,25,1500,20);panel(2,630,0,2860,25,1500,20)
 panel(2,630,75,2302,24,370,556)
 panel(2,630,1445,2300,25,55,560)
 box(633,450,2300,14,595,560,ink)
 for(let y of [530,675,820])box(648,y,2330,4,9,500,0x939392)
 function face(y,h,open){
  let base=group;group=new T.Group;base.add(group);group.position.set(654,level+y,2580)
  group.rotation.z=open?-Math.PI/2:0
  if(y===455)hinges.push({node:group,axis:'z',sign:-1,kind:'hot'})
  let part=(x,b,z,w,H,d,color)=>box(x,b-level,z,w,H,d,color)
  part(0,0,-279,24,h,558,0x181b1e)
  part(24,28,-245,4,h-95,490,0x38434a)
  part(28,45,-224,3,h-137,448,0x21282e)
  for(let z of [-219,200])part(25,h-49,z,32,14,16,metal)
  part(55,h-52,-219,14,20,434,0xcac6bd);group=base
 }
 face(455,495,hotOpen);face(1060,380,false)
 box(654,954,2302,23,90,556,ink)
 for(let z of [2392,2768]){let knob=obj(new T.CylinderGeometry(23,23,20,28),0xa6a7a5,688,997,z);knob.rotation.z=Math.PI/2}
 box(679,987,2540,3,18,80,0x92b5be)
}

if(type&&hq){
 fridge({obj,box,panel,group,metal,hinges,coldOpen,end,type})
}else if(type){
 const width=3640-end,half=width/2
 box(end+14,0,55,width-14,2850,551,0x393532)
 box(end+16,80,607,width-32,1830,5,0xd4dbdd)
 for(let y=240;y<1800;y+=300)box(end+16,y,612,width-32,18,14,0x929ca2)
 if(type===2)box(end+half-17,80,612,34,1830,18,ink)
 panel(0,end,0,55,14,2850,575)
 for(let left of [true,false]){
  const w=half-4
  panel(0,(left?end:end+half)+2,1930,630,w,918,25)
  let base=group;group=new T.Group;base.add(group)
  group.position.set(left?end+2:3638,0,655)
  hinges.push({node:group,axis:'y',sign:left?-1:1,kind:'cold'})
  group.rotation.y=coldOpen?(left?-1:1)*Math.PI/2:0
  panel(0,left?0:-w,65,-25,w,1860,25)
  const hx=left?w-38:26
  for(let y of [684,1376])box(hx,y,0,11,15,28,metal)
  box(hx,666,25,11,745,11,metal)
  group=base
 }
}else{
 oven(2440,55,false)
 panel(0,3040,0,55,595,2850,600)
}
if(!hq)for(let i=1;i<4;i++)box(55+i*(tower-55)/4-5,1560,414,5,1290,5,0x4c3326)
if(!hq)for(let i=0;i<4;i++)box(65+i*(tower-55)/4,1570,422,(tower-55)/4-25,10,8,0x624732)
for(let i=0;i<3;i++){
 const z=751+i*540
 for(let d of [14,307])box(653,792,z+d,27,10,12,metal)
 box(676,790,z,12,14,340,metal)
}
if(!hq&&!opt("island"))for(let x of [2470,2960,3420]){
 obj(new T.CylinderGeometry(106,122,26,40),0x6a513e,x,941,2280)
 if(hq){
  const points=[[0,0],[61,0],[71,4],[76,12],[82,86],[83,101],[81,105],[77,105],[76,95],[71,12],[0,12]].map(([r,h])=>new T.Vector2(r,h))
  obj(new T.LatheGeometry(points,48),0xe8dbc7,x,954,2280).material.roughness=.22
 }else obj(new T.CylinderGeometry(82,88,105,40),0xd6c6af,x,1006,2280)
 obj(new T.CylinderGeometry(73,73,3,40),0x42281b,x,hq?1045:1059,2280)
 obj(new T.TorusGeometry(32,8,8,24),0xd6c6af,x+88,1003,2280)
}

panel(4,hq?55:660,920,52,tower-(hq?55:660),625,15)
if(hq){
 appliances({obj,box,contact,metal,oak,night,island:!opt('island'),hotOpen,type,hinges,group,level,panel})
 dining({obj,contact,texture,metal,oak,night,quartz:()=>sample('calacatta')})
}else{
for(let x of [1060,1340,2060,2330]){
 let q=obj(new T.CylinderGeometry(x<1200?101:86,x<1200?101:86,4,36),0x494e51,x<1600?x:x-980,934,x<1600?304:507)
}
for(let x of [725,1810]){
 box(x,1060,70,165,90,12,0x353639)
 for(let offset of [40,121])obj(new T.CylinderGeometry(29,29,6,24),0x181d20,x+offset,1105,85).rotation.x=Math.PI/2}
for(let [x,z,r,h] of [[1950,300,65,215],[2100,300,59,158],[2250,305,58,128]]){
 obj(new T.CylinderGeometry(r,r,h,32),0xeee4d6,x,920+h/2,z)
 obj(new T.CylinderGeometry(r+1,r+1,19,32),oak,x,929+h,z)}
for(let z of [3710,4570]){
 for(let x of [974,1350]){
 obj(new T.CylinderGeometry(148,130,16,40),0xbca48a,x,765,z)
 obj(new T.CylinderGeometry(130,100,24,40),0xfff9ec,x,783,z)
 obj(new T.CylinderGeometry(97,97,5,40),0xe9dfd1,x,796,z)
 }}
obj(new T.CylinderGeometry(64,106,210,32),0xb89577,1135,865,4140)
for(let i=0;i<19;i++){let a=i*2.4;let leaf=oval(1135+Math.cos(a)*86,1060+i%5*24,4140+Math.sin(a)*86,64,207,54,i%2?0x65774c:0x43583b);leaf.rotation.z=Math.cos(a);leaf.rotation.x=Math.sin(a)}
contact(740,3460,805,1400,6)};if(!opt("island"))contact(2240,1920,1405,750,6)

if(hq){
 const w=(tower-55)/4
 box(55,1560,62,tower-55,1254,345,0x523e2f)
 box(55,0,55,tower-55,865,538,0x705e4c)
 box(55,85,55,tower-55,790,570,0x32271f)
 for(let i=0;i<4;i++){
  const x=55+i*w
  for(const [y,h] of [[88,278],[373,272],[653,209]])panel(0,x,y,629,w-4,h,24)
  panel(2,x,1560,55,w-4,1254,365)
  box(x,1561,420,w-5,6,3,metal)
 }
 for(let [x,z,len] of [[60,594,tower-60],[end+12,614,3615-end]]){
  box(x,67,z,len,7,9,0xffddb4).material.emissive.setHex(0xffcf85)
 }
 box(55,0,655,520,740,1620,0x433934)
 box(575,65,656,6,6,1618,0xffddb4).material.emissive.setHex(0xffcf85)
 box(534,86,655,94,789,1620,0x493e37)
 for(let i=0;i<3;i++)panel(0,629,88,655+i*540,24,777,535)
}else{
 for(let i=0;i<4;i++){let w=(tower-55)/4;panel(0,55+i*w,0,55,w-5,875,600);panel(2,55+i*w,1560,55,w-5,1290,365)}
 for(let i=0;i<3;i++)panel(0,533,0,655+i*540,122,875,535)
}
 coat(obj(stoneTop(tower-1),0xffffff,0,875,0),4)
 if(!hq){
 const basin=0x343737
 box(110,746,970,410,8,615,basin)
 for(let [z,d] of [[655,315],[1585,690]])box(55,740,z,478,135,d,basin)
 for(let x of [110,513])box(x,750,970,7,170,615,basin)
 for(let z of [970,1578])box(110,750,z,410,170,7,basin)
 obj(new T.CylinderGeometry(43,43,5,36),metal,315,755,1280)
 const tap=new T.CatmullRomCurve3([[48,920],[48,1150],[84,1247],[181,1280],[279,1247],[315,1150]].map(([x,y])=>new T.Vector3(x,y,1280)))
 obj(new T.TubeGeometry(tap,36,13,16,false),metal,0,0,0)
 obj(new T.CylinderGeometry(18,18,55,24),metal,315,1136,1280)
 obj(new T.CylinderGeometry(26,26,125,24),metal,48,982,1280)
 box(44,986,1302,9,100,28,metal)
box(998,920,180,610,12,430,ink).material.roughness=.12
{let root=group;group=new T.Group;root.add(group);group.position.set(720,0,3050);group.rotation.y=-Math.PI/2;couch(0,0,2250,650,3);group=root}
pendant(1140,3860,1600);pendant(1140,4430,1510)}
box(55,1548,404,tower-55,12,16,0xffe6bf).material.emissive.setHex(0xe8c290)
if(!hq)for(let i=0;i<4;i++)for(let y of [265,565])box(55+i*(tower-55)/4,y,655,(tower-55)/4-5,6,3,ink)

if(!hq){box(740,715,3460,805,42,1400,linen);box(1040,0,3970,200,715,390,oak)
for(let z of [3540,4310]){
for(let a of [1640,1990])for(let b of [z+32,z+380])box(a,0,b,22,430,22,metal)
if(hq){
 const pad=box(1610,410,z,455,78,440,0xc0ad98)
 pad.material.map=finish('cloth')
 const back=box(2000,454,z-10,81,420,460,0xc0ad98)
 back.rotation.z=-.1;back.material.map=pad.material.map
}else{box(1610,410,z,455,65,440,0x756050);oval(2030,643,z+220,95,436,470,0x756050)}}
}
if(!opt('island')){panel(4,2240,880,1920,1405,45,750);panel(4,2240,0,1920,48,880,750)}
if(!hidden&&!opt('walls')||!hidden&&view>=2){
box(3617,1180,3480,32,623,1107,0x151719)
box(3614,1192,3492,3,599,1083,0x263342)}
if(opt("door")&&!document.body.classList.contains("movie")){
 box(2630,0,5660,887,2200,45,oak)
 if(hq){
  for(const x of [2560,3519])box(x,0,5415,70,2260,20,oak)
  box(2560,2200,5415,1029,60,20,oak)
  box(3410,970,5595,26,56,70,metal)
  box(3300,986,5582,136,18,24,metal)
 }
}
box(2840,1,6720,2250,10,2020,0xe5ddd0)
couch(2550,8838,1890,780,3)
obj(new T.CylinderGeometry(240,240,415,48),oak,3790,220,8110)
obj(new T.CylinderGeometry(325,325,35,48),white,3790,445,8110)
for(let i=0;i<12;i++)box(3860+i*33,0,5953,19,2840,29,oak)
box(4012,300,5952,1320,310,310,oak)
if(!opt('walls')||view>=2){
box(4072,930,5952,1200,675,32,0x151719)
box(4084,942,5984,1176,651,3,0x263342)}
// Банкетка под единственным окном тамбура
box(4620,0,12075,1210,325,355,oak)
for(let i=0;i<3;i++)box(4560+i*444,325,12030,439,120,445,0xbcae9c)
box(4290,880,12180,32,1150,265,oak)
for(let i=0;i<3;i++)box(4322,1670,12200+i*90,55,18,18,metal)
}

function basement(){
let col=0xbcb9b2
box(-230,-100,-260,9650,100,9600,0xadaeaa)
box(2440,-100,9340,3900,100,2440,stone)
for(let z of [-260,5450,9340]){
let breaks=z===5450?[6320,7240]:z===9340?[3750,4700]:[4500,5100]
let edge=z<0?-750:z,d=z<0?580:90
box(-230,0,edge,breaks[0]+230,2050,d,col);box(breaks[1],0,edge,9420-breaks[1],2050,d,col)
if(z<0){box(4500,0,edge,600,1414,580,col);box(4500,1414,-670,600,36,500,white);box(4500,1450,edge,600,600,80,0x93bdcb)}}
for(let x of [-230,9330])for(let [z,d] of [[-260,5710],[5450,3890]]){
let p=z+d*.54
let edge=x<0?-720:x
if(x===9330&&z===5450){box(edge,0,z,580,2050,d,col);continue}
box(edge,0,z,580,2050,p-z,col);box(edge,0,p+570,580,2050,z+d-p-570,col)
box(edge,0,p,580,1414,570,col);box(edge+(x<0?80:0),1414,p,500,36,570,white);box(edge+(x<0?0:500),1450,p,80,600,570,0x93bdcb)}

for(let x of [2440,6250])box(x,0,9340,90,2050,2440,col)
box(2440,0,11700,3900,2050,80,col)
box(8170,5,5650,1000,15,3600,0xc49b61)}
function go(x,z,angle,high){
mode=3;up=false;view=2;render();yaw=angle;pitch=-.22;c.position.set(x,high===-1?-670:high?4530:1580,z);c.rotation.set(pitch,yaw,0,'YXZ');dirty=true}
buttons('rooms',['Холл','Кухня','Спальня','Детская 2','Детская 1','Холл 2','Подвал','Прихожая','У лестницы'], -1,i=>go(...[[4000,7950,-1.57],[3040,5120,.48],[6180,4250,-.08],[3310,4410,.55,true],[5820,4370,-.43,true],[4230,7800,-1.57,true],[7650,7550,1.57,-1],[5950,11450,1.76],[5550,9060,-1.57]][i]))
$('furn').onclick=()=>{furnished=!furnished;$('furn').textContent=furnished?'Убрать мебель':'Вернуть мебель';refresh()}
for(let k of ['KeyE','KeyQ']){
let el=$(k);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[k]=1};el.onlostpointercapture=()=>keys[k]=0}
const path=[[6050,9080,0],[6722,9080,0],[8222,9080,7],[8670,9080,7],[8670,8570,7],[8670,7070,13],[8670,6560,13],[8222,6560,13],[7271,6560,17],[6430,6560,17]]
function ride(down){
 let points=down?[...path].reverse():path
 go(points[0][0],points[0][1],-Math.PI/2,down)
 tour={points,i:0,t:0,down}
}
$('rise').onclick=()=>ride(false)
$('fall').onclick=()=>ride(true)
function stairHeight(x,z){
 if(z>=8570&&z<=9590&&x>=6620&&x<=9117)return 7*Math.min(1,Math.max(0,(x-6722)/1500))
 if(x>=8222&&x<=9117&&z>=6050&&z<8570)return 7+6*Math.min(1,(8570-z)/1500)
 if(z>=6050&&z<=7070&&x>=6900&&x<8222)return 13+4*Math.min(1,(8222-x)/951)
 return null
}
function fullHouse(){
 if(mode===3)return
 if(mode===2)c.position.y+=2950
 if(mode===5){c.position.y-=2250;flying=true}
 mode=3;build();$('title').textContent='Три уровня'
 buttons('nav',['С/у 1','Этаж 1','Этаж 2','Дом','С/у 2','Подвал','Фасад'],3,i=>{up=i===4;mode=i===6?3:up?0:i;view=0;render(i===6)})
}
function travel(step){
 let {points,i,down}=tour,a=points[i],b=points[i+1]
 let dx=b[0]-a[0],dz=b[1]-a[1],t=tour.t=Math.min(1,tour.t+step*.67/Math.hypot(dx,dz))
 c.position.set(a[0]+dx*t,1580+(a[2]+(b[2]-a[2])*t)*2950/17,a[1]+dz*t)
 let angle=Math.atan2(-dx,-dz)-yaw
 yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-step/245))
 pitch=down?-.46:-.12;look(0,0)
 if(t===1){tour.t=0;if(++tour.i===points.length-1)tour=null}
}
function floor(f){
layout(f)
let x=f?45:0,X=f?9242:9215,z=f?29:0,y=f?5424:5432,j=f?6000:5952,k=f?9705:9668,l=f?10291:10291,n=f?12525:12539,A=f?4376:3699,B=f?2446:2445,C=f?6062:6129,E=f?9242:9168,H=f?3030:2960,col=0xd6d4ca
function slab(a,b,u,v,t){if(mode===3&&opt("slabs"))return;let vinyl=f?t!==0xa7beb8:t===0xdac6ae
if(!f&&a===x&&b===z){
 const [,color,size,rotate]=kFinishes[variant]
 let [w,d]=[[600,600],[600,1200],[750,1500],[800,800]][size]
 if(rotate)[w,d]=[d,w]
 box(a,-100,b,u-a,97,v-b,0x897f74)
 for(let i=a;i<u;i+=w)for(let q=b;q<v;q+=d){
 const width=Math.min(w,u-i)-3,depth=Math.min(d,v-q)-3
 if(width<=0||depth<=0)continue
 const tile=box(i,-4,q,width,4,depth,[0xe0d1bb,0xf4f1ee,0x66696b][color])
 tile.userData.touch='floor'
 tile.material.map=hq?sample('travertine'):texture('stone')
 if(hq){
  const {uv,position:p}=tile.geometry.attributes
  for(let k=0;k<p.count;k++)uv.setXY(k,p.getX(k)/1850+.5+.31*Math.sin(i+q),p.getZ(k)/1850+.5+.15*Math.cos(q-i))
  tile.material.color.multiply(new T.Color(1.35,1.41,1.49))
 }
 tile.material.color.multiplyScalar(.95+.05*Math.sin(i*.17+q*.27))
 tile.material.roughness=hq?.39:.68
 }
}else box(a,-100,b,u-a,100,v-b,vinyl?0xe2cbae:0xe5ddd1).material.map=finish(vinyl?'plank':'tile')
if(view>=2&&!(f&&a===E-2290)){
 let cap=box(a,f?2890:2820,b,(!f&&b===j&&a===B?6952:u)-a,25,v-b,0xfffcf6)
 cap.material.roughness=.74;cap.material.emissive.setHex(0x555351)
 if(v-b>1500&&u-a>1500)for(let k of [.22,.78]){
 let lamp=obj(new T.CylinderGeometry(56,56,12,24),white,a+(u-a)*k,(f?2890:2820)-5,b+(v-b)/2)
 lamp.material.emissive.setHex(0xffedcd)}
}}
slab(x,z,A,y,0xcaba9e);slab(A,z,X,y,0xdac6ae);slab(x,y,E,j,stone);slab(x,j,B,k,0xa7beb8);slab(B,j,f?E-2290:E-1000,k,0xd9cdb8);slab(B,k,C,n,0xcab596)
if(f&&view>=2)box(E-2290,2890,j,2290,25,k-j,white)
if(f)slab(E-2290,6050,7271,7070,0xb08a65)
if(f)box(E-2290,0,j,25,60,k-j,metal)
if(!f){
let open=opt('slide')
box(4170,0,10341,100,2850,620,col)
box(4170,0,11800,100,2850,689,col)
box(4170,2250,10961,100,600,839,col)
box(4270,2240,10360,82,65,1460,0x574737)
for(let i=0;i<2;i++){
let a=4272+i*38,b=10935+i*440-(open?535+i*435:0)
box(a,12,b,35,2210,455,0x70533c)
box(a+35,35,b+18,3,2160,419,0xb6ccd0)
box(a+39,900,b+395,12,350,12,metal)}
box(4271,35,11820,12,2570,630,metal)
box(4284,55,11840,4,2530,590,0xaac2c5)
}
let startWall=group.children.length;function wall(x,z,end,vertical=false,gaps=[],th=100){
const deep=gaps.some(g=>g[2])||vertical&&x<100&&z===j
const dir=(vertical?x===X||x===E||(x===C&&z===l&&deep):z===n)?-1:1
const face=(vertical?x:z)+dir*th/2
let prev=vertical?z:x
function layer(a,b,base,h,near,far,color){
 const p=face-dir*(dir>0?far:near)
 return vertical?box(p,base,a,far-near,h,b-a,color):box(a,base,p,b-a,h,far-near,color)
}
function trim(a,b,base,h,d,shade){
 let at=deep?540:th/2
 layer(a,b,base,h,at-d/2,at+d/2,shade)
}
function segment(a,b,h=H,base=0,color=col){if(b<=a)return;return layer(a,b,base,h,0,deep?640:th,color)}





for(let [a,b,win] of gaps){
segment(prev,a)
if(win){
let base=!f&&vertical&&x===0&&z===0&&a===588?920:900,cap=Math.min(H-130,2380),frame=0x363c41
segment(a,b,base-(!f&&vertical&&x===0&&z===0?45:36));segment(a,b,H-cap,cap)
// Interior sill ends at the room face. Outer flashing falls away from the frame.
if(!f&&vertical&&x===0&&z===0){
 if(a!==588||!furnished)panel(4,-450,base-45,a,500,45,b-a)
}else layer(a,b,base-36,36,0,500,0xf6f0e5)
layer(a,a+8,base,cap-base,0,500,0xe0d5c6)
layer(b-8,b,base,cap-base,0,500,0xe0d5c6)
layer(a,b,cap-8,8,0,500,0xd4c9ba)
layer(a,b,base-36,36,500,640,col)
const flashing=layer(a-8,b+8,base+6,6,579,680,0x535e66)
if(vertical)flashing.rotation.z=dir*.09
else flashing.rotation.x=-dir*.09
layer(a-8,b+8,base-23,30,676,681,0x364148)



trim(a,b,base,cap-base,15,night?0x304659:0xbadbe7)
for(let p of [a,(a+b)/2-18,b-45])trim(p,p+45,base,cap-base,80,frame)
for(let p of [base,cap-46])trim(a,b,p,46,80,frame)
for(let p of [a,(a+b)/2-18,b-45])layer(p,p+45,base,cap-base,492,500,hq&&vertical&&!f&&x===0&&z===0?frame:white)



if(hq&&vertical&&!f&&x===0&&z===0){
 const mid=(a+b)*.5
 for(const [u,v] of [[a+44,mid-17],[mid+26,b-44]]){
  layer(u,v,base+39,19,478,519,0x2a2927)
  layer(u,v,cap-59,19,478,519,0x2a2927)
  for(const z of [u,v-14]){
   layer(z,z+14,base+50,cap-base-102,479,516,0x242526)
   layer(z,z+3,base+59,cap-base-118,476,480,0x535454)
  }
  layer(u+6,v-6,base+54,5,475,478,0x67696a)
 }
 const px=-442,py=base+648,pz=mid+5
 const hardware=(x,y,z,w,h,d)=>{const a=obj(edge(w,h,d),0x343434,x,y,z);a.material.metalness=.53;return a}
 hardware(px,py,pz,16,69,28)
 hardware(px+22,py,pz,42,18,19)
 hardware(px+45,py-51,pz,15,118,22)
 for(const h of [base+148,cap-167])obj(new T.CylinderGeometry(11,11,82,16),0x282728,-440,h,b-32)
}else trim(a+50,b-50,base+48,12,58,white)
}else{
segment(a,b,H-2200,2200)
for(let p of [a-26,b-14])trim(p,p+40,0,2200,th+26,0x856448)
trim(a-26,b+26,2160,55,th+26,0x856448)
if(!f&&vertical&&x===C){trim(a+15,b-15,0,2160,54,0x705443);trim(a+95,a+122,815,545,115,metal)}
}
prev=b}return segment(prev,end)}
wall(x,z,X);part.push(wall(A,z,y,true))
wall(x,z,j,true,f?[[550,1980,1],[3316,4716,1]]:[[588,2078,1],[3369,4789,1]])
wall(X,z,j,true,f?[[653,2083,1],[3357,4847,1]]:[[627,1957,1],[3344,4764,1]])
wall(x,(y+j)/2,X,false,f?[[3014,3894],[5293,6143]]:[[2629,3519],[5826,6646]],j-y)
wall(x,j,k,true);wall(E,j,k,true,[[7176,8456,1]]);wall(B,j,k,true,f?[[6379,7229]]:[[7247,8077]])
wall(x,k,B);wall(B,(k+l)/2,C,false,f?[[4737,5587]]:[[4526,5326]],l-k);wall(C,k,E)
wall(B,l,n,true,f?[[10955,12055,1]]:[]);wall(C,l,n,true,f?[[10959,12099,1]]:[[10926,12032]])
wall(B,n,C,false,f?[[4315,5605,1]]:[[4530,5900,1]])
if(opt("walls")&&view<2)group.children.slice(startWall).forEach(a=>a.visible=false)
}
function camera(){
tour=null;flying=false;
stop();c.fov=65;c.updateProjectionMatrix()
let walk=view>=2;$('flight').hidden=!walk||!mode;o.enabled=!walk;let mid=up?804:m.p+m.h/2
if(!mode){front.visible=view!==0;side.visible=true;top.forEach(v=>v.visible=walk&&view!==2)}
$('pad').hidden=!walk;$('hint').textContent=walk?'WASD · обзор пальцем':'Вращай пальцем · Масштаб двумя';if(walk)hint()
let z=mode?6200:1850,x=mode?4600:1180,D=mode&&view===1?Math.max(14200,10000/c.aspect): (mode?18700:5000)*Math.max(1,.75/c.aspect)
c.rotation.order='YXZ'
if(!walk){o.target.set(x,mode?(mode==3?3100:1700):1150,z);c.position.set(x+(view?0:D*.41),D*(view?1.07:.86),z+(view?.01:D*.45));if(outside){let R=17700*Math.max(1,1.32/c.aspect);o.maxDistance=55000;c.fov=47;c.updateProjectionMatrix();c.position.set(x+R*.94,4400,z+R*.45)}
o.update()}
else{yaw=mode?0:view==2?Math.PI/2:view==3?0:Math.PI;pitch=view==2?-.10:-.19;c.position.set(mode?4900:view==2?2590:view==3?(up?500:1180):1180,1580,mode?8250:view==2?mid:view==3?(up?3200:2720):680);c.rotation.set(pitch,yaw,0,'YXZ')}
dirty=true}
function buttons(id,arr,active,cb){$(id).replaceChildren();arr.forEach((v,i)=>{let b=document.createElement('button');b.textContent=v;b.className=i===active?'on':'';b.onclick=()=>cb(i);$(id).append(b)})}
function render(exterior=false){
outside=exterior===true
$('title').textContent=['Санузел №3','Первый этаж','Второй этаж','Три уровня','','Подвал'][mode];$('sub').textContent=mode?'Макет по сканам · не для монтажа':'2357 × 3698 мм · ванна 1800 × 820'
$('bath').hidden=!!mode;$('home').hidden=!mode;$('style').hidden=!!mode
$('upper').hidden=!up
if(up){$('bath').hidden=true;$('title').textContent='Санузел №9 · второй этаж';$('sub').textContent='2370 × 3700 мм · открытый душ'}
buttons('nav',['С/у 1','Этаж 1','Этаж 2','Дом','С/у 2','Подвал','Фасад'],outside?6:up?4:mode,i=>{$('zone').hidden=true;up=i===4;mode=i===6?3:up?0:i;view=0;render(i===6)})
buttons('views',up?['Обзор','Сверху','От двери','Из душа','К душу']:mode?['Обзор','Сверху','Прогулка']:['Обзор','Сверху','От двери','От ванны','К ванне'],view,i=>{view=i;render()})
$('palette').disabled=!mode||mode===5; if(outside){$('title').textContent='Фасад · эскиз';$('sub').textContent='Кирпич · пристройка и участок по фото, размеры условные';$('nav').lastChild.className='on'}
build();camera();part.forEach(a=>a.visible=!hidden)
}
function sliders(){
$('slides').replaceChildren();$('more').replaceChildren()
for(let [k,n,a,b,s] of [['angle','Поворот ванны, °',0,15,1],['w','Ширина тумбы',1200,1900,50],['s','Сдвиг к ванне',0,200,10],['a','Ось левого прибора',500,1150,10],['e','Ось правого от левой стены',1350,1850,10],['d','Глубина тумбы',450,600,10],['b','Глубина шкафа',200,500,10],['t','Вылет унитаза',480,680,10],['u','Вылет писсуара',280,480,10],['p','От стены за шкафом до проёма',1100,1450,5],['h','Ширина проёма',700,950,5]]){
let l=document.createElement('label');l.innerHTML=n+'<output>'+m[k]+'</output><input type=range min='+a+' max='+b+' step='+s+' value='+m[k]+'>';l.lastChild.oninput=ev=>{l.firstChild.nextSibling.textContent=m[k]=+ev.target.value;build();if(!mode){front.visible=view!==0;top.forEach(v=>v.visible=view>=3)};if(view==2)c.position.z=m.p+m.h/2}
$(['w','s','a','angle'].includes(k)?'slides':'more').append(l)}}
$('swap').onclick=()=>{m.swap=!m.swap;refresh()}
function refresh(){build();if(!mode){front.visible=view!==0;top.forEach(v=>v.visible=view>=3)}part.forEach(a=>a.visible=!hidden)}
$('reset').onclick=()=>{if(up){q={...defaults};upControls();view=0;render();return}m={...init};view=0;hidden=night=false;$('hide').textContent='Скрыть перегородку комнат';$('style').selectedIndex=0;$('light').textContent='Вечер';sliders();render()}
$('hide').onclick=()=>{hidden=!hidden;$('hide').textContent=hidden?'Вернуть перегородку':'Скрыть перегородку комнат';refresh()}
$('light').onclick=()=>{night=!night;photoLink();$('light').textContent=night?'День':'Вечер';refresh()}
$('style').onchange=refresh
for(let id of ['slide','bedH','panels','fridge','screen','door','island','walls','slabs'])$(id).onchange=refresh
$('land').onclick=()=>window.onkeydown({code:'KeyF'})
$('sens').oninput=e=>{let v=+e.target.value;sensitivity=.002*v/100;o.rotateSpeed=v/100;$('speed').textContent=v+'%'}
function chooseFinish(i,redraw=true){
 variant=i;finishes.choose(i);photoLink()
 const [wall,stone,size,rotate]=kFinishes[i]
 tone=$('palette').selectedIndex=wall
 $('stoneTone').selectedIndex=stone
 $('format').selectedIndex=size
 $('rotateTile').checked=rotate
 ;['va','vb'].forEach((id,j)=>$(id).style.background=i===j?'#96cab5':'white')
 if(redraw)refresh()
}
for(const id of ['palette','stoneTone','format','rotateTile'])$(id).onchange=()=>{
 kFinishes[variant]=[$('palette').selectedIndex,$('stoneTone').selectedIndex,$('format').selectedIndex,$('rotateTile').checked]
 try{localStorage.setItem('kitchen17',JSON.stringify(kFinishes))}catch{}
 chooseFinish(variant)
}
$('va').onclick=()=>chooseFinish(0)
$('vb').onclick=()=>chooseFinish(1)
function kitchenView(x,z,angle,tilt){
 furnished=true;$('furn').textContent='Убрать мебель';go(x,z,angle);pitch=tilt;c.rotation.x=pitch;dirty=true;kitInfo()
}
function kitInfo(){
 const pair=opt('fridge')
 $('openCold').disabled=!pair;$('openHot').disabled=!opt('fridge')
 $('openCold').textContent=coldOpen?'Закрыть холодильник':'Открыть холодильник'
 $('openHot').textContent=hotOpen?'Закрыть духовку':'Открыть духовку'
 $('clearance').textContent=pair?'Встройка · '+(pair===1?'95 см':'2 × 60 см')+' + антресоли. '+(opt('island')?'Полуостров убран.':'Проход '+(coldOpen?(pair===1?'≈ 79':'≈ 67')+' см при 90°':'≈ 127 см без ручек')+'.')+' Эскиз. У стены 59 мм, петли и вентиляцию уточнить.':'Исходный вариант с одним холодильником.'

}
$('showKitchen').onclick=()=>kitchenView(2920,5110,.41,-.27)
$('sinkView').onclick=()=>kitchenView(2150,2990,1.02,-.36)
$('coldView').onclick=()=>kitchenView(2450,1890,-.56,-.52)
function planKit(i){$('fridge').selectedIndex=i;coldOpen=hotOpen=false;$('showKitchen').click()}
$('twins').onclick=()=>planKit(2);$('pair').onclick=()=>planKit(1);$('single').onclick=()=>planKit(0)
$('fridge').onchange=()=>{coldOpen=hotOpen=false;refresh();kitInfo()}
$('island').onchange=()=>{refresh();kitInfo()}
function swing(){
 for(const a of hinges)if(a.interior&&coldOpen)a.interior.visible=true
 const items=hinges.map(({node,axis,sign,kind})=>({rot:node.rotation,axis,from:node.rotation[axis],to:(kind==='cold'?coldOpen:hotOpen)?sign*Math.PI/2:0}))
 const start=performance.now()
 movement=now=>{
  const t=Math.max(0,Math.min(1,(now-start)/650)),u=t*t*(3-2*t)
  for(const a of items)a.rot[a.axis]=a.from+(a.to-a.from)*u
  if(solar)solar.shadow.needsUpdate=true
  dirty=true
  if(t===1){
   movement=null
   for(const a of hinges)if(a.interior)a.interior.visible=coldOpen
  }
 }
 kitInfo()
}
$('openCold').onclick=()=>{if(visiting)viewpoint(4);coldOpen=!coldOpen;swing()}
$('openHot').onclick=()=>{if(visiting)viewpoint(5);hotOpen=!hotOpen;swing()}
if(visiting){
 document.title='Кухня · Дом 23'
 const query=new URLSearchParams(location.search)
 const state=query.get('room')?.split(',').map(Number)
 if(state?.length===8&&state.every(Number.isInteger)&&state.every((v,i)=>v>=(i===7?-38:0)&&v<=[2,2,3,1,1,2,1,38][i])){
  kFinishes[0]=[state[0],state[1],state[2],!!state[3]]
  tone=state[0];$('island').selectedIndex=state[4];$('fridge').selectedIndex=state[5];$('door').selectedIndex=state[6]
  $('sunPath').value=state[7];$('sunValue').textContent=state[7]+'°'
 }
}
kitInfo()
chooseFinish(0,!visiting)
let tour=null,flying=false,drag,free=false,locked=()=>document.pointerLockElement===can
function hint(){
 if(view<2)return
 $('hint').textContent=locked()?'WASD · E/Q полёт · F на пол · Esc':free?'Обзор мышью · Esc выход':'Клик для обзора · WASD · Esc выход'
 can.style.cursor=free?'none':''
}
function look(dx,dy){
 yaw-=dx;pitch=Math.max(-1.51,Math.min(1.51,pitch-dy))
 c.rotation.set(pitch,yaw,0,'YXZ');dirty=true
}
function fallback(){if(view>=2&&!locked()){free=true;drag=null;hint()}}
document.addEventListener('pointerlockerror',fallback)
document.addEventListener('pointerlockchange',()=>{keys={};free=false;drag=null;hint()})
document.addEventListener('mousemove',e=>{if(locked()&&view>=2)look(e.movementX*sensitivity,e.movementY*sensitivity)})
can.onclick=e=>{
 if(view<2||e.pointerType==='touch'||locked()||!matchMedia('(any-pointer:fine)').matches)return
 can.focus({preventScroll:true})
 if(!can.requestPointerLock)return fallback()
 try{can.requestPointerLock()?.catch(fallback)}catch{fallback()}
}
can.tabIndex=0
can.onpointerdown=e=>{if(view>=2&&!locked()&&e.pointerType!=='mouse'){drag=[e.clientX,e.clientY];can.setPointerCapture(e.pointerId)}}
can.onpointermove=e=>{
 if(view<2||locked())return
 if(free&&e.pointerType==='mouse')look(e.movementX*sensitivity,e.movementY*sensitivity)
 if(drag){look((e.clientX-drag[0])*.005,(e.clientY-drag[1])*.005);drag=[e.clientX,e.clientY]}
}
can.onpointerup=can.onpointercancel=()=>drag=null
can.addEventListener('wheel',e=>{if(view>=2){e.preventDefault();c.fov=Math.max(35,Math.min(90,c.fov+Math.sign(e.deltaY)*3));c.updateProjectionMatrix();dirty=true}},{passive:false})
function stop(){keys={};drag=null;free=false;can.style.cursor='';hint()}
window.onkeydown=e=>{
 if(e.code==='Escape'){tour=null;stop();return}
 if($('concept').open)return
 if(view>=2&&mode&&e.code==='Space')e.preventDefault()
 if(view>=2&&mode&&e.code==='KeyF'&&!e.repeat){
 fullHouse();tour=null;flying=false
 let h=stairHeight(c.position.x,c.position.z)
 c.position.y=h!==null&&c.position.y>=1580+h*2950/17-440?1580+h*2950/17:c.position.y>3055?4530:c.position.y<455?-670:1580
 if(c.position.y<0)flying=true
 dirty=true
 }
 if(view>=2&&!e.ctrlKey&&!e.metaKey&&!e.altKey)keys[e.code]=1
}
window.onkeyup=e=>keys[e.code]=0;window.onblur=stop
for(let [k,t] of Object.entries({KeyA:'◀',KeyW:'▲',KeyS:'▼',KeyD:'▶'})){let b=document.createElement('button');b.textContent=t;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=1};b.onlostpointercapture=()=>keys[k]=0;$('pad').append(b)}
function resize(){let {clientWidth:w,clientHeight:h}=can;r.setSize(w,h,false);c.aspect=w/h;c.updateProjectionMatrix();dirty=true}
o.addEventListener('change',()=>dirty=true);resize();window.onresize=resize;sliders();if(!visiting)render()
let reel=null
function itinerary(){
 let nodes=[],time=0,last,angle=0
 function pt(x,z,deg,stage,h=0,tilt=-10){
  if(last){
   while(deg-angle>180)deg-=360
   while(deg-angle< -180)deg+=360
   time+=Math.max(.65,Math.abs(deg-angle)/48,Math.hypot(x-last.x,z-last.z)/1050)
  }
  angle=deg;last={x,z};nodes.push({v:[x,1520+h*2950/17,z,deg,tilt],time,stage})
 }
 let n='01 · Прихожая'
 pt(5860,11560,38,n);pt(5110,11350,0,n);pt(4930,10000,0,n)
 n='01 · Холл';pt(4930,8360,50,n);pt(4550,7730,125,n);pt(3610,7630,95,n)
 n='01 · Санузел';pt(2180,7660,92,n);pt(1350,7600,144,n,0,-22);pt(1330,7610,268,n)
 n='01 · Кухня';pt(3030,7620,-60,n);pt(3080,6400,0,n);pt(3070,5110,15,n);pt(2650,3550,35,n);pt(2670,3390,98,n);pt(2870,3820,167,n);pt(3070,5250,180,n)
 n='01 · Спальня';pt(3070,6700,235,n);pt(4950,7010,277,n);pt(6210,6510,350,n);pt(6240,5080,20,n);pt(6470,3400,65,n);pt(6680,3300,-45,n);pt(6580,3800,-141,n);pt(6230,5130,-180,n);pt(6230,6600,180,n)
 n='01 / 02 · Лестница';pt(5980,8070,203,n);pt(6040,9050,270,n)
 path.slice(1).forEach(([x,z,h],i)=>pt(x,z,[-90,-70,-25,0,20,60,90,90,90][i],n,h,i<7?5:-9))
 n='02 · Детская 1';pt(5730,6480,15,n,17);pt(5720,5100,0,n,17);pt(6570,3300,66,n,17);pt(6880,3350,-65,n,17);pt(6330,4050,-145,n,17);pt(5710,5070,180,n,17);pt(5710,6640,133,n,17)
 n='02 · Детская 2';pt(4120,6900,75,n,17);pt(3450,6450,0,n,17);pt(3450,5040,-15,n,17);pt(2420,3300,-66,n,17);pt(2180,3320,60,n,17);pt(2820,3980,140,n,17);pt(3450,5070,180,n,17);pt(3450,6730,124,n,17)
 n='02 · Санузел';pt(2220,6800,110,n,17);pt(1370,7310,105,n,17,-16);pt(1280,7900,177,n,17,-18);pt(1290,8200,224,n,17,-22);pt(1300,8100,158,n,17,-14)
 return {nodes,time}
}
const route=itinerary()
function endMovie(){
 if(!reel)return
 reel=null;document.body.classList.remove('movie');can.style.opacity=1
 view=0;mode=1;render();resize()
}
$('show').onclick=()=>{
 document.exitPointerLock?.();mode=3;up=false;view=2;hidden=false;$('zone').hidden=true
 $('slabs').selectedIndex=0;document.body.classList.add("movie");render();resize()
 c.fov=c.aspect<1?94:79;c.updateProjectionMatrix();reel={i:0,t:0};$('pause').textContent='Пауза'
}
$('exitFilm').onclick=endMovie
$('pause').onclick=()=>{reel.paused=!reel.paused;$('pause').textContent=reel.paused?'Дальше':'Пауза'}
document.addEventListener('keydown',e=>{if(e.code==='Escape')endMovie()})
function play(dt){
 if(reel.paused)return
 let {nodes,time}=route,t=reel.t=Math.min(time,reel.t+dt/1000)
 while(reel.i<nodes.length-2&&nodes[reel.i+1].time<t)reel.i++
 let i=reel.i,a=nodes[i],b=nodes[i+1],u=(t-a.time)/(b.time-a.time)
 let [x,y,z,ang,tilt]=a.v.map((v,j)=>{
 let d=b.v[j]-v,l=v-(nodes[i-1]||a).v[j],r=(nodes[i+2]||b).v[j]-b.v[j]
 let m=l*d>0?2*l*d/(l+d):0,n=r*d>0?2*r*d/(r+d):0
 return v+d*u*u*(3-2*u)+u*(1-u)*(m*(1-u)-n*u)})
 c.position.set(x,y,z);c.rotation.set(tilt*Math.PI/180,ang*Math.PI/180,0,'YXZ');r.render(scene,c)
 $('shot').textContent=a.stage;$('bar').style.width=100*t/time+'%'
 if(t===time)endMovie()
}
let prev=0,lastMove=0,settled=0,updateCursor=null
function frame(now){requestAnimationFrame(frame);let step=Math.min(40,now-prev)*(mode?2:1);prev=now
if(movement)movement(now)
if(updateCursor)updateCursor()
if(reel){play(step/2);return}
if(film)tickFilm(now)
if(tour&&Object.values(keys).some(Boolean))tour=null
if(tour)travel(step)
let vertical=visiting?0:Number(!!(keys.KeyE||keys.Space))-Number(!!(keys.KeyQ||keys.KeyC))
if(view>=2&&mode&&vertical&&!visiting){
 fullHouse();flying=true
 c.position.y=Math.min(16000,Math.max(-2020,c.position.y+step*vertical*1.6));dirty=true}
if(view>=2){
 let right=(keys.KeyD||0)-(keys.KeyA||0),forward=(keys.KeyW||0)-(keys.KeyS||0)
 if(right||forward){
 let px=c.position.x,pz=c.position.z
 let distance=step*(keys.ShiftLeft||keys.ShiftRight?1.8:visiting?.54:.85)/Math.hypot(right,forward)
 c.position.x+=distance*(right*Math.cos(yaw)-forward*Math.sin(yaw))
 c.position.z-=distance*(right*Math.sin(yaw)+forward*Math.cos(yaw));dirty=true
 if(mode&&!vertical&&!flying&&mode!==5){
 if(visiting){
 if(!clearPath(px,pz)){viewpoint(0);return}
 if(!clearPath(c.position.x,pz))c.position.x=px
 if(!clearPath(c.position.x,c.position.z))c.position.z=pz
 }else{
 const eye=c.position.y+(mode===2?2950:0)
 const h0=(eye-1580)*17/2950
 const climb=(x,z)=>{
 let h=stairHeight(x,z)
 if(h===null){
 if(h0>.01&&h0<16.99)return false
 if(h0>=16.99&&x>6952&&x<9242&&z>6000&&z<9705)return false
 return true}
 if(Math.abs(h-h0)>1.35){
 if(h0<.01&&h>11)return true
 return false}
 fullHouse();c.position.y=1580+h*2950/17;return true}
 const nx=c.position.x,nz=c.position.z
 if(!climb(nx,nz)){
 if(climb(px,nz))c.position.x=px
 else if(climb(nx,pz))c.position.z=pz
 else c.position.set(px,c.position.y,pz)
 }
 }
 }
}
}
if(dirty){
 settled=0;lastMove=now
 paintView(now,0)
 dirty=false
}else if(settled<8&&now-lastMove>380&&canSettle()&&!document.hidden&&!film&&!movement&&!$('concept').open&&!$('measure').disabled){
 paintView(now,++settled)
}
}
function canSettle(){
 return visiting&&hq&&$('refine')?.checked&&$('contactLight').checked&&allowsRefine(r)
}
function paintView(now,index){
 const restore=index?cameraOffset(r,c,index):null
 try{
  if(hq)reflectKitchen(r,scene,c,night,$('reflect').checked,index)
  renderRoom(r,scene,c,night,hq&&$('contactLight').checked,index)
  if(armed&&view>=2&&mode)drawAK(now)
 }finally{restore?.()}
}
function saveShot(){
 const button=$('downloadShot')
 if(button.disabled)return
 button.disabled=true
 const label=button.title
 if(settled===8&&canSettle()&&!dirty&&!armed)present(r)
 else paintView(performance.now(),0)
 const done=msg=>{
  button.title=msg;button.disabled=false
  setTimeout(()=>button.title=label,2600)
 }
 try{
  can.toBlob(blob=>{
   if(!blob){done('Не удалось сохранить кадр');return}
   const node=document.createElement('a')
   node.download='dom23-kitchen-'+(night?'evening':'day')+'-'+Date.now()+'.png'
   node.href=URL.createObjectURL(blob)
   document.body.append(node);node.click();node.remove()
   setTimeout(()=>URL.revokeObjectURL(node.href),30000)
   done('Кадр передан в загрузки')
  },'image/png')
 }catch{done('Не удалось сохранить кадр')}
}
let armed=new URLSearchParams(location.search).has('ak'),rig
function toggleAK(){
 armed=!armed;dirty=true
 $('ak').textContent=armed?'Убрать АК · G':'АК · G'
}
$('ak').onclick=toggleAK
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&view>=2&&mode)toggleAK()})
function makeAK(){
 const layer=new T.Scene,cam=new T.PerspectiveCamera(54,1,.01,4),g=new T.Group
 const sun=new T.DirectionalLight(0xfff0da,2.3);sun.position.set(-3,6,2)
 layer.add(g,sun,new T.HemisphereLight(0xe4efff,0x94897c,1.65))
 const mat=(color,metalness=.1,roughness=.53)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const iron=mat(0x30353d,.52,.33),edge=mat(0x555961,.47,.3),black=mat(0x14171c),glove=mat(0x292a29),cloth=mat(0x41463b),leather=mat(0x484742)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#aa5026';ctx.fillRect(0,0,256,256)
 for(let i=0;i<800;i++){
 ctx.strokeStyle=i%3?'#3e120e26':'#ffb45135';ctx.beginPath()
 for(let j=0;j<=256;j+=4)ctx.lineTo(j,i%256+4*Math.sin(j/45+i*.07)+Math.random())
 ctx.stroke()}
 const wood=mat(0xffffff,0,.36);wood.map=new T.CanvasTexture(canvas);wood.map.colorSpace=T.SRGBColorSpace
 function mesh(geo,m,x,y,z){const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);g.add(obj);return obj}
 const box=(m,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z)
 const tube=(m,x,y,z,r,d)=>{let a=mesh(new T.CylinderGeometry(r,r,d,24),m,x,y,z);a.rotation.x=Math.PI/2;return a}
 const oval=(m,x,y,z,w,h,d)=>{let a=mesh(new T.SphereGeometry(1,20,14),m,x,y,z);a.scale.set(w,h,d);return a}
 box(iron,0,0,0,.058,.068,.30)
 tube(iron,0,.03,.01,.029,.27)
 for(let z of [-.09,-.08,.022,.032,.108])tube(edge,0,.03,z,.0296,.003)
 for(let z of [-.117,-.098,.089,.111])oval(edge,-.03,.005,z,.003,.005,.005)
 box(black,-.03,.017,.007,.003,.009,.112)
 box(iron,0,.039,-.15,.048,.042,.08)
 box(edge,0,.063,-.143,.029,.006,.085)
 for(let s of [-1,1])box(black,s*.012,.07,-.105,.013,.012,.014)
 tube(iron,0,.005,-.405,.012,.48)
 tube(wood,0,-.004,-.265,.034,.174)
 tube(wood,0,.037,-.262,.022,.152)
 for(let z of [-.206,-.245,-.284,-.323])box(black,0,.022,z,.053,.009,.022)
 for(let z of [-.18,-.348]){tube(iron,0,0,z,.035,.012);tube(iron,0,.037,z,.024,.012)}
 tube(iron,0,.037,-.394,.014,.094)
 tube(iron,0,.022,-.451,.013,.056).rotation.x=2.24
 for(let z of [-.47,-.569,-.63])tube(iron,0,.005,z,.017,.033)
 box(iron,0,.031,-.57,.017,.053,.023)
 mesh(new T.TorusGeometry(.016,.0035,10,28),black,0,.065,-.57)
 box(black,0,.058,-.57,.003,.017,.005)
 for(let i=0;i<17;i++){
 let y=-.043-i*.012,z=-.09-i*i*.00032
 box(black,0,y,z,.044,.017,.086).rotation.x=i*.045
 for(let j=-1;j<=1;j++)box(iron,-.022,y,z+j*.016,.004,.016,.006)
 }
 box(wood,0,-.078,.069,.04,.109,.045).rotation.x=.22
 function limb(m,a,b,r1,r2){
 let u=new T.Vector3(...a),v=new T.Vector3(...b),p=u.clone().lerp(v,.5)
 let o=mesh(new T.CylinderGeometry(r2,r1,u.distanceTo(v),24),m,p.x,p.y,p.z)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())}
 limb(cloth,[-.37,-.29,.05],[-.077,-.073,-.226],.085,.057)
 limb(black,[-.108,-.096,-.198],[-.068,-.066,-.237],.063,.055)
 oval(glove,-.044,-.043,-.25,.057,.044,.069)
 for(let i=0;i<4;i++)oval(glove,.029,-.024,-.3+i*.024,.022,.037,.014)
 oval(glove,-.045,.001,-.257,.02,.023,.065).rotation.x=.41
 oval(leather,-.062,.003,-.261,.005,.013,.036).rotation.x=.41
 oval(glove,.025,-.065,.079,.059,.055,.06)
 limb(cloth,[.044,-.09,.108],[.23,-.24,.23],.055,.084)
 return {layer,cam,g}
}
function drawAK(now){
 const {layer,cam,g}=rig??=makeAK()
 cam.aspect=c.aspect;cam.updateProjectionMatrix()
 const moving=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||tour
 const t=now*.009,b=moving?.006:0
 g.position.set(.165*Math.min(1,cam.aspect)+b*Math.sin(t),-.166+b*Math.sin(t*2),-.406)
 g.rotation.set(.053,.151*Math.min(1,cam.aspect),-.09+b*2*Math.cos(t))
 r.autoClear=false;r.clearDepth();r.render(layer,cam);r.autoClear=true
}
if(armed){$('ak').textContent='Убрать АК · G';go(4000,7950,-1.57)}
function showConcept(detail){
 const image=$('conceptImg')
 image.src=detail?'./finish22.webp':'./actual22.webp'
 image.dataset.view=detail?'sinkTop':'showKitchen'
 $('whole').classList.toggle('on',!detail);$('closeup').classList.toggle('on',detail)
}
$('conceptOpen').onclick=()=>{showConcept(c.position.z<2600);$('concept').showModal()}
$('whole').onclick=()=>showConcept(false)
$('closeup').onclick=()=>showConcept(true)
$('back3').onclick=()=>{$('concept').close();premium=true;$($('conceptImg').dataset.view).click()}
meter(r,()=>dirty=true,()=>(hq?'С деталями':'Базовый')+(night?' · вечер':' · день')+(hq&&$('reflect').checked?' · отражения':'')+(hq&&$('contactLight').checked&&r.capabilities.isWebGL2?' · тени':'') )
$('sunPath').oninput=e=>{
 $('sunValue').textContent=e.target.value+'°'
 if(solar){moveSun(solar);dirty=true}
}
$('sinkTop').onclick=()=>kitchenView(1480,1930,1.08,-.51)
$('worktop').onclick=()=>kitchenView(1730,2400,.47,-.32)
$('real').onclick=()=>{
 premium=!premium
 if(mode!==3||view<2||outside)$('showKitchen').click()
 else refresh()

}
const walkShots=[
 [2860,1450,5190,.395,-.16,56],
 [1280,1640,1860,1.08,-.535,56],
 [3160,1380,3250,2.01,-.21,56],
 [1880,1420,2950,1.24,-.26,54],
 [2960,1240,1770,-.165,-.17,89],
 [1920,1230,2710,1.49,-.33,63]
]
function viewpoint(i){
 const [x,y,z,az,el,fov]=walkShots[i]
 keys={};flying=false;free=false
 c.position.set(x,y,z);yaw=az;pitch=el
 c.fov=c.aspect<1?Math.max(77,fov):fov;c.updateProjectionMatrix();look(0,0)
}
let film=null
function exitPointer(){
 if(locked())document.exitPointerLock()
 stop()
}
function cancelFilm(){if(film){film=null;ui.tourState(false)}}
function toggleTour(){
 if(film)return cancelFilm()
 viewpoint(0)
 // Follow a smooth path through the aisle. Forward angles are unwrapped across cuts.
 const shots=[walkShots[0],[2670,1400,3950,.395,-.14],[2035,1380,3030,.55,-.18],
 [1560,1520,2190,.94,-.39],[1620,1490,1980,1.14,-.38],
 [1740,1400,2300,1.62,-.3],[1920,1380,2860,1.99,-.23],
 [2380,1310,3060,2.25,-.2],walkShots[2],[3150,1340,4050,1.55,-.15]]
 film={start:performance.now(),path:new T.CatmullRomCurve3(shots.map(s=>new T.Vector3(...s))),
 angles:new T.CatmullRomCurve3(shots.map(s=>new T.Vector3(s[3],s[4],0)),false,'catmullrom',.42)}
 ui.tourState(true)
}
function tickFilm(now){
 if(!film)return
 const q=Math.max(0,Math.min(1,(now-film.start)/20000)),u=q-Math.sin(q*2*Math.PI)*.088
 film.path.getPoint(u,c.position)
 const a=film.angles.getPoint(u)
 yaw=a.x;pitch=a.y;look(0,0)
 if(q===1)cancelFilm()
}
function clearPath(x,z){
 if(x<170||x>3510||z<785||z>5290||x<810&&z<3110||x<830&&z>2890)return false
 if(x<2210&&z>3340&&z<4980)return false
 if(!opt('island')&&x>2110&&z>1790&&z<2800)return false
 if(hotOpen&&x<1330&&z>2160&&z<3000)return false
 if(coldOpen&&x>(opt('fridge')===1?2540:2290)&&z<(opt('fridge')===1?1280:1400))return false
 return true
}
if(visiting){
 for(const el of [can,$('pad')])el.addEventListener('pointerdown',cancelFilm,true)
 can.addEventListener('wheel',cancelFilm)
 document.addEventListener('keydown',e=>{if(/^(Key[WASDEQFC]|Space|Escape)$/.test(e.code))cancelFilm()})
}
const params=new URLSearchParams(location.search)
$('contactLight').onchange=()=>dirty=true
$('contactLight').checked=$('reflect').checked=!matchMedia('(pointer:coarse)').matches
$('reflect').onchange=()=>dirty=true
if(params.has('evening')){
 if(visiting){night=true;$('light').textContent='День';photoLink()}
 else $('light').click()
}
if(!visiting&&params.has('street')){mode=3;up=false;view=0;render(true)}
if(visiting||params.has('kitchen')){$('studio').open=true;planKit(visiting&&params.has('room')?opt('fridge'):params.has('twins')?2:1);if(params.has('sink'))$('sinkTop').click()}
if(params.has('concept'))$('conceptOpen').click()
function walkLink(){
 const url=new URL('./?visit',location.href)
 const set=(k,v)=>url.searchParams.set(k,v)
 set('finish',finishes.query())
 set('room',[...kFinishes[variant].map(Number),opt('island'),opt('fridge'),opt('door'),$('sunPath').value].join(','))
 if(night)set('evening','1')
 const {x,y,z}=c.position
 if(clearPath(x,z)&&y>=970&&y<=2060)set('from',[x,y,z,yaw*10000,pitch*10000,c.fov].map(Math.round).join(','))
 return url.href
}
function sharedView(){
 const v=params.get('from')?.split(',').map(Number)
 if(!v||v.length!==6||!v.every(Number.isSafeInteger)||!clearPath(v[0],v[2])||v[1]<970||v[1]>2060||Math.abs(v[3])>1e7||Math.abs(v[4])>15100||v[5]<35||v[5]>90)return
 c.position.set(...v.slice(0,3));yaw=v[3]/10000;pitch=v[4]/10000
 c.fov=c.aspect<1?Math.max(74,v[5]):v[5];c.updateProjectionMatrix();look(0,0)
 document.querySelectorAll('[data-view]').forEach(a=>a.setAttribute('aria-pressed','false'))
}
const ui=visit({resize,toggleTour,viewpoint,exitPointer,walkLink})
if(visiting){
 updateCursor=interaction({
  canvas:can,camera:c,scene,
  canInteract:()=>!film&&!$('concept').open&&!document.body.classList.contains('vd-drawer'),
  caption:kind=>({hot:hotOpen?'Закрыть духовку':'Открыть духовку',cold:coldOpen?'Закрыть холодильник':'Открыть холодильник',lower:'Нижние фасады',upper:'Верх и пенал',stone:'Столешница и фартук',wall:'Обои',floor:'Плитка'})[kind],
  toggle:kind=>{
   if(kind==='hot')hotOpen=!hotOpen
   else coldOpen=!coldOpen
   if(!clearPath(c.position.x,c.position.z))viewpoint(kind==='hot'?5:4)
   swing()
  }
 })
 if($('downloadShot'))$('downloadShot').onclick=saveShot
 if($('refine')){
  $('refine').onchange=()=>{if($('refine').checked)$('contactLight').checked=true;dirty=true}
  $('contactLight').onchange=()=>{if(!$('contactLight').checked)$('refine').checked=false;dirty=true}
 }
 viewpoint(params.has('sink')?1:0);sharedView()
 const showScene=()=>{$('warmup').hidden=true}
 T.DefaultLoadingManager.onLoad=()=>requestAnimationFrame(()=>requestAnimationFrame(showScene))
 setTimeout(showScene,8000)
}
frame(0)

function roomLight(shader){
 if(hq)attach(shader)
 if(!night&&hq)softDaylight(shader)
 const summer=hq&&!night
 if(hq){
 shader.uniforms.grove={value:gardenTexture()}
 shader.fragmentShader='uniform sampler2D grove;\n'+shader.fragmentShader
 }
 shader.vertexShader='varying vec3 roomPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n roomPos=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='varying vec3 roomPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float h=mod(roomPos.y+60.,2950.);
 float distanceEdge=min(h,2950.-h);
 float ao=.65+.35*smoothstep(0.,320.,distanceEdge);
 vec2 corner=min(abs(roomPos.xz-vec2(50.)),abs(roomPos.xz-vec2(3649.,5382.)));
 vec3 wn=abs(inverseTransformDirection(normal,viewMatrix));
 float side=mix(corner.x,corner.y,wn.x);
 float fade=.77+.23*smoothstep(0.,440.,side);
 outgoingLight*=mix(ao,1.,wn.y)*fade;
 ${hq?`
 if(roomPos.x<3700.&&roomPos.z<5435.&&roomPos.y<2860.){
  vec3 P=roomPos;
  if(P.y<85.&&((P.z<656.&&P.z>580.)||(P.x>568.&&P.x<590.&&P.z<2280.))){
   outgoingLight+=vec3(.45,.24,.085)*exp(-abs(P.y-64.)*.035);
  }
  if(P.x>2280.&&P.x<3645.&&P.z>614.&&P.z<640.&&P.y<80.){
   outgoingLight+=vec3(.35,.19,.075)*exp(-abs(P.y-61.)*.04);
  }
  ${bounce}
  vec3 ray=normalize(P-cameraPosition);
  if(P.x < -480. && P.x > -501. && P.y>900. && P.z>588. && P.z<4790. && wn.x>.99){
   vec3 outside=P+ray*(4800./max(.16,-ray.x));
   vec2 st=vec2(.5-(outside.z-2650.)/14500.,.39+(outside.y-1550.)/5880.);
   vec3 landscape=texture2D(grove,st).rgb;
   outgoingLight=${summer?'landscape*1.52+vec3(.085,.084,.079)':'vec3(.006,.011,.029)+vec3(.11,.18,.33)*dot(landscape,vec3(.24,.56,.2))'};

  }
  ${summer?`
  if(mirrorOn<.5&&P.y>899.&&P.y<930.&&wn.y>.97&&roughnessFactor<.53&&ray.x<-.02){
   vec3 reflected=reflect(ray,vec3(0.,1.,0.));
   vec3 hit=P+reflected*((-490.-P.x)/reflected.x);
   float mid=hit.z<2650.?1333.:4079.;
   float z=abs(hit.z-mid);
   float mask=(1.-smoothstep(635.,711.,z))*smoothstep(8.,39.,z)
        *smoothstep(921.,985.,hit.y)*(1.-smoothstep(2280.,2350.,hit.y));
   vec3 garden=hit+reflected*(4800./max(.16,-reflected.x));
   vec2 uv=vec2(.5-(garden.z-2650.)/14500.,.39+(garden.y-1550.)/5880.);
   vec3 tint=texture2D(grove,uv,roughnessFactor*7.).rgb;
   float gloss=clamp(.65-roughnessFactor,0.,1.);
   float frameShade=(1.-smoothstep(10.,34.,z))*(1.-smoothstep(2260.,2390.,hit.y))*smoothstep(920.,1000.,hit.y);
   outgoingLight*=.79-.38*gloss*frameShade;
   outgoingLight=mix(outgoingLight,tint*1.95+.54,mask*gloss*(.76+.76*pow(1.-abs(ray.y),2.)));
  }
  if(P.x>55. && P.y<2800.){
   vec2 projected=vec2(P.z+.34*P.x,P.y+.5*P.x);
   float leaves=texture2D(grove,vec2(.51,.68)+projected/13500.,2.2).g;
   float dappling=.5*(1.-smoothstep(0.,1850.,P.y));
   outgoingLight*=mix(.969,.78,dappling)+mix(.032,.24,dappling)*smoothstep(.06,.38,leaves);
  }
  float glow=dot(outgoingLight,vec3(.21,.72,.07));
  if(glow>.6)outgoingLight*=(.6+.4*(1.-exp(-2.5*(glow-.6))))/glow;
  `:''}
  float dz=max(0.,P.z-69.);
  float under=max(0.,1550.-P.y);
  float strip=smoothstep(0.,180.,P.x)*(1.-smoothstep(${opt('fridge')===1?'2550.,2750.':'2310.,2500.'},P.x));
  strip*=smoothstep(890.,940.,P.y)*(1.-smoothstep(1540.,1555.,P.y));
  float pool=(1.-smoothstep(440.,850.,P.z))*exp(-under*.003-dz*.0033)*(wn.z+.38)+wn.y*.12*exp(-abs(P.z-350.)*.003);
  outgoingLight+=strip*pool*diffuseColor.rgb*vec3(.54,.36,.19);
  
  if(P.y<5.&&giAmount<.1&&${opt('island')?'false':'true'}){
   vec2 d=max(abs(P.xz-vec2(2942.,2295.))-vec2(702.,375.),vec2(0.));
   outgoingLight*=1.-.18*exp(-length(d)/290.);
  }
  float toe=max(0.,min(P.x-590.,P.z-590.));
  if(P.y<5.){
   outgoingLight*=.44+.56*smoothstep(0.,235.,toe);
   outgoingLight+=vec3(.96,.52,.201)*max(exp(-abs(P.z-618.)*.013),exp(-abs(P.x-610.)*.011)*(1.-smoothstep(2120.,2280.,P.z)));
  }
  outgoingLight*=1.-.26*wn.z*(1.-smoothstep(0.,110.,abs(P.y-1545.)))*(1.-smoothstep(80.,415.,P.z));
  ${shine}
 }`:''}
 #include <opaque_fragment>`)
}
