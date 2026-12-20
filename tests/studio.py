"""Check navigation, calculations, drawing, notebook and responsive layout."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
shots=root/'.local-check'
shots.mkdir(exist_ok=True)
url=sys.argv[1] if len(sys.argv)>1 else (root/'index.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    p=browser.new_page(viewport=dict(width=1360,height=1050),reduced_motion="reduce")
    failures=[]
    p.on('pageerror',lambda e: failures.append(str(e)))
    p.set_default_timeout(7000)
    p.goto(url)
    def navigate(s):
        p.evaluate("h=>{history.replaceState(null,'','#'+h);render()}",s)
        assert not failures,failures
    def snap(name):
        p.screenshot(path=shots/(name+'.png'))
    print('Errors at startup',failures,flush=True)
    snap('studio')
    assert p.locator('.studioGrid a').count()==8
    for i in range(8):
        p.locator('#later').click()
    for view in ['studio-uav','studio-humanoid-3-1','studio-uav-1-1','studio-warehouse-1-1']:
        navigate(view)
        snap(view)
    p.set_viewport_size(dict(width=390,height=850))
    for v in ['studio','studio-humanoid','studio-humanoid-1-1','studio-arm-3-2','studio-dictionary','studio-record']:
        navigate(v)
        snap('mob-'+v)
        assert p.evaluate('document.body.scrollWidth')<=390,v
    print('Layouts OK',flush=True)
    for track in ['uav','humanoid','arm','walker','sub','wing','warehouse']:
        for week in range(1,9):
            navigate('studio-'+track+'-'+str(week)+'-1')
            assert p.evaluate('document.body.scrollWidth')<=390,(track,week)
            p.evaluate("""([id,w])=>{
                const unit=courses[id].units[w-1];
                if(unit.days.length!==7||unit.days.some(x=>!x)||unit.answers.length!==3||!unit.why)throw Error('missing content');
                for(let i=0;i<5;i++){
                  $('fault').selectedIndex=i;$('fault').onchange();$('inspect').click()
                  if($('decision').textContent.startsWith('Accepted')!==(i===0))throw Error('message');
                }
                const answers={lift:[500,5.66,30],height:[4,2,2.8],survey:[5,60,4],link:[3,3,2],wave:[90,60,4],
                 balance:[50,50,1],stride:[45,14,2],ik:[12,9,1],fk:[0,90,100],gait:[50,2,1],leg:[30,15,2],
                 buoy:[510,500,1020],depth:[4,1000,1],trim:[30,40,0],foil:[10,20,40],glide:[12,7,-2],cg:[57.5,80,10],
                 grid:[3,3,1],queue:[8,50,4],loc:[10,4,2]};
                $('startChallenge').click();$('testChallenge').click()
                if(!$('targetOut').textContent.startsWith('Try'))throw Error('baseline '+unit.kind)
                answers[unit.kind].forEach((v,i)=>{$('s'+i).value=v;$('s'+i).oninput()});
                $('testChallenge').click();
                if(!$('targetOut').textContent.startsWith('Target met'))throw Error('target '+unit.kind)
                $('restoreDefaults').click();
                const field=$('resultBox');
                for (const v of [-5000,deep[id][w-1][1]]){
                  field.value=v; $('mathCheck').requestSubmit();
                }
                if(!/Correct/.test($('mathStatus').textContent))throw new Error(id+w);
                document.querySelector('[data-opt="2"]').click();
                document.querySelector('[data-opt="0"]').click();
                if(!/Correct/.test($('quizStatus').textContent))throw new Error('quiz')
                $('scrub').value=500;$('scrub').oninput();
                $('capture').click();$('finished').click()
                if(!$('entry').value.includes('Model'))throw new Error('record')
                const art=setupArt('scene',350),row=courses[id].units[w-1],fields=models[row.kind].slice(2);
                if(!sourceCode[row.kind==='stride'?'leg':row.kind])throw new Error('source missing')
                for(let f of [0,.25,.5,.999,1]){
                  for(const args of [row.values,fields.map(x=>x[1]),fields.map(x=>x[2])]){
                    const r=drawMachine(art,row.kind,args,f,id)
                    if(!r||/undefined|NaN|Infinity/.test(r.join()))throw new Error(id+row.name+r)
                  }
                }
            }""",[track,week])
        print('Verified',track,flush=True)
    navigate('studio-record')
    with p.expect_download() as dl:p.locator('#saveBook').click()
    data=dl.value.path().read_bytes()
    assert len(json.loads(data)['book']['notes'])==56
    p.on('dialog',lambda dialog:dialog.accept())
    p.locator('#loadBook').set_input_files(dict(name='test.json',mimeType='application/json',buffer=data))
    p.wait_for_function("document.querySelector('#restoreStatus').textContent.includes('restored')")
    navigate('home')
    assert p.locator('#model').count()==1
    p.locator('a[href="#studio"]').first.click()
    p.wait_for_selector('#show')
    p.locator('a[href="#studio-uav"]').first.click()
    p.wait_for_selector('#resume')
    p.locator('#resume').click()
    p.wait_for_selector('#finished')
    p.locator('#play').click()
    p.wait_for_timeout(350)
    assert p.locator('#scrub').input_value()!='0'
    p.goto(url.split('#')[0].rsplit('/',1)[0]+'/sheets.html#uav')
    for track in ['uav','humanoid','arm','walker','sub','wing','warehouse','rover']:
        p.locator('#choose').select_option(track)
        p.wait_for_function("track=>location.hash==='#'+track",arg=track)
        p.evaluate("draw()")
        if track!='rover':
            too_wide=p.evaluate("""()=>Array.from(document.querySelectorAll('svg text')).filter(el=>el.getBBox().x+el.getBBox().width>204).map(el=>el.textContent)""")
            assert not too_wide,(track,too_wide)
        if track=='humanoid':snap('sheet')
    assert not failures,failures
    print('PASS: seven additional tracks, 56 weekly units, snapshots, backup and navigation.')
    browser.close()
