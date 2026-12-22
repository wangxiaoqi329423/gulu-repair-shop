import { audio } from '../audio'
import './beats.css'

let instance = 0
const score = [1, 1, 1, 1, 0, 0, 1, 1, 0, 0]

function cuckoo(id: string) {
  const shutter = `<g class="beats-door">
    <path d="M0 0Q2-40 42-42L42 38Q42 42 38 42L4 42Q0 42 0 38Z" fill="url(#${id}wood)" stroke="#a65120" stroke-width="2.2"/>
    <path d="M5-2Q8-33 36-36" fill="none" stroke="#ffd991" stroke-width="3" stroke-linecap="round"/>
    <path d="M12-26Q16 0 12 38M28-37Q26-7 30 38" stroke="#b06b25" stroke-width="2" fill="none" opacity=".6"/>
    <rect x="3" y="-4" width="35" height="7" rx="3.5" fill="#ad5220"/>
    <rect x="3" y="-6" width="35" height="7" rx="3.5" fill="#f9af50"/>
    <rect x="3" y="26" width="35" height="8" rx="4" fill="#a74b24"/>
    <rect x="3" y="24" width="35" height="7" rx="3.5" fill="#ffb74f"/>
    <circle cx="32" cy="14" r="6" fill="#a75525"/>
    <circle cx="32" cy="12" r="5.5" fill="url(#${id}gold)"/>
    <circle cx="30" cy="10" r="1.5" fill="#fff5ae"/>
  </g>`
  const note = `<path d="M-2 7V-13Q-2-17 2-16L11-12Q17-9 12-3L4-6V9Q3 16-6 16Q-16 15-13 8Q-11 3-2 7" fill="url(#${id}gold)" stroke="#a45825" stroke-width="1.4"/>
    <path d="M-9 9l2-1M1-12l5 2" stroke="#fff7c8" stroke-width="2" stroke-linecap="round"/>`
  return `<svg class="beats-scene" viewBox="0 0 320 150" aria-hidden="true">
    <defs>
      <radialGradient id="${id}red" cx=".3" cy=".19" r=".88">
        <stop stop-color="#ffa669"/><stop offset=".46" stop-color="#fa6640"/><stop offset=".79" stop-color="#e14327"/><stop offset="1" stop-color="#ae2e1c"/>
      </radialGradient>
      <radialGradient id="${id}gold" cx=".32" cy=".19" r=".85">
        <stop stop-color="#fff6ab"/><stop offset=".38" stop-color="#ffdc41"/><stop offset=".78" stop-color="#ffb220"/><stop offset="1" stop-color="#e78519"/>
      </radialGradient>
      <linearGradient id="${id}wood" x2=".28" y2="1">
        <stop stop-color="#ffe0a0"/><stop offset=".38" stop-color="#ffb755"/><stop offset=".86" stop-color="#e08431"/><stop offset="1" stop-color="#b95f20"/>
      </linearGradient>
      <radialGradient id="${id}shadow">
        <stop stop-color="#502602" stop-opacity=".51"/><stop offset="1" stop-color="#562807" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}hole" cy=".95" r=".96">
        <stop stop-color="#935124"/><stop offset=".76" stop-color="#532919"/><stop offset="1" stop-color="#36180f"/>
      </radialGradient>
      <radialGradient id="${id}leaf" cx=".28" cy=".15" r=".88">
        <stop stop-color="#dfec91"/><stop offset=".52" stop-color="#8cbd5a"/><stop offset="1" stop-color="#47803f"/>
      </radialGradient>
      <pattern id="${id}grain" width="17" height="23" patternUnits="userSpaceOnUse">
        <path d="M1 2h2m9 9h1M3 8h1m6 11h2" stroke-linecap="round" stroke="#794522" stroke-opacity=".095"/>
        <path d="M2 4h2m8 8h1M3 18h2M10 7h1" stroke-linecap="round" stroke="#fff" stroke-opacity=".23"/>
      </pattern>
    </defs>
    <ellipse cx="160" cy="136" rx="121" ry="14" fill="url(#${id}shadow)"/>
    <path d="M70 129Q65 121 70 58Q76 36 154 17Q239 34 249 56Q255 117 249 130Z"
          fill="url(#${id}red)" stroke="#a94524" stroke-width="2"/>
    <path d="M70 129Q65 121 70 58Q76 36 154 17Q239 34 249 56Q255 117 249 130Z" fill="url(#${id}grain)"/>
    <path d="M62 62Q160-6 258 62" fill="none" stroke="#932e1d" stroke-width="19" stroke-linecap="round"/>
    <path d="M62 57Q160-11 258 57" fill="none" stroke="url(#${id}red)" stroke-width="19" stroke-linecap="round"/>
    <path d="M61 51Q85 34 116 25M126 22L135 20" stroke="#ffb278" stroke-width="4" opacity=".83" fill="none" stroke-linecap="round"/>
    <path d="M158 22Q131 27 135 8Q154 5 158 22M162 21Q163 4 183 5Q185 22 162 21" fill="url(#${id}leaf)" stroke="#65782d"/>
    <circle cx="160" cy="17" r="10" fill="url(#${id}red)" stroke="#ac4223"/>
    <ellipse cx="157" cy="12" rx="3" ry="1.7" fill="#ffda98"/>
    <path d="M112 124V82A48 48 0 0 1 208 82V124Z" fill="url(#${id}wood)" stroke="#ad4623" stroke-width="2"/>
    <path d="M118 125V82A42 42 0 0 1 202 82V125Z" fill="url(#${id}hole)" stroke="#8e3b20" stroke-width="2.5"/>
    <ellipse cx="160" cy="121" rx="50" ry="7" fill="url(#${id}shadow)"/>
    <rect x="58" y="122" width="204" height="16" rx="8" fill="#9e471d"/>
    <rect x="58" y="120" width="204" height="15" rx="7.5" fill="url(#${id}wood)"/>
    <path d="M67 123H105M113 123H122M225 123H247" stroke="#ffe7a6" stroke-width="3" stroke-linecap="round" opacity=".75"/>

    <g transform="translate(160 117)">
      <g class="beats-bird">
        <ellipse cy="5" rx="42" ry="8" fill="url(#${id}shadow)"/>
        <g class="beats-bob">
          <path d="M-6-59Q-21-76-11-77Q-7-78-3-70Q2-87 8-78Q11-74 5-64" fill="url(#${id}gold)" stroke="#dc781a" stroke-width="1.3"/>
          <path d="M-34-23Q-37-37-28-52C-17-72 16-72 27-54Q37-40 34-22Q33 1 0 2Q-30 3-34-23"
            fill="url(#${id}gold)" stroke="#cc701e" stroke-width="1.6"/>
          <path d="M-34-23Q-37-37-28-52C-17-72 16-72 27-54Q37-40 34-22Q33 1 0 2Q-30 3-34-23" fill="url(#${id}grain)"/>
          <ellipse cy="-14" rx="20" ry="13" fill="#ffeb97" opacity=".62"/>
          <path d="M-31-31Q-43-22-37-11Q-31-5-22-17Q-19-26-31-31M31-31Q43-22 37-11Q31-5 22-17Q19-26 31-31"
            fill="url(#${id}gold)" stroke="#df8219" stroke-width="1.3"/>
          <ellipse cx="-21" cy="-30" rx="6" ry="3.6" fill="#fa844c" opacity=".78"/>
          <ellipse cx="21" cy="-30" rx="6" ry="3.6" fill="#fa844c" opacity=".78"/>
          <g class="beats-eyes">
            <g fill="#4b2718"><ellipse cx="-13" cy="-40" rx="4.6" ry="5.8"/><ellipse cx="13" cy="-40" rx="4.6" ry="5.8"/></g>
            <g fill="#fffde5"><circle cx="-14" cy="-42" r="1.7"/><circle cx="12" cy="-42" r="1.7"/></g>
          </g>
          <ellipse class="beats-mouth" cy="-27" rx="7" ry="7.5" fill="#8c361c"/>
          <path class="beats-chin" d="M-7-31Q-2-20 6-31Z" fill="#f48226" stroke="#ba4c18" stroke-width="1.1"/>
          <path d="M-8-32Q-1-42 8-32Q4-28-8-32" fill="url(#${id}red)" stroke="#b64d17" stroke-width="1"/>
          <path d="M-3-34l2-1" stroke="#ffd483" stroke-width="1.7" stroke-linecap="round"/>
        </g>
        <g fill="url(#${id}wood)" stroke="#b7571b" stroke-width="1">
          <rect x="-19" y="-3" width="13" height="9" rx="4.5"/><rect x="6" y="-3" width="13" height="9" rx="4.5"/>
        </g>
      </g>
    </g>
    <g transform="translate(118 82)">${shutter}</g>
    <g transform="translate(202 82) scale(-1 1)">${shutter}</g>
    <g fill="url(#${id}gold)" stroke="#8f4c22" stroke-width="1.2">
      <rect x="114" y="72" width="8" height="17" rx="4"/><rect x="198" y="72" width="8" height="17" rx="4"/>
      <rect x="114" y="101" width="8" height="15" rx="4"/><rect x="198" y="101" width="8" height="15" rx="4"/>
    </g>
    <g transform="translate(36 77) rotate(-13)"><g class="beats-note">${note}</g></g>
    <g transform="translate(282 64) rotate(11)"><g class="beats-note">${note}</g></g>
    <g transform="translate(293 102) rotate(-12)"><g class="beats-note">${note}</g></g>
  </svg>`
}

export function mountBeats(host: HTMLElement, initial: number[], onChange: (v: number[]) => void) {
  const panel = document.createElement('div')
  const values: number[] = score.map((_, i) => initial[i] === 1 ? 1 : 0)
  panel.className = 'beats-panel'
  panel.innerHTML = `${cuckoo('beats-' + ++instance + '-')}
    <div class="beats-grid" role="group" aria-label="五拍鼓，第一行控制窗，第二行控制鸟">
      ${[1, 2, 3, 4, 5].map(n => `<div class="beats-step" aria-hidden="true">${n}</div>`).join('')}
      ${values.map(() => '<button type="button" class="beats-key"><span></span></button>').join('')}
      <div class="beats-mark" hidden aria-hidden="true"></div>
    </div>`
  const buttons = Array.from(panel.querySelectorAll('button'))
  const notes = Array.from(panel.querySelectorAll('.beats-note'))
  const mark = panel.querySelector<HTMLElement>('.beats-mark')!
  let brush: { pointer: number; from: number; height: number } | undefined
  let cancel: (() => void) | undefined
  let destroyed = false

  function cell(i: number) {
    const high = !!values[i]
    const name = i < 5 ? (high ? '开窗' : '关窗') : (high ? '探鸟' : '收鸟')
    const button = buttons[i]
    button.dataset.row = i < 5 ? 'window' : 'bird'
    button.setAttribute('aria-pressed', String(high))
    button.setAttribute('aria-label', `第${i % 5 + 1}拍，${name}`)
    button.firstElementChild!.textContent = name
  }

  function pose(door: 'open' | 'closed' | 'stuck', bird: boolean, chirps: number) {
    panel.dataset.door = door
    panel.dataset.bird = bird ? 'out' : 'in'
    notes.forEach((note, i) => note.classList.toggle('beats-heard', i < chirps))
  }

  function rest() {
    mark.hidden = true
    pose('open', true, 0)
    delete panel.dataset.singing
  }

  function paint(from: number, to: number, height: number) {
    if (cancel || destroyed) return
    let changed = false
    for (let i = Math.min(from, to); i <= Math.max(from, to); i++) {
      if (values[i] === height) continue
      values[i] = height
      cell(i)
      changed = true
    }
    if (!changed) return
    rest()
    onChange([...values])
  }

  buttons.forEach((button, i) => {
    cell(i)
    button.onclick = e => {
      // Native keyboard, assistive technology and programmatic clicks have no pointer count.
      if (!e.detail) paint(i, i, 1 - values[i])
    }
    button.onpointerdown = e => {
      if (cancel || brush || e.button !== 0) return
      button.setPointerCapture(e.pointerId)
      brush = { pointer: e.pointerId, from: i, height: 1 - values[i] }
      paint(i, i, brush.height)
    }
    button.onpointermove = e => {
      if (!brush || brush.pointer !== e.pointerId) return
      const start = i < 5 ? 0 : 5
      // Interpolate skipped cells even if a quick sweep produces just one move event.
      for (let pos = start; pos < start + 5; pos++) {
        const rect = buttons[pos].getBoundingClientRect()
        if (e.clientY < rect.top || e.clientY > rect.bottom) return
        if (e.clientX >= rect.left && e.clientX <= rect.right) {
          const from = brush.from
          brush.from = pos
          paint(from, pos, brush.height)
          return
        }
      }
    }
    button.onlostpointercapture = e => {
      if (brush?.pointer === e.pointerId) brush = undefined
    }
  })

  function play(signal: AbortSignal): Promise<void> {
    if (destroyed || signal.aborted) return Promise.resolve()
    cancel?.()
    brush = undefined
    mark.hidden = true
    pose('closed', false, 0)
    delete panel.dataset.singing
    buttons.forEach(button => { button.disabled = true })
    return new Promise<void>(resolve => {
      let beat = 0
      let chirps = 0
      let timer: number
      let beak: number | undefined
      function finish() {
        window.clearTimeout(timer)
        window.clearTimeout(beak)
        delete panel.dataset.singing
        signal.removeEventListener('abort', stop)
        cancel = undefined
        buttons.forEach(button => { button.disabled = false })
        resolve()
      }
      function stop() {
        rest()
        finish()
      }
      function advance() {
        const open = !!values[beat]
        const out = !!values[beat + 5]
        const wasOpen = beat > 0 && !!values[beat - 1]
        const wasOut = beat > 0 && !!values[beat + 4]
        const blocked = (out && (!open || !wasOpen)) || (wasOut && !open)
        const wrong = values[beat] !== score[beat] || values[beat + 5] !== score[beat + 5]
        mark.style.gridColumn = (beat + 1) + ' / ' + (beat + 2)
        mark.dataset.status = wrong ? 'wrong' : 'active'
        mark.hidden = false
        audio.fx('tick')
        if (out && !blocked) {
          chirps++
          panel.dataset.singing = String(chirps)
          audio.fx('bird')
          beak = window.setTimeout(() => { delete panel.dataset.singing }, 385)
        } else delete panel.dataset.singing
        pose(blocked ? 'stuck' : open ? 'open' : 'closed', out || blocked, chirps)
        beat++
        timer = window.setTimeout(wrong || beat === 5 ? finish : advance, wrong ? 835 : 565)
      }
      cancel = stop
      signal.addEventListener('abort', stop, { once: true })
      timer = window.setTimeout(advance, 280)
    })
  }

  rest()
  host.replaceChildren(panel)
  return {
    play,
    destroy() {
      destroyed = true
      cancel?.()
      panel.remove()
    },
  }
}
