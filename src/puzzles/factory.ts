import {axes, energy, goals, keys, moveBelts, runTape} from '../factory.ts'
import {audio} from '../audio'
import './factory.css'

type Context = {
  root: HTMLElement
  v: number[]
  update: (next:number[])=>void
}
type Wait = (time:number)=>Promise<boolean>
type Device = { refresh():void; run(wait:Wait):Promise<void> }
type Button = HTMLButtonElement
const relic = (n:number)=>`<span class="relic relic-${n}" aria-hidden="true"></span>`
const button = (name:string, body:string)=>`<button type="button" class="factory-key factory-${name}">${body}</button>`
const get = (el:HTMLElement, name:string)=>el.querySelector<HTMLElement>('.factory-'+name)!
const all = <T extends HTMLElement = HTMLElement>(el:HTMLElement, name:string)=>
  Array.from(el.querySelectorAll<T>('.factory-'+name))
const low = ()=>document.body.classList.contains('low')||window.matchMedia('(prefers-reduced-motion: reduce)').matches
const status = '<div class="factory-status" role="status"></div>'
const carton = '<span class="factory-carton" aria-hidden="true"><i></i></span>'

function wind({root,v,update}:Context):Device {
  root.innerHTML=`<div class="factory-bank">${axes.map((name,i)=>`
    <div class="factory-column">
      <b>${name}轴</b>
      <div class="factory-dots">${Array.from({length:6},(_,j)=>`<i class="${j===goals[i]-1?'factory-goal':''}"></i>`).join('')}</div>
      <div class="factory-readout"><b></b> / ${goals[i]}</div>
      ${button('dial','<span>'+relic(1)+'</span><b></b>')}
      <small>送${axes[(i+1)%3]} +1</small>
    </div>`).join('')}</div>${status}`
  const columns=all(root,'column')
  const dials=all<Button>(root,'dial')
  const text=get(root,'status')
  dials.forEach((dial,i)=>dial.onclick=()=>{
    update(v.map((n,j)=>i===j?(n+1)%3:n))
    text.textContent=axes[i]+(v[i]?'转到'+v[i]+'圈':'松回零圈')+'，'+axes[(i+1)%3]+'跟着变'
  })
  function refresh(){
    const levels=energy(v)
    columns.forEach((column,i)=>{
      column.classList.remove('factory-pass','factory-miss')
      get(column,'readout').querySelector('b')!.textContent=String(levels[i])
      column.querySelectorAll('.factory-dots i').forEach((lamp,j)=>lamp.classList.toggle('factory-on',j<levels[i]))
      const dial=dials[i]
      dial.querySelector('b')!.textContent=v[i]+' 圈'
      dial.style.setProperty('--turn',String(v[i]))
      dial.setAttribute('aria-label',`${axes[i]}轴已转${v[i]}圈，蓄力${levels[i]}格，目标${goals[i]}格。点按上发条`)
    })
    text.textContent='亮灯数 / 目标 · 点钥匙多转一圈'
  }
  return {refresh,async run(wait){
    const levels=energy(v)
    for(const [i,column] of columns.entries()){
      const match=levels[i]===goals[i]
      column.classList.add(match?'factory-pass':'factory-miss')
      text.textContent=axes[i]+'轴 · '+levels[i]+' 格'+(match?'，刚好':'，目标 '+goals[i]+' 格')
      audio.fx('tick')
      if(!await wait(match?350:530)||!match)return
    }
  }}
}

function belts({root,v,update}:Context):Device {
  root.innerHTML=`<div class="factory-conveyor">
    <div class="factory-stations">${[1,2,3,4,5].map(n=>`<b>${n}</b>`).join('')}</div>
    ${[relic(0),carton].map(art=>`
      <div class="factory-belt">
        <div class="factory-carriage">${art}</div>
        <div class="factory-tread">${'<i></i>'.repeat(5)}</div>
      </div>`).join('')}
    <div class="factory-aim"></div>
  </div>${status}
  <div class="factory-row">
    ${button('shift','<b>联动</b><small>上右 1 · 下左 1</small>')}
    ${button('shift','<b>快进</b><small>下带右移 2 格</small>')}
  </div>`
  const trays=all(root,'carriage')
  const text=get(root,'status')
  const target=get(root,'aim')
  // When a carrier crosses the seam, its twin appears at the opposite end of the belt.
  function slide(tray:HTMLElement, distance:number, wrap:number) {
    if(low()||!tray.animate)return
    function move(el:HTMLElement){
      const animation=el.animate([
        {transform:`translateX(${-distance*100}%)`},{transform:'none'},
      ],{duration:335,easing:'cubic-bezier(.2,.72,.35,1.12)'})
      if(el!==tray)animation.onfinish=()=>el.remove()
    }
    move(tray)
    if(wrap){
      const twin=tray.cloneNode(true) as HTMLElement
      twin.classList.add('factory-twin')
      twin.style.left=(parseFloat(tray.style.left)+wrap*20)+'%'
      tray.after(twin)
      move(twin)
    }
  }
  all<Button>(root,'shift').forEach((b,i)=>b.onclick=()=>{
    const before=[...v]
    update(moveBelts(v,i===0))
    const deltas=i===0?[1,-1]:[0,2]
    trays.forEach((tray,j)=>{
      if(deltas[j])slide(tray,deltas[j],before[j]+deltas[j]-v[j])
    })
  })
  function refresh(){
    all(root,'twin').forEach(el=>el.remove())
    trays.forEach((tray,i)=>{
      tray.getAnimations?.().forEach(a=>a.cancel())
      tray.style.left=v[i]*20+'%'
      tray.classList.remove('factory-bounce')
    })
    target.classList.remove('factory-pass','factory-miss')
    text.textContent=`小鸭在第 ${v[0]+1} 格 · 盒子在第 ${v[1]+1} 格`
  }
  return {refresh,async run(wait){
    for(const [i,tray] of trays.entries()){
      tray.classList.add('factory-bounce')
      const match=v[i]===2
      text.textContent=(i?'盒子':'小鸭')+(match?'到位！':'还没对准夹爪')
      if(!match)target.classList.add('factory-miss')
      if(match&&i)target.classList.add('factory-pass')
      if(!await wait(470)||!match)return
    }
  }}
}

function springs({root,v,update}:Context):Device {
  root.innerHTML=`<div class="factory-scale">
    <div class="factory-formula"><b></b><b></b></div>
    <div class="factory-beam">${relic(0)}<i></i><i></i><i></i></div>
    <div class="factory-hinge"></div>
    <div class="factory-sockets">${['左','右'].map(side=>`
      <button type="button" class="factory-socket"><span></span><b>${side}簧</b></button>`).join('')}</div>
  </div>${status}
  <div class="factory-row factory-drawer">${[1,2,3,4,5].map(n=>button('spring',relic(2)+'<b>'+n+'</b>')).join('')}</div>`
  const buttons=all<Button>(root,'spring')
  const sockets=all<Button>(root,'socket')
  const formula=root.querySelectorAll('.factory-formula b')
  const beam=get(root,'beam')
  const text=get(root,'status')
  function remove(i:number) {
    if(v[i])update(v.map((n,j)=>j===i?0:n))
  }
  sockets.forEach((s,i)=>s.onclick=()=>remove(i))
  buttons.forEach((b,i)=>b.onclick=()=>{
    const side=v.indexOf(i+1)
    if(side>=0){remove(side);return}
    const free=v.indexOf(0)
    if(free<0){text.textContent='两侧都装满了，点一根簧取下';return}
    update(v.map((n,j)=>j===free?i+1:n))
  })
  function refresh(){
    const lean=Math.max(-5,Math.min(5,2*v[0]-v[1]))
    beam.style.setProperty('--lean',lean*2.3+'deg')
    beam.classList.remove('factory-launch','factory-bounce')
    sockets.forEach((s,i)=>{
      const side=i?'右':'左'
      formula[i].textContent=side+' '+(v[i]||'？')+' × '+(2-i)+' = '+(v[i]?v[i]*(2-i):'？')
      s.querySelector('span')!.innerHTML=v[i]?relic(2):''
      s.querySelector('b')!.textContent=side+'簧 '+(v[i]||'—')
      s.setAttribute('aria-label',side+'簧'+(v[i]?v[i]+'，点按卸下':'未安装'))
      s.classList.remove('factory-miss')
    })
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(v.includes(i+1)))
      b.setAttribute('aria-label',`${i+1}号簧，力数${i+1}，${v.includes(i+1)?'取下':'安装'}`)
    })
    text.textContent=`总力 ${v[0]+v[1]} / 6 · `+(!v[0]?'选左簧':!v[1]?'选右簧':'点簧可卸下')
  }
  return {refresh,async run(wait){
    const free=v.indexOf(0)
    if(free>=0){sockets[free].classList.add('factory-miss');await wait(440);return}
    const sum=v[0]+v[1]
    beam.classList.add(sum>6?'factory-launch':'factory-bounce')
    text.textContent=sum===6?(v[0]*2===v[1]?'稳稳接住！':'总力刚好，托板却歪了'):sum>6?'哎呀，弹太高了！':'托不起来啦！'
    await wait(810)
  }}
}

function tape({root,v,update}:Context):Device {
  root.innerHTML=`<div class="factory-stage">
    <div class="factory-rack"></div><div class="factory-cart">${carton}</div>
    <div class="factory-pedestal"></div>
    <div class="factory-toy">${relic(0)}</div>
    <div class="factory-claw"><i></i><i></i><span></span></div>
    <div class="factory-tread">${'<i></i>'.repeat(5)}</div>
  </div>${status}
  <div class="factory-tape">${Array.from({length:6},(_,i)=>
    `<button type="button" class="factory-beat"><small>${i+1}</small><b></b></button>`).join('')}</div>
  <div class="factory-row">${keys.map((key,i)=>
    button('record',`<b>${key}</b><small>${['夹起 / 松开','换盒 / 送走','等一拍'][i]}</small>`)).join('')}</div>`
  const text=get(root,'status')
  const stage=get(root,'stage')
  const slots=all<Button>(root,'beat')
  slots.forEach((slot,i)=>slot.onclick=()=>{
    if(i<v.length)update(v.slice(0,i))
    else text.textContent='点下方按键，按顺序录入'
  })
  all<Button>(root,'record').forEach((b,i)=>b.onclick=()=>{
    if(v.length===6){text.textContent='纸带满了，点要重录的那一拍';return}
    update([...v,i])
  })
  function refresh(){
    stage.dataset.phase='start'
    slots.forEach((slot,i)=>{
      slot.classList.remove('factory-current','factory-miss')
      slot.classList.toggle('factory-next',i===v.length)
      slot.querySelector('b')!.textContent=i<v.length?['夹','走','停'][v[i]]:'·'
      slot.dataset.key=i<v.length?String(v[i]):''
      slot.setAttribute('aria-label',`第${i+1}拍，`+(i<v.length?keys[v[i]]+'，从这拍重录':'空'))
    })
    text.textContent=v.length===0?'点下方按键，录六拍':`已录 ${v.length} / 6 · 点纸带重录`
  }
  return {refresh,async run(wait){
    const {frames,error}=runTape(v)
    if(!await wait(220))return
    for(const [i,frame] of frames.entries()){
      slots[i].classList.add('factory-current')
      stage.dataset.phase=frame.phase
      text.textContent=frame.text
      audio.fx(v[i]===0?'press':v[i]===1?'gear':'tick')
      if(!await wait(525))return
      slots[i].classList.remove('factory-current')
    }
    if(error){
      slots[frames.length].classList.remove('factory-next')
      slots[frames.length].classList.add('factory-miss')
      text.textContent=v.length===frames.length?'纸带还没录完':'停在第 '+(frames.length+1)+' 拍'
      await wait(420)
    }
  }}
}

export function mountFactory(host:HTMLElement,step:number,initial:number[],onChange:(v:number[])=>void) {
  const root=document.createElement('div')
  root.className='factory-panel'
  const v=[...initial]
  let cancel:(()=>void)|undefined
  let disposed=false
  const device=[wind,belts,springs,tape][step]({root,v,update(next){
    if(cancel||disposed)return
    v.splice(0,v.length,...next)
    device.refresh()
    onChange([...v])
  }})
  device.refresh()
  host.replaceChildren(root)
  const controls=Array.from(root.querySelectorAll('button'))
  async function play(signal:AbortSignal){
    if(disposed||cancel||signal.aborted)return
    device.refresh()
    controls.forEach(b=>b.disabled=true)
    const reduced=low()
    let interrupted=false
    let wake:(()=>void)|undefined
    const stop=()=>{interrupted=true;wake?.()}
    cancel=stop
    const wait:Wait=ms=>new Promise(resolve=>{
      if(interrupted){resolve(false);return}
      const timer=window.setTimeout(()=>{wake=undefined;resolve(true)},reduced?Math.min(ms,145):ms)
      wake=()=>{clearTimeout(timer);resolve(false)}
    })
    signal.addEventListener('abort',stop,{once:true})
    try{
      await device.run(wait)
    }finally{
      signal.removeEventListener('abort',stop)
      cancel=undefined
      if(!disposed){
        if(interrupted)device.refresh()
        controls.forEach(b=>b.disabled=false)
      }
    }
  }
  return {play,destroy(){disposed=true;cancel?.();root.remove()}}
}
