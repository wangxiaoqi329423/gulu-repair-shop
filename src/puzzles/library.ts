import { audio } from '../audio'
import type { Step } from '../chapter.ts'
import { books, clocks, counts, crossings, issue, readers, rows, rubbings, statements, tabs, times } from '../library.ts'
import './library.css'

const relic = (i: number) => `<span class="relic relic-${i}" aria-hidden="true"></span>`
const notes = (list: string[][]) => `<div class="lib-notes">${list.map(([speaker,line]) =>
  `<div class="lib-note"><b>${speaker}</b><span>${line}</span></div>`).join('')}</div>`

function register() {
  return `${notes(clocks)}
    <div class="lib-timeboard">${readers.map((name,i) => `
      <div class="lib-mark lib-clock">
        <b>${name}</b>
        <button type="button" class="lib-prev" aria-label="${name}提前十分钟" data-n="${i}" data-delta="-1"></button>
        <strong></strong>
        <button type="button" class="lib-next" aria-label="${name}推迟十分钟" data-n="${i}" data-delta="1"></button>
      </div>`).join('')}
    </div>`
}

function shelves() {
  return `${notes(statements)}
    <div class="lib-shelf">${readers.map((name,i)=>`
      <button type="button" class="lib-mark lib-book" data-n="${i}">
        <span class="lib-card">${times[i+1]}<strong>${name}</strong>${i===2?relic(7):''}</span>
        <span class="lib-volume"></span><b></b>
      </button>`).join('')}
    </div>`
}

function clamp() {
  return `<div class="lib-proof">
    <div class="lib-original">
      <b>原图</b>
      <div>${counts.map((n,i)=>`<span class="lib-note">${rows[i]}排 ${n} 孔</span>`).join('')}</div>
    </div>
    ${rubbings.map((r,j)=>`<div class="lib-print">
      <b>拓片${j?'乙':'甲'}</b>
      <div>${r.map((n,i)=>`<span class="lib-spot" data-ink="${n}" aria-label="第${i+1}格${n?'有墨':'空白'}"></span>`).join('')}</div>
    </div>`).join('')}
    </div>
    <div class="lib-station">
      <div class="lib-brass">${relic(6)}木夹</div>
      <div class="lib-punch">
        ${Array.from({length:9},(_,i)=>`<button type="button" class="lib-mark lib-hole" data-n="${i}"
          aria-label="${rows[Math.floor(i/3)]}排${['左','中','右'][i%3]}格"></button>`).join('')}
      </div>
      <div class="lib-counts"><b></b><b></b><b></b></div>
    </div>`
}

// Paths are drawn back to front. Each complete edge with stitching continues
// across the lower strap, so crossings remain readable without using colour.
const paths = [
  'M-5 30 H30 C58 30 58 90 86 90 H124 C154 90 154 150 184 150 H216',
  'M-5 90 H30 C58 90 58 30 86 30 H216',
  'M-5 150 H61 C89 150 89 210 117 210 H216',
  'M-5 210 H61 C89 210 89 150 117 150 H124 C154 150 154 90 184 90 H216',
]
function binding() {
  return `<div class="lib-fold"><b>填平裂缝，</b><span aria-live="polite"></span></div>
    <div class="lib-binding">
      <svg class="lib-straps" viewBox="0 0 210 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
      ${[2,3,0,1].map(i=>`<g class="lib-strap lib-tint-${i}" data-ribbon="${i}">
        <path d="${paths[i]}" stroke="#581d17" stroke-opacity=".34" transform="translate(0,5)" stroke-width="38"/>
        <path d="${paths[i]}" stroke="#713d2d" stroke-width="37"/>
        <path d="${paths[i]}" stroke="var(--band-edge)" stroke-width="34"/>
        <path d="${paths[i]}" stroke="var(--band)" stroke-width="31" transform="translate(0,-1.5)"/>
        <path d="${paths[i]}" stroke="#ffffda" stroke-opacity=".63" stroke-width="2.5" transform="translate(0,-14)"/>
        <path d="${paths[i]}" stroke="#fff8d0" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 8"/>
      </g>`).join('')}</svg>
      <div class="lib-tabs">${tabs.map((name,i)=>{
        const above=crossings.find(([,lower])=>lower===i)
        const label=above ? '上面压着'+tabs[above[0]]+'带' : '没有被别的带子压住'
        return `<button type="button" class="lib-mark lib-tab lib-tint-${i}" data-n="${i}"
          data-description="${name}带，${label}">${relic([0,1,2,7][i])}<em></em></button>`
      }).join('')}</div>
    </div>`
}

export function mountLibrary(host: HTMLElement, step: number, initial: number[], onChange: (v:number[])=>void) {
  const root=document.createElement('div')
  root.className='lib-panel lib-panel-'+step
  root.innerHTML=[register,shelves,clamp,binding][step]()
  host.replaceChildren(root)
  const all=(sel:string)=>Array.from(root.querySelectorAll<HTMLElement>(sel))
  const keys=Array.from(root.querySelectorAll<HTMLButtonElement>('button'))
  const marks=all('.lib-mark')
  const clues=all('.lib-note')
  const straps=tabs.map((_,i)=>root.querySelector<SVGGElement>(`[data-ribbon="${i}"]`))
  let values=[...initial], selected=-1
  let disposed=false
  let stop:(()=>void)|undefined

  function render() {
    root.classList.remove('lib-open')
    if(step===3)root.querySelector('.lib-fold span')!.textContent=''
    clues.forEach(el=>el.classList.remove('lib-lit','lib-wrong'))
    all('.lib-spot').forEach(el=>el.classList.remove('lib-wrong'))
    marks.forEach((el,i)=>{
      el.classList.remove('lib-wrong','lib-good','lib-lit')
      if(step===0){
        el.querySelector('strong')!.textContent=times[values[i]]
        const [prev,next]=el.querySelectorAll('button')
        prev.disabled=values[i]===0
        next.disabled=values[i]===times.length-1
      }else if(step===1){
        el.setAttribute('aria-pressed',String(i===selected))
        el.setAttribute('aria-label',readers[i]+'，'+times[i+1]+'，'+books[values[i]])
        el.querySelector('.lib-volume')!.innerHTML=relic(values[i]+3)
        el.querySelector('b')!.textContent=books[values[i]]
      }else if(step===2){
        el.setAttribute('aria-pressed',String(!!values[i]))
      }else{
        const n=values.indexOf(i)
        straps[i]!.classList.remove('lib-pulled','lib-tug')
        el.setAttribute('aria-pressed',String(n>=0))
        el.setAttribute('aria-label',el.dataset.description+(n<0?'':'，第'+(n+1)+'步'))
        el.querySelector('em')!.textContent=n<0?'':String(n+1)
      }
    })
    if (step===2) all('.lib-counts b').forEach((label,i)=>{
      const n=values.slice(i*3,i*3+3).filter(Boolean).length
      label.textContent=n+' / '+counts[i]
      label.classList.toggle('lib-match',n===counts[i])
    })
  }

  for(const key of keys) key.onclick=()=>{
    if(disposed||stop)return
    const n=Number(key.dataset.n)
    let next=[...values]
    if(step===0){
      const time=next[n]+Number(key.dataset.delta)
      if(time<0||time>=times.length)return
      next[n]=time
    }else if(step===1){
      if(selected<0||selected===n){
        selected=selected===n?-1:n
        audio.fx('paper')
        render()
        return
      }
      next[selected]=values[n]
      next[n]=values[selected]
      selected=-1
    }else if(step===2){
      next[n]=1-next[n]
    }else{
      const at=values.indexOf(n)
      if(at<0)next.push(n)
      else next=values.slice(0,at)
    }
    values=next
    render()
    onChange([...values])
  }
  render()

  async function play(signal:AbortSignal) {
    if(disposed||stop||signal.aborted)return
    const fault=issue(step as Step,values)
    const reduced=document.body.classList.contains('low')||window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let halted=false
    let end:(()=>void)|undefined
    function pause(ms:number) {
      return new Promise<boolean>(resolve=>{
        if(halted){resolve(false);return}
        const timer=window.setTimeout(()=>resolve(!halted),reduced?Math.min(100,ms):ms)
        end=()=>{window.clearTimeout(timer);resolve(false)}
      })
    }
    stop=()=>{halted=true;end?.()}
    signal.addEventListener('abort',stop,{once:true})
    selected=-1
    render()
    const inactive=keys.map(b=>b.disabled)
    keys.forEach(b=>b.disabled=true)
    try{
      const length=step===3?values.length:3
      for(let i=0;i<length;i++){
        const focus=step===3?[values[i]]:step===2?[i*3,i*3+1,i*3+2]:[]
        clues[i]?.classList.add('lib-lit')
        focus.forEach(j=>marks[j].classList.add('lib-lit'))
        audio.fx('tick')
        if(!await pause(230))return
        clues[i]?.classList.remove('lib-lit')
        focus.forEach(j=>marks[j].classList.remove('lib-lit'))
        if(i===fault?.index){
          clues[i]?.classList.add('lib-wrong')
          fault.marks.forEach(j=>marks[j].classList.add('lib-wrong'))
          if(step===2 && fault.marks.length===1) {
            all('.lib-spot').forEach((el,j)=>el.classList.toggle('lib-wrong',j%9===fault.marks[0]))
          }
          if(step===3)straps[values[i]]!.classList.add('lib-tug')
          await pause(320)
          return
        }
        if(step===3){
          audio.fx('paper')
          straps[values[i]]!.classList.add('lib-pulled')
          marks[values[i]].classList.add('lib-good')
          if(!await pause(230))return
        }
      }
      if(!fault){
        audio.fx('stamp')
        if(step===3)root.querySelector('.lib-fold span')!.textContent='先对照原样'
        root.classList.add('lib-open')
        await pause(step===3?940:460)
      }else await pause(180)
    }finally{
      signal.removeEventListener('abort',stop)
      stop=undefined
      if(!disposed){
        keys.forEach((b,i)=>b.disabled=inactive[i])
        if(halted)render()
      }
    }
  }
  return {play,destroy(){disposed=true;stop?.();root.remove()}}
}
