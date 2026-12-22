import Phaser from 'phaser'

export type Place = 'shop'|'clock'|'bakery'|'station'|'factory'|'library'|'atelier'
export type Art = 'hero'|'mobile'|Exclude<Place,'shop'>|`tall${Capitalize<Exclude<Place,'shop'>>}`
const scenes:Record<Place,[Art,Art]> = {
  shop:['hero','mobile'],clock:['clock','tallClock'],
  bakery:['bakery','tallBakery'], station:['station','tallStation'],
  factory:['factory','tallFactory'],library:['library','tallLibrary'],atelier:['atelier','tallAtelier']
}
export const asset=(key:string)=> (window as Window & {guluArt?:Record<string,string>}).guluArt?.[key] ?? new URL('./art/'+key+'.webp',document.baseURI).href

type Point=[number,number]
export const landmarks={
  wide:{face:[.503,.403], bird:[.505,.210], axle:[.511,.663], master:[.221,.704], glass:[.893,.371],bell:[.788,.195],mail:[.493,.615],post:[.261,.598],
    baker:[.21,.672],oven:[.5,.525],lever:[.712,.515],box:[.77,.758],knobs:[.5,.805],orders:[.865,.799],
    chief:[.19,.541],train:[.488,.474],arm:[.86,.528],map:[.477,.781],tickets:[.812,.781],smoke:[.432,.325],
    panda:[.205,.636],windup:[.763,.45],belt:[.514,.692],spring:[.786,.721],duck:[.517,.445],order:[.9,.76],
    owl:[.16,.61],slips:[.791,.8],volumes:[.833,.597],peg:[.842,.401],manual:[.497,.477],chime:[.302,.801],
    robot:[.5,.36],loose:[.149,.76],rollers:[.833,.593],seal:[.21,.561],clip:[.807,.796],sample:[.495,.749]},
  tall:{face:[.526,.408], bird:[.528,.277], axle:[.547,.594], master:[.151,.681], glass:[.914,.456],bell:[.844,.208],mail:[.558,.586],post:[.204,.60],
    baker:[.162,.636],oven:[.508,.505],lever:[.866,.489],box:[.738,.687],knobs:[.499,.677],orders:[.875,.71],
    chief:[.15,.486],train:[.487,.447],arm:[.849,.497],map:[.479,.649],tickets:[.889,.638],smoke:[.366,.381],
    panda:[.157,.563],windup:[.867,.427],belt:[.507,.571],spring:[.793,.577],duck:[.502,.443],order:[.904,.645],
    owl:[.135,.596],slips:[.764,.694],volumes:[.829,.616],peg:[.842,.51],manual:[.497,.366],chime:[.334,.697],
    robot:[.496,.331],loose:[.172,.654],rollers:[.853,.492],seal:[.15,.493],clip:[.77,.677],sample:[.484,.573]}
} satisfies Record<string,Record<string,Point>>

const stage=document.querySelector<HTMLElement>('#stage')!
const scenery=document.querySelector<HTMLElement>('#scenery')!
const host=document.querySelector<HTMLElement>('#world')!
let shape:'tall'|'wide'='wide'
let art:Art='hero', place:Place='shop', step=0, reduced=false
let busy=false, ready=false
let onLayout=()=>{}
let app:Phaser.Game
const cache=new Map<string,HTMLImageElement>()
let change=0

function loadArt(){
  const name=art, token=++change
  const img=cache.get(name)??new Image()
  function show(){
    if(token!==change) return
    stage.style.backgroundImage=scenery.style.backgroundImage='url("'+asset(name)+'")'
    cache.set(name,img)
    stage.classList.add('lit')
    document.getElementById('loadRetry')?.remove()
  }
  if(img.complete && img.naturalWidth){show();return}
  stage.classList.remove('lit')
  img.onload=show
  img.onerror=()=>{
    if(token!==change||document.getElementById('loadRetry')) return
    const b=document.createElement('button')
    b.id='loadRetry'; b.className='primary'; b.textContent='场景加载失败，点此重试'
    b.onclick=()=>{b.remove(); loadArt()}
    document.body.append(b)
  }
  img.src=asset(name)
}

function layout(){
  const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight
  const oldArt=art
  shape=w/h<.925?'tall':'wide'
  const tall=shape==='tall'
  art=scenes[place][tall?1:0]
  // Preserve the central puzzle area on tablets and keep the workbench visible on wide screens.
  const sw=tall?Math.min(1.085*w,Math.max(w,h*.563)):Math.max(Math.min(w,h*2.1),h*Math.min(1.778,w/h*1.22))
  const sh=tall?Math.max(h,Math.min(w*1.777,h*1.25)):h
  Object.assign(stage.style,{width:sw+'px',height:sh+'px'})
  document.body.classList.toggle('tall',tall)
  if(oldArt!==art||!stage.style.backgroundImage) loadArt()
  if(ready) {
    app.scale.resize(tall?941:1672,tall?1672:941)
    scene.compose()
  }
  onLayout()
}

class Atelier extends Phaser.Scene {
  private fx!:Phaser.GameObjects.Graphics
  private motes=Array.from({length:34},()=>[Math.random(),Math.random(),Math.random()])
  private points:Point[]=[]
  private age=0
  private burst=0
  private glow:Point=[0,0]
  constructor(){super('atelier')}
  create(){
    ready=true
    this.compose()
  }
  celebrate(point:Point){
    this.glow=point
    this.burst=1
  }
  compose(){
    this.tweens.killAll()
    this.children.removeAll(true)
    const w=this.scale.width,h=this.scale.height
    const a=landmarks[shape]
    const tall=shape==='tall'
    if(place==='clock'){
      const radius=tall?155:133
      const hand=(x:number,y:number,r:number,angle:number,long:boolean,done:number)=>{
        const g=this.add.graphics({x,y})
        const reach=r*(long?.76:.51), b=r*(long?.093:.135)
        g.fillStyle(0x67210d,.32).fillRoundedRect(-b*.48+2,-reach+5,b,reach+7,b*.48)
        g.fillStyle(long?0xb83a1e:0x123e3e).fillRoundedRect(-b*.5,-reach,b,reach+7,b*.5)
        g.fillStyle(long?0xed5e32:0x2b5551).fillRoundedRect(-b*.41,-reach,b*.76,reach+5,b*.36)
        g.fillStyle(0xffffff,.23).fillRoundedRect(-b*.35,-reach+6,b*.16,reach*.78,b*.1)
        g.angle=angle
        if(step===4) {
          if(reduced)g.angle=done
          else this.tweens.add({targets:g,angle:done+360,duration:1550,ease:'Sine.easeInOut'})
        }else if(!reduced&&long)this.tweens.add({targets:g,angle:angle+(step===0?3:8),duration:260,hold:520,repeat:-1,yoyo:true,ease:'Back.easeOut'})
      }
      const clock=(x:number,y:number,r:number,hr:number,min:number,small=false)=>{
        if(small){
          const plate=this.add.graphics().setPosition(x,y)
          plate.fillStyle(0xf6c88f).fillCircle(0,0,r)
          for(let i=0;i<12;i++) plate.fillStyle(0xa35022).fillCircle(Math.sin(i*Math.PI/6)*r*.91,Math.cos(i*Math.PI/6)*r*.91,2)
        }
        hand(x,y,r,hr,false,305)
        hand(x,y,r,min,true,60)
        const pin=this.add.graphics().setPosition(x,y)
        pin.fillStyle(0x803311,.7).fillCircle(1,3,r*.121).fillStyle(0xffb230).fillCircle(0,0,r*.118)
          .fillStyle(0xffde77).fillCircle(-r*.032,-r*.044,r*.045)
      }
      clock(a.face[0]*w,a.face[1]*h,radius,248,105)
      if(tall) {
        clock(855,505,52,304,60,true)
        // The portrait composition only has one shelf clock. Hang the third clock above the window.
        const rim=this.add.graphics().setPosition(174,229)
        rim.lineStyle(8,0x9a481e).strokeCircle(0,-62,16)
        rim.fillStyle(0x692c10,.23).fillCircle(6,10,65)
          .fillStyle(0x19554c).fillCircle(0,3,65)
          .fillStyle(0x349386).fillCircle(0,-2,64)
          .fillStyle(0xffcf70).fillCircle(0,-2,55)
          .fillStyle(0x863615).fillCircle(0,0,51)
        clock(174,229,48,97,158,true)
      }
      else {clock(1200,396,48,304,60,true);clock(1346,410,43,90,158,true)}
      this.points=[a.axle,a.bird]
    }else if(place==='bakery')this.points=[[a.oven,a.box,a.knobs,a.orders,a.oven][step]]
    else if(place==='station')this.points=[[a.train,a.map,a.tickets,a.arm,a.train][step]]
    else if(place==='factory')this.points=[[a.windup,a.belt,a.spring,a.duck,a.order][step]]
    else if(place==='library')this.points=[[a.slips,a.volumes,a.peg,a.manual,a.manual][step]]
    else if(place==='atelier')this.points=[[a.loose,a.rollers,a.seal,a.clip,a.robot][step]]
    else this.points=[a.mail]
    this.fx=this.add.graphics()
  }
  update(_time:number,delta:number){
    if(busy&&this.burst<=0) return
    this.age+=Math.min(delta,80)*.001
    const t=this.age,g=this.fx,w=this.scale.width,h=this.scale.height
    g.clear()
    if(reduced){this.burst=0;return}
    if(place==='station'){
      const [sx,sy]=landmarks[shape].smoke
      for(let i=0;i<5;i++){
        const u=(t*.46+i/5)%1
        const x=sx*w+94*u*u+15*Math.sin(5*u),y=sy*h-104*u
        const r=6+u*31
        g.fillStyle(0xffe7c2,(1-u)*.37).fillCircle(x+1,y+4,r)
        g.fillStyle(0xfffde9,(1-u)*.7).fillCircle(x,y,r*.93)
      }
    }
    for(const [a,b,c] of this.motes){
      const x=(a+.02*Math.sin(c*16+t*.6))*w,y=((b+1-t*(.012+c*.007)%1)%1)*h
      g.fillStyle(0xffefa5,.22+.19*Math.sin(t*2+c*21)).fillCircle(x,y,1+c*3)
    }
    const sparkle=(x:number,y:number,s:number,alpha:number)=>{
      g.fillStyle(0xffcf49,alpha*.28).fillCircle(x,y,s*.68)
      g.fillStyle(0xfff9b7,alpha).beginPath().moveTo(x,y-s)
      for(const [dx,dy] of [[.18,-.2],[.8,0],[.18,.18],[0,1],[-.18,.18],[-.8,0],[-.18,-.2]]) g.lineTo(x+s*dx,y+s*dy)
      g.closePath().fillPath()
    }
    for(const [x,y] of this.points) for(let i=0;i<3;i++){
      const phase=Math.pow(Math.max(0,Math.sin(3*t+i*2.1)),3)
      sparkle(x*w+[-124,122,57][i],y*h-68+[-24,50,-48][i],6+phase*19,phase)
    }
    if(this.burst>0) {
      const progress=1-this.burst
      for(let i=0;i<24;i++){
        const u=i*3.4,r=progress*(190+i*8)
        sparkle(this.glow[0]*w+Math.cos(u)*r,this.glow[1]*h+Math.sin(u)*r+100*progress*progress,8+14*this.burst,this.burst)
      }
      this.burst=Math.max(0,this.burst-delta/1200)
    }
  }
}

const scene=new Atelier()
export const world={
  start(callback:()=>void){
    onLayout=callback
    layout()
    app=new Phaser.Game({type:Phaser.CANVAS,parent:host,transparent:true,
      width:shape==='tall'?941:1672,height:shape==='tall'?1672:941,
      audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false,gamepad:false},
      scene:[scene],render:{antialias:true},banner:false,fps:{target:30,forceSetTimeOut:true}})
    window.addEventListener('resize',layout)
  },
  switch(next:Place,progress:number,low:boolean){
    const changed=next!==place||progress!==step||reduced!==low
    place=next;step=progress;reduced=low
    document.body.classList.toggle('low',low)
    if(changed) layout()
  },
  get markers(){return landmarks[shape]},
  get tall(){return shape==='tall'},
  pause(value:boolean){
    busy=value
    if(ready)scene.tweens.paused=value
  },
  cheer(){if(ready)scene.celebrate(landmarks[shape][({shop:'mail',clock:'axle',bakery:'oven',station:'train',factory:'duck',library:'manual',atelier:'robot'} as const)[place]])}
}
