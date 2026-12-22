import assert from 'node:assert/strict'
import test from 'node:test'
import { check, defaults, puzzles, valid } from '../src/chapter.ts'

const initial = [[1, 1, 1, 1], [0], [0], Array(10).fill(0)]
const maxima = [1, 12, 2, 1]

test('四道题各有目标、规则、三档提示和修好后的故事', () => {
  assert.equal(puzzles.length, 4)
  for (const puzzle of puzzles) {
    assert.equal(puzzle.hints.length, 3)
    assert.equal(new Set(puzzle.hints).size, 3)
    for (const text of [puzzle.title, puzzle.goal, puzzle.instruction, puzzle.success, ...puzzle.hints]) {
      assert.equal(typeof text, 'string')
      assert.ok(text.trim())
    }
    assert.ok(puzzle.goal.length <= 12)
    assert.ok(puzzle.instruction.length <= 45)
  }
  assert.match(puzzles[3].success, /齿缝已填好/)
})

test('初始机关互相独立，校验拒绝残缺或越界的存档', () => {
  initial.forEach((start, step) => {
    const state = defaults(step)
    assert.deepEqual(state, start)
    assert.ok(valid(step, state))
    assert.notEqual(check(step, state), '')
    state[0] = 99
    assert.deepEqual(defaults(step), start)
    for (const bad of [null, undefined, 0, {}, '0', [], new Uint8Array(start),
      Array(start.length), start.slice(1), [...start, 0]]) {
      assert.equal(valid(step, bad), false)
    }
    for (let i = 0; i < start.length; i++) {
      for (const bad of [-1, maxima[step] + 1, .5, NaN, Infinity, false, null, '1', undefined]) {
        const broken = [...start]
        broken[i] = bad
        assert.equal(valid(step, broken), false)
        assert.notEqual(check(step, broken), '')
      }
    }
  })
})

// Freeze inputs so even a mutation that happened to give the right answer fails.
function enumerate(step, answer, verifyFailure) {
  const radix = maxima[step] + 1
  const count = radix ** answer.length
  const solutions = []
  for (let n = 0; n < count; n++) {
    const values = Object.freeze(answer.map((_, i) => Math.floor(n / radix ** i) % radix))
    assert.ok(valid(step, values))
    const feedback = check(step, values)
    assert.equal(typeof feedback, 'string')
    if (feedback === '') solutions.push(values)
    else {
      assert.ok(feedback.trim())
      verifyFailure(values, feedback)
    }
  }
  assert.deepEqual(solutions, [answer])
}

test('齿缝的16种组合只认一解，按顺序指出双齿或双槽', () => {
  const correct = [0, 1, 0, 1]
  enumerate(0, correct, (values, feedback) => {
    const index = values.findIndex((v, i) => v !== correct[i])
    assert.ok(feedback.includes(`第${index + 1}列`))
    assert.match(feedback, values[index] ? /顶住/ : /打滑/)
  })
})

test('13个时刻只有09:05合格，过早、过晚能分辨并报出相差的分钟', () => {
  enumerate(1, [7], ([tick], feedback) => {
    if (tick < 4) assert.match(feedback, /还没签收/)
    else if (tick < 7) assert.ok(feedback.includes(`还有${(7 - tick) * 5}分钟`))
    else assert.ok(feedback.includes(`卡了${(tick - 7) * 5}分钟`))
  })
})

test('导轮空置会空转，上轴同向，只有下轴反向', () => {
  enumerate(2, [2], ([slot], feedback) => {
    assert.match(feedback, slot === 0 ? /空转/ : /顺时针/)
  })
})

test('五拍鼓的1024种组合只认一解，窗和鸟按照实际播放顺序报告最早冲突', () => {
  const score = [[1, 0], [1, 1], [1, 1], [1, 0], [0, 0]]
  enumerate(3, [...'1111001100'].map(Number), (values, feedback) => {
    const first = score.findIndex(([window, bird], i) => values[i] !== window || values[i + 5] !== bird)
    assert.ok(feedback.includes(`第${first + 1}拍`))
  })
})
