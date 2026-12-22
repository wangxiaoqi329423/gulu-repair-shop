type Effect = 'tap' | 'press' | 'pop' | 'paper' | 'gear' | 'ding' | 'bird' | 'success' | 'error' | 'tick' | 'stamp' | 'whistle' | 'roll' | 'serve'

// 《早安，小铺》6/8。每小节第一项为和弦，后六项为八分音符，0 留白。
const chords = {
  C: [48, 55, 64], G: [43, 55, 59], Am: [45, 52, 60], Em: [40, 52, 59],
  F: [41, 53, 57], Dm: [50, 57, 65], G7: [43, 53, 59], C6: [48, 57, 64],
} as const
type Bar = [keyof typeof chords, number, number, number, number, number, number]
const tune: Bar[] = [
  ['C', 76, 0, 79, 74, 72, 0], ['G', 71, 0, 0, 67, 0, 0],
  ['Am', 69, 0, 72, 76, 0, 74], ['Em', 71, 0, 0, 0, 0, 67],
  ['F', 69, 0, 72, 77, 0, 76], ['C', 74, 72, 0, 67, 0, 0],
  ['Dm', 65, 0, 69, 74, 0, 72], ['G7', 71, 0, 0, 0, 0, 0],

  ['C', 76, 0, 79, 74, 72, 0], ['G', 71, 0, 74, 79, 0, 0],
  ['Am', 81, 0, 79, 76, 0, 72], ['Em', 71, 0, 0, 67, 0, 0],
  ['F', 69, 72, 0, 77, 76, 0], ['G', 74, 0, 71, 67, 0, 69],
  ['C6', 72, 0, 0, 0, 0, 0], ['C', 0, 0, 0, 0, 0, 0],

  ['Am', 0, 0, 64, 69, 0, 71], ['Em', 67, 0, 0, 64, 0, 0],
  ['F', 0, 0, 65, 69, 0, 72], ['C', 67, 0, 0, 0, 0, 0],
  ['Dm', 65, 0, 69, 74, 0, 77], ['Am', 76, 0, 72, 69, 0, 0],
  ['Dm', 74, 0, 0, 72, 0, 69], ['G7', 71, 0, 0, 0, 0, 74],

  ['C', 76, 0, 79, 74, 72, 0], ['G', 71, 0, 0, 79, 0, 0],
  ['Am', 81, 0, 76, 72, 0, 0], ['Em', 0, 0, 71, 67, 0, 0],
  ['F', 69, 0, 0, 72, 0, 76], ['G7', 74, 0, 71, 67, 0, 0],
  ['C6', 72, 0, 0, 0, 0, 0], ['C', 0, 0, 0, 0, 0, 0],
]
const pitch = (note: number) => 440 * 2 ** ((note - 69) / 12)

let musicOn = true
let soundOn = true
let paused = false
let away = false
let player: ShopAudio | undefined

class ShopAudio {
  readonly ctx: AudioContext
  private readonly music: GainNode
  private readonly effects: GainNode
  private readonly noise: AudioBuffer
  private readonly voices = new Map<AudioScheduledSourceNode, GainNode>()
  private timer: number | undefined
  private next = 0
  private step = 0
  private lastBird = -10
  private tickHigh = false

  constructor(ctx: AudioContext) {
    this.ctx = ctx
    this.music = ctx.createGain()
    this.effects = ctx.createGain()
    this.music.connect(ctx.destination)
    this.effects.connect(ctx.destination)
    this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .3), ctx.sampleRate)
    const data = this.noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    ctx.onstatechange = () => this.updateClock()
  }

  private get active() {
    return !paused && !away && !document.hidden && (musicOn || soundOn)
  }

  private stop(bus: GainNode) {
    for (const [source, output] of this.voices) {
      if (output === bus) {
        source.stop()
        this.voices.delete(source)
      }
    }
  }

  private updateClock() {
    const running = this.active && this.ctx.state === 'running'
    if (!running || !soundOn) {
      this.stop(this.effects)
      this.lastBird = -10
      this.music.gain.cancelScheduledValues(0)
      this.music.gain.value = 1
    }
    if (!running || !musicOn) {
      window.clearInterval(this.timer)
      this.timer = undefined
      this.stop(this.music)
    } else if (this.timer === undefined) {
      this.next = this.ctx.currentTime + .04
      this.schedule()
      this.timer = window.setInterval(() => this.schedule(), 75)
    }
  }

  sync() {
    if (this.ctx.state === 'closed') return
    // 在手势调用栈中启动。中断时不保留任何待播放的动作音。
    const change = this.active ? this.ctx.resume() : this.ctx.suspend()
    void change.catch(() => { /* 下次用户手势可再次尝试 */ })
    this.updateClock()
  }

  dispose() {
    this.ctx.onstatechange = null
    window.clearInterval(this.timer)
    this.stop(this.music)
    this.stop(this.effects)
    this.music.disconnect()
    this.effects.disconnect()
    if (this.ctx.state !== 'closed') void this.ctx.close().catch(() => {})
  }

  private play(source: AudioScheduledSourceNode, bus: GainNode, t: number, duration: number,
               level: number, attack: number, filter?: BiquadFilterNode) {
    const env = this.ctx.createGain()
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(level, t + attack)
    env.gain.exponentialRampToValueAtTime(.00005, t + duration)
    if (filter) source.connect(filter).connect(env)
    else source.connect(env)
    env.connect(bus)
    this.voices.set(source, bus)
    source.onended = () => {
      this.voices.delete(source)
      source.disconnect()
      filter?.disconnect()
      env.disconnect()
    }
    source.start(t)
    source.stop(t + duration + .01)
  }

  private tone(bus: GainNode, t: number, hz: number, duration: number, level: number,
               end = hz, type: OscillatorType = 'sine', attack = .006) {
    const osc = this.ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(hz, t)
    if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, t + duration * .65)
    this.play(osc, bus, t, duration, level, attack)
  }

  private rustle(t: number, hz: number, duration: number, level: number) {
    const sample = this.ctx.createBufferSource()
    sample.buffer = this.noise
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    this.play(sample, this.effects, t, duration, level, .009, filter)
  }

  private bell(bus: GainNode, t: number, note: number, level: number) {
    const hz = pitch(note)
    this.tone(bus, t, hz, 1.45, level, hz, 'sine', .012)
    this.tone(bus, t, hz * 2.008, .52, level * .19)
    this.tone(bus, t, hz * 4.06, .17, level * .07)
  }

  private schedule() {
    // 只排即将到来的一拍。长帧后从当前时间续奏，避免集中补播。
    const now = this.ctx.currentTime
    if (this.next > now + .15) return
    const t = Math.max(this.next, now + .01)
    const beat = this.step % 6
    const bar = Math.floor(this.step / 6)
    const reprise = bar >= tune.length
    const [key, ...melody] = tune[bar % tune.length]!
    const [root, fifth, third] = chords[key]
    const note = melody[beat]
    if (note) this.bell(this.music, t, note, beat % 3 === 0 ? .037 : .026)
    if (beat === 0) this.tone(this.music, t, pitch(root), 1.32, .034, pitch(root), 'triangle', .03)
    if (beat === 3 || (reprise && beat === 1)) {
      const hz = pitch(beat === 3 ? third : fifth)
      this.tone(this.music, t + .018, hz, .85, .017, hz, 'triangle', .022)
    }
    if (reprise && beat === 5 && !note && bar % 4 !== 3) this.bell(this.music, t, fifth + 12, .014)
    this.next = t + (bar % 8 === 7 ? .342 : .308) + (beat % 3 === 0 ? .012 : -.006)
    this.step = (this.step + 1) % (tune.length * 12)
  }

  fx(id: Effect) {
    if (!soundOn || !this.active || this.ctx.state !== 'running' || this.voices.size >= 44) return
    const t = this.ctx.currentTime + .006
    const bus = this.effects
    if (musicOn && ['gear', 'tick', 'bird', 'success'].includes(id)) {
      const volume = this.music.gain
      volume.cancelScheduledValues(t)
      volume.setTargetAtTime(.3, t, .03)
      volume.setTargetAtTime(1, t + (id === 'success' ? 1.2 : .55), .3)
    }
    switch (id) {
      case 'whistle':
        for(const offset of [0,.205]){
          const d=offset?.34:.155
          this.rustle(t+offset,1350,.15,.057)
          this.tone(bus,t+offset,560,d,.066,592,'sine',.035)
          this.tone(bus,t+offset,693,d,.052,733,'sine',.042)
        }
        break
      case 'roll':
        for(const offset of [0,.069]){
          this.tone(bus,t+offset,190,.105,.079,82,'triangle')
          this.rustle(t+offset,900,.11,.095)
        }
        break
      case 'serve':
        this.rustle(t,730,.18,.097)
        this.tone(bus,t,600,.24,.066,690,'sine',.012)
        this.tone(bus,t+.052,1210,.17,.025,1350)
        break
      case 'tap':
        this.tone(bus, t, 660, .085, .083, 380, 'triangle')
        this.tone(bus, t, 1140, .046, .031, 890)
        break
      case 'press':
        this.tone(bus, t, 265, .2, .145, 88, 'triangle', .015)
        this.rustle(t, 520, .135, .14)
        this.tone(bus, t + .055, 168, .108, .063, 270)
        break
      case 'pop':
        this.tone(bus, t, 295, .13, .125, 925)
        this.tone(bus, t + .044, 550, .112, .052, 1080)
        break
      case 'paper':
        this.rustle(t, 1330, .175, .129)
        this.rustle(t + .055, 3540, .16, .067)
        this.rustle(t + .135, 970, .14, .115)
        break
      case 'gear':
        for (let i = 0; i < 3; i++) {
          const at = t + i * .083
          this.tone(bus, at, 420 - i * 45, .087, .09, 185, 'triangle')
          this.rustle(at, 2250, .064, .131)
        }
        break
      case 'ding':
        this.bell(bus, t, 79, .085)
        this.bell(bus, t + .105, 84, .072)
        break
      case 'bird': {
        // 一次调用对应鸟在窗外的一拍。连续第二声落在小三度下方。
        const hz = t - this.lastBird < 1.35 ? 659.25 : 784
        this.lastBird = t
        this.tone(bus, t, hz * 1.018, .355, .113, hz * .967, 'sine', .053)
        this.tone(bus, t, hz * 2.036, .258, .026, hz * 1.934, 'sine', .04)
        this.rustle(t, 1060, .132, .034)
        break
      }
      case 'success':
        [72, 76, 79, 81, 84].forEach((note, i) => this.bell(bus, t + i * .123, note, .082))
        break
      case 'error':
        this.tone(bus, t, 329, .172, .099, 294, 'triangle')
        this.tone(bus, t + .124, 262, .24, .103, 220, 'triangle')
        break
      case 'tick':
        this.tickHigh = !this.tickHigh
        this.tone(bus, t, this.tickHigh ? 1450 : 1090, .067, .052, 870, 'triangle')
        this.rustle(t, 3260, .043, .09)
        break
      case 'stamp':
        this.tone(bus, t, 196, .2, .183, 77, 'triangle')
        this.rustle(t, 870, .125, .214)
        this.tone(bus, t + .072, 396, .092, .065, 283, 'triangle')
        break
    }
  }
}

function refresh() { player?.sync() }
function leave(event: PageTransitionEvent) {
  if (!event.persisted) return audio.dispose()
  away = true
  refresh()
}
function enter() { away = false; refresh() }

export const audio = {
  unlock(): void {
    if (typeof window === 'undefined') return
    if (player?.ctx.state === 'closed') audio.dispose()
    if (!player) {
      const Context = window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Context) return
      let ctx: AudioContext | undefined
      try {
        ctx = new Context()
        player = new ShopAudio(ctx)
      } catch {
        void ctx?.close().catch(() => {})
        return
      }
      document.addEventListener('visibilitychange', refresh)
      window.addEventListener('pagehide', leave)
      window.addEventListener('pageshow', enter)
    } else if (player.ctx.state === 'running') return
    refresh()
  },
  configure(music: boolean, sound: boolean): void {
    musicOn = music
    soundOn = sound
    refresh()
  },
  pause(value: boolean): void {
    paused = value
    refresh()
  },
  fx(id: Effect): void { player?.fx(id) },
  dispose(): void {
    if (!player) return
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('pagehide', leave)
    window.removeEventListener('pageshow', enter)
    away = false
    player.dispose()
    player = undefined
  },
}
