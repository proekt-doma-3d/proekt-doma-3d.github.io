"""Generate optional static cube maps from the same 3D geometry. Run from bake/."""
import os, threading, functools, http.server, base64, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory='..')
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p, tempfile.TemporaryDirectory() as work:
 b=p.chromium.launch(executable_path=os.getenv('BROWSER_PATH'),args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':1080,'height':1080})
 a.set_default_timeout(320000)
 a.on('pageerror',lambda e: print('ERROR',e.stack,flush=True))
 a.on('console',lambda msg:print(msg.text[-800:],flush=True) if msg.type=='error' else None)
 src=open('../app.js').read().replace('frame(0)','')
 a.route('**/lens.js*',lambda route:route.fulfill(content_type='application/javascript',body=open('../lens.js').read().replace('1.-.39*dot(q,q)','1.')))
 a.route('**/app.js*',lambda route:route.fulfill(content_type='application/javascript',body=src+"""
 window.captureAt=(i,k)=>{
  if(i===3&&!night)$('light').click()
  viewpoint(i===3?0:i)
  const [turn,tilt]=[[0,0],[-1,0],[2,0],[1,0],[0,1],[0,-1]][k]
  c.fov=90;c.updateProjectionMatrix();c.rotation.set(tilt*Math.PI/2,turn*Math.PI/2,0,'YXZ')
  paintView(performance.now(),0)
  return can.toDataURL('image/png').split(',')[1]
 }
 gardenTexture()
 T.DefaultLoadingManager.onLoad=()=>window.mapsReady=true
 """))
 a.goto('http://127.0.0.1:%s/?visit'%server.server_port)
 a.wait_for_function('window.mapsReady===true')
 for i in [0,1,2,3]:
  files=[]
  for k in range(6):
   data=a.evaluate('v=>captureAt(...v)',[i,k])
   name=Path(work)/f'{k}.png'
   name.write_bytes(base64.b64decode(data))
   print('face',i,k,name.stat().st_size,flush=True)
   files.append(str(name))
  subprocess.run(['montage',*files,'-tile','3x2','-geometry','864x864+0+0','-quality','94',f'../room25-{i}.webp'],check=True)
 b.close()
server.shutdown()
