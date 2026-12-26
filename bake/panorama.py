"""Check the visible kitchen panorama in software-only Chromium. No screenshots on disk."""
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import os
from pathlib import Path
import threading

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright


def frame(page):
    page.wait_for_function('document.querySelector("#panoMessage")?.hidden')
    page.wait_for_timeout(300)
    # Capture the composited viewport, not canvas pixels. Exclude captions and controls.
    shot = Image.open(BytesIO(page.screenshot())).convert('RGB')
    w, h = shot.size
    return shot.crop((0, round(.22*h), w, round(.73*h)))


def check_coverage(image, name, view):
    # A missing left face used to leave most of the sink view blank.
    w, h = image.size
    for x in (0, .21, .42, .63, .84):
        for y in (0, .5):
            tile = image.crop((round(w*x), round(h*y), round(w*(x+.16)), round(h*(y+.5))))
            variation = max(ImageStat.Stat(tile).stddev)
            fill = max(tile.getcolors(tile.width*tile.height))[0] / (tile.width*tile.height)
            threshold = 15 if view == 1 and x == 0 else 1
            assert variation > threshold and fill < .70, (name, view, x, y, variation, fill)


def difference(a, b):
    return max(ImageStat.Stat(ImageChops.difference(a, b)).mean)


def check(browser, url, mobile):
    name = 'mobile' if mobile else 'desktop'
    w, h = (390, 844) if mobile else (1120, 714)
    page = browser.new_page(viewport=dict(width=w, height=h), is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    if mobile:
        cdp = page.context.new_cdp_session(page)
    page.goto(url)
    page.wait_for_selector('canvas#panoCube')
    views = []
    for i in range(4):
        button = page.locator(f'[data-pano="{i}"]')
        button.tap() if mobile else button.click()
        original = frame(page)
        assert button.get_attribute('aria-pressed') == 'true'
        check_coverage(original, name, i)
        assert all(difference(original, prev) > 5 for prev in views), (name, i, 'duplicate')
        views.append(original)
        if mobile:
            for event, points in [('touchStart', [(140, 400)]), ('touchMove', [(270, 460)]), ('touchEnd', [])]:
                cdp.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=[dict(x=x, y=y) for x, y in points]))
        else:
            page.mouse.move(w//2, h//2)
            page.mouse.down()
            page.mouse.move(w//2 + 140, h//2 + 60, steps=4)
            page.mouse.up()
        assert difference(original, frame(page)) > 3, (name, i, 'drag')
        page.click('#panoReset')
        assert difference(original, frame(page)) < 2, (name, i, 'reset')
        print(name, i, 'OK', flush=True)
    page.click('#panoIn')
    assert difference(views[-1], frame(page)) > 2, (name, 'zoom')
    for query, i in [('sink', 1), ('evening', 3)]:
        page.goto(url + '&' + query)
        assert difference(views[i], frame(page)) < 2, (name, query)
    assert not errors, errors
    page.close()


root = Path(__file__).resolve().parent.parent
handler = functools.partial(SimpleHTTPRequestHandler, directory=root)
with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'), args=['--disable-webgl', '--disable-gpu'])
    try:
        for mobile in (False, True):
            check(browser, f'http://127.0.0.1:{server.server_port}/?visit', mobile)
    finally:
        browser.close()
        server.shutdown()
