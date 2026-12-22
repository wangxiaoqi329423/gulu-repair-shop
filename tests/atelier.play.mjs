import assert from 'node:assert/strict'

export async function playAtelier({page,go,shot,touch,press,test,wrong,gestures,center,swipe}){
  await shot('50-atelier')
  await go('repair')
  await wrong(/第2页.*方孔/)
  if(gestures){
    const leaf=i=>center(page.locator('.at-leaf').nth(i))
    for(const i of [0,1])await swipe([await leaf(i),await leaf(i+2)])
  }else await press('.at-leaf',0,2,1,3)
  assert.match(await page.locator('.at-leaf').first().innerText(),/齿缝/)
  await shot('51-binding')
  await test(true)
  await go('next')

  await go('repair')
  await wrong(/左轮.*右/)
  await press('.at-wheel',0,1,1,2,2,2)
  assert.equal(await page.locator('.at-wheel.at-ready').count(),3)
  await shot('52-transmission')
  await test(true)
  await go('next')

  await go('repair')
  await press('.at-mark',0,1,1,2,3)
  await wrong(/丙.*第2格.*第4格/)
  await press('.at-mark',2,2)
  assert.deepEqual(await page.locator('.at-mark').allTextContents(),['保留','修复','先问','保留'])
  await shot('53-learning')
  await test(true)
  await go('next')

  await go('repair')
  const set=async(row,beat)=>touch(page.locator('.at-rail').nth(row).locator('.at-notch').nth(beat-1))
  await set(1,3)
  await wrong(/铃还没响/)
  if(gestures){
    for(const [row,beat] of [[0,2],[1,4],[2,6]]){
      const rail=page.locator('.at-rail').nth(row)
      await swipe([await center(rail.locator('[aria-pressed=true]')),await center(rail.locator('.at-notch').nth(beat-1))])
    }
  }else{
    await set(0,2)
    await set(1,4)
    await set(2,6)
  }
  assert.deepEqual(await page.locator('.at-notch[aria-pressed=true]').allTextContents(),['2','4','6'])
  await shot('54-clip')
  await test(true)
  await go('next')
  await page.locator('#overlay.finale').waitFor()
}
