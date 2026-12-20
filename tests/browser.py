from playwright.sync_api import sync_playwright
import pathlib,sys,json,re
root=pathlib.Path(__file__).resolve().parents[1]
(root/'.local-check').mkdir(exist_ok=True)
url=sys.argv[1] if len(sys.argv)>1 else (root/'index.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1350,'height':1000},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(9000)
    page.goto(url.split("#")[0]+"#home")
    def route(where):
        page.evaluate("hash=>location.hash=hash",where)
        page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
    def shot(s):
        page.screenshot(path='.local-check/'+s+'.png')
        print(s,errors,flush=True)
    page.wait_for_selector('#model')
    shot('home')
    page.locator('#explode').click()
    assert page.locator('#explode').inner_text()=='Assemble'
    page.locator('#play').click()
    page.wait_for_timeout(350)
    page.locator('#play').click()
    route('code')
    page.locator('#finishLine').click()
    assert 'Hello from' in page.locator('#trace').inner_text()
    page.locator('#bytes').fill('a'*25)
    page.locator('#finishLine').click()
    assert 'Too long' in page.locator('#trace').inner_text()
    route('day-1')
    shot('day')
    page.set_viewport_size({'width':390,'height':845})
    route('home')
    shot('mobile')
    route('build-wire')
    shot('wire')
    for v in ['home','build','progress','control','references','terms','code']+['day-'+str(x) for x in range(1,57,7)]+['week-'+str(i+1) for i in range(8)]:
        route(v)
        width=page.evaluate('document.body.scrollWidth')
        assert width<=390,(v,width)
    page.set_viewport_size({'width':1350,'height':900})
    route('control');shot('control')
    page.locator('#regress').click()
    assert page.locator('#tests').inner_text().count('✓')==8
    page.locator('#dry').uncheck()
    page.locator('[data-word=forward]').click()
    page.wait_for_function("document.querySelector('#pose').textContent.includes('1 pulses')")
    page.locator('#open').check()
    page.locator('[data-word=left]').click()
    assert 'Blocked' in page.locator('#log').inner_text()
    route('build-parts')
    page.locator('[data-own="0"]').check()
    assert page.locator('#boardCost').inner_text()=='₹0'
    route('day-1')
    page.locator('#note').fill('test & <123>')
    for i in range(1,57):
        route('day-'+str(i))
        assert page.locator('#record').count()==1,i
        page.evaluate("""()=>{document.querySelector('[data-ans="1"]').click();document.querySelector('[data-ans="0"]').click();document.querySelector('#done').click()}""")
        assert page.locator('#badge').inner_text()==str(i)+'/56',i
        if (i-1)%7==0:
            page.locator('#number').fill(str([22,-3,5,65,299,180,2.5,1][(i-1)//7]))
            page.locator('#solve .primary').click()
            assert 'Correct' in page.locator('#verdict').inner_text()
            page.locator('#scrub').fill('500')
            page.locator('#play').click()
            page.wait_for_timeout(150)
            page.locator('#play').click()
            page.locator('.lab').screenshot(path='.local-check/lab'+str(i)+'.png')
    route('progress')
    with page.expect_download() as dl:page.locator('#export').click()
    f=dl.value.path()
    page.evaluate('localStorage.clear()')
    page.reload()
    page.on('dialog',lambda d:d.accept())
    page.locator('#import').set_input_files({'name':'test.json','mimeType':'application/json','buffer':f.read_bytes()})
    page.wait_for_function("document.querySelector('#badge').innerText==='56/56'")
    route('day-1')
    assert page.locator('#note').input_value()=='test & <123>'
    page.locator('[data-pair="15,15"]').click()
    assert '15 cm/s' in page.locator('#stats').inner_text()
    route('terms')
    page.locator('#query').fill('UART')
    assert page.locator('#entries details').count()>0
    html=(root/'Rover'/'Rover.ino').read_text(encoding='utf8').split('R"PAGE(')[1].split(')PAGE"')[0]
    phone=browser.new_page(viewport={'width':390,'height':820})
    phone.on('pageerror',lambda e:errors.append(str(e)))
    def mock(req):
        path=req.request.url.split('/')[-1]
        if not path:
            req.fulfill(content_type='text/html',body=html)
        elif path=='ticket':
            req.fulfill(body='demo')
        elif path=='say':
            assert req.request.headers['x-rover']=='step'
            assert 'ticket=demo' in req.request.post_data
            req.fulfill(body='Mock reply '+req.request.post_data)
        else:
            req.fulfill(status=404)
    phone.route('http://rover.test/**',mock)
    phone.goto('http://rover.test/')
    phone.locator('form input').fill('hello')
    phone.locator('form button').click()
    phone.wait_for_function("document.querySelector('output').textContent.includes('cmd=hello')")
    phone.locator('#pad button').first.click()
    phone.wait_for_function("document.querySelector('output').textContent.includes('cmd=forward')")
    assert phone.evaluate("document.body.scrollWidth")<=390
    phone.screenshot(path='.local-check/phone.png')
    print('verified 56 lessons',errors)
    assert not errors
    browser.close()
