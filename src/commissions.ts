import { check, defaults, puzzles, valid, type Step } from './chapter.ts'

import * as factory from './factory.ts'
import * as library from './library.ts'
import * as atelier from './atelier.ts'

export type Act = 0 | 1 | 2 | 3 | 4 | 5
const later = {3:factory,4:library,5:atelier}
const lateAct = (act: Act): act is 3|4|5 => act===3||act===4||act===5

const bakery: typeof puzzles = [
  {
    title: '是谁点的甜筒',
    goal: '找出出错的部件',
    instruction: '只有一处故障。按麦穗键看压板有没有送到位，再试试绕过压板的手动杆。选出要拆的部件。',
    hints: [
      '看看侧窗。选择叉送来的是麦穗板吗？它有没有压到刻线？',
      '手动推杆能烤出面包。送板也正常，中间跳过了什么？',
      '两种办法都试一次，选中间的麦穗板。',
    ],
    success: '翻过麦穗板，三个凸点全被抹平了！麦麦指了指炉边的模具盒，那里有四片孔模。',
  },
  {
    title: '隔着两层压花',
    goal: '压出三个泥点',
    instruction: '从背包里选两片不同的孔模。两层都透光才有泥点，只让第1、3、6孔透光。',
    hints: [
      '看看杆印之间的空位。哪些地方鼓起来会顶住外框？',
      '得挡住第2、4、5孔。找一张能同时挡住两个孔的模。',
      '把甲和乙叠在一起试压，哪张在上都行。',
    ],
    success: '三个泥点一齐鼓了起来。位置正好，可推杆有长有短，还得捏一捏。',
  },
  {
    title: '一团泥的三座山',
    goal: '让泥点刚好碰到推杆',
    instruction: '按一个泥点，它降两格，另两个各升一格。高度不能超出0到4格。对照尺子，调成1、4、1。',
    hints: [
      '泥会顺着小管流走。哪个泥点最需要别处流来的泥？',
      '中间得再升两格。让它从左右各收一格泥。',
      '先复位，再按左边和右边各一次，先按哪边都行。',
    ],
    success: '三根推杆都动了！麦麦递来一张联单，想把冷食和热食都试个遍。',
  },
  {
    title: '早餐联单',
    goal: '验收冷、热两种模式',
    instruction: '点两张换位，四份冷热交替。吐司后紧接草莓球，甜筒要比贝果早出。',
    hints: [
      '先找出不能拆开的双拼，再看看它俩是先冷还是先热。',
      '把双拼放在中间，两端一冷一热，甜筒就能排在贝果前面。',
      '从左到右排成甜筒、吐司、草莓球、贝果。',
    ],
    success: '面包装车啦！炉边也有张螺旋工单，写着“凸点已抹平”。咦，车怎么又开回来了？',
  },
]

const station: typeof puzzles = [
  {
    title: '一格货厢',
    goal: '把空罐换成蜂蜜',
    instruction: '货厢只能装一件东西。点站牌交出它要的货，换回下一件。三站各去一次，最后带回蜂蜜。',
    hints: [
      '从终点往回想。哪里能换到蜂蜜？',
      '蜂屋要花，花圃要水。哪里会收下车里的空罐？',
      '先到水塔换水，再到花圃换花，最后去蜂屋换蜂蜜。',
    ],
    success: '空罐换成了蜂蜜。把三枚站章排在沙盘上，再给九座小站送面包吧！',
  },
  {
    title: '九篮面包',
    goal: '沿途送遍九站',
    instruction: '从左上到右下，上下左右接轨，九站各走一次。沿途依次经过水塔、花圃、蜂屋。',
    hints: [
      '水塔和蜂屋都在角上。进站和出站各需要一条路。',
      '从起点向下会先到蜂屋。试试先向右，路过水塔后往中间走。',
      '从左上向右两格，下一格，向左两格，下一格，再向右两格。',
    ],
    success: '路线正确，九篮送达！补轨手没认出终点，竟然给出口接上了一段回程弯。',
  },
  {
    title: '反过来才算到站',
    goal: '重压终点章',
    instruction: '让两张票的缺口都朝上，拼出完整票印。点两块交换图案，盖章时模面会左右翻转。',
    hints: [
      '一颗心倒过来了。检查两张票的缺口朝向。',
      '正放的票印上排星、圆，下排心、花。盖章时每排左右交换。',
      '先把乙票转正，模面上排放圆、星，下排放花、心。',
    ],
    success: '终点章清楚了，补轨手却还在放行。看！它一见前面有轨，就不再看章了。',
  },
  {
    title: '有轨道也得停',
    goal: '教补轨手认出终点',
    instruction: '点问题牌换顺序，点两个动作换位。第一问答“有”就执行，答“无”才问下一题。让四种情况都通过。',
    hints: [
      '找出要执行同一个动作的两张样本。它们都有什么？',
      '普通站和回程终点都有轨，却只有一个该放行。先问哪一句能分清？',
      '先问有章吗，有就停靠。无章再查前轨，有轨放行，无轨补轨。',
    ],
    success: '火车停稳了！补轨手收起回程弯，捏了把小勺，在工单上盖了“已学会停靠”。',
  },
]

export const chapters = [puzzles, bakery, station, factory.puzzles, library.puzzles, atelier.puzzles]
export const lastAct = (chapters.length-1) as Act
export const puzzleCount = chapters.reduce((n,c)=>n+c.length,0)

const bakeryStarts = [[0, 0, 0], [0, 0], [2, 2, 2], [1, 0, 2, 3]]
const stationStarts = [[], [0], [0, 2, 3, 1, 0], [0, 0, 2, 1]]

export function initial(act: Act, step: Step): number[] {
  if (lateAct(act)) return later[act].initial(step)
  if (act === 0) return defaults(step)
  return [...(act === 1 ? bakeryStarts : stationStarts)[step]]
}

function distinct(values: number[], max: number): boolean {
  return values.every(n => n <= max) && new Set(values).size === values.length
}

function adjacent(a: number, b: number): boolean {
  return Math.abs(a % 3 - b % 3) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) === 1
}

export function validate(act: Act, step: Step, values: unknown): values is number[] {
  if (!Number.isInteger(step)||step<0||step>3) return false
  if (lateAct(act)) return later[act].validate(step,values)
  if (act === 0) return valid(step, values)
  if (!Array.isArray(values) || values.length > 9) return false
  for (const n of values) {
    if (!Number.isInteger(n) || n < 0) return false
  }
  const [a, b, c] = values
  if (act === 1) {
    switch (step) {
      case 0: return values.length === 3 && a <= 1 && b <= 1 && c <= 3
      case 1: return values.length === 2 && a <= 4 && b <= 4 && (!a || a !== b)
      case 2:
        // Each move adds one to every height modulo 3 while preserving six units of clay.
        return values.length === 3 && a + b + c === 6 && values.every(n => n <= 4 && n % 3 === a % 3)
      case 3: return values.length === 4 && distinct(values, 3)
    }
  }
  if (act === 2) {
    switch (step) {
      case 0: return distinct(values, 2)
      case 1: return a === 0 && distinct(values, 8) && values.every((n, i) => !i || adjacent(values[i - 1], n))
      case 2: return values.length === 5 && values[4] <= 1 && distinct(values.slice(0, 4), 3)
      case 3: return values.length === 4 && a <= 1 && distinct(values.slice(1), 2)
    }
  }
  return false
}

type Issue = { index: number; message: string }

export function bakeryOrderIssue(values: number[]): (Issue & { other: number }) | null {
  for (let i = 0; i < values.length; i++) {
    const n = values[i], prev = values[i - 1]
    if (i && (prev < 2) === (n < 2)) {
      return { index: i, other: i - 1, message: `第${i}、${i + 1}份都是${n < 2 ? '热' : '冷'}食，得换着来。` }
    }
    if ((prev === 0) !== (n === 3)) {
      return { index: i, other: n === 3 ? values.indexOf(0) : i - 1, message: n === 3 ? '草莓球来早了，它得紧跟在吐司后面。' : '吐司刚出炉，下一份得是草莓球。' }
    }
    if (n === 1 && values.indexOf(2) > i) {
      return { index: i, other: values.indexOf(2), message: '贝果出早了，麦麦得先拿到甜筒。' }
    }
  }
  return null
}

function checkBakery(step: Step, v: number[]): string {
  const [first, second, part] = v
  switch (step) {
    case 0:
      if (!first) return '按一下麦穗键，看看选择叉有没有把板送到位。'
      if (!second) return '拉一下手动杆，看看推杆和炉子能不能烤出面包。'
      return ['试验做完了，选出要拆下的部件吧。', '选择叉送对了板，也压到了刻线。', '', '手动推杆能烤面包，推杆和炉子都能用。'][part]
    case 1: {
      if (!first || !second) return '模框要装满两层，再选一片不同的孔模。'
      const blocked = [[], [2], [4, 5], [4], [5]]
      const extra = [2, 4, 5].find(i => !blocked[first].includes(i) && !blocked[second].includes(i))
      return extra ? `第${extra}孔多挤出一个泥点，顶住外框了。` : ''
    }
    case 2: {
      const target = [1, 4, 1]
      const i = target.findIndex((height, i) => height !== v[i])
      if (i < 0) return ''
      const delta = v[i] - target[i]
      return `第${[1, 3, 6][i]}孔的泥点${delta > 0 ? '高了' + delta + '格，顶住了' : '还差' + -delta + '格才够得到推杆'}。`
    }
    case 3: return bakeryOrderIssue(v)?.message ?? ''
  }
}

const stationNames = ['水塔', '花圃', '蜂屋']
const cargo = ['空罐', '水', '花', '蜂蜜']
function exchangeError(have: number, stop: number): string {
  return `${stationNames[stop]}要收${cargo[stop]}，车里装的却是${cargo[have]}。`
}

export function routeIssue(values: number[]): Issue | null {
  let traded = 0
  for (let index = 0; index < values.length; index++) {
    const cell = values[index]
    const stop = [2, 4, 6].indexOf(cell)
    if (stop >= 0) {
      if (stop !== traded) return { index, message: exchangeError(traded, stop) }
      traded++
    }
    if (cell === 8 && index < 8) {
      return { index, message: `到终点太早啦，还有${8 - index}篮面包没送。` }
    }
  }
  const index = values.length - 1
  if (index === 8) return null
  const canExtend = Array.from({length: 9}, (_, n) => n).some(n => adjacent(values[index], n) && !values.includes(n))
  return { index, message: canExtend ? `还剩${8 - index}篮，接上下一座小站吧。` : `还有${8 - index}篮没送，退几格换条路试试。` }
}

const samples = [
  { name: '普通站', rail: true, stamp: false, need: 0 },
  { name: '断轨处', rail: false, stamp: false, need: 1 },
  { name: '正常终点', rail: false, stamp: true, need: 2 },
  { name: '回程弯终点', rail: true, stamp: true, need: 2 },
]

function checkStation(step: Step, v: number[]): string {
  switch (step) {
    case 0:
      for (const [i, stop] of v.entries()) {
        if (stop !== i) return exchangeError(i, stop)
      }
      return v.length === 3 ? '' : `车里装着${cargo[v.length]}，找一站换货吧。`
    case 1: return routeIssue(v)?.message ?? ''
    case 2: {
      if (!v[4]) return '乙票的缺口还朝下，先把票转半圈。'
      const printed = [v[1], v[0], v[3], v[2]]
      const i = [0, 1, 3, 2].findIndex((mark, i) => mark !== printed[i])
      return i === -1 ? '' : `票面${['左上', '右上', '左下', '右下'][i]}角的印子不对，看看模面另一侧。`
    }
    case 3: {
      const [stampFirst, yes, thenYes, neither] = v
      const actions = ['放行', '补轨', '停靠']
      for (const {name, rail, stamp, need} of samples) {
        const first = stampFirst ? stamp : rail
        const second = stampFirst ? rail : stamp
        const action = first ? yes : second ? thenYes : neither
        if (action !== need) return `${name}应该${actions[need]}，补轨手却选了${actions[action]}。`
      }
      return ''
    }
  }
}

export function evaluate(act: Act, step: Step, values: number[]): string {
  if (act === 0) return check(step, values)
  if (!validate(act, step, values)) return '机关记录不完整，请复位后再试。'
  if (lateAct(act)) return later[act].evaluate(step,values)
  return act === 1 ? checkBakery(step, values) : checkStation(step, values)
}
