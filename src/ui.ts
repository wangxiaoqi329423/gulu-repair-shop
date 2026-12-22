const paths={
  sound:'<path d="M4 13h5l7-6v18l-7-6H4z" fill="currentColor"/><path d="M21 11q5 5 0 10m4-14q9 9 0 18"/>',
  mute:'<path d="M4 13h5l7-6v18l-7-6H4z" fill="currentColor"/><path d="M21 12l8 8m0-8-8 8"/>',
  settings:'<path d="m13 3-.9 3.1-2.8 1.7-3.2-.7L3 12l2.2 2.4v3.2L3 20l3.1 4.9 3.2-.7 2.8 1.7L13 29h6l.9-3.1 2.8-1.7 3.2.7L29 20l-2.2-2.4v-3.2L29 12l-3.1-4.9-3.2.7-2.8-1.7L19 3z" fill="currentColor"/><circle cx="16" cy="16" r="4.3" fill="#ffecc0" stroke="none"/>',
  play:'<path fill="currentColor" d="M9 6Q9 4 12 6L26 15Q28 16 26 18L12 27Q9 29 9 26Z"/>',
  next:'<path d="m12 7 9 9-9 9" stroke-width="5"/>',
  close:'<path d="M8 8l16 16M24 8 8 24" stroke-width="5"/>',
  pause:'<path d="M11 7v18M21 7v18" stroke-width="6"/>',
  find:'<circle cx="13" cy="13" r="8"/><path d="M20 20l7 7" stroke-width="5"/>',
  back:'<path d="m19 7-9 9 9 9" stroke-width="5"/>',
  undo:'<path d="M4 13h14a8 8 0 0 1 0 16h-3M11 6l-7 7 7 7"/>',
  reset:'<path d="M7 10a11 11 0 1 1-1 11M6 4v8h8"/>',
  check:'<path d="m5 16 8 8L27 8" stroke-width="5"/>',
  talk:'<path d="M16 4c-7 0-13 4-13 11 0 3 2 6 5 8l-1 5 7-3c9 1 15-3 15-10S23 4 16 4z"/><path d="M10 15h.1m6 0h.1m6 0h.1"/>',
}
export type Icon=keyof typeof paths
export function icon(key:Icon){
  return `<svg class="i" width="28" height="28" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`
}
export type Item='bag'|'book'|'hint'|'mud'|'gear'|'glass'|'mail'|'stamp'|'bird'
export function item(key:Item) {
  const i=['bag','book','hint','mud','gear','glass','mail','stamp','bird'].indexOf(key)
  return `<span aria-hidden="true" class="item item-${key}" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`
}
export const act=(action:string,label:string,content:string,style='')=>
  `<button type="button" data-act="${action}" aria-label="${label}" class="${style}">${content}</button>`
export const round=(action:string,label:string,key:Icon)=>act(action,label,icon(key),'round')
export const primary=(action:string,label:string,sign='')=>act(action,label,sign+label,'primary')
export const minor=(action:string,label:string)=>act(action,label,label,'minor')
export const tool=(action:string,label:string,key:Item)=>act(action,label,item(key)+`<span>${label}</span>`,'tool')
export const tag=(text:string)=>`<span class="tag">${text}</span>`
export const line=(title:string,text:string)=>`<div class="row"><b>${title}</b><span>${text}</span></div>`
export function card(title:string,content:string,extras='',closable=true){
  return `<section class="sheet ${extras}" role="dialog" aria-modal="true" aria-label="${title}">${closable?round('close','关闭','close'):''}<h2>${title}</h2>${content}</section>`
}
