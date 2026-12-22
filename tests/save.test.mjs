import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,openBook} from '../src/save.ts'
import {initial} from '../src/commissions.ts'
function mock(){
  const data=new Map(),faults=[]
  const storage={setItem(k,v){data.set(k,v)},getItem(k){return data.get(k)??null}}
  return {data,storage,faults,load:()=>openBook(storage,x=>faults.push(x))}
}
test('两份进度交替覆盖，损坏最新一份后恢复上一份',()=>{
  const m=mock()
  const {book,save}=m.load()
  book.started=true
  book.printed=true
  book.board[0]=0;save()
  book.board[2]=0;save()
  assert.deepEqual(m.load().book.board,[0,1,0,1])
  assert.equal(m.data.size,2)
  m.data.set('gulu:clock:01','bad')
  assert.deepEqual(m.load().book.board,[0,1,1,1])
})
test('损坏、未来版本不被试玩进度覆盖',()=>{
  for(const original of ['','{','{"version":4}','{"version":999}']){
    const m=mock()
    m.data.set('gulu:clock:01',original)
    m.load().save()
    assert.equal(m.data.size,1)
    assert.equal(m.data.get('gulu:clock:01'),original)
    assert.ok(m.faults.at(-1))
  }
})
test('读到高版本时即使有可读备份也不写回任何槽位',()=>{
  const m=mock()
  m.load().save()
  m.data.set('gulu:clock:01',JSON.stringify({...fresh(),version:4,serial:2}))
  const before=new Map(m.data)
  const {book,save}=m.load()
  assert.equal(book.serial,1)
  assert.match(m.faults.at(-1),/新版/)
  book.music=false
  save()
  assert.deepEqual(m.data,before)
})
test('完成后中断可恢复待播放的回执，不会重复解锁',()=>{
  const m=mock()
  const {book,save}=m.load()
  Object.assign(book,{started:true,step:2,pending:1,board:[0],printed:true})
  save()
  const r=m.load()
  assert.deepEqual([r.book.step,r.book.pending,r.book.cast],[2,1,false])
  r.book.pending=null;r.book.cast=true;r.book.board[0]=2;r.save()
  assert.equal(m.load().book.cast,true)
  assert.equal(m.load().book.pending,null)
})
test('写入被拒时保留本次状态，恢复权限后可以重试',()=>{
  const m=mock(), {book,save}=m.load(), set=m.storage.setItem
  book.sound=false
  m.storage.setItem=()=>{throw Error('disabled')}
  save()
  assert.equal(book.sound,false);assert.equal(book.serial,0)
  assert.ok(m.faults.at(-1))
  m.storage.setItem=set
  save()
  assert.equal(m.faults.at(-1),'')
  assert.equal(m.load().book.sound,false)
})

const finals=[
  [1,1,1,1,0,0,1,1,0,0],[2,0,3,1],[1,2,0,1],
  [0,1,2,0,2,1],[1,0,3,2],[2,4,6],
]

test('旧版待播放的成功反馈和已完成回执原槽迁移，首次写入前保留原件',()=>{
  for(const state of [
    {step:1,board:[5],finished:false,pending:0,cast:false},
    {step:3,board:finals[0],finished:true,pending:3,cast:true},
  ]){
    const m=mock()
    const old={version:1,serial:8,started:true,printed:true,hints:[3,1,0,0],
      seen:{hamster:true,glass:true,mail:true},music:false,sound:true,lessMotion:true,...state}
    const raw=JSON.stringify(old)
    m.data.set('gulu:clock:01',raw)
    const {book,save}=m.load()
    assert.deepEqual(book,{...old,version:3,act:0,resume:'scene',seen:{...old.seen,box:false,tickets:false}})
    assert.equal(m.data.size,1)
    book.pending=null
    save()
    assert.equal(m.data.get('gulu:clock:01'),raw)
    assert.equal(book.serial,9)
    assert.deepEqual(m.load().book,book)
    m.data.set('gulu:clock:02','{')
    assert.equal(m.load().book.pending,old.pending)
  }
})

function legacyV2(patch={}){
  const {resume,...old}=fresh()
  return {...old,version:2,serial:7,act:2,step:3,board:finals[2],started:true,finished:true,
    hints:[2,3,0,1],lessMotion:true,music:false,seen:{...old.seen,mail:true,box:true,tickets:true},...patch}
}

test('v2 三章通关后直接续接玩具工厂，首次写入始终避开旧档所在槽位',()=>{
  for(const slot of ['gulu:clock:01','gulu:clock:02']){
    const m=mock(),old=legacyV2()
    const raw=JSON.stringify(old)
    m.data.set(slot,raw)
    const {book,save}=m.load()
    assert.deepEqual(book,{...old,version:3,resume:'scene'})
    assert.deepEqual([...m.data],[[slot,raw]])
    Object.assign(book,{act:book.act+1,finished:false,step:0,board:initial(3,0),resume:'intro',hints:[0,0,0,0]})
    save()
    assert.equal(m.faults.at(-1),'')
    assert.equal(m.data.size,2)
    assert.equal(m.data.get(slot),raw)
    assert.equal(book.serial,8)
    assert.deepEqual(m.load().book,book)
    const next=[...m.data.keys()].find(key=>key!==slot)
    m.data.set(next,'{')
    assert.deepEqual(m.load().book,{...old,version:3,resume:'scene'})
  }
})

test('v2 保留中途机关与待发奖励，旧记录总从场景恢复',()=>{
  for(const state of [
    {act:0,step:1,board:[4],printed:true,finished:false,pending:0},
    {act:1,step:1,board:[2,0],finished:false},
    {act:2,step:1,board:[0,1,2,5],finished:false},
    {pending:3},
  ]){
    const m=mock(),old=legacyV2({...state,resume:'ending'})
    m.data.set('gulu:clock:02',JSON.stringify(old))
    const {book,save}=m.load()
    assert.deepEqual(book,{...old,version:3,resume:'scene'})
    save()
    assert.equal(book.serial,8)
    assert.deepEqual(m.load().book,book)
  }
})

test('旧版本越章或关卡损坏时回退，不把新章节解释成旧版进度',()=>{
  const valid=legacyV2({serial:4,act:1,step:0,board:[1,0,2],finished:false})
  for(const invalid of [
    {version:1,act:3,step:0,board:initial(0,0),finished:false},
    {version:2,act:3,board:finals[3]},
    {version:2,act:4,board:finals[4]},
    {version:2,act:5,board:finals[5]},
    {version:2,act:'2'},
    {version:2,board:initial(2,3)},
    {version:2,step:0,finished:false,board:[0,0]},
    {version:2,seen:null},
  ]){
    const m=mock()
    m.data.set('gulu:clock:02',JSON.stringify(valid))
    m.data.set('gulu:clock:01',JSON.stringify(legacyV2(invalid)))
    const {book,save}=m.load()
    assert.deepEqual(book,{...valid,version:3,resume:'scene'})
    save()
    assert.equal(book.serial,5)
    assert.equal(m.data.get('gulu:clock:02'),JSON.stringify(valid))
    assert.deepEqual(m.load().book,book)
  }
})

test('六章逐题重开，恢复开场、桌面、提示、发现、待发奖励、回执、早餐和结局',()=>{
  const m=mock()
  let current=m.load()
  function resume(patch){
    Object.assign(current.book,patch)
    const expected={...structuredClone(current.book),serial:current.book.serial+1}
    current.save()
    assert.equal(m.faults.at(-1),'')
    current=m.load()
    assert.deepEqual(current.book,expected)
  }
  assert.deepEqual(current.book,fresh())
  assert.equal(current.book.version,3)
  assert.equal(current.book.resume,'scene')
  const partial=[
    [[0,1,1,1],[5],[1],[1,0,0,0,0,0,0,0,0,0]],
    [[1,0,2],[2,0],[0,3,3],[1,2,0,3]],
    [[0,1],[0,1,2,5],[3,0,1,2,1],[0,2,0,1]],
    [[1,1,0],[1,2],[0,4],[0,1,2]],
    [[1,0,0],[0,1,2],[1,0,1,0,0,0,0,0,0],[1,0]],
    [[3,2,0,1],[2,1,3],[1,2,0,0],[2,2,5]],
  ]
  for(const [act,boards] of partial.entries()){
    resume({act,started:true,step:0,board:initial(act,0),finished:false,pending:null,
      resume:'intro',printed:false,cast:false,hints:[0,0,0,0]})
    for(const [step,board] of boards.entries()){
      const seen={...current.book.seen}
      if(act===1 && step===1)seen.box=true
      if(act===2 && step===2)seen.tickets=true
      const hints=[...current.book.hints]
      hints[step]=step%3+1
      resume({board,resume:'desk',pending:null,seen,hints,printed:act===0,cast:act===0&&step>=2})
      if(step<3)resume({step:step+1,board:initial(act,step+1),pending:step,resume:'scene'})
    }
    resume({board:finals[act],finished:true,pending:3,resume:'scene'})
    if(act===2)resume({pending:null,resume:'feast'})
    if(act===5)resume({pending:null,resume:'ending'})
    resume({pending:null,resume:'receipt'})
    resume({resume:'scene'})
  }
})

test('错章、未开篇、损坏的线索和错误回执不会覆盖可用备份',()=>{
  const started={...fresh(),serial:2,act:2,started:true,board:[]}
  for(const invalid of [
    {act:6},{act:'2'},{act:1},{started:false},{step:4},{step:'0'},
    {seen:null},{seen:{...started.seen,box:1}},{seen:{...started.seen,tickets:null}},
    {pending:0},{finished:true},{step:3,finished:true,board:initial(2,3)},
    {step:1,board:[0,4]},{step:1,board:[0,1,0]},{step:2,board:[3,2,1,0,2]},
    {act:0,step:1,board:[0],printed:false},{act:0,step:3,printed:true,cast:false,board:finals[0]},
  ]){
    const m=mock()
    m.load().save()
    m.data.set('gulu:clock:01',JSON.stringify({...started,...invalid}))
    assert.equal(m.load().book.serial,1,JSON.stringify(invalid))
    assert.equal(m.faults.at(-1),'')
  }
})

test('恢复位置服从章节、结算和待发奖励，非法组合回退到有效槽',()=>{
  const views=['scene','intro','desk','receipt','feast','ending',undefined,'finale',null,0]
  for(const [act,board] of finals.entries()){
    const base={...fresh(),act,serial:10,started:true,printed:true,cast:true}
    const finished={...base,step:3,board,finished:true}
    const allowed=['scene','receipt']
    if(act===2)allowed.push('feast')
    if(act===5)allowed.push('ending')
    for(const [state,validViews] of [
      [{...base,board:initial(act,0)},['scene','intro','desk']],
      [{...base,step:1,board:initial(act,1),pending:0},['scene']],
      [{...finished,pending:3},['scene']],
      [finished,allowed],
    ]){
      for(const resume of views){
        const m=mock()
        m.load().save()
        m.data.set('gulu:clock:01',JSON.stringify({...state,resume}))
        assert.equal(m.load().book.serial,validViews.includes(resume)?10:1,JSON.stringify({...state,resume}))
      }
    }
  }
})

test('迁移后首次写入回读失败时不推进序号或覆盖旧档，重试仍用另一个槽',()=>{
  const m=mock(),raw=JSON.stringify(legacyV2())
  m.data.set('gulu:clock:01',raw)
  const {book,save}=m.load()
  const write=m.storage.setItem
  m.storage.setItem=(key)=>write(key,'{')
  save()
  assert.equal(book.serial,7)
  assert.match(m.faults.at(-1),/重试/)
  assert.equal(m.data.get('gulu:clock:01'),raw)
  m.storage.setItem=write
  save()
  assert.equal(book.serial,8)
  assert.equal(m.faults.at(-1),'')
  assert.equal(m.data.get('gulu:clock:01'),raw)
  assert.deepEqual(m.load().book,book)
})
