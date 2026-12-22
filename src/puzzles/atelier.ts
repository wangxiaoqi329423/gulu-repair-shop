import {audio} from '../audio'
import {item} from '../ui'
import type {Step} from '../chapter'
import {leaves, holes, directions, wheels, turn, buckles, marks, fault, type Fault} from '../atelier'
import './atelier.css'

type Context={
  root:HTMLElement
  v:number[]
  locked:()=>boolean
  update:(v:number[])=>void
}
type Wait=(ms:number)=>Promise<boolean>
type Panel={
  reset:()=>void
  play:(bad:Fault|null,wait:Wait)=>Promise<void>
}
const relic=(n:number)=>`<span class="relic relic-${n}" aria-hidden="true"></span>`
const buttons=(root:HTMLElement,selector:string)=>Array.from(root.querySelectorAll<HTMLButtonElement>(selector))
const states=['at-hit','at-ok','at-bad','at-over']

// A drag commits only on release. Taps, keyboard presses and screen readers all use click.
function draggable(keys:HTMLButtonElement[],locked:()=>boolean,tap:(i:number)=>void,drop:(from:number,to:number)=>void){
  let start:{x:number;y:number;id:number}|null=null,dragging=false
  const clear=()=>{
    start=null
    keys.forEach(k=>k.classList.remove('at-over','at-grab'))
  }
  function target(e:PointerEvent){
    const candidates=keys.map(k=>k.getBoundingClientRect())
    return candidates.findIndex(r=>e.clientX>=r.left-2&&e.clientX<=r.right+2&&e.clientY>=r.top-3&&e.clientY<=r.bottom+3)
  }
  keys.forEach((key,i)=>{
    key.onpointerdown=e=>{
      if(locked()||!e.isPrimary||e.button!==0)return
      dragging=false
      start={x:e.clientX,y:e.clientY,id:e.pointerId}
      key.setPointerCapture(e.pointerId)
    }
    key.onpointermove=e=>{
      if(!start||start.id!==e.pointerId||locked())return
      if(!dragging&&Math.hypot(start.x-e.clientX,start.y-e.clientY)<8)return
      dragging=true
      const over=target(e)
      keys.forEach((k,j)=>k.classList.toggle('at-over',j===over))
      key.classList.add('at-grab')
    }
    key.onpointerup=e=>{
      if(start?.id!==e.pointerId)return
      const to=target(e)
      clear()
      if(dragging&&!locked()&&to>=0)drop(i,to)
    }
    key.onlostpointercapture=key.onpointercancel=clear
    key.onclick=e=>{
      if(!locked()&&(!dragging||!e.detail))tap(i)
    }
  })
}

const symbols=[
  '<circle cx="12" cy="12" r="8.5"/>',
  '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  '<path d="m12 3 9 17H3z"/>',
  '<rect x="4" y="4" width="16" height="16" rx="3"/>',
]
function hole(n:number){
  return `<svg class="at-hole at-hole-${n}" viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" stroke-width="2">${symbols[n]}</svg>`
}

function binding({root,v,update,locked}:Context):Panel{
  const images=[item('gear'),'<span class="treat treat-0"></span>','<span class="treat treat-7"></span>',relic(0)]
  root.innerHTML=`<div class="at-edges"><span>${hole(0)}起针</span><b>${relic(3)}原样册</b><span>收针${hole(3)}</span></div>
    <div class="at-leaves">${leaves.map(()=>'<button type="button" class="at-leaf"></button>').join('')}</div>`
  const rows=buttons(root,'.at-leaf')
  let selected=-1
  function reset(){
    rows.forEach((row,i)=>{
      const p=leaves[v[i]]
      row.classList.remove(...states)
      row.setAttribute('aria-pressed',String(i===selected))
      row.setAttribute('aria-label',`第${i+1}页，${p.name}，${p.note}，左${holes[p.left]}孔，右${holes[p.right]}孔`)
      row.innerHTML=`${hole(p.left)}<span class="at-memo">${images[v[i]]}${p.note}</span>${hole(p.right)}`
    })
  }
  function swap(i:number,j:number){
    selected=-1
    if(i!==j){
      const copy=[...v]
      copy[i]=v[j]
      copy[j]=v[i]
      update(copy)
    }
    reset()
  }
  draggable(rows,locked,i=>{
    if(selected<0){selected=i;audio.fx('tap');reset()}
    else swap(selected,i)
  },swap)
  return {reset,async play(bad,wait){
    selected=-1
    reset()
    await scan(rows,bad,wait,'paper')
  }}
}

function gearing({root,v,update,locked}:Context):Panel{
  root.innerHTML=`<div class="at-assistant">${relic(8)}<span role="status"></span></div>
    <div class="at-train">${wheels.map(name=>`
      <button class="at-wheel" type="button">
        <span class="at-cog">${item('gear')}<i></i></span>
        <strong>${name}轮 <span></span></strong>
      </button>`).join('')}</div>
    <div class="at-direction">${relic(1)}<span>点到的顺转</span><span>相邻的逆转</span></div>`
  const rows=buttons(root,'.at-wheel')
  const msg=root.querySelector<HTMLElement>('[role=status]')!
  const turns=[...v]
  function reset(){
    rows.forEach((row,i)=>{
      row.classList.remove(...states)
      row.classList.toggle('at-ready',v[i]===0)
      row.setAttribute('aria-label',`${wheels[i]}轮，当前朝${directions[v[i]]}，点按顺时针转一格`)
      row.querySelector<HTMLElement>('.at-cog')!.style.transform=`rotate(${turns[i]*90}deg)`
      row.querySelector('strong span')!.textContent=directions[v[i]]
    })
    const ready=v.filter(n=>!n).length
    msg.textContent=['三根针都要朝上哦！','一根对上金钉了！','还差一根就好啦！','好耶，三针归位！'][ready]
  }
  rows.forEach((row,i)=>row.onclick=()=>{
    if(locked())return
    const next=turn(v,i)
    for(let j=0;j<3;j++){
      if(next[j]!==v[j])turns[j]+=i===j?1:-1
    }
    update(next)
    reset()
  })
  return {reset,async play(bad,wait){
    reset()
    await scan(rows,bad,wait,'tick')
  }}
}

function impression(bits:number[]){
  return `<span class="at-print">${bits.map(b=>`<i data-stud="${b}">${b<0?'?':''}</i>`).join('')}</span>`
}
const describe=(bits:number[])=>bits.map(n=>n===-1?'问号':n?'凸':'平').join('')

function learning({root,v,locked,update}:Context):Panel{
  root.innerHTML=`<div class="at-list">
    <div class="at-comparison at-legend"><span></span><b>原样</b><b>实物</b><b>印章</b></div>
    ${buckles.map(b=>`<div class="at-comparison">
      <strong>${b.name}</strong>${impression(b.print)}${impression(b.actual)}
      <button type="button" class="at-mark"></button></div>`).join('')}
    </div>
    <div class="at-stamps">${item('stamp')}${impression([1])}凸点　${impression([0])}平面　问号待辨</div>`
  const keys=buttons(root,'.at-mark')
  function reset(){
    keys.forEach((key,i)=>{
      const b=buckles[i]
      key.classList.remove(...states)
      key.dataset.mark=String(v[i])
      key.textContent=marks[v[i]]
      key.setAttribute('aria-label',`${b.name}，原样${describe(b.print)}，实物${describe(b.actual)}，${marks[v[i]]}，点按换章`)
    })
  }
  keys.forEach((key,i)=>key.onclick=()=>{
    if(locked())return
    update(v.map((n,j)=>i===j?n%3+1:n))
    reset()
  })
  return {reset,async play(bad,wait){
    reset()
    await scan(keys,bad,wait,'stamp')
  }}
}

const actions=['夹紧','拨页','松夹']
function clip({root,v,locked,update}:Context):Panel{
  root.innerHTML=`<div class="at-reader">
      ${relic(8)}
      <div class="at-book">
        <div class="at-left">填平裂缝</div>
        <div class="at-right"><b>先对照原样</b></div>
        <div class="at-paper"><b>…</b></div>
        ${relic(6)}
      </div>
    </div>
    <div class="at-bell" role="status"></div>
    ${actions.map((name,row)=>`<div class="at-rail" data-line="${row}">
      <b>${name}</b>
      <div>${[1,2,3,4,5,6].map(n=>`<button type="button" class="at-notch" aria-label="${name}第${n}拍">${n}</button>`).join('')}</div>
    </div>`).join('')}`
  const rows=Array.from(root.querySelectorAll<HTMLElement>('.at-rail'))
  const msg=root.querySelector<HTMLElement>('.at-bell')!
  function reset(){
    root.dataset.phase='ready'
    msg.textContent='第 6 拍　响铃松夹'
    rows.forEach((row,i)=>{
      row.classList.remove(...states)
      buttons(row,'button').forEach((key,j)=>{
        key.setAttribute('aria-pressed',String(v[i]===j+1))
        key.classList.remove('at-now','at-over')
        key.classList.toggle('at-span',i===1&&j===v[i])
      })
    })
  }
  rows.forEach((row,i)=>{
    const set=(j:number)=>{
      update(v.map((n,k)=>k===i?j+1:n))
      reset()
    }
    draggable(buttons(row,'button'),locked,set,(_,j)=>set(j))
  })
  return {reset,async play(bad,wait){
    reset()
    const [grip,flip,release]=v
    for(let beat=1;beat<=6;beat++){
      rows.forEach(row=>buttons(row,'button').forEach((key,j)=>key.classList.toggle('at-now',j===beat-1)))
      if(bad?.beat===beat){
        msg.textContent=`第 ${beat} 拍　卡住了`
        rows[bad.index].classList.add('at-bad')
        await wait(260)
        return
      }
      const phase=beat>=release?'open':beat>flip?'land':beat===flip?'flip':beat>=grip?'grip':'ready'
      root.dataset.phase=phase
      const note={ready:'就位',grip:beat===grip?'夹紧':'静等',flip:'拨页',land:'落页',open:'响铃松夹'}
      msg.textContent=`第 ${beat} 拍　${note[phase]}`
      audio.fx(phase==='open'?'ding':phase==='flip'?'paper':'tick')
      if(!await wait(phase==='open'?800:330))return
    }
  }}
}

async function scan(rows:HTMLElement[],bad:Fault|null,wait:Wait,sound:'paper'|'tick'|'stamp'){
  for(const [i,row] of rows.entries()){
    row.classList.add('at-hit')
    audio.fx(sound)
    if(!await wait(210))return
    row.classList.remove('at-hit')
    row.classList.add(i===bad?.index?'at-bad':'at-ok')
    if(!await wait(140)||i===bad?.index)return
  }
}

export function mountAtelier(host:HTMLElement,step:number,initial:number[],onChange:(v:number[])=>void){
  const root=document.createElement('div')
  root.className='atelier atelier-'+step
  let destroyed=false,stop:(()=>void)|undefined
  const locked=()=>destroyed||!!stop
  const v=[...initial]
  const panel=[binding,gearing,learning,clip][step]({
    root,v,locked,
    update(next){
      if(locked())return
      v.splice(0,v.length,...next)
      onChange([...v])
    }
  })
  host.replaceChildren(root)
  panel.reset()
  async function play(signal:AbortSignal){
    if(locked()||signal.aborted)return
    const reduced=document.body.classList.contains('low')||window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let aborted=false,cancelWait:(()=>void)|undefined
    const halt=()=>{aborted=true;cancelWait?.()}
    stop=halt
    signal.addEventListener('abort',halt,{once:true})
    const keys=buttons(root,'button')
    keys.forEach(key=>key.disabled=true)
    try{
      await panel.play(fault(step as Step,v),ms=>new Promise(resolve=>{
        if(aborted){resolve(false);return}
        const delay=reduced?Math.min(ms,ms===800?560:145):ms
        const timer=window.setTimeout(()=>resolve(!aborted),delay)
        cancelWait=()=>{window.clearTimeout(timer);resolve(false)}
      }))
    }finally{
      signal.removeEventListener('abort',halt)
      stop=undefined
      if(!destroyed){
        if(aborted)panel.reset()
        keys.forEach(key=>key.disabled=false)
      }
    }
  }
  return {play,destroy(){destroyed=true;stop?.();root.remove()}}
}
