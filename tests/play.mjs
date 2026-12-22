import {chromium} from 'playwright'
import {playFactory} from './factory.play.mjs'
import {playLibrary} from './library.play.mjs'
import {playAtelier} from './atelier.play.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='qa-output'
mkdirSync(out,{recursive:true})
const target=process.env.GAME_URL||'http://127.0.0.1:5173'
const browser=await chromium.launch({executablePath:process.env.GAME_CHROME||undefined})
const sizes=process.argv.slice(2)
async function round(size) {
  const [width,height]=size.split('x').map(Number)
  const mobile=Math.min(width,height)<600
  const continuous=process.env.GAME_CONTINUOUS==='1'
  let solved=0
  const gestures=process.env.TEST_GESTURES==='1'
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'zh-CN'})
  const session=mobile&&gestures?await page.context().newCDPSession(page):null
  page.setDefaultTimeout(9500)
  const errors=[]
  page.on('response',res=>{
    const type=res.headers()['content-type'] || ''
    // A conditional reload may return 304 with no Content-Type; the browser reuses the decoded image.
    if(res.status()>=400 || (res.ok()&&res.url().includes('.webp')&&!type.startsWith('image/'))){
      const issue=[res.status(),res.url().slice(0,120),type]
      console.error('Unexpected resource',issue)
      errors.push(issue)
    }
  })
  page.on('pageerror',e=>{console.error('exception',e);errors.push(e)})
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
  const shot=async name=>{
    await page.waitForTimeout(450)
    await page.screenshot({path:out+'/'+size+'-'+name+'.png',timeout:6000})
    const bounds=await page.locator('#work, #overlay').evaluateAll(nodes=>nodes.map(el=>el.scrollHeight-el.clientHeight))
    const origin=await page.locator('#game').evaluate(el=>[el.scrollLeft,el.scrollTop])
    if(name==='24-breakfast'||name==='55-finale'){
      const coverage=await page.locator('#overlay').evaluate(el=>el.clientHeight/innerHeight)
      assert.ok(coverage>.97,'The story overlay has been cropped')
    }
    assert.deepEqual(origin,[0,0])
    if(bounds.some(n=>n>1)) console.log(size,name,'scroll',bounds)
  }
  const touch=async el=>mobile?el.tap():el.click()
  const center=async el=>{
    const rect=await el.boundingBox()
    return {x:rect.x+rect.width/2,y:rect.y+rect.height/2}
  }
  async function swipe(steps){
    const first=steps[0]
    if(session){
      for(let i=0;i<steps.length;i++){
        await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[steps[i]]})
      }
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      // CDP acknowledges touchEnd before Chromium has finished dispatching its compatibility events.
      await page.waitForTimeout(240)
      return
    }
    await page.mouse.move(first.x,first.y)
    await page.mouse.down()
    for(const p of steps.slice(1))await page.mouse.move(p.x,p.y,{steps:3})
    await page.mouse.up()
  }
  const go=async action=>{
    const sel='[data-act="'+action+'"]'
    const container=await page.locator('#overlay').isVisible()?'#overlay':await page.locator('#work').isVisible()?'#work':'#game'
    // The object and its caption share one action. Exercise the visible caption, not a covered pixel of the object.
    const target=container==='#game'&&action==='repair'?'.priority'+sel:sel
    await touch(page.locator(container+' '+target).first())
    if(['mail','glass','master'].includes(action))await page.locator('#overlay.'+action).waitFor()
  }
  const test=async win=>{
    await go('test')
    // Distinguish a dropped input from an unsuccessful trial or a hung animation.
    await page.locator('#work.running, #overlay.success, .feedback.wrong').first().waitFor({timeout:2000})
    if(win){
      await page.locator('#overlay.success').waitFor()
      const progress=await page.evaluate(()=>{
        const record=['01','02'].map(key=>JSON.parse(localStorage.getItem('gulu:clock:'+key))).filter(Boolean)
          .sort((a,b)=>b.serial-a.serial)[0]
        return [record.act,record.pending,record.finished,record.version]
      })
      assert.deepEqual(progress,[Math.floor(solved/4),solved%4,solved%4===3,3])
      solved++
    }
    else await page.locator('.feedback.wrong').waitFor()
  }
  const wrong=async expected=>{
    await test(false)
    assert.match(await page.locator('.feedback.wrong').innerText(),expected)
  }
  const press=async (selector,...indices)=>{
    const keys=page.locator(selector)
    for(const i of indices)await touch(keys.nth(i))
  }
  const resume=async ()=>{
    if(continuous)return
    await page.reload()
    await page.locator('#stage.lit').waitFor({timeout:18000})
    await go('start')
    await page.locator('.device').waitFor()
  }
  try{
    await page.goto(target)
    assert.match(await page.title(),/六章主线/)
    await page.locator('#stage.lit').waitFor({timeout:18000})
    await shot('01-shop')
    await go('settings');await go('music');await go('motion');await go('motion');await go('close')
    await go('journal');await shot('01b-journal');await go('close')
    await go('start')
    await shot('02-mail')
    await go('enter')
    await shot('03-intro')
    await go('close')
    await shot('04-scene')
    await go('repair')
    await go('print-now')
    await shot('05-teeth')
    if(!continuous){
      await go('test')
      await go('pause')
      await go('close')
    }
    await test(false)
    assert.match(await page.locator('.feedback').innerText(),/顶住/)
    await go('hint')
    await go('more')
    await go('more')
    await go('close')
    const tooth=i=>touch(page.locator('.teeth-hit').nth(i))
    await tooth(0)
    await go('undo')
    await tooth(0)
    if(!continuous){
      await go('pause')
      await go('home')
      await resume()
    }
    await tooth(2)
    await test(true)
    await shot('06-reward')
    await go('next')
    await go('repair')
    await go('mail');await go('close')
    await go('master');await go('close')
    await go('glass');await go('close')
    await shot('07-time')
    if(gestures){
      const c=await center(page.locator('.time-face'))
      await swipe(Array.from({length:15},(_,i)=>({x:c.x+78*Math.cos(i*Math.PI/12),y:c.y+78*Math.sin(i*Math.PI/12)})))
      assert.equal(await page.locator('.time-face').getAttribute('aria-valuenow'),'7')
    }else for(let i=0;i<7;i++)await touch(page.locator('.time-key').last())
    await test(true)
    await go('next')
    await go('repair')
    await go('mud')
    await go('stamp')
    await shot('08-mold')
    await go('cast')
    await go('repair')
    await shot('09-gears')
    const gear=i=>touch(page.locator('.gear-hit[data-gear-position="'+i+'"]'))
    await gear(1)
    await test(false)
    if(gestures)await swipe([await center(page.locator('.gear-hit').nth(1)),await center(page.locator('.gear-hit').nth(2))])
    else await gear(2)
    await test(true)
    await go('next')
    await go('repair')
    await shot('10-beats')
    const keys=page.locator('.beats-grid button')
    if(gestures){
      await swipe([await center(keys.nth(0)),await center(keys.nth(3))])
      await swipe([await center(keys.nth(6)),await center(keys.nth(7))])
    }else for(const i of [0,1,2,3,6,7])await touch(keys.nth(i))
    await test(true)
    await go('next')
    await shot('11-complete')
    if(continuous)await go('advance')
    else{
      await go('home')
      await page.reload()
      await go('start')
    }
    await page.locator('#overlay.letter').waitFor()
    await go('enter');await go('close')
    await shot('12-bakery')

    await go('repair')
    await press('.bakery-probe',0,1)
    await press('.bakery-part',0)
    await wrong(/选择叉.*刻线/)
    await shot('13-diagnosis')
    await press('.bakery-part',1)
    await test(true);await go('next')

    await go('repair')
    await page.locator('#overlay.box').waitFor()
    await go('take-box')
    await press('.bakery-mold',0,2)
    await wrong(/第5孔/)
    assert.equal(await page.locator('.bakery-extra').textContent(),'5')
    await shot('14-molds')
    await press('.bakery-mold',2,1)
    await test(true);await go('next')

    await go('repair')
    await press('.bakery-press',0)
    await wrong(/第1孔.*还差1格/)
    await resume()
    await page.locator('.bakery-press').first().waitFor()
    assert.deepEqual(await page.locator('.bakery-press b').allTextContents(),['0','3','3'])
    await press('.bakery-press',0)
    assert.match(await page.locator('.bakery-status').innerText(),/不到两格/)
    await press('.bakery-press',2)
    await shot('15-columns')
    await test(true);await go('next')

    await go('repair')
    await wrong(/贝果.*甜筒/)
    assert.equal(await page.locator('.bakery-error').count(),2)
    const orders=page.locator('.bakery-order')
    if(gestures){
      await orders.first().scrollIntoViewIfNeeded()
      // Dragging inserts a ticket, tapping two tickets swaps them.
      for(const [from,to] of [[0,3],[1,0]]){
        await swipe([await center(orders.nth(from)),await center(orders.nth(to))])
      }
    }else await press('.bakery-order',0,2,2,3)
    await shot('16-orders')
    await test(true);await go('next')
    await page.locator('#overlay.receipt').waitFor()
    await shot('17-bakery-receipt')
    await go('advance')
    await page.locator('#overlay.letter').waitFor()
    await go('enter');await go('close')
    await shot('18-station')

    await go('repair')
    const stop=i=>touch(page.locator('[data-stop="'+i+'"]'))
    await stop(2)
    assert.match(await page.locator('.station-msg').innerText(),/空罐.*蜂屋/)
    await stop(0)
    await wrong(/装着水/)
    await resume()
    assert.equal(await page.locator('.station-crate b').innerText(),'水')
    await stop(1);await stop(2)
    await shot('19-cargo')
    await test(true);await go('next')

    await go('repair')
    const cell=i=>page.locator('[data-cell="'+i+'"]')
    await touch(cell(3));await touch(cell(6))
    await wrong(/蜂屋.*空罐/)
    await touch(cell(3));await touch(cell(0))
    assert.equal(await page.locator('.station-visited').count(),1)
    const route=[0,1,2,5,4,3,6,7,8]
    if(gestures){
      await page.locator('.station-map').scrollIntoViewIfNeeded()
      await swipe(await Promise.all(route.map(i=>center(cell(i)))))
    }else for(const i of route.slice(1))await touch(cell(i))
    assert.equal(await page.locator('.station-visited').count(),9)
    await shot('20-track')
    await test(true);await go('next')

    await go('repair')
    await page.locator('#overlay.tickets').waitFor()
    await shot('21-tickets')
    await go('take-tickets')
    await wrong(/乙票.*朝下/)
    await touch(page.locator('.station-flip'))
    await press('.station-die',0,3,1,3,2,3)
    await shot('22-dies')
    await test(true);await go('next')

    await go('repair')
    await wrong(/回程弯终点.*停靠/)
    await press('.station-question',0)
    await press('.station-action',0,1)
    await shot('23-logic')
    await test(true);await go('next')
    await page.locator('#overlay.feast').waitFor()
    await shot('24-breakfast')
    await go('receipt')
    await page.locator('#overlay.receipt').waitFor()
    await shot('25-receipt')
    const context={page,go,shot,touch,press,test,wrong,gestures,center,swipe}
    const remaining=[playFactory,playLibrary,playAtelier]
    for(const [i,play] of remaining.entries()){
      await go('advance')
      await page.locator('#overlay.letter').waitFor()
      assert.ok((await page.locator('#overlay').innerText()).includes(['玩具工厂','图书馆','旧修理铺'][i]))
      await go('enter')
      await page.locator('#stage.lit').waitFor()
      await shot((29+i*10)+'-intro')
      await go('close')
      await go('clue')
      await go(['panda','owl','robot'][i]);await go('close');await go('close')
      await go('bag');await go('look-4');await go('close');await go('close')
      await play(context)
      assert.equal(await page.locator('#saveAlert').textContent(),'')
    }
    await shot('55-finale')
    assert.equal(solved,24)
    await go('receipt')
    await shot('56-receipt')
    await go('home')
    await page.reload()
    await go('journal')
    await shot('57-shelf')
    assert.match(await page.locator('#overlay').innerText(),/24 \/ 24/)
    for(let i=0;i<6;i++){
      await go('past-'+i)
      assert.match(await page.locator('#overlay').innerText(),/委托完成/)
      if(i===2||i===5){
        await go(i===2?'memory-feast':'memory-ending')
        await page.locator('.ending img').waitFor()
        await go('close')
      }
      await go('close')
    }
    await go('close')
    await go('start')
    await page.locator('#overlay.finale').waitFor()
    await go('receipt')
    await page.locator('#overlay.receipt').waitFor()
    await go('restart')
    assert.match(await page.locator('#overlay').innerText(),/六章的解谜进度/)
    await go('confirm-restart')
    await page.getByRole('button',{name:'拆开来信'}).waitFor()
    await page.evaluate(async()=>{
      for(const name of ['items','mobile','hero','tallClock','clock','treats','station','bakery','tallBakery','tallStation','feast','factory','tallFactory','library','tallLibrary','atelier','tallAtelier','relics','homecoming']){
        const image=new Image()
        image.src=window.guluArt?.[name] ?? new URL('./art/'+name+'.webp',document.baseURI).href
        await image.decode()
        if(!image.naturalWidth)throw Error('Image unavailable: '+name)
      }
    })
    assert.equal(errors.length,0)
    assert.equal(await page.locator('#saveAlert').textContent(),'')
    console.log('PASS',size,solved+'/24',continuous?'continuous':'resume',gestures?'drag':'tap')
  }catch(err){
    console.error('FAIL',size,err.message,(await page.locator('body').innerText()).slice(0,420))
    await shot('error')
    process.exitCode=1
  }finally{await page.close()}
}
try { await Promise.all((sizes.length?sizes:['390x844','1366x768']).map(round)) }finally{await browser.close()}
