import test from 'node:test'
import assert from 'node:assert/strict'
import { puzzles, initial, validate, evaluate, energy, moveBelts, runTape } from '../src/factory.ts'

test('玩具厂四道工序的提示、存档和非法数据',()=>{
  assert.equal(puzzles.length,4)
  for(const [step,puzzle] of puzzles.entries()){
    assert.equal(new Set(puzzle.hints).size,3)
    assert.ok(puzzle.goal.length<=12 && puzzle.instruction.length<=45)
    for(const text of [puzzle.title,puzzle.goal,puzzle.instruction,puzzle.success,...puzzle.hints])assert.ok(text.trim())
    const start=initial(step)
    assert.ok(validate(step,start))
    assert.ok(evaluate(step,start))
    start.push(99)
    assert.notDeepEqual(start,initial(step))
    for(const v of [null,'',{},false,Array(3),new Uint8Array(3),[1,1,1,1,1,1,1],start]){
      assert.equal(validate(step,v),false)
      assert.match(evaluate(step,v),/复位/)
    }
    for(const value of [-1,.3,NaN,Infinity,undefined,null,false,'1',[1],[3,5,6,3][step]]){
      const v=initial(step)
      v[0]=value
      assert.equal(validate(step,v),false)
    }
  }
  assert.ok(!validate(4,[]))
  assert.ok(!validate('1',[0,3]))
  assert.match(puzzles[3].success,/螺旋工单.*图书馆/)
})

test('D1 遍历27种圈数，环形传力守恒，仅一解',()=>{
  const solutions=[]
  for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++){
    const v=[a,b,c]
    assert.ok(validate(0,v))
    const levels=energy(v)
    assert.deepEqual(levels,[2*a+c,2*b+a,2*c+b])
    assert.equal(levels.reduce((a,b)=>a+b),3*(a+b+c))
    if(!evaluate(0,v))solutions.push(v)
  }
  assert.deepEqual(solutions,[[1,2,0]])
  assert.match(evaluate(0,[0,0,1]),/夹爪轴还差1格/)
  assert.match(evaluate(0,[1,2,1]),/夹爪轴多了1格/)
})

test('D2 所有25个位置都能到达，对齐最少按五次，反复绕行不锁死',()=>{
  const queue=[[initial(1),0]], reached=new Set(), solutions=[]
  for(const [v,depth] of queue){
    if(reached.has(v.join()))continue
    reached.add(v.join())
    assert.ok(validate(1,v))
    if(!evaluate(1,v))solutions.push([v,depth])
    for(const joint of [true,false]){
      const next=moveBelts(v,joint)
      let reverse=next
      for(let i=0;i<4;i++)reverse=moveBelts(reverse,joint)
      assert.deepEqual(reverse,v)
      queue.push([next,depth+1])
    }
  }
  assert.equal(reached.size,25)
  assert.deepEqual(solutions,[[[2,2],5]])
  assert.deepEqual(moveBelts([4,0],true),[0,4])
  assert.deepEqual(moveBelts([0,4],false),[0,1])
})

test('D3 两簧不能复用，总力和臂长同时满足只有一组',()=>{
  const solutions=[]
  for(let left=0;left<=5;left++)for(let right=0;right<=5;right++){
    const v=[left,right]
    assert.equal(validate(2,v),!left||left!==right)
    if(!evaluate(2,v))solutions.push(v)
  }
  assert.deepEqual(solutions,[[2,4]])
  assert.match(evaluate(2,[0,1]),/左边/)
  assert.match(evaluate(2,[1,2]),/太弱/)
  assert.match(evaluate(2,[4,5]),/太强/)
  assert.match(evaluate(2,[1,5]),/右边翘/)
  assert.match(evaluate(2,[4,2]),/左边翘/)
})

test('D4 遍历1093种完整或未录满的纸带，试机停在第一处错误',()=>{
  const goal=[0,1,2,0,2,1]
  const solutions=[]
  let total=0
  function visit(v){
    total++
    assert.ok(validate(3,v))
    const {frames,error}=runTape(v)
    assert.equal(evaluate(3,v),error)
    const divergence=v.findIndex((n,i)=>n!==goal[i])
    if(divergence<0){
      assert.equal(frames.length,v.length)
      if(v.length<6)assert.match(error,/还差/)
    }else{
      assert.equal(frames.length,divergence)
      assert.ok(error.includes('第'+(divergence+1)+'拍'))
    }
    if(!error)solutions.push(v)
    if(v.length<6)for(const n of [0,1,2])visit([...v,n])
  }
  visit([])
  assert.equal(total,1093)
  assert.deepEqual(solutions,[goal])
  assert.deepEqual(runTape(goal).frames.map(frame=>frame.phase),['lift','roll','ready','land','stable','sent'])
  assert.match(evaluate(3,[0,1,0]),/盒子还在晃/)
  assert.match(evaluate(3,[0,1,2,0,1]),/弹簧还在晃/)
})
