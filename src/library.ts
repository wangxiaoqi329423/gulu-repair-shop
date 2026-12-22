import type { Step } from './chapter.ts'

export const puzzles = [
  {
    title: '谁借走了手册',
    goal: '找出螺旋章的主人',
    instruction: '工单上的螺旋章也出现在九点十分的借书票上。对照三条记录，点箭头校准每张票，一格十分钟。',
    hints: [
      '墨墨记着圆仔借书时离九点半还差多久。先拨好他的票。',
      '麦麦和阿翎相差二十分钟，圆仔在时间的正中间。前后各几格？',
      '麦麦八点五十，圆仔九点整，阿翎九点十分。阿翎的票上有螺旋章。',
    ],
    success: '阿翎来借过手册！她把书都送回来了，可书套穿错了。墨墨扶了扶眼镜，开始翻借书笔记。',
  },
  {
    title: '穿错外套的书',
    goal: '找出手册的书芯',
    instruction: '三人的话都可靠。票已按借书时间排好，红、绿、蓝指书芯颜色。点两本互换，把每本放回自己的借书票上。',
    hints: [
      '红书借得早，蓝书紧跟着它。先把这两本当成一对。',
      '圆仔排第二，又没借红书。这一对能放在第二、第三张票上吗？',
      '从左到右放红书、蓝书、绿书。阿翎借的绿书才是原版修理手册。',
    ],
    success: '绿书里果然有螺旋章。咦，书背夹得真紧！墨墨翻出配套的翻页木夹，夹板的孔却被泥糊住了。',
  },
  {
    title: '多出来的墨点',
    goal: '复原木夹的孔位',
    instruction: '黑点代表孔。两张拓片各漏印一个不同的孔，同一处又都沾了墨。按原图每排孔数，点木夹开孔或填回。',
    hints: [
      '没在任何拓片上出现的地方一定没有孔。先在木夹上点出两张拓片里所有的黑点。',
      '中排多了一个点。墨渍在两张拓片上都有，只有一张印到的反而是真孔。',
      '上排开左、右两孔，中排只开正中一孔，下排开左、中两孔。',
    ],
    success: '中排那滴墨蹭上了墨墨的鼻尖。木夹咔哒张开，露出四条叠在一起的装订带。书页被折进了缝里！',
  },
  {
    title: '书缝里的半句',
    goal: '展开藏住的书页',
    instruction: '每个交叉口都要先抽上面的带子。点左侧拉头编排顺序，点已编号的拉头可以从这步重排。',
    hints: [
      '沿着带子看到交叉处，边线完整的那条压在上面。',
      '钥匙压着小鸭，小鸭又压着螺旋。顺着螺旋带往左看，它和弹簧谁在上面？',
      '依次点钥匙、小鸭、螺旋、弹簧，再用木夹展开书页。',
    ],
    success: '“填平裂缝，先对照原样。”补补重启后只读到前半句，还弄丢了原样册！墨墨递来保管的散页。去旧修理铺找补补吧。',
  },
]

export const readers = ['麦麦', '圆仔', '阿翎']
export const times = ['8:40', '8:50', '9:00', '9:10', '9:20']
export const clocks = [
  ['墨墨', '九点半时，圆仔已借了半小时。'],
  ['阿翎', '我比麦麦晚借二十分钟。'],
  ['圆仔', '我的时间正好在她俩正中间。'],
]
export const statements = [
  ['圆仔', '我没借红书。'],
  ['麦麦', '红书比蓝书先借出去。'],
  ['阿翎', '红书和蓝书的票挨在一起。'],
]
export const books = ['红书', '绿书', '蓝书']
export const rows = ['上', '中', '下']
export const counts = [2, 1, 2]
export const rubbings = [
  [1,0,1, 0,0,1, 1,1,0],
  [1,0,1, 0,1,1, 0,1,0],
]
export const tabs = ['小鸭', '钥匙', '弹簧', '螺旋']
// Each tuple describes one visible crossing, top first.
export const crossings = [[1,0],[0,3],[3,2]]

export function initial(step: Step): number[] {
  return [[0,0,0], [1,0,2], Array<number>(9).fill(0), []][step]
}

export function validate(step: Step, v: unknown): v is number[] {
  if (!Array.isArray(v) || v.length > 9 || !Number.isInteger(step) || step < 0 || step > 3) return false
  if (step === 3 ? v.length > 4 : v.length !== [3,3,9][step]) return false
  for (const n of v) {
    if (!Number.isInteger(n) || n < 0 || n > [4,2,1,3][step]) return false
  }
  return (step !== 1 && step !== 3) || new Set(v).size === v.length
}

// The stage and the trial animation use the same first conflict.
type Issue = {message: string; index: number; marks: number[]}
const conflict = (message: string, index: number, ...marks: number[]): Issue => ({message, index, marks})
export function issue(step: Step, v: number[]): Issue | null {
  if (!validate(step,v)) return conflict('借阅记录不完整，复位后再试一次吧。',0)
  if (step === 0) {
    const [mai,yuan,ling] = v
    if (yuan !== 2) return conflict('墨墨记得，圆仔借书时离九点半还差三十分钟。',0,1)
    if (ling - mai !== 2) return conflict('阿翎比麦麦晚借二十分钟，两张票应该相差两格。',1,0,2)
    if (ling + mai !== 2 * yuan) return conflict('圆仔和前后两人相隔的时间应该一样长。',2,0,1,2)
  } else if (step === 1) {
    const red = v.indexOf(0), blue = v.indexOf(2)
    if (red === 1) return conflict('这张票是圆仔的，他说自己没借红书。',0,red)
    if (red > blue) return conflict('蓝书跑到红书前头去了。再听听麦麦怎么说。',1,red,blue)
    if (blue - red !== 1) return conflict('阿翎说红蓝两本的票挨在一起，中间不该夹着绿书。',2,red,blue)
  } else if (step === 2) {
    for (const [i,n] of counts.entries()) {
      const start = i*3
      const holes = v[start] + v[start+1] + v[start+2]
      if (holes !== n) return conflict(`原图${rows[i]}排有${n}个孔，木夹上开了${holes}个。`,i,start,start+1,start+2)
    }
    for (const [i,open] of v.entries()) {
      const marks = rubbings[0][i] + rubbings[1][i]
      const row = Math.floor(i/3)
      const position = rows[row] + '排' + ['左','中','右'][i%3] + '格'
      if (open && !marks) return conflict(position+'两张都空白。它们不会漏掉同一个孔。',row,i)
      if (!open && marks === 1) return conflict(position+'只有一张有点。墨迹在两张上都有，这个点是真孔。',row,i)
    }
  } else {
    for (const [i,n] of v.entries()) {
      const above = crossings.find(([upper,lower])=>lower===n && !v.slice(0,i).includes(upper))
      if (above) return conflict(`第${i+1}步抽不动，${tabs[above[0]]}带压着${tabs[n]}带。`,i,n,above[0])
    }
    if (v.length < 4) return conflict(`还有${4-v.length}条装订带，继续给拉头编号吧。`,v.length)
  }
  return null
}

export function evaluate(step: Step, v: number[]): string {
  return issue(step,v)?.message ?? ''
}
