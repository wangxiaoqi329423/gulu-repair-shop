// Produce an offline, single-file demo for desktop playtests. Keep dist untouched for Web hosting.
import {readFileSync, writeFileSync, mkdirSync, readdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
const root=resolve('dist')
const html=readFileSync(join(root,'index.html'),'utf8')
const bundle=html.match(/<script type="module" [^>]*src="([^"]+)"><\/script>/)
const style=html.match(/<link rel="stylesheet" [^>]*href="([^"]+)">/)
if (!bundle || !style) throw Error('Expected a single Vite bundle and style sheet')
const script=readFileSync(join(root,bundle[1]),'utf8').replaceAll(/<\/script/gi,'<\\/script')
const css=readFileSync(join(root,style[1]),'utf8')
const assets={}
for(const name of readdirSync(join(root,'art'))){
  if(!name.endsWith('.webp'))continue
  assets[name.slice(0,-5)]='data:image/webp;base64,'+readFileSync(join(root,'art',name)).toString('base64')
}
const licenses=readFileSync(join(root,'third-party.txt'),'utf8')
const output=html.replace('</head>',()=>'<!--\n'+licenses+'\n-->\n</head>').replace(style[0],()=>'<style>'+css+'</style>')
  .replace(bundle[0],()=>'<script>window.guluArt='+JSON.stringify(assets)+'</script><script type="module">'+script+'</script>')
mkdirSync('release',{recursive:true})
writeFileSync('release/咕噜镇的奇妙修理铺-六章主线.html',output)
console.log('Portable demo:',Buffer.byteLength(output),'bytes')
