// Exercise built files below a non-root URL without a live server or a player's browser profile.
import {chromium} from 'playwright'
import {mkdirSync, readdirSync, readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {fresh} from '../src/save.ts'
import {initial} from '../src/commissions.ts'

const root='https://game.invalid/preview/repair/'
const paths=new Set(readdirSync('dist',{recursive:true}).map(p=>p.replaceAll('\\','/')))
const browser=await chromium.launch({executablePath:process.env.GAME_CHROME||undefined})
const mobile={width:360,height:780}
const page=await browser.newPage({viewport:mobile,hasTouch:true,isMobile:true,locale:'zh-CN'})
page.setDefaultTimeout(7000)
mkdirSync('qa-output',{recursive:true})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
let fail=true,bytes=0
const files=[]
await page.route('**/*',route=>{
  const url=route.request().url()
  const path=url.startsWith(root)?url.slice(root.length):''
  if(!path||!paths.has(path)){errors.push(url);return route.abort()}
  if(path==='art/tallClock.webp'&&fail){fail=false;return route.abort()}
  const data=readFileSync('dist/'+path)
  files.push(path)
  bytes+=path.endsWith('.webp')?data.length:gzipSync(data).length
  return route.fulfill({path:'dist/'+path})
})
const live=()=>page.locator('#stage.lit').waitFor()
const tap=selector=>page.locator(selector).first().tap()
const close=()=>tap('#overlay [data-act="close"]')
const go=async name=>{
  const layer=await page.locator('#overlay').isVisible()?'#overlay':await page.locator('#work').isVisible()?'#work':'#game'
  await tap(layer+' [data-act="'+name+'"]')
}
const photo=async name=>{
  await page.waitForTimeout(300)
  await page.screenshot({path:'qa-output/extra-'+name+'.png'})
}
const saved=()=>page.evaluate(()=>['01','02'].map(i=>JSON.parse(localStorage.getItem('gulu:clock:'+i))).filter(Boolean).sort((a,b)=>b.serial-a.serial)[0])
async function restore(state){
  await page.evaluate(data=>{
    localStorage.clear()
    localStorage.setItem('gulu:clock:01',JSON.stringify(data))
  },state)
  await page.reload()
  await live()
}
try{
  await page.goto(root+'index.html')
  await live()
  await page.waitForTimeout(350)
  console.log('Startup files',files,'estimate with gzip',bytes,'bytes')
  assert.ok(bytes<=2_000_000)
  assert.ok(!files.some(f=>/art\/.*(bakery|station|feast|clock|factory|library|atelier|relics|homecoming)/i.test(f)))
  await go('post');await go('start');await go('enter')
  await tap('#loadRetry')
  await live()
  await close()
  await go('mark')
  assert.ok(await page.locator('body.marking').count())
  await go('bag');await go('mail');await close();await close()
  await go('clue');await go('glass');await close();await go('master');await close();await close()
  assert.ok((await saved()).seen.glass&&(await saved()).seen.hamster)
  await tap('#hud .task');await go('print-now')
  await tap('.teeth-hit');await go('reset');await go('confirm-reset')
  assert.deepEqual((await saved()).board,initial(0,0))

  const old={...fresh(),serial:28,version:1,started:true,printed:true,cast:true,step:3,finished:true,
    board:[1,1,1,1,0,0,1,1,0,0],pending:3}
  delete old.act;delete old.resume;delete old.seen.box;delete old.seen.tickets
  await restore(old)
  await tap('#hud .launch')
  await go('next');await go('advance');await go('enter')
  await live()
  await photo('baker')
  await close()
  assert.equal((await saved()).act,1)
  await go('box');await go('take-box')
  await go('baker');await close();await go('clue');await go('orders');await close();await close()
  await page.reload()
  await go('start')
  assert.equal((await saved()).seen.box,true)
  await tap('#spots .priority')
  await go('hint');await go('more');await go('more');await close()
  await page.setViewportSize({width:780,height:360})
  await live()
  await go('test');await go('pause');await go('close')
  await go('exit');await go('pause');await go('home')
  assert.equal((await saved()).hints[0],3)
  await page.setViewportSize(mobile)
  await restore({...fresh(),started:true,act:2,step:1,board:[0,1,2,5,4,3,6,7,8]})
  await go('start');await live()
  await go('chief');await photo('chief');await close()
  await go('tickets');await go('take-tickets')
  assert.equal((await saved()).seen.tickets,true)
  await tap('#spots .priority');await go('test')
  await page.locator('.station-looping').waitFor()
  assert.notEqual(await page.locator('.station-loop path').first().getAttribute('d'),
    await page.locator('.station-rails path').first().getAttribute('d'))
  await page.waitForTimeout(330)
  await photo('return')
  await page.locator('#overlay.success').waitFor()
  await page.reload()
  await go('start');await go('next');await tap('#spots .priority')
  await page.locator('.station-flip').waitFor()
  assert.equal((await saved()).step,2)
  // Use an archive from the previous three-chapter release. No new progress is injected after entering the factory.
  const third={...fresh(),version:2,act:2,started:true,step:3,board:[1,2,0,1],finished:true,serial:38}
  delete third.resume
  await restore(third)
  await tap('#hud .launch')
  assert.match(await page.locator('#overlay').innerText(),/玩具工厂/)
  await go('enter')
  const resume=async key=>{
    await page.reload()
    await live()
    await tap('#hud .launch')
    await page.locator(key).first().waitFor()
    assert.equal(await page.locator('#saveAlert').textContent(),'')
  }
  await resume('#overlay.intro')
  await close()
  assert.equal((await saved()).act,3)
  await tap('#spots .priority')
  await tap('.factory-dial')
  await resume('.factory-dial')
  assert.deepEqual((await saved()).board,[1,0,0])
  await go('exit')
  await go('pause');await go('home')
  await go('start')
  await live()
  await page.locator('#spots .priority').waitFor()
  assert.equal(await page.locator('#work').isVisible(),false)
  await go('mark')
  await photo('factory-spots')
  assert.equal((await saved()).version,3)
  for(const [act,board] of [[2,[1,2,0,1]],[3,[0,1,2,0,2,1]],[4,[1,0,3,2]],[5,[2,4,6]]]){
    await restore({...fresh(),started:true,act,step:3,board,finished:true,pending:3})
    await tap('#hud .launch')
    await go('next')
    if(act===2||act===5){
      await resume(act===2?'#overlay.feast':'#overlay.finale')
      await go('receipt')
    }
    await resume('#overlay.receipt')
    if(act<5){
      await go('advance');await go('enter');await close()
      assert.equal((await saved()).act,act+1)
      assert.deepEqual((await saved()).board,initial(act+1,0))
    }else{
      await go('restart');await go('close');await go('home')
      await resume('#overlay.finale')
      assert.equal((await saved()).finished,true)
    }
  }
  assert.equal(await page.locator('#saveAlert').textContent(),'')
  assert.deepEqual(errors,[])
  console.log('PASS nested path, failed art retry, evidence, reset, v1 and v2 migrations, early pickup, hints, rotate, pause, desk, intro, receipt, feast, finale and reward restore')
}finally{await browser.close()}
