import test from 'node:test'
import assert from 'node:assert/strict'
import { puzzles, initial, validate, evaluate, issue, rubbings, counts } from '../src/library.ts'

function* permutations(values, path=[]) {
  yield path
  for (const n of values) yield* permutations(values.filter(v=>v!==n), [...path,n])
}

function check(step, v) {
  assert.ok(validate(step,v))
  const message = evaluate(step,Object.freeze(v))
  assert.equal(message,issue(step,v)?.message ?? '')
  assert.equal(message,message.trim())
  return message
}

test('图书馆的四道机关初态独立，拒收错误存档并保留可解释的反馈',()=>{
  assert.equal(puzzles.length,4)
  for (const [i,p] of puzzles.entries()) {
    assert.ok(p.title.length <= 8 && p.goal.length <= 12 && p.instruction.length <= 50)
    assert.ok(p.success && p.hints.length===3 && new Set(p.hints).size===3)
    const state=initial(i)
    assert.ok(check(i,state))
    assert.notEqual(state,initial(i))
    for (const v of [null,{},undefined,Array(3),new Array(10).fill(0),'123',new Uint8Array(3)]) {
      assert.ok(!validate(i,v))
      assert.ok(evaluate(i,v))
    }
    for (const n of [NaN,Infinity,null,undefined,false,'1',-1,0.5,9]) {
      const v=[n,...state.slice(1)]
      assert.ok(!validate(i,v))
      assert.ok(evaluate(i,v))
    }
  }
  assert.ok(!validate(4,[]))
  assert.ok(!validate(0,[1,2,5]))
  assert.ok(!validate(1,[1,1,0]))
  assert.ok(!validate(2,[0,1,1]))
  assert.ok(!validate(2,[0,1,1,0,1,1,0,0,2]))
  assert.ok(!validate(3,[0,2,2]))
})

test('E1 穷举125组三张借书票，每句证词都是唯一解的必要条件',()=>{
  const winners=[]
  const alternatives=[0,0,0]
  for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(let c=0;c<5;c++) {
    const v=[a,b,c], m=check(0,v)
    const [mai,yuan,ling]=v.map(n=>8*60+40+n*10)
    const clues=[9*60+30-yuan===30,ling-mai===20,yuan-mai===ling-yuan]
    assert.equal(!m,clues.every(Boolean))
    if(!m)winners.push(v)
    if(clues.filter(Boolean).length===2)alternatives[clues.indexOf(false)]++
  }
  assert.ok(alternatives.every(n=>n>0))
  assert.deepEqual(winners,[[1,2,3]])
})

test('E2 只有红蓝绿符合三条证词，缺任意一条都无法认出阿翎的书',()=>{
  const winners=[]
  const alternatives=[0,0,0]
  for(const v of permutations([0,1,2])) {
    if(v.length<3){assert.ok(!validate(1,v)); continue}
    const m=check(1,v)
    const clues=[v[1]!==0,v.indexOf(0)<v.indexOf(2),v[1]!==1]
    assert.equal(!m,clues.every(Boolean))
    if(!m)winners.push(v)
    if(v[2]!==1 && clues.filter(Boolean).length===2)alternatives[clues.indexOf(false)]++
  }
  assert.ok(alternatives.every(n=>n>0))
  assert.deepEqual(winners,[[0,2,1]])
})

test('E3 逐一模拟512种孔板，两张拓片各漏一处且共享一滴墨',()=>{
  const winners=[]
  for(let mask=0;mask<512;mask++){
    const v=Array.from({length:9},(_,i)=>mask>>i&1)
    const m=check(2,v)
    const diff=(print,sign)=>print.flatMap((n,i)=>n-v[i]===sign?[i]:[])
    const [a,b]=rubbings.map(print=>diff(print,-1))
    const [x,y]=rubbings.map(print=>diff(print,1))
    const numbers=counts.every((n,i)=>v.slice(i*3,i*3+3).filter(Boolean).length===n)
    const physical=numbers && [a,b,x,y].every(list=>list.length===1) && a[0]!==b[0] && x[0]===y[0]
    assert.equal(!m,physical)
    if(!m)winners.push(v)
  }
  assert.deepEqual(winners,[[1,0,1, 0,1,0, 1,1,0]])
  assert.match(check(2,[1,0,1, 0,0,1, 1,1,0]),/只有一张/)
})

test('E4 65个完整或部分顺序都可存档，抽带试验停在首个受阻的交叉处',()=>{
  let total=0
  const winners=[], answer=[1,0,3,2]
  for(const v of permutations([0,1,2,3])) {
    const m=check(3,v)
    const mismatch=v.findIndex((n,i)=>answer[i]!==n)
    if(mismatch>=0){
      assert.match(m,/压着/)
      assert.equal(issue(3,v).index,mismatch)
    }else if(v.length<4)assert.match(m,/还有/)
    if(!m)winners.push(v)
    total++
  }
  assert.equal(total,65)
  assert.deepEqual(winners,[answer])
})
