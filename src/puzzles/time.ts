import './time.css'

let instanceId = 0

function clockFace(id: string) {
  const marks = Array.from({ length: 60 }, (_, i) => {
    const large = i % 5 === 0
    return `<rect transform="rotate(${i * 6})" x="${large ? -2.6 : -1}" y="-93"
      width="${large ? 5.2 : 2}" height="${large ? 9 : 4.5}" rx="${large ? 2.6 : 1}"
      fill="${large ? '#c87037' : '#d3ac72'}"/>`
  }).join('')
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6
    return `<text x="${70 * Math.sin(angle)}" y="${7 - 70 * Math.cos(angle)}">${i || 12}</text>`
  }).join('')
  return `<svg viewBox="0 0 360 259" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="${id}gold" cx=".35" cy=".19" r=".84">
        <stop stop-color="#ffeb94"/><stop offset=".46" stop-color="#ffc843"/>
        <stop offset=".83" stop-color="#f7a02b"/><stop offset="1" stop-color="#ce6816"/>
      </radialGradient>
      <radialGradient id="${id}cream" cx=".39" cy=".35" r=".68">
        <stop stop-color="#fffef1"/><stop offset=".82" stop-color="#fff2cd"/><stop offset="1" stop-color="#f8cb85"/>
      </radialGradient>
      <linearGradient id="${id}teal" x2=".28" y2="1">
        <stop stop-color="#69c9b4"/><stop offset=".45" stop-color="#21807b"/><stop offset="1" stop-color="#165454"/>
      </linearGradient>
      <linearGradient id="${id}red" x1="0" x2="1" y1="0" y2=".32">
        <stop stop-color="#ffba81"/><stop offset=".4" stop-color="#ff774e"/><stop offset="1" stop-color="#d23923"/>
      </linearGradient>
      <radialGradient id="${id}shadow">
        <stop stop-color="#783b19" stop-opacity=".44"/><stop offset="1" stop-color="#783b19" stop-opacity="0"/>
      </radialGradient>
      <pattern id="${id}grain" width="23" height="21" patternUnits="userSpaceOnUse">
        <path d="M3 2h2m12 7h1M4 12h1m7 5h2" stroke-linecap="round" stroke="#9f5514" stroke-opacity=".1"/>
        <path d="M2 4h2m9 8h1M21 15h1M9 8h2" stroke-linecap="round" stroke="#fff" stroke-opacity=".29"/>
      </pattern>
      <clipPath id="${id}glass"><path d="M-19-25H19Q18-10 3-3Q0 0 3 3Q18 10 19 25H-19Q-18 10-3 3Q0 0-3-3Q-18-10-19-25"/></clipPath>
    </defs>

    <ellipse cx="179" cy="243" rx="143" ry="16" fill="url(#${id}shadow)"/>
    <g transform="translate(180 125)">
      <g fill="url(#${id}teal)" stroke="#16534b" stroke-width="2">
        <rect x="-76" y="86" width="42" height="32" rx="15" transform="rotate(8 -55 102)"/>
        <rect x="34" y="86" width="42" height="32" rx="15" transform="rotate(-8 55 102)"/>
      </g>
      <g transform="rotate(53) translate(0 -127)" stroke-linecap="round">
        <rect x="-12" y="-10" width="24" height="28" rx="7" fill="#b16a26"/>
        <rect x="-25" y="-22" width="50" height="29" rx="12" fill="url(#${id}teal)" stroke="#154c46" stroke-width="2"/>
        <path d="M-16-13v13m10-16V1M5-16V1m10-16v14" stroke="#145f58" stroke-width="4"/>
        <path d="M-18-15v11m10-13v14M3-17v13m10-12v12" stroke="#81cfac" stroke-width="2"/>
      </g>
      <circle cy="2" r="119" fill="#a14a1b"/>
      <circle cy="-1" r="118" fill="url(#${id}gold)"/>
      <circle cy="-1" r="118" fill="url(#${id}grain)"/>
      <g fill="none" stroke-linecap="round">
        <path d="M-111-19A112 112 0 0 1 65-93" stroke="#fff8bc" stroke-opacity=".68" stroke-width="5"/>
        <path d="M-103-45Q-96-65-79-79" stroke="#fffcdc" stroke-width="7"/>
        <path d="M110 11A111 111 0 0 1 82 73" stroke="#fcbb40" stroke-width="5"/>
        <circle r="101" stroke="#ffdf75" stroke-width="5"/>
      </g>
      <circle cy="-2" r="101" fill="#a45624"/>
      <circle r="98" fill="url(#${id}cream)"/>
      <circle r="97" fill="url(#${id}grain)"/>
      <path d="M-96 2A96 96 0 0 1 96 2Q90-92 2-91Q-80-92-96 2" fill="#a15c26" opacity=".15"/>
      ${marks}
      <g text-anchor="middle" font-family="'Arial Rounded MT Bold','Trebuchet MS',Arial,sans-serif"
         font-size="21" font-weight="900" fill="#245856" stroke="#245856" stroke-width=".55">
        ${numbers}
      </g>
      <g stroke="#c79658" stroke-linecap="round" fill="none" stroke-width="2.5" opacity=".52">
        <path d="M-14 39h-9m-6 0h-1m44 0h9m6 0h1"/>
        <path d="M-7 39Q-1 45 4 41T1 35Q-4 35-1 39"/>
      </g>
    </g>
    <g class="time-hour">
      <g transform="translate(180 125)">
        <path d="M-6 6L-11-34Q-11-39-6-47Q0-58 6-47Q11-39 11-34L6 6Z" fill="#815931" opacity=".25" transform="translate(-2 3)"/>
        <path d="M-6 6L-11-34Q-11-39-6-47Q0-58 6-47Q11-39 11-34L6 6Z" fill="url(#${id}teal)" stroke="#154946" stroke-width="1.7"/>
        <path d="M-6-34L-4-21M-5-39L-3-43" fill="none" stroke="#c0efcf" opacity=".63" stroke-width="3" stroke-linecap="round"/>
      </g>
    </g>
    <g class="time-minute">
      <g transform="translate(180 125)">
        <path d="M-6 15L-5-55Q-5-66 0-79Q5-66 5-55L6 15Q0 22-6 15Z" fill="#75421a" opacity=".22" transform="translate(-2 3)"/>
        <path d="M-6 15L-5-55Q-5-66 0-79Q5-66 5-55L6 15Q0 22-6 15Z" fill="url(#${id}red)" stroke="#ae4226" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-2-57L-2-27" stroke="#ffba86" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>
    <circle cx="180" cy="127" r="14" fill="#90461d" opacity=".6"/>
    <circle cx="180" cy="124" r="12" fill="url(#${id}gold)" stroke="#ac5a27" stroke-width="1.6"/>
    <ellipse cx="176" cy="119" rx="4" ry="2.4" fill="#fff8ce"/>

    <ellipse cx="47" cy="244" rx="46" ry="10" fill="url(#${id}shadow)"/>
    <g transform="translate(47 201)">
      <g class="time-glass">
        <rect x="-27" y="-35" width="7" height="70" rx="3.5" fill="url(#${id}gold)" stroke="#c6823b"/>
        <rect x="20" y="-35" width="7" height="70" rx="3.5" fill="url(#${id}gold)" stroke="#c6823b"/>
        <g clip-path="url(#${id}glass)">
          <rect x="-20" y="-26" width="40" height="52" fill="#bcf0e7"/>
          <path class="time-upper" fill="url(#${id}red)"/>
          <path class="time-lower" fill="url(#${id}red)"/>
          <path class="time-stream" stroke="#e17234" stroke-width="2" stroke-dasharray="2 2"/>
          <path d="M-14-19q1 5 5 8m-6 31 2-5" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>
        </g>
        <path d="M-19-25H19Q18-10 3-3Q0 0 3 3Q18 10 19 25H-19Q-18 10-3 3Q0 0-3-3Q-18-10-19-25"
          fill="none" stroke="#4f8f82" stroke-width="1.8"/>
        <rect x="-31" y="-40" width="62" height="15" rx="7" fill="url(#${id}teal)" stroke="#18554f" stroke-width="2"/>
        <rect x="-31" y="25" width="62" height="15" rx="7" fill="url(#${id}teal)" stroke="#18554f" stroke-width="2"/>
        <path d="M-22-36h15m-15 65h15" stroke="#b6edcb" stroke-width="3" stroke-linecap="round" opacity=".78"/>
      </g>
    </g>
  </svg>`
}

export function mountTime(host: HTMLElement, index: number, onChange: (index: number) => void) {
  const panel = document.createElement('div')
  panel.className = 'time-panel'
  panel.innerHTML = `<div class="time-clock">
      ${clockFace('time-' + ++instanceId + '-')}
      <div class="time-face" role="slider" tabindex="0" aria-label="回看故障时刻，每格五分钟"
        aria-valuemin="0" aria-valuemax="12"></div>
    </div>
    <div class="time-controls">
      <button class="time-key" type="button" aria-label="前五分钟">−5 分</button>
      <div class="time-readout" aria-live="polite" aria-atomic="true"></div>
      <button class="time-key" type="button" aria-label="后五分钟">+5 分</button>
    </div>`
  const face = panel.querySelector<HTMLElement>('.time-face')!
  const hour = panel.querySelector<SVGGElement>('.time-hour')!
  const minute = panel.querySelector<SVGGElement>('.time-minute')!
  const readout = panel.querySelector<HTMLElement>('.time-readout')!
  const [back, next] = Array.from(panel.querySelectorAll('button'))
  const glass = panel.querySelector<SVGGElement>('.time-glass')!
  const upper = panel.querySelector('.time-upper')!
  const lower = panel.querySelector('.time-lower')!
  const stream = panel.querySelector('.time-stream')!

  const clamp = (n: number) => Math.min(12, Math.max(0, n))
  let value = Number.isFinite(index) ? clamp(Math.round(index)) : 0
  let destroyed = false
  let finishReplay: (() => void) | undefined

  // fraction is the share of the sand that has already fallen.
  function sand(fraction: number, flowing = false) {
    const level = -22 * Math.sqrt(1 - fraction)
    const heap = 25 - 17 * fraction
    upper.setAttribute('d', `M-20 ${level}H20V0H-20Z`)
    lower.setAttribute('d', `M-20 ${heap}Q0 ${heap - 10 * fraction} 20 ${heap}V26H-20Z`)
    stream.setAttribute('d', flowing ? `M0 0V${heap - 5 * fraction}` : '')
  }

  function controls() {
    back.disabled = !!finishReplay || value === 0
    next.disabled = !!finishReplay || value === 12
    panel.setAttribute('aria-busy', String(!!finishReplay))
    face.setAttribute('aria-disabled', String(!!finishReplay))
  }

  function render() {
    const total = 510 + value * 5
    const h = String(Math.floor(total / 60)).padStart(2, '0')
    const m = String(total % 60).padStart(2, '0')
    // Unwrapped angles keep both hands moving forward across 08:55 → 09:00.
    hour.style.transform = `rotate(${total / 2}deg)`
    minute.style.transform = `rotate(${180 + value * 30}deg)`
    readout.textContent = h + ':' + m
    face.setAttribute('aria-valuenow', String(value))
    face.setAttribute('aria-valuetext', h + '时' + m + '分')
    sand(1)
    controls()
  }

  function select(n: number) {
    const selected = clamp(Math.round(n))
    if (destroyed || finishReplay || selected === value) return
    value = selected
    render()
    onChange(value)
  }

  back.onclick = () => select(value - 1)
  next.onclick = () => select(value + 1)
  face.onkeydown = e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') select(value + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') select(value - 1)
    else if (e.key === 'Home') select(0)
    else if (e.key === 'End') select(12)
    else return
    e.preventDefault()
  }

  // Drag relative to the starting hand position. Both ends share the 30-minute mark.
  let drag: { id: number; last: number | null; position: number } | undefined
  function angle(e: PointerEvent) {
    const rect = face.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    return Math.hypot(x, y) < rect.width * .085 ? null : Math.atan2(y, x)
  }
  face.onpointerdown = e => {
    if (drag || finishReplay || e.button !== 0) return
    face.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, last: angle(e), position: value }
  }
  face.onpointermove = e => {
    if (!drag || drag.id !== e.pointerId) return
    const now = angle(e)
    const last = drag.last
    drag.last = now
    if (last === null || now === null) return
    const delta = now - last
    const step = Math.atan2(Math.sin(delta), Math.cos(delta)) * 6 / Math.PI
    drag.position = clamp(drag.position + step)
    select(drag.position)
  }
  face.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) drag = undefined
  }

  function play(signal: AbortSignal): Promise<void> {
    if (destroyed || signal.aborted) return Promise.resolve()
    finishReplay?.()
    drag = undefined
    // 08:50 is the flip. Before the delivery the sand is still resting at the bottom.
    const started = value >= 4
    const fraction = started ? Math.min(1, (value - 4) / 3) : 1
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sand(fraction)
      return Promise.resolve()
    }
    return new Promise<void>(resolve => {
      let frame = 0
      const start = performance.now()
      function finish() {
        cancelAnimationFrame(frame)
        signal.removeEventListener('abort', finish)
        glass.removeAttribute('transform')
        sand(signal.aborted ? 1 : fraction)
        finishReplay = undefined
        controls()
        resolve()
      }
      function tick(now: number) {
        const elapsed = Math.max(0, now - start)
        if (elapsed >= 1100) return finish()
        if (!started) {
          glass.setAttribute('transform', `rotate(${4 * Math.sin(elapsed * Math.PI / 275)})`)
        } else if (elapsed < 340) {
          const turn = (1 - Math.cos(elapsed / 340 * Math.PI)) * 90
          glass.setAttribute('transform', `rotate(${turn})`)
        } else {
          glass.removeAttribute('transform')
          const progress = Math.min(1, (elapsed - 340) / 680)
          sand(fraction * progress, fraction > 0 && progress < 1)
          stream.setAttribute('stroke-dashoffset', String(-elapsed / 24))
        }
        frame = requestAnimationFrame(tick)
      }
      finishReplay = finish
      controls()
      sand(1)
      signal.addEventListener('abort', finish, { once: true })
      frame = requestAnimationFrame(tick)
    })
  }

  render()
  host.replaceChildren(panel)
  return {
    play,
    destroy() {
      destroyed = true
      finishReplay?.()
      panel.remove()
    },
  }
}
