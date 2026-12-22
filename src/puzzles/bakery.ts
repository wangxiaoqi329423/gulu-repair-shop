import { bakeryOrderIssue } from '../commissions.ts'
import './bakery.css'
import { audio } from '../audio'

const names = ['吐司', '贝果', '甜筒', '草莓球']
const molds = ['甲', '乙', '丙', '丁']
const blocked = [[2], [4, 5], [4], [5]]
const holes = [1, 2, 3, 4, 5, 6]
const rods = [1, 3, 6]
const stops = [1, 4, 1]
let serial = 0

const pastry = (n: number) => `<span aria-hidden="true" class="treat treat-${n}"></span>`
const key = (name: string, text: string) =>
  `<button type="button" class="bakery-key bakery-${name}">${text}</button>`

type Frame = [milliseconds: number, show: () => void]
type Instrument = { trial(): Frame[], clear(): void, dispose?(): void }
type Panel = {
  el: HTMLElement
  values: number[]
  notify: () => void
  say: (text: string) => void
}

// The fork and the glass-covered oven use the same cutaway in both experiments.
function cutaway(id: string) {
  const enamel = (name: string, a: string, b: string, c: string) =>
    `<linearGradient id="${id}${name}" x2="0" y2="1"><stop stop-color="${a}"/>
     <stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
  return `<div class="bakery-cutaway"><svg aria-hidden="true" viewBox="0 0 320 134">
    <defs>
      ${enamel('mint', '#b4ffce', '#51c3a1', '#198169')}
      ${enamel('gold', '#fff2ad', '#ffbb49', '#c56a21')}
      ${enamel('dark', '#381c20', '#692f24', '#9c4e30')}
      ${enamel('rim', '#ffedaa', '#db7f36', '#bd4c2a')}
      <g id="${id}spring">
        <path d="M0 0V38" stroke="#67371b" stroke-width="15"/>
        <path d="M0 0V38" stroke="#dfa34c" stroke-width="11"/>
        <path d="M-2 3V35" stroke="#ffe3a3" stroke-width="3"/>
        <rect x="-15" y="-4" width="30" height="13" rx="6" fill="#0f4a44"/>
        <rect x="-15" y="-6" width="30" height="12" rx="6" fill="url(#${id}mint)"/>
        <path d="M-9 -3H4" stroke="#e8ffcc" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g id="${id}ear" fill="#fff5b5" stroke="#b87026" stroke-width="1.2">
        <path d="M0 12V-8" stroke-width="3"/>
        <path d="M0 -5Q-8 -11 0 -15Q8 -11 0 -5Z"/>
        <path d="M0 -1Q-11 0 -12 -9Q-2 -10 0 -1M0 -1Q11 0 12 -9Q2 -10 0 -1M0 8Q-11 8 -12 -1Q-2 -2 0 8M0 8Q11 8 12 -1Q2 -2 0 8"/>
      </g>
    </defs>
    <rect x="2" y="4" width="316" height="128" rx="24" fill="url(#${id}dark)"/>
    <rect x="2" y="4" width="316" height="128" rx="24" fill="none" stroke="#ffd587" stroke-width="3"/>
    <path d="M17 74H179" fill="none" stroke="#fce8af" stroke-width="3" stroke-dasharray="4 4"/>
    <g class="bakery-fork">
      <path d="M44 -23V33Q44 41 51 41H142Q150 41 150 33V-23" stroke="#a54f27" stroke-width="18" fill="none"/>
      <path d="M44 -23V33Q44 41 51 41H142Q150 41 150 33V-23" stroke="#ffa849" stroke-width="13" fill="none"/>
      <path d="M41 0V30M147 0V30" stroke="#ffe3a0" stroke-linecap="round" stroke-width="3"/>
      <rect x="30" y="30" width="134" height="33" rx="10" fill="#91381d"/>
      <rect x="30" y="26" width="134" height="32" rx="10" fill="url(#${id}gold)"/>
      <path d="M42 31H70M125 31H150" stroke="#fff6cd" stroke-linecap="round" stroke-width="3"/>
      <use href="#${id}ear" x="97" y="44"/>
      <g class="bakery-back">
        <rect x="30" y="26" width="134" height="32" rx="10" fill="url(#${id}mint)"/>
        ${[51,97,143].map(x=>`<circle cx="${x}" cy="43" r="10" fill="#a0f4c9"/><circle cx="${x}" cy="41" r="10" fill="#1d7467"/>
          <ellipse cx="${x}" cy="44" rx="8" ry="6" fill="#44a685"/>`).join('')}
      </g>
    </g>
    <g class="bakery-rods">${[51,97,143].map(x=>`<use href="#${id}spring" x="${x}" y="88"/>`).join('')}</g>
    <g class="bakery-manual">
      <path d="M16 35H177" stroke="#99522c" stroke-width="9" stroke-linecap="round"/>
      <path d="M16 33H177" stroke="#ffe598" stroke-width="5" stroke-linecap="round"/>
      ${[51,97,143].map(x=>`<rect x="${x-5}" y="30" width="10" height="35" rx="4" fill="url(#${id}gold)"/>`).join('')}
    </g>
    <rect x="23" y="109" width="148" height="16" rx="8" fill="url(#${id}mint)" stroke="#1c6253" stroke-width="2"/>
    <path d="M37 114H158" stroke="#beefc9" stroke-width="2" stroke-linecap="round"/>
    <rect x="187" y="11" width="120" height="113" rx="24" fill="#64291d" stroke="#572619" stroke-width="3"/>
    <rect x="186" y="8" width="122" height="111" rx="24" fill="url(#${id}rim)"/>
    <rect x="195" y="17" width="104" height="93" rx="19" fill="#432020" stroke="#703520" stroke-width="3"/>
    <path d="M208 24Q201 24 201 32V49" stroke="#ffeaaa" opacity=".65" stroke-width="4" stroke-linecap="round" fill="none"/>
    <rect x="204" y="91" width="85" height="9" rx="4" fill="url(#${id}gold)"/>
  </svg><div class="bakery-output"></div></div>`
}

function diagnose({el,values,notify,say}:Panel): Instrument {
  const parts = ['选择叉','麦穗板','三杆炉']
  el.innerHTML = cutaway('loaf'+serial+'-')+
    `<div class="bakery-line">${key('probe','麦穗键')}${key('probe','手动试杆')}</div>
    <div class="bakery-status" aria-live="polite"></div>
    <div class="bakery-line">${parts.map(n=>key('part',n)).join('')}</div>`
  const probes = [...el.querySelectorAll<HTMLButtonElement>('.bakery-probe')]
  const pieces = [...el.querySelectorAll<HTMLButtonElement>('.bakery-part')]
  const oven = el.querySelector<HTMLElement>('.bakery-cutaway')!
  const shelf = oven.querySelector<HTMLElement>('.bakery-output')!
  const logs = ['叉送板到位，出甜筒','跳过压板手推，出吐司']
  function labels(){
    probes.forEach((b,i)=> {
      b.innerHTML=(i?'手动试杆':'麦穗键')+(values[i]?pastry(i?0:2):'')
      b.setAttribute('aria-label',(i?'手动试杆':'麦穗键')+(values[i]?'，'+logs[i]:''))
    })
    pieces.forEach((b,i)=>b.setAttribute('aria-pressed',String(values[2]===i+1)))
  }
  function demo(i:number) {
    // Release the mechanism first, including when repeating the same test.
    if(oven.dataset.mode===(i?'hand':'auto')){
      oven.dataset.mode='reset'
      void oven.offsetWidth
    }
    oven.dataset.mode=i?'hand':'auto'
    shelf.innerHTML=pastry(i?0:2)
    say(logs[i])
  }
  function clear(){
    if(values[1]||values[0])demo(values[1]?1:0)
    say(values[2]?'准备拆下'+parts[values[2]-1]:'先试两种做法，再选要拆的部件')
  }
  labels(); clear()
  probes.forEach((b,i)=>b.onclick=()=>{
    values[i]=1
    labels(); demo(i)
    notify()
  })
  pieces.forEach((b,i)=>b.onclick=()=>{
    values[2]=i+1
    labels()
    say('准备拆下'+parts[i])
    notify()
  })
  return {clear,trial(){
    const missing=values.slice(0,2).indexOf(0)
    if (missing!==-1) return [[600,()=>say('再试试'+(missing?'手动试杆':'麦穗键'))]]
    if(values[2]===1||values[2]===3)return [[850,()=>demo(values[2]===1?0:1)]]
    if(!values[2])return [[600,()=>say('点一下要拆的部件')]]
    return [[950,()=>{
      oven.dataset.mode='back'
      say('麦穗板背面的泥点都被抹平了！')
    }]]
  }}
}

function layer({el,values,notify,say}:Panel): Instrument {
  const mesh=(open:number[],big=false)=>`<span class="bakery-mesh">${holes.map(n=>
    `<span class="bakery-hole ${open.includes(n)?'bakery-open':''}">${big?n:''}</span>`).join('')}</span>`
  el.innerHTML=`<div class="bakery-compare">
    <div>目标杆印${mesh(rods,true)}</div>
    <div class="bakery-preview">透光预览${mesh([],true)}</div></div>
    <div class="bakery-status" aria-live="polite"></div>
    <div class="bakery-line">${molds.map((m,i)=>key('mold',mesh(holes.filter(n=>!blocked[i].includes(n)))+m)).join('')}</div>`
  const buttons=[...el.querySelectorAll<HTMLButtonElement>('.bakery-mold')]
  const preview=el.querySelector<HTMLElement>('.bakery-preview')!
  function pattern(){
    const selected=values.filter(Boolean)
    if(!selected.length)return []
    return holes.filter(n=>selected.every(i=>!blocked[i-1].includes(n)))
  }
  function clear(){
    const picked=values.filter(Boolean)
    preview.classList.remove('bakery-indented')
    preview.innerHTML='透光预览'+mesh(pattern(),true)
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(picked.includes(i+1)))
      b.setAttribute('aria-label',molds[i]+'模，封住'+blocked[i].join('、')+'号孔')
    })
    say(['点两张孔模，叠在一起看', '再选一张 · 亮孔才会出泥', picked.map(i=>molds[i-1]).join(' ＋ ')+' 已叠合 · 再点可取下'][picked.length])
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    const n=i+1
    const chosen=values.filter(Boolean)
    if(chosen.includes(n))chosen.splice(chosen.indexOf(n),1)
    else {
      if(chosen.length===2)chosen.shift()
      chosen.push(n)
    }
    values.splice(0,2,chosen[0]??0,chosen[1]??0)
    clear(); notify()
  })
  clear()
  return {clear,trial(){
    clear()
    if(!values[0]||!values[1])return [[520,()=>say('压框还没装满两张模')]]
    const extra=pattern().find(n=>!rods.includes(n))
    return [[450,()=>{
      preview.classList.add('bakery-indented')
      say('压下麦穗板…')
    }],[570,()=>{
      preview.classList.remove('bakery-indented')
      preview.querySelectorAll('.bakery-open').forEach(h=>h.classList.add('bakery-bump'))
      if(extra)preview.querySelectorAll('.bakery-hole')[extra-1].classList.add('bakery-extra')
      say(extra?'第'+extra+'孔多出了一点泥':'三个泥点都对上了！')
    }]]
  }}
}

function columns({el,values,notify,say}:Panel): Instrument {
  el.innerHTML=`<div class="bakery-columns">${rods.map((n,i)=>`
      <div class="bakery-cylinder" style="--limit:${stops[i]}">
        <b>目标 ${stops[i]}</b>
        <div class="bakery-tube">
          <span class="bakery-fluid"></span>
          <span class="bakery-limit"></span>
        </div>
        ${key('press',n+' 号')}
      </div>`).join('')}</div>
      <div class="bakery-status" aria-live="polite"></div>`
  const tubes=[...el.querySelectorAll<HTMLElement>('.bakery-cylinder')]
  const channel=el.querySelector<HTMLElement>('.bakery-columns')!
  function unpreview(){
    tubes.forEach(t=>delete t.dataset.preview)
  }
  function flow(source:number) {
    for(let target=0;target<3;target++) {
      if(source===target)continue
      const jet=document.createElement('span')
      jet.className='bakery-jet'
      jet.style.setProperty('--from',(18+32*source)+'%')
      jet.style.setProperty('--to',(18+32*target)+'%')
      channel.append(jet)
    }
  }
  function show(){
    unpreview()
    channel.querySelectorAll('.bakery-jet').forEach(j=>j.remove())
    tubes.forEach((tube,i)=>{
      tube.style.setProperty('--level',String(values[i]))
      tube.classList.toggle('bakery-empty',values[i]===0)
      const key=tube.querySelector('button')!
      key.setAttribute('aria-label',`按${rods[i]}号，当前高度${values[i]}，目标${stops[i]}`)
      key.innerHTML=`${rods[i]}号 <b>${values[i]}</b>`
      tube.classList.remove('bakery-ok','bakery-high','bakery-low')
    })
  }
  function clear(){show();say('虚线是止口 · 按住预览，点按挤泥')}
  function press(i:number) {
    show()
    const next=values.map((v,j)=>v+(i===j?-2:1))
    if(next[i]<0){say(rods[i]+' 号不到两格，按不动');return}
    const full=next.findIndex(n=>n>4)
    if(full!==-1){say(rods[full]+' 号已经装满，再挤会溢出');return}
    values.splice(0,3,...next)
    show()
    flow(i)
    say(rods[i]+' 号降两格，其余各升一格')
    notify()
  }
  tubes.forEach((tube,i)=>{
    tube.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      tubes.forEach((t,j)=>t.dataset.preview=i===j?'↓ 2':'↑ 1')
    }
    tube.onpointerup=tube.onpointerleave=tube.onpointercancel=unpreview
    tube.onclick=()=>press(i)
  })
  clear()
  return {clear,trial(){
    clear()
    return [[460,()=>say('推杆对准止口…')],[670,()=>{
      tubes.forEach((tube,i)=>tube.classList.add(values[i]>stops[i]?'bakery-high':values[i]===stops[i]?'bakery-ok':'bakery-low'))
      say(values.every((v,i)=>v===stops[i])?'三根推杆刚好够到！':'对照止口检查每一列')
    }]]
  }}
}

function orders({el,values,notify,say}:Panel):Instrument {
  el.innerHTML=`<div class="bakery-serve">${values.map(()=>'<div></div>').join('')}</div>
    <div class="bakery-count">${values.map((_,i)=>`<b>${i+1}</b>`).join('')}</div>
    <div class="bakery-line">${values.map(()=>key('order','')).join('')}</div>
    <div class="bakery-status" aria-live="polite"></div>`
  const orders=[...el.querySelectorAll<HTMLButtonElement>('.bakery-order')]
  const plates=[...el.querySelectorAll<HTMLElement>('.bakery-serve div')]
  let first=-1
  let drag:{id:number,from:number,x:number,y:number,moved:boolean}|undefined
  const temperature=(n:number)=>n<2?'热':'冷'
  function show(){
    plates.forEach(plate=>plate.replaceChildren())
    orders.forEach((card,i)=>{
      const n=values[i]
      card.dataset.temp=temperature(n)
      card.innerHTML=`<b>${temperature(n)}</b>${pastry(n)}${names[n]}`
      card.setAttribute('aria-pressed',String(first===i))
      card.setAttribute('aria-label',`第${i+1}份，${names[n]}，${temperature(n)}食`)
      card.classList.remove('bakery-error')
    })
    say(first===-1?'点两张换位，也能拖到新位置':'选了'+names[values[first]]+'，再点一张交换')
  }
  function release(){
    const d=drag; drag=undefined
    if(!d)return
    const card=orders[d.from]
    if(card.hasPointerCapture(d.id))card.releasePointerCapture(d.id)
    card.style.transform=''
    card.classList.remove('bakery-lift')
    orders.forEach(c=>c.classList.remove('bakery-drop'))
  }
  function clear(){release();first=-1;show()}
  function pick(i:number){
    if(first<0){first=i;show();return}
    ;[values[first],values[i]]=[values[i],values[first]]
    clear(); notify()
  }
  function destination(e:PointerEvent) {
    const rect=orders[0].parentElement!.getBoundingClientRect()
    if(e.clientY<rect.top-12||e.clientY>rect.bottom+12||e.clientX<rect.left||e.clientX>rect.right)return -1
    return Math.min(3,Math.floor((e.clientX-rect.left)/rect.width*4))
  }
  orders.forEach((card,i)=>{
    card.onclick=e=>{if(!e.detail)pick(i)}
    card.onpointerdown=e=>{
      if(drag||!e.isPrimary||e.button!==0)return
      card.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,from:i,x:e.clientX,y:e.clientY,moved:false}
    }
    card.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return
      const x=e.clientX-drag.x,y=e.clientY-drag.y
      if(!drag.moved&&Math.hypot(x,y)<7)return
      drag.moved=true
      card.classList.add('bakery-lift')
      card.style.transform=`translate(${x}px,${y-10}px) rotate(-5deg)`
      const to=destination(e)
      orders.forEach((c,j)=>c.classList.toggle('bakery-drop',j===to&&to!==i))
    }
    card.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return
      const moved=drag.moved,to=destination(e)
      release()
      if(!moved){pick(i);return}
      if(to<0){say('订单没放稳，拖到下面四格再松手');return}
      values.splice(to,0,...values.splice(i,1))
      clear(); notify()
    }
    card.onpointercancel=card.onlostpointercapture=e=>{if(drag?.id===e.pointerId)release()}
  })
  clear()
  return {clear,dispose:release,trial(){
    clear()
    const frames:Frame[]=[]
    const issue=bakeryOrderIssue(values)
    for(let i=0;i<values.length;i++){
      const n=values[i],trouble=issue?.index===i?issue:null
      frames.push([trouble?640:380,()=>{
        plates[i].innerHTML=pastry(n)
        audio.fx('serve')
        if(trouble){
          orders[i].classList.add('bakery-error')
          orders[trouble.other].classList.add('bakery-error')
        }
        say(trouble?'检查亮起的两份订单':'第'+(i+1)+'份 · '+names[n])
      }])
      if(trouble)break
    }
    return frames
  }}
}

export function mountBakery(host:HTMLElement,step:number,initial:number[],onChange:(v:number[])=>void) {
  const el=document.createElement('div')
  el.className='bakery-panel'
  const values=[...initial]
  let cancel:(()=>void)|undefined,disposed=false
  serial++
  const device=[diagnose,layer,columns,orders][step]({
    el,values,
    notify:()=>{if(!disposed&&!cancel)onChange([...values])},
    say:text=>{el.querySelector<HTMLElement>('.bakery-status')!.textContent=text}
  })
  host.replaceChildren(el)
  function play(signal:AbortSignal):Promise<void>{
    if(disposed||signal.aborted)return Promise.resolve()
    cancel?.()
    const queue=device.trial()
    const reduced=document.body.classList.contains('low')||matchMedia('(prefers-reduced-motion: reduce)').matches
    el.classList.add('bakery-testing')
    el.querySelectorAll('button').forEach(b=>b.disabled=true)
    return new Promise(resolve=>{
      let timer=0
      function done(){
        clearTimeout(timer)
        signal.removeEventListener('abort',stop)
        el.querySelectorAll('button').forEach(b=>b.disabled=false)
        el.classList.remove('bakery-testing')
        cancel=undefined
        resolve()
      }
      function stop(){device.clear();done()}
      function tick(){
        const frame=queue.shift()
        if(!frame){done();return}
        frame[1]()
        timer=window.setTimeout(tick,reduced?180:frame[0])
      }
      cancel=stop
      signal.addEventListener('abort',stop,{once:true})
      tick()
    })
  }
  return {play,destroy(){disposed=true;cancel?.();device.dispose?.();el.remove()}}
}
