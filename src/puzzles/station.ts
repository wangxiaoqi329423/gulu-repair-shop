import { audio } from '../audio'
import { routeIssue } from '../commissions.ts'
import './station.css'

type NodeListOfButtons = HTMLButtonElement[]
type Pause = (millis: number) => Promise<boolean>
type Device = { play: (wait: Pause) => Promise<void>; reset: () => void }
type Context = {
  root: HTMLElement
  values: number[]
  locked: () => boolean
  update: (v: number[]) => void
}
const goods = ['空罐', '水', '花', '蜂蜜']
const stops = ['水塔', '花圃', '蜂屋']
const symbols = ['星', '圆', '花', '心']
const actionNames = ['放行', '补轨', '停靠']
const icon = (index: number) => `<span class="treat treat-${index}" aria-hidden="true"></span>`
const buttons = (root: HTMLElement, selector: string): NodeListOfButtons =>
  Array.from(root.querySelectorAll<HTMLButtonElement>(selector))

function cargoIcon(index: number) {
  if (index) return icon(index + 3)
  return `<svg class="station-jar" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M14 10h20v6c7 3 6 9 6 17q0 10-9 10H17q-9 0-9-10c0-8-1-14 6-17z"
      fill="#9fcfc4" stroke="#845a39" stroke-width="2.1"/>
    <rect x="11" y="18" width="26" height="22" rx="7" fill="#edfff5"/>
    <rect x="13" y="19" width="23" height="19" rx="6" fill="#fde5b8"/>
    <path d="M16 22q-2 .5-2 5m1 4v.1" stroke="white" stroke-linecap="round" stroke-width="3"/>
    <rect x="11" y="5" width="26" height="9" rx="4" fill="#d38432" stroke="#894523" stroke-width="2"/>
    <path d="M15 8h16" stroke="#ffda86" stroke-linecap="round" stroke-width="3"/>
  </svg>`
}

function cargo({root, values:v, locked, update}: Context): Device {
  root.innerHTML = `<div class="station-cargo-bar">
    <span class="station-crate"></span><span class="station-runner">${icon(7)}</span>
    <span>终点收<b>蜂蜜</b></span></div>
    <div class="station-stops">${[2,0,1].map(i => `
      <button type="button" data-stop="${i}" class="station-stop">
        <b>${stops[i]}</b>${cargoIcon(i+1)}<span>收${goods[i]}</span><span>换${goods[i+1]}</span><em></em>
      </button>`).join('')}</div>
    <div class="station-msg" role="status"></div>`
  const cards = buttons(root, '.station-stop')
  const message = root.querySelector<HTMLElement>('.station-msg')!
  const crate = root.querySelector<HTMLElement>('.station-crate')!
  const tray = (count:number) => { crate.innerHTML = `${cargoIcon(count)}车上有<b>${goods[count]}</b>` }
  function reset() {
    tray(v.length)
    message.textContent = v.length ? '点盖过章的小站可退回这一步' : '点站牌换货，车厢只能装一件'
    cards.forEach(card => {
      const n = Number(card.dataset.stop)
      const index = v.indexOf(n)
      card.classList.remove('station-focus','station-wrong')
      card.classList.toggle('station-traded',index>=0)
      card.querySelector('em')!.textContent = index<0 ? '' : String(index+1)
      card.setAttribute('aria-label',stops[n]+(index<0 ? '，收'+goods[n]+'换'+goods[n+1] : '，撤回第'+(index+1)+'步'))
    })
  }
  for (const card of cards) card.onclick = () => {
    if (locked()) return
    reset()
    const id = Number(card.dataset.stop)
    const index = v.indexOf(id)
    if (index>=0) update(v.slice(0,index))
    else if (id===v.length) update([...v,id])
    else {
      audio.fx('error')
      card.classList.add('station-wrong')
      message.textContent = `车上有${goods[v.length]}，${stops[id]}要收${goods[id]}`
      return
    }
    reset()
  }
  reset()
  return {reset,async play(wait) {
    reset()
    tray(0)
    message.textContent='从空罐开始验货'
    if (!(await wait(250)))return
    for (const [i,station] of v.entries()) {
      const card = cards.find(c=>Number(c.dataset.stop)===station)!
      message.textContent = `${stops[station]}收${goods[station]}，换${goods[station+1]}`
      card.classList.add(i===station?'station-focus':'station-wrong')
      if (i!==station) return
      tray(i+1)
      audio.fx('stamp')
      if (!(await wait(420))) return
      card.classList.remove('station-focus')
    }
    message.textContent=v.length===3?'蜂蜜已装车':'还缺 '+(3-v.length)+' 枚站章'
  }}
}

// The nine marker centers sit at 50, 150 and 250 in the same 300-unit square as the rails.
const coords = (cell:number) => [cell%3*100+50,Math.floor(cell/3)*100+50]
const coordLabel = (cell:number) => 'ABC'[cell%3]+(1+Math.floor(cell/3))
function track({root,values:v,locked,update}:Context):Device {
  const labels = ['起点','','水塔','','花圃','','蜂屋','','终点']
  const images = [7,0,4,0,5,0,6,0,0]
  root.innerHTML = `<div class="station-route-bar"><span>水塔</span>→<span>花圃</span>→<span>蜂屋</span><b></b></div>
    <div class="station-map">
      <svg class="station-rails" viewBox="0 0 300 300" aria-hidden="true" fill="none" stroke-linejoin="round">
        <path stroke="#37643d" stroke-width="21" opacity=".44" transform="translate(0 3)"/>
        <path stroke="#78442e" stroke-width="25" stroke-dasharray="5 7"/>
        <path stroke="#432924" stroke-width="17"/>
        <path stroke="#ffeabe" stroke-width="15"/>
        <path stroke="#985332" stroke-width="8"/>
      </svg>
      <svg class="station-loop" viewBox="0 0 300 300" aria-hidden="true" fill="none">
        <path stroke="#752d1b" stroke-width="16" d="M250 250 Q294 276 294 229 V38 Q294 7 260 7 H75 Q50 7 50 50"/>
        <path stroke="#ffb846" stroke-width="11" stroke-dasharray="6 4" d="M250 250 Q294 276 294 229 V38 Q294 7 260 7 H75 Q50 7 50 50"/>
      </svg>
      ${labels.map((text,i)=>`<button type="button" class="station-cell" data-cell="${i}" aria-label="${coordLabel(i)+' '+(text||'普通站')}">
        <span class="station-token${text?' station-named':''}">${icon(images[i])}${text?`<b>${text}</b>`:''}</span><em></em></button>`).join('')}
      <div class="station-train" hidden>${icon(7)}</div>
    </div>
    <div class="station-msg" role="status"></div>`
  const map = root.querySelector<HTMLElement>('.station-map')!
  // The return bend belongs to the repair arm. Only redraw the player's rails.
  const paths = map.querySelectorAll('.station-rails path')
  const cells = buttons(root,'.station-cell')
  const tally = root.querySelector('b')!
  const message = root.querySelector<HTMLElement>('.station-msg')!
  const train = root.querySelector<HTMLElement>('.station-train')!
  let brush:{id:number;x:number;y:number;last:number}|undefined
  function reset() {
    train.hidden=true
    train.classList.remove('station-stopped')
    train.removeAttribute('style')
    map.classList.remove('station-moving','station-looping')
    const tail=v[v.length-1]
    const d='M0 50 L'+v.map(n=>coords(n).join(' ')).join(' L')+(tail===8?' L250 300':'')
    paths.forEach(path=>path.setAttribute('d',d))
    cells.forEach((cell,i)=>{
      const index=v.indexOf(i)
      cell.classList.toggle('station-visited',index>=0)
      cell.classList.toggle('station-tail',tail===i)
      cell.classList.remove('station-wrong','station-delivered')
      cell.querySelector('em')!.textContent=index<0?'':String(index+1)
    })
    tally.textContent=v.length+' / 9'
    message.textContent = v.length===1?'点相邻站，或从起点一笔连线':'沿原路退回一格可收回轨道'
  }
  function extend(cell:number) {
    if (locked() || v[v.length-1]===cell) return
    const [x,y]=coords(cell), [oldX,oldY]=coords(v[v.length-1])
    if (v[v.length-2]===cell) update(v.slice(0,-1))
    else if (v.includes(cell)) { message.textContent='每站只去一次，沿原路可退回';return }
    else if (Math.abs(x-oldX)+Math.abs(y-oldY)!==100) { message.textContent='只能上下左右接到相邻站';return }
    else if (v[v.length-1]===8) { message.textContent='已到终点，退回一格再铺吧';return }
    else update([...v,cell])
    reset()
  }
  cells.forEach((cell,index)=>{
    cell.onclick=e=>{if(!e.detail)extend(index)}
    cell.onpointerdown=e=>{
      if(locked() || brush || !e.isPrimary || e.button!==0)return
      const rect=map.getBoundingClientRect()
      brush={id:e.pointerId,x:3*(e.clientX-rect.left)/rect.width,y:3*(e.clientY-rect.top)/rect.height,last:index}
      cell.setPointerCapture(e.pointerId)
      extend(index)
    }
    cell.onpointermove=e=>{
      if(!brush||brush.id!==e.pointerId||locked())return
      const rect=map.getBoundingClientRect()
      const x=3*(e.clientX-rect.left)/rect.width,y=3*(e.clientY-rect.top)/rect.height
      const dx=x-brush.x,dy=y-brush.y
      // A fast straight stroke can skip a station. Resample without guessing a diagonal turn.
      const count=Math.min(40,Math.ceil(Math.hypot(dx,dy)*6))
      for(let i=1;i<=count;i++){
        const px=brush.x+dx*i/count,py=brush.y+dy*i/count
        if (px<0||px>=3||py<0||py>=3)continue
        const next=Math.floor(px)+3*Math.floor(py)
        if(next===brush.last||Math.hypot(px%1-.5,py%1-.5)>.44)continue
        brush.last=next
        extend(next)
      }
      brush.x=x
      brush.y=y
    }
    cell.onlostpointercapture=e=>{if(brush?.id===e.pointerId)brush=undefined}
  })
  reset()
  return {reset,async play(wait) {
    brush=undefined
    reset()
    const error=routeIssue(v)
    map.classList.add('station-moving')
    train.hidden=false
    for(let index=0;index<v.length;index++){
      const n=v[index]
      const [x,y]=coords(n)
      if(index&&n<v[index-1]) train.classList.add('station-reverse')
      else train.classList.remove('station-reverse')
      train.style.left=x/3+'%'
      train.style.top=y/3+'%'
      if(!(await wait(196)))return
      audio.fx('roll')
      message.textContent='第 '+(index+1)+' 篮 · '+(labels[n]||'普通站')
      if(index===error?.index){
        cells[n].classList.add('station-wrong')
        if(!(await wait(210)))return
        message.textContent='试车停在第 '+(index+1)+' 站 · '+(labels[n]||'普通站')
        train.classList.add('station-stopped')
        return
      }
      cells[n].classList.add('station-delivered')
      if(!(await wait(68)))return
    }
    message.textContent='九篮全部送到！'
    if(!(await wait(300)))return
    map.classList.add('station-looping')
    audio.fx('gear')
    message.textContent='咔哒！补轨手接上了回程弯…'
    if(!(await wait(360)))return
    train.classList.add('station-reverse')
    for(const [x,y] of [[94,80],[94,8],[17,8],[17,17]]){
      train.style.left=x+'%'
      train.style.top=y+'%'
      if(!(await wait(202)))return
      audio.fx('roll')
    }
  }}
}

function stamp(i:number) {
  const shapes=[
    '<path d="M16 2q1-1 2 2l3 6 8 1q3 0 1 3l-6 6 1 8q0 3-2 2l-7-4-7 4q-2 1-2-2l1-8-6-6q-2-3 1-3l8-1 3-6q1-2 2-2z"/>',
    '<circle cx="16" cy="16" r="13"/>',
    '<path d="M16 6C20-4 32 5 25 12C36 13 31 28 22 23C25 34 7 34 10 23C1 28-4 13 7 12C0 5 12-4 16 6Z"/><circle cx="16" cy="16" r="4.5" fill="#ffdb74"/>',
    '<path d="M16 29C-8 15 4-4 16 8C28-4 40 15 16 29Z"/>',
  ]
  return `<svg class="station-glyph" viewBox="0 0 32 32" fill="${['#eba028','#298d92','#669439','#e5524b'][i]}" aria-hidden="true">${shapes[i]}</svg>`
}

function seals({root, values:v, locked, update}: Context):Device {
  const half=(second:boolean)=>`<span class="station-ticket">${(second?[-1,-1,3,2]:[0,1,-1,-1]).map(i=>
    i<0?'<span class="station-smear">?</span>':stamp(i)).join('')}</span>`
  root.innerHTML = `<div class="station-tickets">
      <div class="station-scrap" aria-label="甲票，上排星、圆"><span>甲票</span>${half(false)}</div>
      <button type="button" class="station-flip station-scrap"><span>乙票<b>转向</b></span>${half(true)}</button>
    </div>
    <div class="station-press">
      <div><b>软泥模面</b><div class="station-blocks">
        ${Array.from({length:4},(_,i)=>`<button class="station-die" type="button" data-die="${i}"></button>`).join('')}
      </div></div>
      <div class="station-hinge"><span></span></div>
      <div><b>翻印结果</b><div class="station-sheet">${'<span></span>'.repeat(4)}</div></div>
      <div class="station-fold"></div>
    </div>`
  const flip=root.querySelector<HTMLButtonElement>('.station-flip')!
  const dies=buttons(root,'.station-die')
  const printed=Array.from(root.querySelectorAll<HTMLElement>('.station-sheet>span'))
  const fold=root.querySelector<HTMLElement>('.station-fold')!
  let selected=-1
  function reset() {
    flip.classList.remove('station-wrong')
    flip.classList.toggle('station-inverted',!v[4])
    flip.setAttribute('aria-label',v[4]?'旋转乙票，缺口朝上，下排心、花':'旋转乙票，缺口朝下，上排花、倒心')
    fold.classList.remove('station-pressing')
    dies.forEach((die,i)=>{
      die.innerHTML=stamp(v[i])
      die.setAttribute('aria-label',['左上','右上','左下','右下'][i]+'，'+symbols[v[i]])
      die.setAttribute('aria-pressed',String(selected===i))
    })
    printed.forEach(p=>{p.classList.remove('station-wrong');p.innerHTML='·'})
  }
  flip.onclick=()=>{
    if(locked())return
    selected=-1
    update([...v.slice(0,4),1-v[4]])
    reset()
  }
  dies.forEach((die,i)=>die.onclick=()=>{
    if(locked())return
    if(selected===-1){selected=i;audio.fx('tap')}
    else{
      const result=[...v]
      if(selected!==i){
        result[selected]=v[i]
        result[i]=v[selected]
        update(result)
      }
      selected=-1
    }
    reset()
  })
  reset()
  return {reset,async play(wait){
    selected=-1
    reset()
    if(!v[4]){
      flip.classList.add('station-wrong')
      await wait(400)
      return
    }
    fold.innerHTML=v.slice(0,4).map(stamp).join('')
    fold.classList.add('station-pressing')
    if(!(await wait(500)))return
    audio.fx('stamp')
    const result=[v[1],v[0],v[3],v[2]]
    result.forEach((n,i)=>{printed[i].innerHTML=stamp(n)})
    const bad=[0,1,3,2].findIndex((n,i)=>result[i]!==n)
    if(bad>=0)printed[bad].classList.add('station-wrong')
    if(!(await wait(560)))return
    fold.classList.remove('station-pressing')
  }}
}

const examples=[
  {name:'普通站', flags:[1,0], goal:0},
  {name:'断轨处', flags:[0,0], goal:1},
  {name:'正常终点', flags:[0,1], goal:2},
  {name:'回程弯终点', flags:[1,1], goal:2},
]

function logic({root,values:v,locked,update}:Context):Device {
  root.innerHTML=`<div class="station-examples">
    ${examples.map(e=>`<div class="station-case"><b>${e.name}</b><span>${e.flags[1]?'有':'无'}章 · ${e.flags[0]?'有':'无'}轨</span><strong>${actionNames[e.goal]}</strong></div>`).join('')}
    </div>
    <div class="station-flow">
      ${[0,1,2].map(i=>`${i<2?'<button type="button" class="station-question"></button>':'<span class="station-else">两问都无</span>'}
        <span class="station-arrow">${i<2?'有':'无'}</span>
        <button type="button" class="station-action" data-action-slot="${i}"></button>`).join('')}
    </div>`
  const snapshots=Array.from(root.querySelectorAll<HTMLElement>('.station-case'))
  const questions=buttons(root,'.station-question')
  const actions=buttons(root,'.station-action')
  let selected=-1
  function reset(){
    snapshots.forEach(el=>el.classList.remove('station-focus','station-wrong','station-ok'))
    questions.forEach((q,i)=>{
      q.classList.remove('station-focus')
      q.innerHTML=`<em>${i+1}</em>${i===v[0]?'有轨吗':'有章吗'}`
      q.setAttribute('aria-label',`第${i+1}问，${i===v[0]?'有轨吗':'有章吗'}，点按交换问题`)
    })
    actions.forEach((a,i)=>{
      a.classList.remove('station-focus','station-wrong')
      a.textContent=actionNames[v[i+1]]
      a.dataset.kind=String(v[i+1])
      a.setAttribute('aria-pressed',String(selected===i))
    })
  }
  for(const q of questions) q.onclick=()=>{
    if(locked())return
    selected=-1
    update([1-v[0],...v.slice(1)])
    reset()
  }
  actions.forEach((a,i)=>a.onclick=()=>{
    if(locked())return
    if(selected<0){selected=i;audio.fx('tap')}
    else{
      if(selected!==i){
        const result=[...v]
        result[i+1]=v[selected+1]
        result[selected+1]=v[i+1]
        update(result)
      }
      selected=-1
    }
    reset()
  })
  reset()
  return {reset,async play(wait) {
    selected=-1
    reset()
    for(const [i,s] of examples.entries()){
      snapshots[i].classList.add('station-focus')
      questions[0].classList.add('station-focus')
      audio.fx('tick')
      if(!(await wait(215)))return
      const route=s.flags[v[0]] ? 0 : s.flags[1-v[0]] ? 1 : 2
      if(route){
        questions[1].classList.add('station-focus')
        if(!(await wait(175)))return
      }
      const wrong=v[route+1]!==s.goal
      actions[route].classList.add(wrong?'station-wrong':'station-focus')
      snapshots[i].classList.remove('station-focus')
      snapshots[i].classList.add(wrong?'station-wrong':'station-ok')
      if(!(await wait(306))||wrong)return
      actions[route].classList.remove('station-focus')
      questions.forEach(q=>q.classList.remove('station-focus'))
    }
  }}
}

export function mountStation(host:HTMLElement,step:number,initial:number[],onChange:(v:number[])=>void) {
  const values=[...initial]
  const root=document.createElement('div')
  root.className='station-panel station-panel-'+step
  let disposed=false
  let cancel:(()=>void)|undefined
  const locked=()=>disposed||!!cancel
  const device=[cargo,track,seals,logic][step]({
    root,values,locked,
    update(v){
      if(locked())return
      values.splice(0,values.length,...v)
      onChange([...v])
    }
  })
  host.replaceChildren(root)
  async function play(signal:AbortSignal) {
    if(locked()||signal.aborted)return
    const reduced=document.body.classList.contains('low')||window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const controls=buttons(root,'button')
    controls.forEach(b=>b.disabled=true)
    let stopped=false
    let stopWait:(()=>void)|undefined
    const interrupt=()=>{
      stopped=true
      stopWait?.()
    }
    signal.addEventListener('abort',interrupt,{once:true})
    cancel=interrupt
    try{
      await device.play(ms=>new Promise(resolve=>{
        if(stopped){resolve(false);return}
        const timer=window.setTimeout(()=>resolve(!stopped),reduced?Math.min(ms,132):ms)
        stopWait=()=>{window.clearTimeout(timer);resolve(false)}
      }))
    }finally{
      cancel=undefined
      signal.removeEventListener('abort',interrupt)
      if(!disposed){
        if(stopped)device.reset()
        controls.forEach(b=>b.disabled=false)
      }
    }
  }
  return {play,destroy(){disposed=true;cancel?.();root.remove()}}
}
