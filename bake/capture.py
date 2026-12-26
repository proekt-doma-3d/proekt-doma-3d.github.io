"""Run from this directory. Requires playwright with Chromium. Serves on loopback only."""
import os, threading, functools, http.server, base64,sys
from playwright.sync_api import sync_playwright
handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory='..')
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('BROWSER_PATH'),args=['--disable-accelerated-2d-canvas','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':960,'height':650})
 a.on('pageerror',lambda e: print('ERROR',e))
 a.on('console',lambda msg:print(msg.text[:600]) if msg.type=='error' else None)
 src=open('../app.js').read().replace('frame(0)','').replace('r.render(scene,c)','void 0')
 a.route('**/app.js*',lambda route:route.fulfill(content_type='application/javascript',body=src+"""
 window.capture=()=>{
  scene.updateMatrixWorld(true)
  let stream=[]
  scene.traverse(m=>{
   if(!m.isMesh||m.parent.visible===false||!m.material.isMeshStandardMaterial||m.material.emissiveMap||!m.visible)return
   const geom=m.geometry,ps=geom.attributes.position,idx=geom.index
   const bounds=new T.Box3().setFromObject(m),ctr=bounds.getCenter(new T.Vector3)
   if(ctr.x>3900&&bounds.min.x>3600||bounds.max.y< -4||bounds.min.y>2850||bounds.min.z>5500||bounds.max.z<0)return
   const col=m.material.color, tri=[]
   for(let j=0;j<ps.count;j++)tri.push(new T.Vector3().fromBufferAttribute(ps,j).applyMatrix4(m.matrixWorld))
   const count=idx?idx.count:ps.count
   for(let k=0;k<count;k+=3){
    for(let i=0;i<3;i++){let p=tri[idx?idx.getX(k+i):k+i];stream.push(p.x,p.y,p.z)}
    stream.push(col.r,col.g,col.b)
   }
  })
  let raw=new Uint8Array(new Float32Array(stream).buffer), s=''
  for(let i=0;i<raw.length;i+=16000)s+=String.fromCharCode(...raw.subarray(i,i+16000))
  return btoa(s)
 }
 """))
 a.goto('http://127.0.0.1:%s/?kitchen&double&studio'%server.server_port,timeout=90000)
 a.wait_for_function("typeof window.capture==='function'",timeout=90000)
 for i in [0,1]:
  if i:a.evaluate("document.getElementById('island').selectedIndex=1;document.getElementById('island').onchange()")
  data=base64.b64decode(a.evaluate('capture()'))
  print(len(data)//48,'triangles')
  open(f'mesh{i}.bin','wb').write(data)
 b.close()
server.shutdown()
