export type Step = 0 | 1 | 2 | 3

export const puzzles = [
  {
    title: '齿缝去哪了',
    goal: '让两个轮子重新咬合',
    instruction: '上下两排已经对齐，每列要有一颗齿、一个槽。点下排的薄荷泥压出槽，再点就弹回来。',
    hints: [
      '沿着上排的齿印，一列一列往下看。',
      '上面凸出来的地方，下面得给它留个窝。上面有窝的地方呢？',
      '让下排第1、3格凹下去，第2、4格凸起来。',
    ],
    success: '咔哒，齿轮咬上了！泥屑里露出一道螺旋纹，一卷检修带也跟着弹了出来。',
  },
  {
    title: '找回卡住的那一分钟',
    goal: '找出小鸟卡住的时刻',
    instruction: '只有刚卡住时才留下完整的齿印。对照底单和沙漏，转动检修轮回看记录，每格五分钟。',
    hints: [
      '三只钟都走偏了。阿翎的底单上有邮局盖的时间戳。',
      '栗爷爷一签收，阿翎就翻了沙漏。最后一粒沙落下时，正好过了15分钟。',
      '从早上8点50分往后数三格，把检修轮停在9点05分。',
    ],
    success: '齿印旁还标着鸟轴的转向！把碎泥按进齿印里，就能压出一枚新导轮。',
  },
  {
    title: '倒着走的鸟',
    goal: '让鸟轴逆时针转',
    instruction: '相咬的两个轮子转向相反。点空轴装入导轮，也可以拖去另一根轴试试。',
    hints: [
      '从左边的驱动轮出发，看看右边的鸟轴想往哪边转。',
      '每咬合一次就反转一次。别漏掉下方那枚从动轮。',
      '把导轮装到下轴。经过三次咬合，鸟轴就会逆时针转。',
    ],
    success: '小鸟总算朝窗外探头了！鸟轴带起了五拍鼓，可窗和小鸟还得对好拍子。',
  },
  {
    title: '窗开了才好唱',
    goal: '让小鸟连叫两声',
    instruction: '上排开窗，下排探头，每拍一声。先开窗一拍，连唱两拍，鸟回窝时别关窗，第五拍全收好。',
    hints: [
      '最后一拍，窗要关上，小鸟也得待在窝里。',
      '连唱的两拍前后，都得留一拍只开窗。小鸟要从开着的窗户回家呀。',
      '窗那排升起第1至4格，鸟那排只升起第2、3格，其余都压低。',
    ],
    success: '咕、咕！三只钟终于走齐了。泥屑里的螺旋工单上，竟然写着“齿缝已填好”。',
  },
]

const lengths = [4, 1, 1, 10]
const maxima = [1, 12, 2, 1]

export function defaults(step: Step): number[] {
  return Array<number>(lengths[step]).fill(step === 0 ? 1 : 0)
}

export function valid(step: Step, values: unknown): values is number[] {
  if (!Number.isInteger(step) || !Array.isArray(values) || values.length !== lengths[step]) return false
  // Array#every skips holes, which would let an incomplete board through.
  for (const value of values) {
    if (!Number.isInteger(value) || value < 0 || value > maxima[step]) return false
  }
  return true
}

function checkBeats(values: number[]): string {
  // Check both tracks together in playback order, stopping at the earliest conflict.
  for (let beat = 1; beat <= 5; beat++) {
    const open = values[beat - 1]
    const out = values[beat + 4]
    if (beat === 1) {
      if (out) return '第1拍小鸟就想探头了。先开窗，等一拍再唱。'
      if (!open) return '第1拍窗还关着，小鸟得先等窗打开。'
    } else if (beat <= 3) {
      if (!open) return `第${beat}拍窗关早了，小鸟还没唱完两声。`
      if (!out) return `第${beat}拍小鸟在窝里，第${beat === 2 ? '一' : '二'}声没唱出来。`
    } else if (beat === 4) {
      if (!open) return '第4拍窗关早了，得给小鸟留一拍回窝。'
      if (out) return '第4拍小鸟还在窗外，要唱出第三声啦！'
    } else {
      if (out) return '第5拍小鸟又要探头了，最后一拍要把窗和鸟都收好。'
      if (open) return '第5拍小鸟回窝了，窗还开着呢。'
    }
  }
  return ''
}

export function check(step: Step, values: number[]): string {
  if (!valid(step, values)) return '这段检修记录不完整，请重置机关再试。'
  switch (step) {
    case 0: {
      const upper = [1, 0, 1, 0]
      const i = upper.findIndex((tooth, index) => tooth === values[index])
      if (i < 0) return ''
      return upper[i] ? `第${i + 1}列两颗齿顶住了，得给上面的齿留个窝。`
        : `第${i + 1}列上下都是槽，轮子打滑了。`
    }
    case 1: {
      const minutes = 8 * 60 + 30 + values[0] * 5
      const signed = 8 * 60 + 50
      if (minutes < signed) return '这时栗爷爷还没签收，沙漏也没翻过来呢。'
      const remaining = signed + 15 - minutes
      if (remaining > 0) return `沙子还在往下漏，离最后一粒落下还有${remaining}分钟。`
      if (remaining < 0) return `小鸟已经卡了${-remaining}分钟，齿印都挤歪了。`
      return ''
    }
    case 2:
      if (values[0] === 0) return '驱动轮在空转，得把导轮装到一根空轴上。'
      if (values[0] === 1) return '上路咬合了两次，鸟轴顺时针转，小鸟倒着缩回窝了！'
      return ''
    case 3:
      return checkBeats(values)
  }
}
