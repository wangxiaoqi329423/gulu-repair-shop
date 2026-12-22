import type {Step} from './chapter.ts'

export const puzzles = [
  {
    title:'散页的线头',
    goal:'把四张散页装回原样册',
    instruction:'点两页或拖动换位。从上往下穿线，前页右孔接下一页同形的左孔。圆孔起，方孔收。',
    hints:[
      '方孔收线。哪一页只能放最后？再找出能接到它左孔的那一页。',
      '抓鸭页前面只能是火车页。剩下两页，从圆孔穿进齿轮页，再从星孔穿出来。',
      '从上往下排成齿轮、麦穗、火车、黄鸭。',
    ],
    success:'齿缝要留，抓鸭得等一拍。补补抱起订好的册子，三只送页轮却把它往三个方向拽！',
  },
  {
    title:'三轮同心',
    goal:'校准送页轮',
    instruction:'点一轮，指针顺时针走一格，紧挨它的轮子都逆时针走一格。让三根针同时指向正上方。',
    hints:[
      '先点左右两轮，让两边指针都朝上。中间那根还差几格？',
      '三个轮子各按一次，两边正反抵消，只有中间的指针逆时针走了一格。',
      '复位后，左轮点一次，中轮点两次，右轮点三次。顺序不限。',
    ],
    success:'三针归位，原样册送进了读口。补补掏出四枚扣片，“这次我想先学会什么时候不动手。”',
  },
  {
    title:'补补的练习',
    goal:'教补补比对原样',
    instruction:'每枚扣片原有两个凸点，问号处看不清。点右侧换章。确定相同就留，不同就修，拿不准先问。',
    hints:[
      '比对每个凸点的位置。原样印上的问号可能藏着凸点，也可能是平的。',
      '丙只有一个凸点看得清，另一个可能在两处。丁已经能看到两个凸点了。',
      '从上到下盖上保留、修复、先问、保留。丁的问号底下只能是平的。',
    ],
    success:'“拿不准要先问。那……你愿意修修我的翻页夹吗？我也想读完后半页。”补补伸出小木夹。',
  },
  {
    title:'翻页夹的心跳',
    goal:'帮补补读完整页',
    instruction:'点或拖到各步开始的拍子。夹紧后静等一拍，拨页占两拍，拨完立刻松夹。第六拍响铃时松夹。',
    hints:[
      '先听铃声，它定下了松夹的那一拍。从最后一步倒着数。',
      '松夹前的两拍都在拨页。再往前一拍，夹子得停着不动。',
      '夹紧选第2拍，拨页从第4拍开始，第6拍松夹。',
    ],
    success:'纸页轻轻落下。补补读出了后半句，“先对照原样。”它把木夹举得高高的，“我的第一张委托，修好啦！”',
  },
]

const starts = [[2,3,0,1], [1,2,3], [0,0,0,0], [1,2,5]]
export function initial(step:Step):number[]{return [...starts[step]]}

export function validate(step:Step,v:unknown):v is number[]{
  if(!Number.isInteger(step)||!Array.isArray(v)||v.length!==starts[step]?.length)return false
  for(const n of v){
    if(!Number.isInteger(n) || (step===3 ? n<1||n>6 : n<0||n>3))return false
  }
  return step!==0 || new Set(v).size===4
}

export const leaves=[
  {name:'齿轮',note:'留出齿缝',left:0,right:1},
  {name:'麦穗',note:'保留凸点',left:1,right:0},
  {name:'火车',note:'终点停靠',left:0,right:2},
  {name:'黄鸭',note:'抓鸭停一拍',left:2,right:3},
]
export const holes=['圆','星','三角','方']
export const wheels=['左','中','右']
export const directions=['上','右','下','左']

// A clutch engages the chosen wheel and only its immediate neighbours.
export function turn(v:number[],index:number):number[]{
  return v.map((n,i)=>(n+(index===i?1:Math.abs(index-i)===1?3:0))%4)
}

// -1 is a smudge on the original impression, never a missing stud on the object.
export const buckles=[
  {name:'甲',print:[1,0,1,0],actual:[1,0,1,0]},
  {name:'乙',print:[0,1,1,0],actual:[0,1,0,0]},
  {name:'丙',print:[1,-1,0,-1],actual:[1,0,0,1]},
  {name:'丁',print:[-1,1,0,1],actual:[0,1,0,1]},
]
export const marks=['待盖','保留','修复','先问']

export type Fault={index:number; message:string; beat?:number}

function binding(v:number[]):Fault|null{
  let next=0
  for(const [i,n] of v.entries()){
    const page=leaves[n]
    if(next!==page.left) return {index:i,message:`第${i+1}页要从${holes[next]}孔进，左边却是${holes[page.left]}孔。`}
    if(page.right===3 && i<3) return {index:i,message:`第${i+1}页已到方孔，还有${3-i}页没穿上。`}
    next=page.right
  }
  return null
}

function learning(v:number[]):Fault|null{
  for(const [i,{name,print,actual}] of buckles.entries()){
    const mismatch=print.findIndex((n,j)=>n!==-1 && n!==actual[j])
    const missing=2-print.filter(n=>n===1).length
    const unknown=print.filter(n=>n===-1).length
    const uncertain=missing>0&&missing<unknown
    const need=mismatch!==-1?2:uncertain?3:1
    if(v[i]===need)continue
    let message=`${name}的凸点和原样一一对得上。`
    if(!v[i]) message=`${name}还没盖章，点右边给它选一枚吧。`
    else if(mismatch!==-1)message=`${name}的第${mismatch+1}格和原样不同，少了一个凸点。`
    else if(uncertain)message=`${name}的第二个凸点可能在第2格，也可能在第4格。`
    else if(unknown)message=`${name}已经有两个凸点，问号处只能是平的。`
    return {index:i,message}
  }
  return null
}

function clip([grip,flip,release]:number[]):Fault|null{
  // Stop on the first mechanical conflict, before attempting the rest of the turn.
  if(release<=grip && release<=flip)return {index:2,beat:release,message:'还没夹稳，木夹就松开了。'}
  if(flip<=grip)return {index:1,beat:flip,message:'拨得太早，木夹还没夹住纸页。'}
  if(release<=flip && release<=grip+2)return {index:2,beat:release,message:'还没拨动纸页，木夹就松开了。'}
  if(flip===grip+1)return {index:1,beat:flip,message:'刚夹紧就拨页，少等了一拍。'}
  if(flip>grip+2)return {index:1,beat:grip+2,message:'静等一拍就要拨页，纸要滑走啦。'}
  if(release<flip+2)return {index:2,beat:release,message:'纸才翻到一半，木夹就松开了。'}
  if(release>flip+2)return {index:2,beat:flip+2,message:'纸已翻完，下一拍就得松夹。'}
  if(release!==6)return {index:2,beat:release,message:'铃还没响，整套动作要一起往后挪。'}
  return null
}

// The animation and the verdict use the same stopping point.
export function fault(step:Step,v:number[]):Fault|null{
  switch(step){
    case 0:return binding(v)
    case 1:{
      const i=v.findIndex(n=>n!==0)
      return i<0?null:{index:i,message:`${wheels[i]}轮指向${directions[v[i]]}，还没对准上方的金钉。`}
    }
    case 2:return learning(v)
    case 3:return clip(v)
  }
}

export function evaluate(step:Step,v:number[]):string{
  if(!validate(step,v))return '机关记录不完整，请复位后再试。'
  return fault(step,v)?.message??''
}
