import {chapters, evaluate, initial} from './commissions.ts'
import {stories} from './story'
import {mountBakery} from './puzzles/bakery'
import {mountStation} from './puzzles/station'
import {mountFactory} from './puzzles/factory'
import {mountLibrary} from './puzzles/library'
import {mountAtelier} from './puzzles/atelier'
import {mountTeeth} from './puzzles/teeth'
import {mountTime} from './puzzles/time'
import {mountGear} from './puzzles/gears'
import {mountBeats} from './puzzles/beats'
import {audio} from './audio'
import {act, icon, item, primary, round} from './ui'
import type {RecordBook} from './save'

const work=document.querySelector<HTMLElement>('#work')!
type Device={play:(signal:AbortSignal)=>Promise<void>,destroy:()=>void}

// A fast swipe can make Chromium swallow the next click while stopping a fling.
// Only cancel native motion on controls that explicitly own their drag gesture.
function bindDragSurface(slot:HTMLElement) {
  let origin:Touch|undefined
  slot.addEventListener('touchstart',e=>{
    origin=undefined
    if(e.touches.length!==1)return
    for(const node of e.composedPath()){
      if(node===slot)break
      if(node instanceof Element&&getComputedStyle(node).touchAction==='none'){
        origin=e.touches[0]
        break
      }
    }
  },{passive:true})
  slot.addEventListener('touchmove',e=>{
    if(!origin||!e.cancelable||e.touches.length!==1)return
    const t=e.touches[0]
    if(Math.hypot(t.clientX-origin.clientX,t.clientY-origin.clientY)>=8)e.preventDefault()
  },{passive:false})
}

export function desk(book:RecordBook,save:()=>void,complete:()=>void) {
  let machine:Device|undefined, run:AbortController|undefined
  let history:number[][]=[]
  function feedback(message:string,error=false) {
    const target=work.querySelector<HTMLElement>('.feedback')!
    target.textContent=message
    target.classList.toggle('wrong',error)
  }
  function change(next:number[]) {
    if(run || book.board.join()===next.join()) return
    history.push([...book.board])
    if(history.length>80)history.shift()
    book.board=[...next]
    save()
    audio.fx(([
      ['press','tick','gear','pop'],
      ['press','tick','press','paper'],
      ['pop','roll','paper','tick'],
      ['gear','roll','press','pop'],
      ['tick','paper','stamp','paper'],
      ['paper','gear','stamp','tick']
    ] as const)[book.act][book.step])
    feedback('')
    work.querySelector<HTMLButtonElement>('[data-act=undo]')!.disabled=false
  }
  function updateEvidence(){
    const clues=work.querySelector('.clues')
    if(!clues) return
    clues.innerHTML=act('mail','签收底单',item('mail')+(book.seen.mail?'08:50':'底单'))+
      act('glass','调查沙漏',item('glass')+(book.seen.glass?'15 分钟':'沙漏'))+
      act('master','问栗爷爷',icon('talk')+(book.seen.hamster?'沙尽卡住':'问栗爷爷'))
  }
  function abort(){
    if(!run)return
    run.abort()
    run=undefined
    work.classList.remove('running')
    feedback('')
  }
  function close(){
    abort()
    machine?.destroy()
    history=[]
    machine=undefined
    work.replaceChildren()
  }
  function show(keepHistory=false) {
    const old=history
    close()
    if(keepHistory) history=old
    const step=book.step, puzzle=chapters[book.act][step]
    const {shop,buttons}=stories[book.act]
    work.innerHTML=`<section class="bench" role="region" aria-label="${puzzle.title}">
        <header class="work-head">${round('exit','返回'+shop,'back')}<div><small>${shop}　${step+1} / 4</small><h2>${puzzle.title}</h2></div>${round('pause','暂停','pause')}</header>
        <p class="rule">${puzzle.instruction}</p>
        ${book.act===0&&step===1?'<div class="clues"></div>':''}
        <div class="device"></div>
        <p role="status" class="feedback"></p>
        <div class="work-foot">
          ${act('undo','撤销',icon('undo')+'撤销','ctrl')}
          ${act('reset','复位',icon('reset')+'复位','ctrl')}
          ${primary('test',buttons[step],icon('play'))}
          ${act('hint','提示',item('hint')+'提示','ctrl')}
        </div>
      </section>`
    work.querySelector<HTMLButtonElement>('[data-act=undo]')!.disabled=!history.length
    updateEvidence()
    const slot=work.querySelector<HTMLElement>('.device')!
    bindDragSurface(slot)
    const v=[...book.board]
    const panel=[mountBakery,mountStation,mountFactory,mountLibrary,mountAtelier][book.act-1]
    if(panel)machine=panel(slot,step,v,change)
    else if(step===0)machine=mountTeeth(slot,v,change)
    else if(step===1)machine=mountTime(slot,v[0],n=>change([n]))
    else if(step===2)machine=mountGear(slot,v[0],n=>change([n]))
    else machine=mountBeats(slot,v,change)
    work.scrollTop=0
  }
  async function test(){
    if(run||!machine)return
    const controller=run=new AbortController()
    work.classList.add('running')
    const feedbackText=evaluate(book.act,book.step,book.board)
    feedback(stories[book.act].loading[book.step])
    if(book.act===2&&book.step===1)audio.fx('whistle')
    else if(book.step<3)audio.fx('gear')
    await machine.play(controller.signal)
    if(controller.signal.aborted)return
    work.classList.remove('running')
    run=undefined
    if(feedbackText){
      feedback(feedbackText,true)
      audio.fx('error')
    }else complete()
  }
  return {show,close,abort,test,updateEvidence,
    get active(){return !!machine},
    get busy(){return !!run},
    undo(){
      const before=history.pop()
      if(before){book.board=before; save(); show(true)}
    },
    reset(){book.board=initial(book.act,book.step);save();show();feedback('机关已复位，收集的线索都还在。')}
  }
}
