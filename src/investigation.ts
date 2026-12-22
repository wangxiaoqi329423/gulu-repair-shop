import type {Badge} from './story'
import type {landmarks} from './world'

type Prop = {
  key:keyof typeof landmarks.wide
  label:string
  action:string
  badge:Badge
  observation:string
  shape:string
  above?:boolean
}
type Room = {
  owner:Prop['key']
  props:[Prop,Prop,Prop,Prop]
  extra:Prop
  clue:string[]
}

export const rooms:Record<'factory'|'library'|'atelier',Room>={
  factory:{
    owner:'panda',
    props:[
      {key:'windup',label:'发条钥匙',action:'上弦',badge:'key',shape:'winder',observation:'三根轴围成一圈。夹爪带走带，走带带弹簧，弹簧又带动夹爪。'},
      {key:'belt',label:'双层传送带',action:'对位',badge:'duck',shape:'conveyor',observation:'上面的小鸭和下面的盒子都绕着五个位置转。底下多了一个快进键。'},
      {key:'spring',label:'盒底弹簧',action:'配簧',badge:'spring',shape:'coil',above:true,observation:'“两边的弹簧加起来要有六格力。”刻线从中间量起，左边两个单位长，右边一个单位长。'},
      {key:'duck',label:'抱紧小鸭的夹爪',action:'编排',badge:'duck',shape:'claw',observation:'夹爪一个劲儿地夹，纸带上连一点喘气的空隙都没有。盒子和弹簧都要等一拍才会稳。'}
    ],
    extra:{key:'order',label:'分机的工单',action:'工单',badge:'spiral',shape:'dispatch',observation:'工单上盖着薄荷色螺旋章，纸边露出半句“填平裂缝”。连纸带里的空拍都要填掉吗？'},
    clue:['钥匙转一圈，下一轴也会得到一点力。','联动键会同时带动两条带，快进键只动下面那条。','左臂比右臂长，需要的力更小。','走带换盒、松爪落鸭后都要停一下。']
  },
  library:{
    owner:'owl',
    props:[
      {key:'slips',label:'借书票',action:'核时',badge:'mail',shape:'loan',above:true,observation:'九点十分的借书票上有一枚薄荷色螺旋章，和圆仔拿出的工单严丝合缝。'},
      {key:'volumes',label:'三本借书',action:'配书',badge:'blue',shape:'books',above:true,observation:'三本书的书套都错了。只看里面的书芯，用三个借书人的话对一遍。'},
      {key:'peg',label:'木夹上的小孔',action:'拓印',badge:'clip',shape:'peg',above:true,observation:'两张拓片都是从同一块夹板拓的。每张都少一个孔，还多了同一滴墨。'},
      {key:'manual',label:'夹紧的书背',action:'抽带',badge:'green',shape:'open-book',observation:'书背藏着一张折页。带子一层压一层，压在上面的要先解开。'}
    ],
    extra:{key:'chime',label:'借书铃',action:'摇铃',badge:'spiral',shape:'desk-bell',observation:'叮！墨墨递来一本借阅簿。页角写着“旧修理铺的自动修理机叫补补，最爱借图册”。'},
    clue:['找到九点十分那张票，就能追到原版手册。','三条证词都可靠，认书芯的颜色。','用原图每一排的孔数去掉墨点。','压住别人的带子要先抽。']
  },
  atelier:{
    owner:'robot',
    props:[
      {key:'loose',label:'原样册散页',action:'装订',badge:'red',shape:'leaves',above:true,observation:'齿缝、凸点、终点和停顿都有各自的用处。把页边同形的孔连起来，就能装回册子。'},
      {key:'rollers',label:'送页齿轮箱',action:'校准',badge:'gear',shape:'cogs',above:true,observation:'送页轮每次转四分之一圈。中轮和两边咬在一起，点它会同时带动左右两轮。'},
      {key:'seal',label:'复核印章',action:'验印',badge:'spiral',shape:'wax',above:true,observation:'三枚章分别是保留、修复、先问。补补以前只用过第二枚。'},
      {key:'clip',label:'翻页夹',action:'修夹',badge:'clip',shape:'binder',above:true,observation:'夹子没等纸页翻过去就松开了。旁边有一行小字，听到第六拍的铃声才可以松手。'}
    ],
    extra:{key:'sample',label:'折角的说明书',action:'手册',badge:'green',shape:'handbook',observation:'“填平裂缝，先对照原样。”每次重启，坏掉的翻页夹都把第二句留在背面。散了页的原样册也没能提醒补补。'},
    clue:['接好四个地方送来的散页，手册就齐了。','送页轮对准正上方才能送进书页。','确定原样再动手。没法确定时，先问主人。','夹稳，拨页，听铃松手。']
  }
}
