import type {Step} from './chapter.ts'
import {evaluate, initial, validate, type Act} from './commissions.ts'

export interface RecordBook {
  version: 3
  serial: number
  act: Act
  resume: 'scene'|'intro'|'desk'|'receipt'|'feast'|'ending'
  started: boolean
  finished: boolean
  step: Step
  board: number[]
  printed: boolean
  cast: boolean
  seen: {hamster:boolean; glass:boolean; mail:boolean; box:boolean; tickets:boolean}
  hints: number[]
  pending: Step | null
  sound: boolean
  music: boolean
  lessMotion: boolean
}

export function fresh():RecordBook {
  return {version:3, serial:0, act:0, resume:'scene', started:false, finished:false, step:0, board:initial(0,0),
    printed:false,cast:false, seen:{hamster:false,glass:false,mail:false,box:false,tickets:false}, hints:[0,0,0,0],
    pending:null,sound:true,music:true,lessMotion:false}
}
const slots=['gulu:clock:01','gulu:clock:02']
function canResume(s:RecordBook) {
  // A pending reward always has priority over the underlying view.
  if(s.pending!==null) return s.resume==='scene'
  switch(s.resume){
    case 'scene': return true
    case 'intro': case 'desk': return s.started && !s.finished
    case 'receipt': return s.finished
    case 'feast': return s.act===2 && s.finished
    case 'ending': return s.act===5 && s.finished
    default: return false
  }
}
function healthy(s:RecordBook) {
  return s?.version===3 && Number.isSafeInteger(s.serial) && s.serial>=0 &&
    Number.isInteger(s.act) && s.act>=0 && s.act<=5 &&
    Number.isInteger(s.step) && s.step>=0 && s.step<=3 && validate(s.act,s.step,s.board) &&
    Array.isArray(s.hints) && s.hints.length===4 &&
    [...s.hints].every(n=>Number.isInteger(n)&&n>=0&&n<=3) &&
    [s.started,s.finished,s.printed,s.cast,s.seen?.glass,s.seen?.hamster,s.seen?.mail,
     s.seen?.box,s.seen?.tickets,s.music,s.sound,s.lessMotion]
       .every(v=>typeof v==='boolean') &&
    (s.pending===null || s.pending===(s.finished?3:s.step-1) && s.pending>=0) && canResume(s) &&
    (s.started || s.act===0 && s.step===0) &&
    (s.act!==0 || (s.step===0 || s.printed) && (s.step<3 || s.cast)) &&
    (!s.finished || s.step===3 && evaluate(s.act,s.step,s.board)==='')
}
export function openBook(storage:Pick<Storage,'getItem'|'setItem'>, onFault:(message:string)=>void) {
  let hadData=false, blocked=false, newer=false
  let latest:{slot:string;book:RecordBook}|undefined
  for(const slot of slots){
    try {
      const raw=storage.getItem(slot)
      if (raw==null) continue
      hadData=true
      const r=JSON.parse(raw)
      if(r?.version>3){newer=true;continue}
      // Check legacy chapter limits before migration. V1 only had the clock shop.
      if(r?.version===1 && r.act!==undefined && r.act!==0) continue
      if(r?.version===2 && ![0,1,2].includes(r.act)) continue
      const candidate=r?.version===1
        ? {...r,version:3,act:0,resume:'scene',seen:{...r.seen,box:false,tickets:false}}
        : r?.version===2 ? {...r,version:3,resume:'scene'} : r
      if(healthy(candidate) && (!latest || candidate.serial>latest.book.serial)) {
        latest={slot,book:candidate}
      }
    } catch { /* One intact copy is sufficient. */ }
  }
  if(newer || (hadData && !latest)){
    blocked=true
    onFault(newer?'存档由新版创建，请更新后再继续。当前为临时试玩。':'本机存档损坏，已保留原数据。本次试玩无法保存。')
  }
  const book=latest?.book??fresh()
  let lastSlot=latest?.slot
  function save(){
    if(blocked) return
    const serial=book.serial+1
    // A restored copy can sit in either slot regardless of serial parity.
    const key=lastSlot===slots[1]?slots[0]:slots[1]
    try {
      if(!healthy(book) || !Number.isSafeInteger(serial)) throw Error('invalid state')
      const text=JSON.stringify({...book,serial})
      storage.setItem(key,text)
      if(storage.getItem(key)!==text) throw Error('storage unavailable')
      book.serial=serial
      lastSlot=key
      onFault('')
    } catch {onFault('本次进度暂时无法保存，点此重试')}
  }
  return {book,save}
}
