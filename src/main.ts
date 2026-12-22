import './style.css'
import './town.css'
import './second-half.css'
import {audio} from './audio'
import {desk} from './desk'
import type {Step} from './chapter.ts'
import {chapters,initial,lastAct,puzzleCount,type Act} from './commissions.ts'
import {stories,ordinal,relics,type Badge} from './story'
import {rooms} from './investigation'
import {asset,world,type Place} from './world'
import {openBook,fresh} from './save'
import {act,card,icon,item,line,minor,primary,round,tag,tool,type Icon} from './ui'

const hud=document.getElementById('hud')!, spots=document.getElementById('spots')!,
  overlay=document.getElementById('overlay')!, note=document.getElementById('note')!,
  warning=document.getElementById('saveAlert')!, work=document.getElementById('work')!
const {book:b,save}=openBook({
  getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)
}, msg=>warning.textContent=msg)
warning.onclick=save
const bench=desk(b,save,win)
let place:Place='shop'
let stack:string[]=[], selected=new Set<string>(), hint=1
let timer=0
const top=()=>stack[stack.length-1]
const low=()=>b.lessMotion||matchMedia('(prefers-reduced-motion: reduce)').matches
const story=()=>stories[b.act]
const current=()=>chapters[b.act][b.step]
const upcoming=():Act=>b.act<lastAct&&b.finished&&b.pending===null?(b.act+1) as Act:b.act
const complete=()=>b.finished&&b.act===lastAct
const room=()=>place==='factory'||place==='library'||place==='atelier'?rooms[place]:undefined
const interrupted=()=>b.resume==='receipt'||b.resume==='feast'||b.resume==='ending'
const launchLabel=()=>b.pending!==null?'查看成果':b.resume==='receipt'?'收下回执':b.resume==='feast'?'一起吃早餐':
  complete()?'回顾结局':b.finished?'拆开新信':b.started?'继续修理':'拆开来信'
const total=()=>b.finished?4:b.step
const ready=()=>b.started&&!b.finished
function say(message:string){
  clearTimeout(timer)
  note.textContent=message
  timer=window.setTimeout(()=>note.textContent='',3200)
}
function renderSpots(){
  const p=world.markers
  function spot(point:[number,number],action:string,label:string,style='',inside=''){
    return `<button class="spot ${style}" style="left:${point[0]*100}%;top:${point[1]*100}%" data-act="${action}" aria-label="${label}">${inside}</button>`
  }
  if(place==='shop'){
    spots.innerHTML=spot(p.mail,'start','信箱','mailbox')+spot(p.post,'post','邮差阿翎','postman')
    return
  }
  const badge=(key:Icon)=>`<i class="pin">${icon(key)}</i>`
  const target=(pt:[number,number],go:string,above=false)=>{
    const pos:[number,number]=[Math.min(.788,Math.max(pt[0],.212)),pt[1]]
    return b.finished?'':spot(pos,'repair',go,above?'priority above':'priority',`<span>${icon('find')}${go}</span>`)
  }
  const site=room()
  if(site){
    const active=site.props[b.step]
    const all=[...site.props,site.extra]
    spots.innerHTML=spot(p[site.owner],site.owner,story().owner,'npc '+site.owner+'-spot',badge('talk'))+
      all.map((prop,i)=>spot(p[prop.key],i===b.step?'repair':'look-'+i,prop.label,prop.shape)).join('')+
      target(p[active.key],active.action,active.above)
    return
  }
  if(place==='bakery'){
    spots.innerHTML=spot(p.baker,'baker','面包师麦麦','npc',badge('talk'))+
      spot(p.oven,b.step===0?'repair':'oven','草莓双用炉','oven-door')+
      spot(p.lever,'lever','查看手动杆','handle')+
      spot(p.box,b.step===1?'repair':'box','模具盒','small-prop')+
      spot(p.knobs,b.step===2?'repair':'rods','三根推杆','rodset')+
      spot(p.orders,b.step===3?'repair':'orders','早餐联单','small-prop')+
      target([p.oven,p.box,p.knobs,p.orders][b.step],['试炉',b.seen.box?'叠模':'孔模','捏泥','联单'][b.step],b.step>0)
    return
  }
  if(place==='station'){
    spots.innerHTML=spot(p.chief,'chief','站长嘟叔','npc',badge('talk'))+
      spot(p.train,b.step===0?'repair':'train','早餐车','train-body')+
      spot(p.arm,b.step===3?'repair':'arm','补轨手','crane')+
      spot(p.map,b.step===1?'repair':'route-map','九站沙盘','route-map')+
      spot(p.tickets,b.step===2?'repair':'tickets','两张旧票','tickets-pile')+
      target([p.train,p.map,p.tickets,p.arm][b.step],['换货','接轨',b.seen.tickets?'翻印':'旧票','调试'][b.step],b.step===1||b.step===2)
    return
  }
  const main=[p.axle,p.face,p.axle,p.bird][b.step]
  const go=['取印','检修带',b.cast?'装导轮':'压模','五拍鼓'][b.step]
  spots.innerHTML=spot(p.master,'master','栗爷爷','npc',badge('talk'))+
    spot(p.glass,'glass','查看沙漏','sand',b.step===1&&!b.seen.glass?badge('find'):'')+
    spot(p.bell,'bell','敲一敲铃铛','bell')+
    (world.tall?spot([.185,.137],'face','挂钟','smallclock')+spot([.91,.30],'face','架子上的时钟','smallclock'):spot([.76,.425],'face','架子上的时钟','shelf'))+
    spot(p.face,b.step===1?'repair':'face','母钟表盘','face')+
    spot(p.bird,b.step===3?'repair':'bird','报时鸟','birdie')+
    spot(p.axle,'repair','打开齿轮舱','hatch',b.step===0?item('mud'):'')+
    target(main,go)
}
function draw(){
  document.body.classList.remove('marking')
  world.switch(place,total(),low())
  renderSpots()
  if(place==='shop'){
    const start=launchLabel()
    const i=interrupted()?b.act:upcoming()
    const label=complete()&&b.pending===null?'六章完成 · '+puzzleCount+' / '+puzzleCount:ordinal[i]+'　·　'+stories[i].shop
    hud.innerHTML=`<div class="topbar shopbar">
      ${act('journal','委托簿',item('book')+'委托簿','journal')}
      <div class="utilities">${round('mute',b.music||b.sound?'静音':'打开声音',b.music||b.sound?'sound':'mute')}${round('settings','设置','settings')}</div>
    </div><div class="welcome">${b.started?'<div class="where">'+label+'</div>':''}${act('start',start,item(complete()?'stamp':ready()?'gear':'mail')+start+icon('next'),'primary launch')}</div>`
  }else{
    hud.innerHTML=`<div class="topbar gamebar">
      ${round('pause','暂停','pause')}
      ${act('repair','当前目标',`<span><small>${story().shop}　·　${total()} / 4</small>${b.finished?'委托已完成':current().goal}</span>`,'task')}
      ${round('mark','标出调查点','find')}
    </div><div class="tools">${tool('bag','背包','bag')}${tool('clue','线索','book')}${tool('hint','提示','hint')}</div>`
  }
}
function home(){
  if(interrupted()){b.resume='scene';save()}
  bench.close(); place='shop'; dismiss(); draw()
}
function start(){
  if(b.pending===null&&!interrupted()){
    if(complete()){open('finale');return}
    if(!b.started||b.finished){audio.fx('paper');open('letter');return}
  }
  place=story().place; dismiss();draw()
  if(b.pending!==null){open('success');return}
  switch(b.resume){
    case 'scene':return
    case 'intro':open('intro');return
    case 'desk':repair();return
    case 'ending':open('finale');return
    case 'receipt':case 'feast':open(b.resume);return
  }
}
function enter(){
  if(b.finished){
    b.act=upcoming();b.finished=false;b.step=0
    b.board=initial(b.act,0);b.hints=[0,0,0,0]
  }
  b.started=true;b.seen.mail=true;b.resume='intro';save();start()
  audio.fx(b.act===0?'bird':'ding')
}
function repair(){
  if(b.finished){open('receipt'); return}
  if(b.pending!==null){open('success');return}
  if(b.act===0&&b.step===0&&!b.printed){open('print');return}
  if(b.act===0&&b.step===2&&!b.cast){open('bag');return}
  if(b.act===1&&b.step===1&&!b.seen.box){open('box');return}
  if(b.act===2&&b.step===2&&!b.seen.tickets){open('tickets');return}
  dismiss()
  bench.show()
  if(b.resume!=='desk'){b.resume='desk';save()}
  layers()
}
function win(){
  const s=b.step
  b.pending=s;b.resume='scene'
  if(s===3)b.finished=true
  else{b.step=(s+1) as Step;b.board=initial(b.act,b.step)}
  save()
  bench.close()
  draw()
  audio.fx('success')
  world.cheer()
  open('success')
}
function layers(){
  const paused=stack.includes('pause')||stack.includes('settings')
  audio.pause(paused)
  world.pause(paused||bench.active)
  for(const el of [spots,hud])el.toggleAttribute('inert',!!stack.length||bench.active)
  work.toggleAttribute('inert',!!stack.length)
  document.body.classList.toggle('paused',paused)
}
function dismiss(){stack=[];renderModal()}
function open(name:string){
  if(name==='bag')selected.clear()
  if(name==='hint')hint=1
  if(name==='master'||name==='glass'||name==='mail'){
    b.seen[name==='master'?'hamster':name]=true;save()
    bench.updateEvidence();renderSpots()
  }
  stack.push(name)
  note.textContent=''
  renderModal()
}
function back(){
  if(top()==='receipt'){home();return}
  if(top()==='finale'||top()==='feast'){claim();return}
  if(top()==='success'){next();return}
  if(top()==='intro'){b.resume='scene';save()}
  if(stack.length){stack.pop();renderModal()}
  else if(bench.active){bench.close();b.resume='scene';save();layers()}
  else if(place!=='shop')open('pause')
}
function claim(){
  b.resume='receipt';save();dismiss();audio.fx('stamp');open('receipt')
}
function next(){
  b.pending=null
  if(!b.finished){save();dismiss();return}
  if(b.act!==2&&!complete()){claim();return}
  b.resume=complete()?'ending':'feast'
  save();dismiss();audio.fx('ding');open(complete()?'finale':'feast')
}
function picture(key:Badge){
  const n=relics.indexOf(key)
  if(n>=0)return `<span aria-hidden="true" class="relic relic-${n}"></span>`
  return typeof key==='number'?`<span aria-hidden="true" class="treat treat-${key}"></span>`:item(key as Parameters<typeof item>[0])
}
function rowAction(action:string,kind:Badge,title:string,sub:string){
  return act(action,title,`${picture(kind)}<span><b>${title}</b><small>${sub}</small></span>${icon('next')}`,'list-action')
}
function hero(key:Badge){return `<div class="figure">${picture(key)}</div>`}
function portrait(kind:string){return `<div class="portrait ${kind}"></div>`}
function journal(){
  const rows=stories.map((st,i)=>{
    const title=ordinal[i]+'　'+st.shop
    if(i>b.act)return i===upcoming()&&b.pending===null&&!interrupted()?rowAction('start','mail',title,'新来信 · '+st.title):
      '<div class="future">'+title+'　·　等待来信</div>'
    if(i<b.act||b.finished)return rowAction('past-'+i,st.seal,title,'已完成 4/4 · 查看回执')
    return rowAction('start',st.seal,title,(b.started?'修理中':'新委托')+'　'+total()+' / 4')+
      `<div class="progress">${chapters[b.act].map((q,j)=>`<div class="${j<total()?'done':j===b.step?'now':''}"><em>${j<total()?icon('check'):j+1}</em>${j<=b.step?q.title:'尚未发现'}</div>`).join('')}</div>`
  }).join('')
  return card('委托簿',tag('修理进度　·　'+(b.act*4+total())+' / '+puzzleCount)+'<div class="case-list">'+rows+'</div>'+
    primary('start',launchLabel()),'journal-sheet')
}
function receipt(i:number,archive=false){
  const s=stories[i]
  return card(s.title,tag(ordinal[i]+' · 委托完成')+hero(s.seal)+
    '<p>'+s.receipt+'</p><div class="receipt stamp-sign"><b>四项修理全部完成</b><span>'+s.report+'</span></div>'+
    '<p class="fine">'+s.next+'</p>'+
    (archive?primary('close','返回委托簿')+([2,lastAct].includes(i)?minor(i===2?'memory-feast':'memory-ending','重温这一幕'):''):
      i===lastAct?primary('home','回到修理铺')+minor('restart','重玩整个故事'):
      primary('advance','下一站 · '+stories[i+1].shop,item('mail'))+minor('home','回到修理铺')),'reward report',archive)
}
function meeting(first:boolean){
  const s=story()
  return card(s.owner,portrait(s.portrait)+'<p>'+(first?s.intro:s.replies[b.step])+'</p>'+
    primary('close',first?'我来看看':'知道了'),'dialogue')
}
function options(paused:boolean){
  const toggle=(key:string,label:string,on:boolean)=>act(key,label,label+`<span class="switch ${on?'on':''}">${on?'开':'关'}</span>`,'toggle')
  return card(paused?'歇一会儿':'修理铺设置',
    toggle('music','背景音乐',b.music)+toggle('sound','互动音效',b.sound)+toggle('motion','减少动态',b.lessMotion)+
    `<p class="fine">${warning.textContent?'本次进度尚未保存':'进度会自动保存在本机'}</p>`+
    primary('close',paused?'继续修理':'完成')+
    (paused?minor('home','返回修理铺'):b.started?minor('restart','重新开始故事'):''))
}
function bag(){
  const site=room()
  if(site){
    const active=site.props[b.step]
    const mementos:Badge[]=['spiral','spiral','red']
    const names=['车站的螺旋印','玩具厂的工单','墨墨的散页']
    const notes=['查看夹爪分机的工单','核对借阅簿上的印记','查看缺了半句的手册']
    return card('修理背包',rowAction('repair',active.badge,active.label,'使用道具 · '+current().goal)+
      rowAction('look-4',mementos[b.act-3],names[b.act-3],notes[b.act-3])+
      site.props.slice(0,b.step).map((entry,i)=>rowAction('look-'+i,entry.badge,entry.label,'已检修 · '+story().wins[i])).join(''))
  }
  if(b.act===1)return card('修理背包',
    rowAction('box','stamp','四片孔模',b.seen.box?b.step<2?'已收好，带去压泥点':'叠模完成，模具已收回':'炉边的盒子里有工具')+
    (b.step>=1?rowAction('repair','mud','麦穗板',['','取下的平板，缺了三个凸点','泥点位置已定，调一调高度','已装好，可以试出餐'][b.step]):'')+
    rowAction('orders',0,'早餐联单','麦麦写的冷、热双拼顺序'))
  if(b.act===2)return card('修理背包',
    rowAction('repair',b.step===0?4:6,b.step===0?'随车小罐':'蜂屋的蜂蜜',b.step===0?'带到水塔里装水':'和吐司最配的伴手礼')+
    rowAction('tickets','mail','两张旧票',b.seen.tickets?'已收好，缺口能分出上下':'沙盘右边的旧车票')+
    (b.step===3?rowAction('repair','stamp','终点章','盖得清清楚楚，去教补轨手认章'):''))
  const toCast=b.step===2&&!b.cast
  const piece=(key:'mud'|'stamp',title:string)=>act(key,title,item(key)+title,`piece ${selected.has(key)?'chosen':''}`)
  if(toCast)return card('压一枚导轮',`<p>选中碎泥和齿印模，把两样东西合在一起。</p>
    <div class="pieces">${piece('mud','导轮碎泥')}<b>＋</b>${piece('stamp','齿印模')}</div>`+
    (selected.size===2?primary('cast','压制导轮'): `<p class="fine">已选 ${selected.size} / 2</p>`))
  return card('修理背包',
    rowAction(b.step===0?'repair':'clue','mud','记印泥盒',b.printed?'保留着第一枚齿印':'压在齿轮上，印出它的形状')+
    (b.cast?rowAction('repair','gear','黏土导轮',b.step>2?'已装到下轴':b.board[0]?'已安装，可以更换位置':'带到齿轮舱使用'):'')+
    rowAction('mail','mail','投递底单','阿翎留下的时间记录')+
    (b.step===0&&!b.printed?primary('repair','使用记印泥盒'):''))
}
function clues(){
  const site=room()
  if(site){
    const p=site.props[b.step]
    return card('线索本',tag(ordinal[b.act]+' · '+current().title)+
      rowAction(site.owner,story().seal,story().owner+'的证词',site.clue[b.step])+
      rowAction('look-'+b.step,p.badge,p.label,'仔细查看当前的部件')+
      rowAction('look-4',site.extra.badge,site.extra.label,'追查螺旋印记的来历')+
      primary('repair',p.action,icon('find')))
  }
  if(b.act===1)return card('线索本',
    rowAction('baker',2,'麦麦的要求','烤面包和做冰淇淋都要保留')+
    rowAction('lever','gear','炉子的侧边','手动杆能绕过麦穗板')+
    rowAction('rods','mud','推杆和孔位','用两层孔模挡住多余的泥')+
    rowAction('orders',0,'双拼的规矩','看联单上的顺序')+
    line('螺旋纹','钟表店的工单写着“齿缝已填好”。'+(b.step?'麦穗板上也有一模一样的印记。':'')))
  if(b.act===2)return card('线索本',
    rowAction('chief',7,'嘟叔的证词','早餐车已经绕了七圈')+
    rowAction('route-map',5,'九站沙盘',b.step?'水塔 → 花圃 → 蜂屋':'有三座小站能换货')+
    rowAction('tickets','stamp','终点车票','缺口朝上才正放')+
    rowAction('arm','gear','补轨手','看车站的停靠规则')+
    line('螺旋纹','填好齿缝、抹平凸点。补轨手也在把所有空隙补齐……'))
  return card('线索本',rowAction('mail','mail','阿翎的底单','签收时间　08:50')+
    rowAction('glass','glass','钟旁的沙漏',b.seen.glass?'漏完一整漏要 15 分钟':'查看沙漏刻字')+
    rowAction('master','bird','栗爷爷的证词',b.seen.hamster?'最后一粒沙落下时，鸟卡住了':'去问问栗爷爷')+
    (b.printed?line('齿印','每一颗齿都需要一个槽。'):'')+
    (b.step>=2?line('检修带','相邻的两只齿轮，转向相反。鸟轴应当逆时针转。'):'')+
    (b.step===3?line('报时图','先开窗一拍，叫两声，收鸟一拍后再关窗。'):''))
}
function modalContent(key:string){
  const msg=(title:string,text:string,pic:Badge)=>card(title,hero(pic)+'<p>'+text+'</p>'+primary('close','记住了'))
  if(key.startsWith('past-'))return receipt(Number(key.slice(-1)),true)
  const site=room()
  if(key.startsWith('look-')&&site){
    const i=Number(key.slice(-1)),prop=[...site.props,site.extra][i]
    return card(prop.label,hero(prop.badge)+'<p>'+prop.observation+'</p>'+
      (i===b.step?primary('repair',prop.action):primary('close','记住了')))
  }
  switch(key){
    case 'letter':{
      const s=stories[upcoming()]
      return card(s.title,tag(ordinal[upcoming()]+' · '+s.shop)+`
        <div class="letter"><b>致新来的修理师</b><p>${s.letter}</p>
        <p class="sign">${s.shop}　${s.owner}</p></div>`+primary('enter','前往'+s.shop,icon('play')),'letter-card')
    }
    case 'intro':return meeting(true)
    case 'post':return card('邮差阿翎',portrait('post')+'<p>'+
      (complete()?'新铺盖扳手，旧铺盖螺旋。往后可不会再投错啦！':b.finished?story().next:[
        '信封上只写着“咕噜镇修理铺”。老店早关门了，我就送到你这儿来啦！',
        '我把来信舔干净了。唔，草莓味儿的！','嘟叔请我送封急信。刚飞过火车头，那封信又追上我啦！',
        '圆仔寄了这么大一个盒子。我还以为里面装的是空气味的蛋糕呢。',
        '三个人的书都是我帮忙还的。糟糕，我好像把书套套错啦！',
        '这回我给补补递了信。它怕把信封拆坏，已经问了我三遍能不能撕开。'
      ][b.act])+'</p>'+primary('start',launchLabel()),'dialogue')
    case 'journal':return journal()
    case 'settings':case 'pause':return options(key==='pause')
    case 'print':return card('齿缝去哪了',hero('mud')+'<p>薄荷泥把齿缝填满了。用记印泥盒压一下，看看两排齿原本该怎么咬合。</p>'+primary('print-now','压取齿印',item('stamp')))
    case 'bag':return bag()
    case 'clue':return clues()
    case 'mail':return msg('投递底单','今早 <b>08:50</b>，钟表店签收。<br>阿翎说：“栗爷爷一签收，我就把满沙漏翻了过来！”','mail')
    case 'glass':return msg('钟旁的沙漏','底座刻着一行小字。<br>“一整漏，正好 <b>15 分钟</b>。”','glass')
    case 'bird':return msg('报时鸟','咕……！<br>第二声叫不出来，三只钟就没法一起对时。','bird')
    case 'face':return msg('走偏的母钟','三只钟的读数都不可靠。幸好邮差阿翎每次送信都会留下底单。','gear')
    case 'master':case 'baker':case 'chief':case 'panda':case 'owl':case 'robot':return meeting(false)
    case 'oven':return msg('草莓双用炉',b.step<3?'冰淇淋完好无损，烤面包却得靠手推。还能看见炉膛里的小火苗。':'按下麦穗键，闻到了面包香！再按雪花键，甜筒也能做啦。',2)
    case 'lever':return msg('手动杆','这根杆子绕过选择叉和麦穗板，直接带动推杆。用它可以单独试试炉子。','gear')
    case 'box':return card('麦麦的模具盒',hero('stamp')+
      '<p>甲、乙、丙、丁四片孔模。拆下麦穗板后，叠起两片孔模，软泥会从透光的孔里挤出来。</p>'+
      (!b.seen.box?primary('take-box','收进背包'):b.step===1?primary('repair','叠放孔模'):primary('close','收好了')))
    case 'orders':return msg('麦麦的早餐联单','四份冷热交替。吐司后面紧跟草莓球，甜筒要比贝果早出。',3)
    case 'rods':return msg('推杆的刻线','推杆只对着第 1、3、6 孔，其余的地方全是外框。对照尺子，三处高度要依次为 1、4、1。','mud')
    case 'train':return msg('早餐车','嘟叔说，火车已经绕了七圈。这次得让它认得终点，带着蜂蜜停下来。',7)
    case 'route-map':return msg('九站沙盘','左上角发车，右下角到站。每站配送一篮面包，九座小站各走一次。水塔要空罐，花圃要水，蜂屋要花。',5)
    case 'tickets':return card('两张旧车票',hero('mail')+
      '<p>一张被雨淋湿，一张被太阳晒褪了色。幸好各剩半枚终点章！票的缺口应该朝上。</p>'+
      (!b.seen.tickets?primary('take-tickets','收进背包'):b.step===2?primary('repair','拼出终点章'):primary('close','收好了')))
    case 'arm':return msg('补轨手','机身印着螺旋纹。规则牌上写着，到了终点就得停，其他地方有轨放行，没轨补轨。','gear')
    case 'hint':return card('小提示',hero('hint')+tag('第 '+hint+' 级　·　'+current().title)+
      '<p>'+current().hints[hint-1]+'</p>'+primary('close','再试试看')+
      (hint<=2?minor('more',hint===1?'再给点提示':'查看完整解法'):minor('less','回到第一条')))
    case 'success':{
      const s=b.pending??0, data=story()
      return card(data.wins[s],hero(data.prizes[s])+tag(data.shop+'　·　'+(s+1)+' / 4')+
        '<p>'+chapters[b.act][s].success+'</p>'+primary('next',s===3?b.act===2?'一起吃早餐':complete()?'看看补补':'收下回执':'继续调查'),'reward',false)
    }
    case 'receipt':return receipt(b.act)
    case 'memory-feast':case 'feast':return card('趁面包还热',
      '<img class="feast" src="'+asset('feast')+'" alt="阿翎、栗爷爷、麦麦、嘟叔在车站分享蜂蜜吐司和冰淇淋">'+
      '<p>“先别修了，给你留了最大的一片！”<br>麦麦用补轨手捏的小勺，给热吐司添了一大勺蜂蜜。</p>'+
      '<div class="postscript"><b>阿翎的附言</b>　新铺盖扳手，旧铺盖螺旋。我把补轨手的学习报告送去了旧铺。信刚投进去，里面就传来一声“收到”！</div>'+
      (key==='feast'?primary('receipt','收下车站回执'):primary('close','返回回执')),'ending',false)
    case 'memory-ending':case 'finale':return card('明天，一起开门吧',
      '<img class="feast" src="'+asset('homecoming')+'" alt="补补翻过书页，和阿翎、圆仔、墨墨一起举起螺旋回执">'+
      '<p>补补第一次读完了整句话。<br>它收回正要抹平书角的小手，问墨墨：“这个折角，要留下吗？”</p>'+
      '<div class="postscript"><b>墨墨点点头。</b>　“那是我的书签。”<br>天黑以前，阿翎又送来一封信。里面只有一把旧铺的钥匙，和补补歪歪扭扭的一行字。“明天，能和你一起开门吗？”</div>'+
      (key==='finale'?primary('receipt','好呀，搭档！'):primary('close','返回回执')),'ending',false)
    case 'reset':return card('复位机关？','<p>只重置这一题，保留所有证据和之前的修理进度。</p>'+primary('confirm-reset','复位本题')+minor('close','取消'))
    case 'restart':return card('从第一章重新开始？','<p>六章的解谜进度和回执都会清空，保留声音和动态设置。</p>'+primary('confirm-restart','确定重新开始')+minor('close','取消'))
    default:return ''
  }
}
function renderModal(){
  layers()
  overlay.className=top()==='journal'?'journal-open':top()||''
  overlay.innerHTML=stack.length?modalContent(top()):''
  overlay.scrollTop=0
}
function route(name:string){
  if(bench.busy&&name!=='pause'&&name!=='exit')return
  if(!['test','bell','start','print-now','cast','mute'].includes(name))audio.fx('tap')
  switch(name){
    case 'start':dismiss();start();break
    case 'advance':home();start();break
    case 'receipt':claim();break
    case 'take-tickets':case 'take-box':{
      const box=name==='take-box'
      b.seen[box?'box':'tickets']=true
      save();dismiss();draw();audio.fx('pop')
      if(b.step===(box?1:2))repair()
      else say(box?'四片孔模已放入背包':'两张旧车票已放入背包')
      break
    }
    case 'mark':document.body.classList.toggle('marking');break
    case 'enter':enter();break
    case 'resume':dismiss(); if(place==='shop')start();else if(!bench.active)repair();break
    case 'home':home();break
    case 'next':next();break
    case 'close':case 'exit':back();break
    case 'repair':dismiss();repair();break
    case 'test':void bench.test();break
    case 'undo':bench.undo();break
    case 'confirm-reset':dismiss();bench.reset();break
    case 'confirm-restart':{
      Object.assign(b,fresh(),{serial:b.serial,music:b.music,sound:b.sound,lessMotion:b.lessMotion})
      save();home();break
    }
    case 'cast':
      if(b.step!==2||selected.size!==2)return
      b.cast=true;save();audio.fx('stamp');dismiss();draw();open('bag');break
    case 'mud':case 'stamp':
      if(!selected.delete(name))selected.add(name)
      renderModal();break
    case 'print-now':b.printed=true;save();audio.fx('stamp');repair();break
    case 'bell':audio.fx('ding');say('叮！店门铃响了，小鸟动了动翅膀。');break
    case 'pause':bench.abort();open('pause');break
    case 'mute':
      b.music=b.sound=!(b.sound||b.music);audio.configure(b.music,b.sound);save();draw();audio.fx('ding');break
    case 'motion':case 'music':case 'sound':
      if(name==='motion')b.lessMotion=!b.lessMotion
      else b[name]=!b[name]
      audio.configure(b.music,b.sound);save();draw();renderModal();break
    case 'hint':case 'less':case 'more':
      if(name==='hint'||name==='less')hint=1
      else hint=Math.min(hint+1,3)
      b.hints[b.step]=Math.max(b.hints[b.step],hint);save()
      if(name==='hint')open('hint');else renderModal()
      break
    default:open(name)
  }
}
document.addEventListener('pointerdown',()=>audio.unlock(),true)
document.addEventListener('keydown',e=>{
  audio.unlock()
  if(e.key==='Escape'&&!e.repeat)back()
})
document.addEventListener('click',e=>{
  const target=(e.target as Element).closest<HTMLElement>('[data-act]')
  if(target?.dataset.act)route(target.dataset.act)
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&place!=='shop'&&ready()&&!stack.length){bench.abort();open('pause')}
})
document.documentElement.style.setProperty('--items','url("'+asset('items')+'")')
document.documentElement.style.setProperty('--master','url("'+asset('clock')+'")')
document.documentElement.style.setProperty('--post','url("'+asset('hero')+'")')
for(const key of ['treats','bakery','station','factory','library','atelier','relics'])document.documentElement.style.setProperty('--'+key,'url("'+asset(key)+'")')
audio.configure(b.music,b.sound)
world.start(renderSpots)
draw()
