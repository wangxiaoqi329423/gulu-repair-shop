import './teeth.css'

const upper = [1, 0, 1, 0]
const centers = [69, 143, 217, 291]
let instance = 0

// A 30-unit tooth seats in a slightly wider 32-unit socket. Both silhouettes
// share the same shoulders, so the four pairs can close to the same seam.
const profiles = [
  'M-35 -10 Q-35 0 -29 0 Q-23 0 -22 -9 L-21 -17 Q-20 -32 0 -32 Q20 -32 21 -17 L22 -9 Q23 0 29 0 Q35 0 35 -10',
  'M-35 -10 Q-35 0 -27 0 Q-20 0 -19 8 L-18 16 Q-17 30 0 30 Q17 30 18 16 L19 8 Q20 0 27 0 Q35 0 35 -10',
]

function materials(id: string) {
  function gradient(name: string, colors: string[], cy?: number) {
    const tag = cy ? 'radialGradient' : 'linearGradient'
    const axis = cy ? `cx=".3" cy="${cy}" r=".82"` : 'x2="0" y2="1"'
    return `<${tag} id="${id}${name}" ${axis}>${colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</${tag}>`
  }
  return `<defs>
    ${gradient('rim', ['#fff4b1', '#ffc65d', '#d58035', '#ffcc64', '#be6b2d'])}
    ${gradient('well', ['#092c36', '#164c50', '#357973', '#154849'])}
    ${gradient('channel', ['#11383f', '#0a3038', '#22625f'])}
    ${gradient('stud', ['#fffbc5', '#ffd86c', '#eda539', '#b45a20'], .22)}
    ${gradient('bronze', ['#864321', '#bb6728', '#ffdf83'])}
    ${gradient('gold', ['#fff0a1', '#ffce60', '#ffa32c', '#c6621b'], .19)}
    ${gradient('mint', ['#baffdb', '#63e4b9', '#31bd9e', '#138075'], .77)}
    ${gradient('goldEdge', ['#fffbca', '#ffdb6f', '#e38123'])}
    ${gradient('mintEdge', ['#249e88', '#65dfb5', '#daffe5'])}
    ${gradient('error', ['#ff9369', '#e24e37', '#ba3423'])}
    ${gradient('pass', ['#e7ffc2', '#90ed88', '#3bb877'])}
    <g id="${id}screw">
      <circle cy="1.5" r="10.5" fill="url(#${id}bronze)"/>
      <circle r="9" fill="#6b3c24"/>
      <circle cy="-1" r="8.4" fill="url(#${id}stud)"/>
      <path d="M-4.5 4L4.5 -3" stroke="#ffe497" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M-4.5 2.8L4.5 -4.2" stroke="#814322" stroke-width="3.3" stroke-linecap="round"/>
    </g>
    <g id="${id}bolt">
      <circle cy="1" r="13" fill="#071c24" opacity=".6"/>
      <circle r="12.3" fill="url(#${id}rim)"/>
      <use href="#${id}screw"/>
    </g>
    <g id="${id}print" fill="none" stroke-width="1.3" stroke-linecap="round">
      <path d="M-14 1C-12 -13 10 -16 14 -2M-14 7C-11 -10 8 -13 11 0Q12 5 9 8
        M-10 8C-9 2 -6 -4 1 -5C9 -6 10 7 4 10M-6 9Q-6 0 1 -1Q8 -1 2 7M1 3L-2 8"/>
    </g>
    ${profiles.map((edge, index) => `
      <path id="${id}shape${index}" d="${edge} L35 -39 Q35 -55 21 -55 Q0 -57 -21 -55 Q-35 -55 -35 -39 Z"/>
      <clipPath id="${id}clip${index}"><use href="#${id}shape${index}"/></clipPath>
      ${piece(id, index, false)}${piece(id, index, true)}
    `).join('')}
  </defs>`
}

function piece(id: string, state: number, soft: boolean) {
  const paint = soft ? 'mint' : 'gold'
  const sign = soft ? -1 : 1
  const shape = '#' + id + 'shape' + state
  return `<g id="${id}${paint}${state}">
    <g transform="scale(1 ${sign})">
      <use href="${shape}" y="${sign * 10}" fill="#041d24" opacity=".46"/>
      <use href="${shape}" y="${sign * 7}" fill="${soft ? '#0f5657' : '#783918'}"/>
      <use href="${shape}" y="${sign * 4}" fill="${soft ? '#13796d' : '#b9601e'}"/>
      <use href="${shape}" fill="url(#${id}${paint})"/>
      <g clip-path="url(#${id}clip${state})">
        <use href="${shape}" stroke="url(#${id}${paint}Edge)" stroke-width="8" fill="none" opacity=".42"/>
        <use href="${shape}" stroke="url(#${id}${paint}Edge)" stroke-width="3" fill="none"/>
        <path d="M-28 -22q-1 4 0 8M-26 -25l-.2 .2M23 -40l3 4" fill="none"
          stroke="#fffae5" stroke-width="2.6" stroke-linecap="round" opacity=".56"/>
        <circle cx="-21" cy="-34" r="1.2" fill="#7c5423" opacity=".16"/>
        <circle cx="-24" cy="-37" r=".8" fill="#623814" opacity=".18"/>
        ${state ? `<path d="M-12 15q1 8 10 9" fill="none" stroke="#fffeef"
          opacity="${soft ? '.7' : '.34'}" stroke-width="3" stroke-linecap="round"/>` : ''}
      </g>
    </g>
  </g>`
}

function tray(id: string, values: number[]) {
  return `<svg class="teeth-tray" viewBox="0 0 360 306" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    ${materials(id)}
    <rect x="1" y="4" width="358" height="301" rx="40" fill="#914d25"/>
    <rect x="1" y="1" width="358" height="299" rx="39" fill="url(#${id}rim)" stroke="#e2943e"/>
    <rect x="7" y="7" width="346" height="287" rx="34" fill="url(#${id}well)" stroke="#b8642a" stroke-width="2"/>
    <rect x="9" y="9" width="342" height="283" rx="32" fill="none" stroke="#06242a" stroke-width="4" opacity=".47"/>
    <rect x="13" y="13" width="334" height="275" rx="29" fill="none" stroke="#75afa2" stroke-opacity=".35" stroke-width="2"/>
    ${[29, 274].map(y => `
      <use href="#${id}bolt" x="31" y="${y}"/>
      <use href="#${id}bolt" x="329" y="${y}" transform="rotate(74 329 ${y})"/>
      <path d="M54 ${y}h57m137 0h57" stroke="#0a333e" stroke-width="4" stroke-linecap="round"/>
      <path d="M54 ${y+1}h57m137 0h57" stroke="#73b3a1" stroke-width="1.6" stroke-linecap="round" opacity=".65"/>
    `).join('')}
    <g fill="#ffd574" transform="translate(134 30) rotate(42)">
      <path d="M-3 12V-1Q-12 -7 -4 -14V-7H4V-14Q12 -7 3 -1V12Q0 16 -3 12"/>
      <circle r="1.4" cy="10" fill="#70532f"/>
    </g>
    <text x="195" y="37" class="teeth-caption" text-anchor="middle" fill="#ffebaf">固定硬轮</text>
    <text x="197" y="280" class="teeth-caption" text-anchor="middle" fill="#d4ffe1">点按薄荷泥</text>
    <path d="M17 70l11 7 -11 7z M17 219l11 7 -11 7z" fill="#ffdb74" stroke="#694e28" stroke-linejoin="round"/>
    ${centers.map(x => `<g transform="translate(${x} 0)">
      <rect x="-34" y="48" width="68" height="212" rx="17" fill="url(#${id}channel)" stroke="#387973" stroke-width="2"/>
      <path d="M0 75V226" stroke="#9ebcb0" stroke-width="2" stroke-dasharray="3 5" opacity=".45"/>
      <path d="M-25 80V231M25 80V231" stroke="#12484c" stroke-width="5" stroke-linecap="round" opacity=".68"/>
    </g>`).join('')}
    ${centers.map((x, index) => `<g class="teeth-pair" transform="translate(${x} 0)">
      <g transform="translate(0 110)"><g class="teeth-upper">
        <use href="#${id}gold${upper[index]}"/>
        <use href="#${id}screw" y="-43" transform="rotate(${[0, 71, 14, 85][index]} 0 -43)"/>
      </g></g>
      <g transform="translate(0 196)"><g class="teeth-lower">
        <g class="teeth-putty">
          <use href="#${id}mint${values[index]}"/>
          <g transform="translate(0 43) rotate(${[-8, 11, -5, 4][index]})">
            <use href="#${id}print" y="1" stroke="#defee1" opacity=".5"/>
            <use href="#${id}print" stroke="#0e7e70" opacity=".72"/>
          </g>
        </g>
      </g></g>
      <rect class="teeth-frame" x="-35" y="50" width="70" height="210" rx="16" fill="none" stroke-width="3.5"/>
      <g class="teeth-mark" transform="translate(0 153)">
        <g class="teeth-index">
          <circle r="11.4" fill="#0c3d43" stroke="#86b9a2" stroke-width="1.4"/>
          <text x="0" y="6" text-anchor="middle" fill="#fff3c9">${index + 1}</text>
        </g>
        <g class="teeth-check">
          <circle r="12" fill="url(#${id}pass)" stroke="#e9ffbc" stroke-width="2"/>
          <path d="M-6 0l4 4 8 -9" fill="none" stroke="#155948" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <g class="teeth-warning">
          <rect x="-26" y="-13" width="52" height="26" rx="12" fill="url(#${id}error)" stroke="#ffd479" stroke-width="2"/>
          <text x="0" y="6" text-anchor="middle" fill="#fffdee">${upper[index] ? '顶住' : '打滑'}</text>
        </g>
      </g>
    </g>`).join('')}
    <g transform="translate(128 274) scale(.94) rotate(-14)">
      <path d="M-1 -4V-10C-1 -14 4 -14 4 -10V-3Q7 -5 9 -2Q12 -3 13 0Q16 0 16 3L14 12H2L-6 3Q-8 -1 -4 0L-1 3Z"
        stroke="#643e24" stroke-width="1.4" fill="#ffebba"/>
      <path d="M-4 -8l-4 -2M-2 -14l-1 -3M7 -10l3 -2" stroke="#ffcf63" stroke-linecap="round" stroke-width="2"/>
    </g>
  </svg>`
}

export function mountTeeth(host: HTMLElement, initial: number[], onChange: (v: number[]) => void) {
  const id = `teeth-${++instance}-`
  const values = upper.map((_, i) => initial[i] === 0 ? 0 : 1)
  const panel = document.createElement('div')
  panel.className = 'teeth-panel'
  panel.innerHTML = tray(id, values)
  const pairs = Array.from(panel.querySelectorAll<SVGGElement>('.teeth-pair'))
  let cancel: (() => void) | undefined
  let destroyed = false

  function clearTrial() {
    pairs.forEach(pair => pair.classList.remove('teeth-testing', 'teeth-pass', 'teeth-jam', 'teeth-slip'))
  }
  const label = (i: number) => `第${i + 1}列，上排${upper[i] ? '齿' : '槽'}，薄荷泥是${values[i] ? '齿，按下变槽' : '槽，按下变齿'}`
  const buttons = pairs.map((pair, i) => {
    const button = document.createElement('button')
    button.className = 'teeth-hit'
    button.type = 'button'
    button.style.left = `${(centers[i] - 37) * 100 / 360}%`
    button.setAttribute('aria-label', label(i))
    button.onclick = () => {
      if (cancel || destroyed) return
      clearTrial()
      values[i] = values[i] ? 0 : 1
      const clay = pair.querySelector('.teeth-putty')!
      clay.querySelector('use')!.setAttribute('href', `#${id}mint${values[i]}`)
      clay.setAttribute('data-shape', values[i] ? 'rise' : 'dip')
      button.setAttribute('aria-label', label(i))
      onChange([...values])
    }
    panel.append(button)
    return button
  })
  host.replaceChildren(panel)

  function play(signal: AbortSignal): Promise<void> {
    cancel?.()
    if (destroyed || signal.aborted) return Promise.resolve()
    clearTrial()
    buttons.forEach(button => { button.disabled = true })
    const stepMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 375
    return new Promise<void>(resolve => {
      let timer = 0
      function finish() {
        window.clearTimeout(timer)
        signal.removeEventListener('abort', abort)
        buttons.forEach(button => { button.disabled = false })
        cancel = undefined
        resolve()
      }
      function abort() {
        clearTrial()
        finish()
      }
      function test(i: number) {
        const ok = upper[i] !== values[i]
        pairs[i].classList.add('teeth-testing', ok ? 'teeth-pass' : upper[i] ? 'teeth-jam' : 'teeth-slip')
        timer = window.setTimeout(() => {
          pairs[i].classList.remove('teeth-testing')
          if (ok && i + 1 < pairs.length) test(i + 1)
          else finish()
        }, stepMs)
      }
      cancel = abort
      signal.addEventListener('abort', abort, { once: true })
      test(0)
    })
  }

  function destroy() {
    destroyed = true
    cancel?.()
    panel.remove()
  }
  return { play, destroy }
}
