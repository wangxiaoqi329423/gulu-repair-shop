import test from 'node:test'
import assert from 'node:assert/strict'
import {puzzles,initial,validate,evaluate,leaves,turn,buckles,fault} from '../src/atelier.ts'

function* choices(n,values,prefix=[]){
  if(n===0)yield prefix
  else for(const v of values)yield* choices(n-1,values,[...prefix,v])
}

test('旧铺四题的说明、初态、提示、读档防护与故障定位',()=>{
  assert.equal(puzzles.length,4)
  for(const [s,p] of puzzles.entries()){
    assert.ok(p.title&&p.goal&&p.instruction&&p.success)
    assert.equal(new Set(p.hints).size,3)
    const v=initial(s)
    assert.ok(validate(s,v))
    assert.ok(evaluate(s,v))
    assert.equal(evaluate(s,v),fault(s,v).message)
    for(const bad of [null,undefined,{},[],new Array(v.length),v.slice(1),[...v,0],
      ...[NaN,Infinity,-1,1.5,'2',s===3?0:4,7].map(n=>[n,...v.slice(1)])]){
      assert.equal(validate(s,bad),false)
      assert.ok(evaluate(s,bad))
    }
    v.pop()
    assert.notDeepEqual(v,initial(s))
  }
  assert.equal(validate(4,[]),false)
  assert.equal(validate('1',[0,0,0]),false)
})

test('四页穿线的24种排列，圆起方收且孔形衔接的排列恰有一种',()=>{
  const good=[]
  for(const a of choices(4,[0,1,2,3])){
    const unique=new Set(a).size===4
    assert.equal(validate(0,a),unique)
    if(!unique)continue
    const pages=a.map(i=>leaves[i])
    const expected=pages[0].left===0&&pages[3].right===3&&pages.every((p,i)=>!i||pages[i-1].right===p.left)
    assert.equal(!evaluate(0,a),expected)
    if(expected)good.push(a)
  }
  assert.deepEqual(good,[[0,1,2,3]])
  assert.equal(fault(0,initial(0)).index,1)
  assert.match(evaluate(0,initial(0)),/方孔/)
})

test('穷举4³种转轮次数均能到达不同盘面，提示给出最短解',()=>{
  const boards=new Set(),good=[]
  const start=initial(1)
  assert.deepEqual(turn(start,0),[2,1,3])
  assert.deepEqual(turn(start,1),[0,3,2])
  assert.deepEqual(turn(start,2),[1,1,0])
  assert.deepEqual(start,[1,2,3])
  for(const moves of choices(3,[0,1,2,3])){
    let v=start
    for(const [i,count] of moves.entries()){
      for(let j=0;j<count;j++)v=turn(v,i)
    }
    boards.add(v.join())
    assert.ok(validate(1,v))
    assert.equal(!evaluate(1,v),v.every(n=>n===0))
    if(!evaluate(1,v))good.push(moves)
    for(const i of [0,1,2])assert.deepEqual([i,i,i,i].reduce(turn,v),v)
    assert.deepEqual([0,1,2].reduce(turn,v),[v[0],(v[1]+3)%4,v[2]])
  }
  assert.equal(boards.size,64)
  assert.deepEqual(good,[[1,2,3]])
})

test('枚举两点原样的全部补全方式，区分确定相同、确定不同和需要询问',()=>{
  const goal=buckles.map(({print,actual})=>{
    const options=[...choices(4,[0,1])].filter(a=>a.filter(Boolean).length===2
      &&a.every((bit,i)=>print[i]===-1||print[i]===bit))
    assert.ok(options.length>0)
    const possible=options.some(a=>a.join()===actual.join())
    return !possible?2:options.length===1?1:3
  })
  assert.deepEqual(goal,[1,2,3,1])
  for(const v of choices(4,[0,1,2,3])){
    assert.ok(validate(2,v))
    const bad=v.findIndex((n,i)=>n!==goal[i])
    assert.equal(!evaluate(2,v),bad===-1)
    if(bad!==-1)assert.equal(fault(2,v).index,bad)
  }
  assert.match(evaluate(2,[1,2,1,1]),/丙.*第2格.*第4格/)
  assert.match(evaluate(2,[1,2,3,3]),/丁.*两个凸点/)
})

test('216套翻页行程中只有一套准时松夹，其余均在六拍内报告故障',()=>{
  const solutions=[]
  for(const v of choices(3,[1,2,3,4,5,6])){
    assert.ok(validate(3,v))
    const [grip,flip,release]=v
    const valid=flip-grip===2&&release-flip===2&&release===6
    assert.equal(!evaluate(3,v),valid)
    if(valid)solutions.push(v)
    else{
      const issue=fault(3,v)
      assert.ok(issue.beat>=1&&issue.beat<=6)
      assert.ok([1,2].includes(issue.index))
      assert.equal(issue.message,evaluate(3,v))
    }
  }
  assert.deepEqual(solutions,[[2,4,6]])
  assert.match(evaluate(3,[1,3,5]),/铃/)
  assert.match(evaluate(3,[2,4,5]),/一半/)
  assert.equal(fault(3,[1,6,5]).beat,3)
})
