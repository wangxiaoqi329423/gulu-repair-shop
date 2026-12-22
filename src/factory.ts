import type { Step } from './chapter.ts'

export const puzzles = [
  {
    title: '一把钥匙三根轴',
    goal: '让三根轴都蓄足力',
    instruction: '点钥匙上发条，转满两圈再点归零。每圈给本轴两格，给下一轴一格。三轴都要刚好达标。',
    hints: [
      '看钥匙下方的小字，发条的力会分给谁？最后一根还会传回第一根。',
      '走带要五格。如果它只转一圈，夹爪就算转满两圈，也只能凑到四格。',
      '走带转两圈，夹爪转一圈，弹簧保持零圈。三轴依次得到两格、五格、两格。',
    ],
    success: '咔嗒，三根轴一起转了！小鸭子伸长了脖子，脚下的盒子却溜到了隔壁。',
  },
  {
    title: '两条带，一只鸭',
    goal: '让小鸭和盒子对齐',
    instruction: '两条带各自循环。联动键让上带右移一格、下带左移一格。快进键只推下带向右两格。都对准中间。',
    hints: [
      '移出最右边的一格，就从最左边回来。向左也一样。',
      '只有联动键能移动小鸭，先把小鸭送到中间，再单独移动盒子。',
      '从起点按两次联动键，盒子会在第二格。再按三次快进，盒子依次到第四、第一、第三格。',
    ],
    success: '盒子刚好接住了小鸭。噗通！小鸭又从盒里弹了出来。圆仔抱住它，指了指盒底的弹簧。',
  },
  {
    title: '别把鸭子弹成鸟',
    goal: '配好两侧的弹簧',
    instruction: '先选左簧，再选右簧。两簧力数之和要等于六，两侧的力数乘臂长还要相等。再点可取下。',
    hints: [
      '总力六格才托得住小鸭，还得让托板水平，鸭子才不会打滑。',
      '左臂有两段，右臂只有一段。较长的左臂只需要右边一半的力。',
      '先放左边的二号簧，再放右边的四号簧。二加四等于六，二乘二等于四乘一。',
    ],
    success: '小鸭坐得稳稳的。可一开整机，夹爪就抱着它不放。圆仔翻出一条六拍纸带，里面一拍都没留空。',
  },
  {
    title: '给小鸭留一拍',
    goal: '把小鸭稳稳送走',
    instruction: '排六拍。夹爪先夹起再松开，走带先换盒再送走。换盒后等盒停稳，松爪后等弹簧回稳，各停一拍。',
    hints: [
      '换盒时脚下的托台会移走，先让小鸭离开托台。',
      '盒子晃动时不能松爪，弹簧晃动时不能送走。这两处都需要停一拍。',
      '依次点夹爪、走带、停拍、夹爪、停拍、走带。点纸带上的一拍可从那里重录。',
    ],
    success: '啪嗒，小鸭进盒了！圆仔从分机里抽出一张螺旋工单。各处竟都照着同一张单子在填空。快去图书馆查查原版手册！',
  },
]

const starts = [[0, 0, 0], [0, 3], [0, 0], []]
export const axes = ['夹爪', '走带', '弹簧']
export const goals = [2, 5, 2]
export const keys = ['夹爪', '走带', '停拍']

export function initial(step: Step): number[] {
  return [...starts[step]]
}

export function validate(step: Step, values: unknown): values is number[] {
  if (!Array.isArray(values) || values.length > 6) return false
  for (const n of values) if (!Number.isInteger(n) || n < 0) return false
  switch (step) {
    case 0: return values.length === 3 && values.every(n => n <= 2)
    case 1: return values.length === 2 && values.every(n => n < 5)
    case 2: return values.length === 2 && values.every(n => n <= 5) && (!values[0] || values[0] !== values[1])
    case 3: return values.every(n => n < keys.length)
    default: return false
  }
}

export function energy(turns: number[]): number[] {
  return turns.map((n, i) => 2 * n + turns[(i + 2) % 3])
}

export function moveBelts([duck, box]: number[], joint: boolean): number[] {
  return joint ? [(duck + 1) % 5, (box + 4) % 5] : [duck, (box + 2) % 5]
}

export type Phase = 'start' | 'lift' | 'roll' | 'ready' | 'land' | 'stable' | 'sent'
type Frame = { phase: Phase; text: string }
const transitions: Record<Phase, { key: number; frame: Frame; error: string }> = {
  start: { key: 0, frame: { phase: 'lift', text: '夹爪抱起小鸭' }, error: '换盒会移走托台，先夹起小鸭。' },
  lift: { key: 1, frame: { phase: 'roll', text: '盒子进站，还在晃' }, error: '脚下还是托台，先换上盒子。' },
  roll: { key: 2, frame: { phase: 'ready', text: '等一拍，盒子停稳了' }, error: '盒子还在晃，要停一拍。' },
  ready: { key: 0, frame: { phase: 'land', text: '松爪，弹簧压下去' }, error: '盒子空着呢，先松爪放下小鸭。' },
  land: { key: 2, frame: { phase: 'stable', text: '等一拍，弹簧回稳了' }, error: '弹簧还在晃，要停一拍。' },
  stable: { key: 1, frame: { phase: 'sent', text: '小鸭坐稳，出发！' }, error: '小鸭坐好了，走带送它出发吧。' },
  sent: { key: -1, frame: { phase: 'sent', text: '' }, error: '小鸭已经送走了。' },
}

// Animation and validation stop on the very same beat, even for a partial recording.
export function runTape(tape: number[]): { frames: Frame[]; error: string } {
  const frames: Frame[] = []
  let phase: Phase = 'start'
  for (const [i, key] of tape.entries()) {
    const rule: (typeof transitions)[Phase] = transitions[phase]
    if (rule.key !== key) {
      const error = key === 2 ? '这里不用等，六拍里只够停两次。' : rule.error
      return { frames, error: `第${i + 1}拍，${error}` }
    }
    frames.push(rule.frame)
    phase = rule.frame.phase
  }
  return { frames, error: phase === 'sent' ? '' : `还差${6 - tape.length}拍，接着录吧。` }
}

export function evaluate(step: Step, v: number[]): string {
  if (!validate(step, v)) return '工序记录不完整，请把机关复位。'
  switch (step) {
    case 0: {
      const levels = energy(v)
      const i = levels.findIndex((n, i) => n !== goals[i])
      if (i === -1) return ''
      const delta = levels[i] - goals[i]
      return `${axes[i]}轴${delta > 0 ? '多了' + delta : '还差' + -delta}格，别忘了${axes[(i + 2) % 3]}轴也给它送力。`
    }
    case 1: {
      if (v[0] !== 2) return '夹爪只能伸到中间，先让上带的小鸭到第三格。'
      return v[1] === 2 ? '' : `小鸭到了，盒子还在第${v[1] + 1}格。用快进键单独调下带。`
    }
    case 2: {
      const [left, right] = v
      if (!left || !right) return (left ? '右' : '左') + '边的簧座还空着。'
      if (left + right !== 6) return `总力${left + right}格，${left + right > 6 ? '太强，小鸭会弹出来。' : '太弱，托不住小鸭。'}`
      if (2 * left !== right) return `${2 * left > right ? '左' : '右'}边翘高了。左右两边的力数都要乘上臂长。`
      return ''
    }
    case 3: return runTape(v).error
  }
}
