"""Kitchen interaction tests. Use --render to include a WebGL screenshot download."""
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import sys
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).absolute().parent.parent
render = '--render' in sys.argv
handler = functools.partial(SimpleHTTPRequestHandler, directory=root)
server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv('BROWSER_PATH'),
        args=['--enable-unsafe-swiftshader']
    )
    page = browser.new_page(viewport={'width': 1070, 'height': 678}, accept_downloads=True)
    page.set_default_timeout(320000 if render else 80000)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.on('console', lambda m: errors.append(m.text[:550]) if m.type == 'error' else None)
    src = (root / 'app.js').read_text(encoding='utf-8')
    if not render:
        src = src.replace('function paintView(now,index){', 'function paintView(now,index){return;')
    src += """
    import {pickSurface} from './interact.js?v=25'
    window.qa={
     state:()=>[mode,view,hq,night],place:viewpoint,locked,walkLink,
     clear:()=>clearPath(c.position.x,c.position.z),
     rendered:()=>!dirty&&settled===8,
     aim:()=>pickSurface(scene,c),
     point:(x,y,z,px,py,pz)=>{
      c.position.set(x,y,z)
      c.lookAt(px,py,pz)
      return pickSurface(scene,c)
     },
     get:()=>[coldOpen,hotOpen,!!movement],
     film:()=>!!film,
     z:()=>c.position.z,
     route:()=>{
      toggleTour()
      const valid=Array.from({length:2001},(_,i)=>film.path.getPoint(i/2000)).every(p=>clearPath(p.x,p.z))
      tickFilm(film.start+20100)
      return valid&&!film
     }
    }
    """
    page.route('**/app.js*', lambda route: route.fulfill(content_type='application/javascript', body=src))
    base = 'http://127.0.0.1:%s/' % server.server_port

    def expect(expr, value):
        actual = page.evaluate(expr)
        print(expr[:40], actual, flush=True)
        assert actual == value, (actual, value)

    try:
        page.goto(base + '?visit')
        page.wait_for_function('!!window.qa')
        expect('qa.state()', [3, 2, True, False])
        if render:
            page.wait_for_function('qa.rendered()')
            with page.expect_download() as job:
                page.click('#downloadShot')
            png = job.value.path().read_bytes()
            assert png.startswith(b'\x89PNG') and len(png) > 40000
        expect('qa.route()', True)
        page.click('#vd-tour')
        expect('qa.film()', True)
        page.keyboard.press('w')
        expect('qa.film()', False)
        page.click('[data-view="0"]')
        page.keyboard.down('w')
        page.wait_for_function('qa.z()<5000')
        page.keyboard.up('w')
        expect('qa.clear()', True)
        page.keyboard.press('h')
        expect("getComputedStyle(document.getElementById('visitHud')).display", 'none')
        page.keyboard.press('h')
        expect('qa.point(1600,1500,3000,1640,2180,420)', 'upper')
        page.keyboard.press('e')
        expect("document.querySelector('.surface.vd-attention')!==null", True)
        page.click('#vd-close')
        expect('qa.point(1710,1600,1870,1700,550,653)', 'lower')
        expect('qa.point(1390,1540,1520,425,920,780)', 'stone')
        expect('qa.point(1650,1490,2890,1670,0,2920)', 'floor')
        expect('qa.point(1750,1390,2600,675,690,2490)', 'hot')
        page.evaluate('qa.place(4)')
        expect('qa.aim()', 'cold')
        page.keyboard.press('e')
        page.wait_for_function('qa.get()[2]===false')
        expect('qa.get()', [True, False, False])
        page.click('#vd-settings')
        page.click('#vd-tab-kitchen')
        page.click('#openHot')
        page.wait_for_function('qa.get()[2]===false')
        expect('qa.get()', [True, True, False])
        expect('qa.route()', True)
        page.click('#vd-settings')
        page.click('#vd-tab-kitchen')
        page.select_option('#island', index=1)
        page.click('#vd-tab-finishes')
        page.select_option('#palette', index=1)
        page.select_option('#format', index=3)
        page.click('.swatches button:nth-child(4)')
        page.click('#vd-tab-kitchen')
        page.click('#twins')
        page.click('#vd-night')
        page.click('[data-view="2"]')
        link = page.evaluate('qa.walkLink()')
        page.goto(link)
        page.wait_for_function('!!window.qa')
        expect('qa.walkLink()', link)
        expect('qa.state()', [3, 2, True, True])
        page.set_viewport_size(dict(width=375, height=700))
        expect("document.querySelector('#pad').getBoundingClientRect().width>0", True)
        expect('document.documentElement.scrollWidth', 375)
        page.click('#vd-settings')
        expect("document.querySelector('aside').getBoundingClientRect().width", 375)
        page.click('#vd-close')
        for query, state in [('', [1, 0, False, False]), ('?kitchen&double&studio', [3, 2, True, False]), ('?street', [3, 0, False, False])]:
            page.goto(base + query)
            page.wait_for_function('!!window.qa')
            expect('qa.state()', state)
        assert not errors, errors
    finally:
        print('Errors', errors, flush=True)
        browser.close()
        server.shutdown()
