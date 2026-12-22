import './gears.css'

const W = 360, H = 364, orbit = 97, teeth = 14
const rad = Math.PI / 180
const pitch = orbit * Math.sin(36 * rad)
const toothStep = 360 / teeth
const point = (a: number) => ({
  x: 180 + orbit * Math.cos(a * rad),
  y: 178 + orbit * Math.sin(a * rad),
  // Quarter-tooth offset makes each contacting tooth face a gap on its neighbour.
  phase: a - toothStep / 4,
})
const hubs = {
  driver: point(-162), upper: point(-90), bird: point(-18),
  follower: point(54), lower: point(126),
}
type Hub = keyof typeof hubs
const allHubs = Object.keys(hubs) as Hub[]
const slots = [{ x: 40, y: 305 }, hubs.upper, hubs.lower]
const trains: Hub[][] = [
  ['driver'], ['driver', 'upper', 'bird', 'follower'],
  ['driver', 'lower', 'follower', 'bird'],
]
let serial = 0

// Equal pitch circles on the five edges. Round off the tips and root fillets
// of a 20° involute, leaving a little backlash for the hand-moulded clay.
function toothOutline() {
  const module = 2 * pitch / teeth
  const tip = pitch + module, root = pitch - module * 1.25
  const pressure = 20 * rad, base = pitch * Math.cos(pressure)
  const involute = (a: number) => Math.tan(a) - a
  const flank = (r: number) => toothStep / 4 - .72
    + (involute(pressure) - involute(Math.acos(base / r))) / rad
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const xy = (r: number, offset: number) => {
      const a = (i * toothStep + offset) * rad
      return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`
    }
    const side = (r: number, sign: number) => xy(r, sign * flank(r))
    const mid = pitch + 3.5
    d += `${i ? 'L' : 'M'} ${xy(root, -10.5)}
      Q ${xy(root, -7.2)} ${side(base, -1)}
      L ${side(pitch, -1)} L ${side(mid, -1)} L ${side(tip - 1.6, -1)}
      Q ${xy(tip, -1.9)} ${xy(tip, 0)}
      Q ${xy(tip, 1.9)} ${side(tip - 1.6, 1)}
      L ${side(mid, 1)} L ${side(pitch, 1)} L ${side(base, 1)}
      Q ${xy(root, 7.2)} ${xy(root, 10.5)}`
  }
  return d + 'Z'
}

function materials(id: string) {
  const gradient = (name: string, colors: string[], radial = false) => {
    const tag = radial ? 'radialGradient' : 'linearGradient'
    const axis = radial ? 'cx="38%" cy="30%" r="74%"' : 'x2="0" y2="1"'
    const stops = colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')
    return `<${tag} id="${id}${name}" ${axis}>${stops}</${tag}>`
  }
  const repeat = (count: number, svg: string) => Array.from({ length: count }, (_, i) =>
    `<g transform="rotate(${360 * i / count})">${svg}</g>`).join('')
  return `<defs>
    ${gradient('case', ['#d99345', '#ffdc85', '#c57833', '#985124'])}
    ${gradient('lip', ['#fff3bb', '#eca84d', '#ffce73'])}
    ${gradient('well', ['#082c33', '#0d4b50', '#247472', '#124247'])}
    ${gradient('socket', ['#082931', '#1d6867', '#103e45'], true)}
    ${gradient('honey', ['#ffedab', '#ffca62', '#e69030'], true)}
    ${gradient('apricot', ['#ffd49b', '#ff9856', '#d66031'], true)}
    ${allHubs.map(key => `<radialGradient id="${id}light-${key}" data-light="${key}"
      href="#${id}${key === 'upper' || key === 'lower' ? 'apricot' : 'honey'}"
      gradientTransform="rotate(${-hubs[key].phase} .5 .5)"/>`).join('')}
    ${gradient('brass', ['#fff5ac', '#ffc655', '#a85c24', '#ffd573'])}
    ${gradient('bolt', ['#fff3c1', '#ffc45a', '#b96526'], true)}
    ${gradient('enamel', ['#adffe6', '#54cec0', '#167772'], true)}
    ${gradient('bore', ['#69341f', '#a95329', '#ffcf79'])}
    <radialGradient id="${id}glow">
      <stop stop-color="#7cfbd5" stop-opacity=".64"/>
      <stop offset="1" stop-color="#39dccf" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}shade">
      <stop offset=".6" stop-color="#031719" stop-opacity=".88"/>
      <stop offset="1" stop-color="#031719" stop-opacity="0"/>
    </radialGradient>
    <path id="${id}rim" d="${toothOutline()}"/>
    <g id="${id}depth">
      <use href="#${id}rim" fill="#924023" stroke="#723a21" stroke-width="1.4"/>
    </g>
    <g id="${id}details">
      <circle r="44" fill="none" stroke="#bc6028" stroke-width="2.8"/>
      <circle r="42.6" fill="none" stroke="#ffeeb4" stroke-width="2"/>
      ${repeat(6, `<circle cy="-30" r="9.6" fill="url(#${id}bore)"/>
        <circle cy="-29.1" r="7.4" fill="url(#${id}socket)" stroke="#8c4524"/>
        <path d="M-5 -30Q0 -37 5 -30" fill="none" stroke="#082a30" stroke-width="2.7"/>
        <path d="M11 -37Q15 -36 20 -33" stroke="#fff2ce" stroke-linecap="round" opacity=".58" fill="none"/>
        <circle cx="11" cy="-28" r="1.1" fill="#91471e" opacity=".35"/>
        <circle cx="15" cy="-30" r=".65" fill="#91471e" opacity=".46"/>`)}
      ${repeat(teeth, `<path d="M48 6Q50 2 58 2" fill="none" stroke="#fff3cc"
        stroke-width="1.6" stroke-linecap="round" opacity=".72"/>`)}
    </g>
    <g id="${id}stud">
      <circle cy="2" r="11.5" fill="#683721"/>
      <circle r="11" fill="url(#${id}brass)"/>
      <circle r="8" fill="url(#${id}bolt)" stroke="#ffdc79"/>
      <path d="M-4 4L4 -2" stroke="#fff2a2" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M-4 3L4 -3" stroke="#7f4224" stroke-width="3.5" stroke-linecap="round"/>
    </g>
    <g id="${id}cap">
      <circle cy="3" r="20" fill="#743b22"/>
      <circle r="20" fill="url(#${id}brass)" stroke="#a55c2a"/>
      <circle r="16" fill="#754321" stroke="#ffe69a"/>
      <use href="#${id}stud"/>
    </g>
    <g id="${id}spare">
      <use href="#${id}depth" y="5"/>
      <use href="#${id}rim" fill="url(#${id}apricot)" stroke="#ffda8b" stroke-width="1.6"/>
      <use href="#${id}details"/>
      <circle r="19.5" fill="url(#${id}enamel)" stroke="#fff6c6" stroke-width="2"/>
      <use href="#${id}stud"/>
    </g>
    <g id="${id}arrow" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-5 9A10.5 10.5 0 1 1 10 3M3 -2L10 5L16 -3"/>
    </g>
  </defs>`
}

function backing(id: string, key: Hub) {
  const { x, y, phase } = hubs[key]
  return `<g data-backing="${key}" transform="translate(${x} ${y + 5})">
    <circle cy="2" r="73" fill="url(#${id}shade)"/>
    <use transform="rotate(${phase})" href="#${id}depth"/>
  </g>`
}

function wheel(id: string, key: Hub) {
  const { x, y, phase } = hubs[key]
  const slot = key === 'upper' || key === 'lower'
  const seat = slot ? `<g class="gear-seat">
      <circle r="47" fill="url(#${id}socket)" stroke="#062f34" stroke-width="3"/>
      <circle r="44" fill="none" stroke="#8ee2ce" stroke-width="2.7" stroke-dasharray="6 6" stroke-linecap="round"/>
      <circle cy="-8" r="17" fill="url(#${id}brass)" stroke="#62361f" stroke-width="2"/>
      <circle cy="-8" r="13" fill="url(#${id}enamel)"/>
      <path d="M0 -15V-1M-7 -8H7" stroke="#103e45" stroke-width="4.6" stroke-linecap="round"/>
      <text y="28">${key === 'upper' ? '上轴' : '下轴'}</text>
    </g>` : ''
  return `<g data-hub="${key}" transform="translate(${x} ${y})">
    ${seat}
    <g class="gear-cast">
      <g class="gear-rotor" transform="rotate(${phase})">
        <use href="#${id}rim" fill="url(#${id}light-${key})" stroke="${slot ? '#ffb272' : '#ffdf86'}" stroke-width=".95"/>
        <use href="#${id}details"/>
      </g>
      <path d="M-41 -13A43 43 0 0 1 11 -41" stroke="#fff6ba" stroke-width="3" stroke-linecap="round" fill="none" opacity=".76"/>
      <use href="#${id}cap"/>
      ${slot ? `<circle r="19" fill="url(#${id}enamel)" stroke="#ffe3a0" stroke-width="2"/><use href="#${id}stud"/>` : ''}
      <g class="gear-actual">
        <circle r="18.5" stroke="#ffefb0" stroke-width="2.5" fill="#125457"/>
        <use href="#${id}arrow" color="#fcffde"/>
      </g>
    </g>
    ${slot ? '<circle class="gear-target" r="50" fill="none" stroke="#c2ffe8" stroke-width="4"/>' : ''}
  </g>`
}

function panel(id: string) {
  return `<svg class="gear-scene" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
    ${materials(id)}
    <rect width="360" height="364" rx="38" fill="url(#${id}case)"/>
    <rect x="2" y="2" width="356" height="356" rx="36" fill="url(#${id}lip)"/>
    <rect x="7" y="7" width="346" height="346" rx="31" fill="url(#${id}well)" stroke="#89532b" stroke-width="2"/>
    <rect x="11" y="11" width="338" height="338" rx="28" fill="none" stroke="#062f34" stroke-width="4" opacity=".52"/>
    <path d="M52 133L180 44L308 133L260 285H100Z" fill="none" stroke="#092f38" stroke-width="12" stroke-linejoin="round"/>
    <path d="M52 133L180 44L308 133L260 285H100Z" fill="none" stroke="#59bca9" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="180" cy="180" r="102" fill="url(#${id}glow)"/>
    <g transform="translate(180 180)">
      <circle r="24" fill="#0d4f52" stroke="#287671" stroke-width="3"/>
      <circle r="19" fill="url(#${id}enamel)" stroke="#062f34" stroke-width="2"/>
      <path d="M2 3C-2 7 -8 0 -3 -4C5 -11 13 1 5 8Q-2 14 -11 6" stroke="#14716e"
        stroke-width="3.6" fill="none" stroke-linecap="round"/>
    </g>
    <g transform="translate(43 40)">
      <text x="29">驱动轮</text>
      <use href="#${id}arrow" color="#ffd384" transform="translate(7 21) scale(.8)"/>
      <text x="43" y="27" class="gear-dir">顺转</text>
    </g>
    <g transform="translate(259 40)">
      <text x="29">鸟轴目标</text>
      <use href="#${id}arrow" color="#aefae3" transform="translate(7 21) scale(-.8 .8)"/>
      <text x="43" y="27" class="gear-dir">逆转</text>
    </g>
    ${allHubs.map(h => backing(id, h)).join('')}
    ${allHubs.map(h => wheel(id, h)).join('')}
    <g transform="translate(40 305)">
      <circle r="26.5" fill="#0b3539" stroke="#7cae8e" stroke-width="2"/>
      <path d="M-13 -3L-3 -12M-13 -3L-3 6M-10 -3H3Q14 -3 14 6V12" fill="none"
        stroke="#ffe9ba" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <use class="gear-spare" href="#${id}spare" transform="scale(.39)"/>
      <circle class="gear-target" r="27" stroke="#c2ffe8" stroke-width="3" fill="none"/>
      <text class="gear-tray-label" y="41">导轮</text>
    </g>
    <path d="M88 336H169" stroke="#062f34" stroke-width="10" stroke-linecap="round"/>
    <path d="M88 336H169" stroke="#74bda7" stroke-width="4" stroke-linecap="round"/>
    <text x="237" y="342" class="gear-dir">从动轮</text>
    <use href="#${id}stud" transform="translate(25 25) scale(.55)"/>
    <use href="#${id}stud" transform="translate(335 25) scale(.55)"/>
    <use href="#${id}stud" transform="translate(323 322) scale(.92)"/>
    <g class="gear-ghost"><use href="#${id}spare" transform="scale(.79)"/></g>
  </svg>`
}

export function mountGear(host: HTMLElement, position: number, onChange: (pos: number) => void) {
  const root = document.createElement('div')
  root.className = 'gear-case'
  root.innerHTML = panel(`gear-${++serial}-`)
  const svg = root.querySelector('svg')!
  const ghost = svg.querySelector<SVGGElement>('.gear-ghost')!
  const trayText = svg.querySelector('.gear-tray-label')!
  const spare = svg.querySelector('.gear-spare')!
  const devices = allHubs.map(key => {
    const node = svg.querySelector<SVGGElement>(`[data-hub="${key}"]`)!
    const back = svg.querySelector(`[data-backing="${key}"]`)!
    const rotors = [node.querySelector('.gear-rotor')!, back.querySelector('use')!]
    const light = svg.querySelector(`[data-light="${key}"]`)!
    function rotate(turn: number) {
      const angle = hubs[key].phase + turn
      rotors.forEach(el => el.setAttribute('transform', `rotate(${angle})`))
      light.setAttribute('gradientTransform', `rotate(${-angle} .5 .5)`)
    }
    const direction = node.querySelector('.gear-actual use')!
    return { key, node, back, rotate, direction }
  })
  const targets = [svg.querySelector('.gear-spare + .gear-target')!,
    ...['upper', 'lower'].map(name => svg.querySelector(`[data-hub="${name}"] .gear-target`)!)]
  const buttons = slots.map(({ x, y }, i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.gearPosition = String(i)
    button.className = 'gear-hit'
    button.style.left = `${x / W * 100}%`
    button.style.top = `${(i === 0 ? y + 7 : y) / H * 100}%`
    button.style.width = `${(i === 0 ? 78 : 112) / W * 100}%`
    button.style.height = `${(i === 0 ? 88 : 112) / H * 100}%`
    root.append(button)
    return button
  })
  host.append(root)
  let pos: number = position === 1 || position === 2 ? position : 0
  let destroyed = false
  let stop: (() => void) | undefined
  let drag: { pointer: number, x: number, y: number, moved: boolean } | undefined
  let skipClick = false

  function showTargets(index: number) {
    targets.forEach((el, i) => el.classList.toggle('gear-lit',
      i !== pos && (index === i || index === -2)))
  }

  function render() {
    spare.classList.toggle('gear-hidden', pos !== 0)
    trayText.textContent = pos === 0 ? '导轮' : '取下'
    devices.forEach(({ key, node, back }) => {
      const empty = (key === 'upper' && pos !== 1) || (key === 'lower' && pos !== 2)
      node.classList.toggle('gear-empty', empty)
      back.classList.toggle('gear-hidden', empty)
      node.classList.remove('gear-live', 'gear-wrong')
    })
    buttons.forEach((button, i) => {
      button.classList.toggle('gear-handle', pos === i)
      const name = i === 1 ? '上轴' : '下轴'
      button.setAttribute('aria-label', i === 0 ? (pos ? '取下导轮' : '选择导轮')
        : pos === i ? name + '已装导轮' : '将导轮装在' + name)
    })
    showTargets(-1)
  }

  function place(destination: number) {
    if (stop || destroyed || destination < 0) return
    if (destination === pos) {
      showTargets(-2)
      return
    }
    pos = destination
    render()
    onChange(pos)
  }

  function move(event: PointerEvent) {
    const { left, top, width, height } = svg.getBoundingClientRect()
    if (!width || !height) return -1
    const x = (event.clientX - left) * W / width, y = (event.clientY - top) * H / height
    ghost.setAttribute('transform', `translate(${x} ${y - 10})`)
    const target = slots.findIndex((p, i) => i === 0
      ? x >= 0 && x <= 79 && y >= 268 && y <= 356
      : Math.hypot(p.x - x, p.y - y) <= 60)
    showTargets(target)
    return target
  }

  function endDrag() {
    const current = drag
    if (!current) return
    drag = undefined
    root.classList.remove('gear-dragging')
    showTargets(-1)
    if (buttons[pos].hasPointerCapture(current.pointer)) buttons[pos].releasePointerCapture(current.pointer)
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', event => {
      if (skipClick && event.detail) return
      place(index)
    })
    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || stop || drag) return
      skipClick = false
      if (pos !== index) return
      button.setPointerCapture(event.pointerId)
      drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    })
    button.addEventListener('pointermove', event => {
      if (!drag || drag.pointer !== event.pointerId) return
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return
      drag.moved = true
      root.classList.add('gear-dragging')
      move(event)
    })
    button.addEventListener('pointerup', event => {
      if (!drag || drag.pointer !== event.pointerId) return
      skipClick = drag.moved
      const dest = drag.moved ? move(event) : -1
      endDrag()
      if (dest !== index) place(dest)
    })
    const cancel = (event: PointerEvent) => {
      if (drag?.pointer === event.pointerId) endDrag()
    }
    button.addEventListener('pointercancel', cancel)
    button.addEventListener('lostpointercapture', cancel)
  })
  render()

  function play(signal: AbortSignal): Promise<void> {
    stop?.()
    if (signal.aborted || destroyed) return Promise.resolve()
    endDrag()
    render()
    const path = trains[pos]
    const moving = devices.filter(({ key }) => path.includes(key)).map(device => {
      const depth = path.indexOf(device.key)
      const sign = depth % 2 ? -1 : 1
      device.direction.setAttribute('transform', `scale(${sign * .82} .82)`)
      device.node.classList.toggle('gear-wrong', device.key === 'bird' && sign === 1)
      return { ...device, depth, sign }
    })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduced ? 650 : 1460
    const start = performance.now()
    buttons.forEach(button => { button.disabled = true })
    return new Promise<void>(resolve => {
      let frame = 0
      function finish(aborted = false) {
        cancelAnimationFrame(frame)
        window.clearTimeout(timeout)
        signal.removeEventListener('abort', cancel)
        for (const { node, rotate } of moving) {
          rotate(0)
          node.classList.toggle('gear-live', !aborted)
        }
        buttons.forEach(button => { button.disabled = false })
        stop = undefined
        resolve()
      }
      function cancel() { finish(true) }
      function tick(now: number) {
        const t = Math.max(0, (now - start) / duration)
        if (t >= 1) { finish(); return }
        // Meshed gears rotate together. The illuminated direction indicators
        // propagate along the drive train so the teeth never pass through one another.
        const turn = 180 * t * t * (3 - 2 * t)
        for (const { depth, sign, node, rotate } of moving) {
          if (t >= depth * .16) node.classList.add('gear-live')
          if (!reduced) rotate(sign * turn)
        }
        frame = requestAnimationFrame(tick)
      }
      stop = cancel
      signal.addEventListener('abort', cancel, { once: true })
      const timeout = window.setTimeout(() => finish(), duration + 60)
      frame = requestAnimationFrame(tick)
    })
  }

  function destroy() {
    destroyed = true
    stop?.()
    endDrag()
    root.remove()
  }
  return { play, destroy }
}
