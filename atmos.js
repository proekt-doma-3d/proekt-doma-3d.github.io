import * as T from 'three'
const cache=new Map()
function paint(id,draw){
 if(cache.has(id))return cache.get(id)
 let a=document.createElement('canvas');a.width=a.height=1024
 let ctx=a.getContext('2d',{willReadFrequently:true}),seed=37
 draw(ctx,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 let map=new T.CanvasTexture(a);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;cache.set(id,map);return map
}
function grain(ctx,r,n){
 let p=ctx.getImageData(0,0,1024,1024)
 for(let i=0;i<p.data.length;i+=4){let k=(r()-.5)*n;for(let j=0;j<3;j++)p.data[i+j]+=k}
 ctx.putImageData(p,0,0)
}
export function texture(kind){
 return paint(kind,(g,r)=>{
 if(kind==='brick'){
 g.fillStyle='#885443';g.fillRect(0,0,1024,1024)
 for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
 let x=i*128+(j%2)*64,y=j*1024/24
 g.fillStyle='hsl('+(14+r()*7)+' 58% '+(38+r()*10)+'%)';g.fillRect(x+2,y+2,124,39)
 g.fillStyle='#ffc19566';g.fillRect(x+3,y+2,121,2)
 g.fillStyle='#361a1366';g.fillRect(x+2,y+38,124,3)
 }grain(g,r,30)
 }else if(kind==='oak'){
 g.fillStyle='#d5b698';g.fillRect(0,0,1024,1024)
 for(let i=0;i<950;i++){
 let x=r()*1024;g.beginPath();g.strokeStyle=r()>.45?'#70391219':'#fff4d823';g.lineWidth=r()*2
 for(let y=0;y<=1024;y+=16)g.lineTo(x+Math.sin(y*.007+x*.018)*5+r()*1.8+Math.sin(y*.012)*Math.cos(.05*x)*4,y)
 g.stroke()
 }grain(g,r,14)
 }else if(kind==='stone'){
 g.fillStyle='#efeae3';g.fillRect(0,0,1024,1024)
 for(let i=0;i<65;i++){g.beginPath();let y=r()*1400;g.strokeStyle='#7b68591c';g.lineWidth=r()*2
 for(let x=0;x<=1024;x+=5){y+=r()*13-8;g.lineTo(x,y+Math.sin(x*.019+i)*11)}g.stroke()}
 grain(g,r,12)
 }else{
 let lit=kind==='lit',dark=kind==='dark',grad=g.createLinearGradient(0,0,0,1024)
 ;(lit?['#a6653b','#ffca87','#ffdfab','#bc8051']:dark?['#11182c','#263755','#344965','#191d2c']:['#92b9d1','#c4dbe3','#fff1d9','#adbec1']).forEach((v,i)=>grad.addColorStop(i/3,v))
 g.fillStyle=grad;g.fillRect(0,0,1024,1024)
 if(!lit)for(let i=0;i<67;i++){
 let x=r()*1024,y=500+r()*370;g.fillStyle=dark?'#111b2c70':'#52665a30'
 for(let k=0;k<16;k++){g.beginPath();g.ellipse(x+r()*100-50,y+30*k,17+r()*46,58,0,0,7);g.fill()}
 }
 for(let x=0;x<1024;x+=3){g.fillStyle='rgba(40,23,17,'+((lit?.11:.045)*(1+Math.cos(x*.078)))+')';g.fillRect(x,0,3,1024)}
 g.fillStyle='#12162533';g.fillRect(0,0,1024,50);g.fillRect(0,0,44,1024)
 grain(g,r,6)
 }
 })
}
export function sky(scene,night){
 scene.background=paint('sky'+night,(g,r)=>{
 let grad=g.createLinearGradient(0,0,0,1024)
 ;(night?['#111a30','#354e75','#b48681','#304257']:['#729ec5','#b6d6ee','#fff1d9','#c9d6d3']).forEach((v,i)=>grad.addColorStop([0,.33,.62,1][i],v))
 g.fillStyle=grad;g.fillRect(0,0,1024,1024)
 for(let i=0;i<240;i++){g.fillStyle='#ffffff07';g.beginPath();g.ellipse(r()*1024,r()*525,25+r()*145,3+r()*14,0,0,7);g.fill()}
 grain(g,r,4)
 })
 scene.fog=new T.FogExp2(night?0x36435f:0xd9e4ed,.000011)
}
export function garden(box,obj,night){
 const dark=0x302a2b
 function brick(x,y,z,w,h,d){
 let a=box(x,y,z,w,h,d,0xffffff),m=a.material
 m.map=m.bumpMap=texture('brick');m.bumpScale=2.2;m.roughness=.91
 let {position:p,normal:n,uv}=a.geometry.attributes
 for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?p.getZ(i)+z+d/2:p.getX(i)+x+w/2)/2080,(p.getY(i)+y+h/2)/1800)
 }
 brick(4560,6000,4710,610,1930,610);box(4480,7930,4630,770,105,770,dark)
 box(4580,8035,4730,570,125,570,dark);box(4470,8160,4620,790,65,790,dark)
 function face(x,z,w,vertical,gaps,side=1,low=false){
 function slab(a,b,y,h,depth,t,col){
 const q=(vertical?x:z)+side*depth-(side<0?t:0)
 return (col===-1?brick:box)(vertical?q:x+a,y,vertical?z+a:q,vertical?t:b-a,h,vertical?b-a:t,col)
 }
 for(let j=0;j<(low?1:2);j++){
 let y=j*2950,last=0
 function panel(a,b,base,h){
 if(b<=a)return
 slab(a,b,base,h,-190,190,low?0xe7d7bd:-1)
 if(low)for(let i=base;i<base+h;i+=130)slab(a,b,i,12,0,14,0xf9eddc)
 }
 for(let [a,b] of gaps){
 panel(last,a,y,2950);panel(a,b,y,850);panel(a,b,y+2380,570)
 let win=slab(a,b,y+850,1530,-95,15,0xffffff)
 win.material.map=texture(night?(j&&a>2700?'dark':'lit'):'day')
 win.material.emissiveMap=win.material.map;win.material.emissive.setScalar(night?1.12:.17)
 for(let u of [a,(a+b)/2-27,b-64])slab(u,u+64,y+850,1530,-80,70,dark)
 for(let k of [850,2315])slab(a,b,y+k,65,-80,70,dark)
 slab(a-60,b+60,y+800,50,-40,130,dark)
 if(!low)for(let k of [675,2380]){
 slab(a-100,b+100,y+k,120,0,38,-1)
 for(let u=a-65;u<b+45;u+=136)slab(u,u+66,y+k,112,38,34,0xb85d32)}
 last=b
 }
 panel(last,w,y,2950)
 if(!low){
 for(let line of [0,84])slab(0,w,y+2680+line,64,0,48,-1)
 for(let u=0;u<w-90;u+=185)slab(u,u+87,y+2750,100,48,44,0xb96135)
 }
 }
 }
 face(9810,-110,9900,true,[[735,2090],[3470,4880],[7290,8560]])
 face(-580,-110,9900,true,[[735,2090],[3470,4880]],-1)
 face(-580,-110,10390,false,[],-1)
 face(-580,9790,2450,false,[]);face(6690,9790,3120,false,[])
 face(1870,9790,3330,true,[[1060,2260]],-1)
 face(6690,9790,3330,true,[[1060,2260]])
 face(1870,13120,4820,false,[[2470,3800]])
 face(8810,10200,3010,true,[[1040,1950]],1,true)
 face(6690,13210,2120,false,[[680,1450]],1,true)
 face(6690,10200,2120,false,[],-1,true)
 box(6520,2950,9970,2540,145,3460,dark)
 box(6510,2940,9960,2560,64,3480,0xe9dbbf)
 box(6700,-320,10190,2120,320,3010,0x554d49)
 for(let i=0;i<11;i++)box(10280+i*940,-365,11100,925,52,1740,0xb6aea7)
 for(let x of [10600,13400,16200])for(let z of [10850,13070]){
 box(x,-365,z,90,620,90,dark)
 box(x,150,z,92,65,92,0xffdb94).material.emissive.setHex(night?0xffbe66:0x372106)
 }
 for(let i=0;i<55;i++){
 let ang=i*2.4,xx=950+Math.cos(ang)*17800,zz=5500+Math.sin(ang)*18000
 if(xx>9600&&zz>2700)continue
 let h=2100+Math.sin(i*80)*1050
 for(let j=0;j<4;j++)obj(new T.ConeGeometry((1.1-j*.17)*h*.55,h,12),[0x254338,0x244137,0x325346,0x41604e][j],xx,h*(.45+j*.35),zz)
 }
}
