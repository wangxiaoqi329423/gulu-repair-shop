import test from 'node:test'
import assert from 'node:assert/strict'
import { bakeryOrderIssue, chapters, evaluate, initial, routeIssue, validate } from '../src/commissions.ts'
import { check, defaults, puzzles } from '../src/chapter.ts'

function* permutations(list) {
  if (!list.length) yield []
  for (const n of list) {
    for (const rest of permutations(list.filter(value => value !== n))) yield [n, ...rest]
  }
}

function feedback(act, step, state) {
  assert.ok(validate(act, step, state), `unexpected rejection of ${act}/${step} ${state}`)
  const message = evaluate(act, step, Object.freeze(state))
  assert.equal(typeof message, 'string')
  assert.equal(message, message.trim())
  return message
}

function rejects(act, step, state) {
  assert.equal(validate(act, step, state), false)
  assert.notEqual(evaluate(act, step, state), '')
}

test('六个委托共24题，都有独立初态、反馈与三级提示，前三章兼容旧进度', () => {
  assert.deepEqual(chapters.map(c => c.length), [4, 4, 4, 4, 4, 4])
  for(const act of [3,4,5]) for(const [step,q] of chapters[act].entries()){
    const before=initial(act,step), copy=initial(act,step)
    assert.notEqual(before,copy)
    assert.notEqual(feedback(act,step,before),'')
    assert.equal(new Set(q.hints).size,3)
    assert.ok([q.title,q.goal,q.instruction,q.success,...q.hints].every(v=>v.trim()))
    rejects(act,step,[99,...before])
  }
  assert.equal(chapters[0], puzzles)
  for (const step of [0, 1, 2, 3]) {
    assert.deepEqual(initial(0, step), defaults(step))
    assert.equal(evaluate(0, step, defaults(step)), check(step, defaults(step)))
  }
  const expected = [
    [[0, 0, 0], [0, 0], [2, 2, 2], [1, 0, 2, 3]],
    [[], [0], [0, 2, 3, 1, 0], [0, 0, 2, 1]],
  ]
  for (const act of [1, 2]) {
    for (const [step, q] of chapters[act].entries()) {
      const first = initial(act, step)
      first.push(95)
      const fresh = initial(act, step)
      assert.deepEqual(fresh, expected[act - 1][step])
      assert.notEqual(feedback(act, step, fresh), '')
      assert.equal(q.hints.length, 3)
      assert.equal(new Set(q.hints).size, 3)
      for (const message of [q.title, q.goal, q.instruction, ...q.hints, q.success]) assert.ok(message.trim())
      assert.ok(q.title.length <= 8 && q.goal.length <= 12 && q.instruction.length <= 50)
      for (const invalid of [null, undefined, '0', {}, new Uint8Array(fresh), Array(3), Array(10).fill(0)]) {
        rejects(act, step, invalid)
      }
      for (const invalid of [-1, '1', 9, 1.1, Infinity, NaN, true, undefined, null]) {
        rejects(act, step, [invalid, ...fresh.slice(1)])
      }
    }
  }
  rejects(3, 0, [])
  rejects(-1, 0, [0, 0, 0])
  rejects(2, 4, [])
})

test('B1 的16种记录中，缺任一试验不能拆板，两次做齐只认中段', () => {
  const solutions = []
  for (const fork of [0, 1]) for (const lever of [0, 1]) for (const part of [0, 1, 2, 3]) {
    const state = [fork, lever, part]
    const result = feedback(1, 0, state)
    if (!result) solutions.push(state)
    else if (!fork) assert.match(result, /麦穗键/)
    else if (!lever) assert.match(result, /手动杆/)
    else assert.match(result, [/选出/, /压到了刻线/, null, /能烤面包/][part])
  }
  assert.deepEqual(solutions, [[1, 1, 2]])
  for (const bad of [[1, 2, 2], [2, 0, 2], [1, 1, 4], [1, 1]]) rejects(1, 0, bad)
})

test('B2 六对双层模正反叠法等效，半成品可存档，错印指出实际多出的孔', () => {
  const solutions = []
  const holes = ['', '13456', '1236', '12356', '12346']
  for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) {
    if (a && a === b) {
      rejects(1, 1, [a, b])
      continue
    }
    const result = feedback(1, 1, [a, b])
    if (!result) solutions.push([a, b])
    else if (!a || !b) assert.match(result, /两层/)
    else {
      const extra = [...holes[a]].find(n => holes[b].includes(n) && !'136'.includes(n))
      assert.ok(extra)
      assert.ok(result.includes(`第${extra}孔`))
    }
  }
  assert.deepEqual(solutions, [[1, 2], [2, 1]])
  rejects(1, 1, [1, 5])
})

test('B3 从初态搜索全部合法按法，125种高度中恰好7个可达，两条两步解均成立', () => {
  const press = (state, i) => state.map((h, p) => h + (p === i ? -2 : 1))
  const start = [2, 2, 2]
  const queue = [start]
  const seen = new Set([String(start)])
  for (const state of queue) {
    for (const i of [0, 1, 2]) {
      const next = press(state, i)
      if (next.some(h => h < 0 || h > 4) || seen.has(String(next))) continue
      queue.push(next)
      seen.add(String(next))
    }
  }
  assert.equal(queue.length, 7)
  for (let i = 0; i < 125; i++) {
    const state = [i % 5, Math.floor(i / 5) % 5, Math.floor(i / 25)]
    assert.equal(validate(1, 2, state), seen.has(String(state)))
  }
  assert.deepEqual(queue.filter(s => !feedback(1, 2, s)), [[1, 4, 1]])
  for (const i of [0, 2]) {
    const one = press(start, i)
    assert.notEqual(feedback(1, 2, one), '')
    assert.equal(feedback(1, 2, press(one, 2 - i)), '')
  }
  assert.match(feedback(1, 2, [0, 3, 3]), /还差1格/)
  assert.match(feedback(1, 2, [4, 1, 1]), /高了3格/)
})

test('B4 24种小票排列逐一比对冷热、双拼和先后次序，冲突反馈与试机停格一致', () => {
  const solutions = []
  for (const state of permutations([0, 1, 2, 3])) {
    const temperatures = state.map(i => '热热冷冷'[i]).join('')
    const correct = ['冷热冷热', '热冷热冷'].includes(temperatures)
      && state.indexOf(3) === state.indexOf(0) + 1 && state.indexOf(2) < state.indexOf(1)
    const result = feedback(1, 3, state)
    assert.equal(correct, !result)
    const issue = bakeryOrderIssue(state)
    assert.equal(issue?.message ?? '', result)
    if (issue) {
      assert.ok(issue.index >= 0 && issue.index <= 3 && issue.other >= 0 && issue.other <= 3)
      assert.notEqual(issue.index, issue.other)
    } else solutions.push(state)
  }
  assert.deepEqual(solutions, [[2, 0, 3, 1]])
  rejects(1, 3, [2, 0, 3, 3])
})

test('C1 空货签和无重复的部分顺序可恢复，全部六个完整顺序只有一条能换到蜂蜜', () => {
  const solutions = []
  for (const order of permutations([0, 1, 2])) {
    for (let i = 0; i < 3; i++) assert.notEqual(feedback(2, 0, order.slice(0, i)), '')
    if (!feedback(2, 0, order)) solutions.push(order)
  }
  assert.deepEqual(solutions, [[0, 1, 2]])
  assert.match(feedback(2, 0, [0, 2]), /蜂屋.*花.*水/)
  rejects(2, 0, [1, 1])
  rejects(2, 0, [3])
})

test('C2 递归探索所有相邻无重复路线，九站覆盖且终点正确的两条中仅一条符合货序', () => {
  const complete = [], solutions = []
  const neighbors = [[1, 3], [0, 2, 4], [1, 5], [0, 4, 6], [1, 3, 5, 7], [2, 4, 8], [3, 7], [4, 6, 8], [5, 7]]
  function visit(path) {
    const last = path.at(-1)
    if (path.length === 9 && last === 8) complete.push(path)
    const result = feedback(2, 1, path)
    const issue = routeIssue(path)
    assert.equal(issue?.message ?? '', result)
    if (issue) assert.ok(issue.index >= 0 && issue.index < path.length)
    else solutions.push(path)
    for (let cell = 0; cell < 9; cell++) {
      const extended = [...path, cell]
      if (neighbors[last].includes(cell) && !path.includes(cell)) visit(extended)
      else rejects(2, 1, extended)
    }
  }
  visit([0])
  const correct = [0, 1, 2, 5, 4, 3, 6, 7, 8]
  assert.deepEqual(complete, [correct, [0, 3, 6, 7, 4, 1, 2, 5, 8]])
  assert.deepEqual(solutions, [correct])
  assert.equal(routeIssue(complete[1]).index, 2)
  assert.match(feedback(2, 1, [0, 1, 2, 5, 8]), /太早.*4篮/)
  rejects(2, 1, [])
  rejects(2, 1, [1])
})

test('C3 两种票向各24个模面，票乙旋正、模面左右镜像后恰有一个解', () => {
  const solutions = []
  for (const face of permutations([0, 1, 2, 3])) {
    assert.match(feedback(2, 2, [...face, 0]), /乙票/)
    const result = feedback(2, 2, [...face, 1])
    const printed = [face[1], face[0], face[3], face[2]]
    const bad = [0, 1, 3, 2].findIndex((symbol, i) => symbol !== printed[i])
    if (bad < 0) assert.equal(result, '')
    else assert.ok(result.includes(['左上', '右上', '左下', '右下'][bad]))
    if (!result) solutions.push(face)
  }
  assert.deepEqual(solutions, [[1, 0, 2, 3]])
  rejects(2, 2, [0, 0, 2, 3, 1])
  rejects(2, 2, [1, 0, 2, 3, 2])
})

test('C4 两种问题顺序乘六种动作排列，首个反例与站长的四张样本一致', () => {
  const solutions = []
  for (const first of [0, 1]) for (const actions of permutations([0, 1, 2])) {
    const state = [first, ...actions]
    const result = feedback(2, 3, state)
    const branch = first ? [1, 2, 0, 0] : [0, 2, 1, 0]
    const bad = [0, 1, 2, 2].findIndex((needed, sample) => actions[branch[sample]] !== needed)
    if (bad === -1) assert.equal(result, '')
    else assert.ok(result.includes(['普通站', '断轨处', '正常终点', '回程弯终点'][bad]))
    if (!result) solutions.push(state)
  }
  assert.deepEqual(solutions, [[1, 2, 0, 1]])
  rejects(2, 3, [0, 0, 1, 0])
  rejects(2, 3, [2, 0, 1, 2])
})
