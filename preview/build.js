// Compiles the mini program's own files into one web page, for demos without WeChat.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..')
const read = f => fs.readFileSync(path.join(root, f), 'utf8')
const conf = JSON.parse(read('app.json'))
function parse(src) {
  const top = { tag: 'root', a: {}, kids: [] }, stack = [top]
  const re = /<!--[\s\S]*?-->|<\/([\w-]+)>|<([\w-]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g
  let m, end = 0
  while ((m = re.exec(src))) {
    if (m.index !== end) throw new Error('Bad WXML near ' + src.slice(end, end + 60))
    end = re.lastIndex
    const cur = stack[stack.length - 1]
    if (m[1]) { if (stack.pop().tag !== m[1]) throw new Error('Unclosed tag before </' + m[1] + '>') }
    else if (m[2]) {
      const n = { tag: m[2], a: {}, kids: [] }
      for (const x of m[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) n.a[x[1]] = x[2] === undefined ? true : x[2]
      cur.kids.push(n); if (!m[4]) stack.push(n)
    } else if (m[5] && m[5].trim()) cur.kids.push(m[5].trim())
  }
  if (stack.length !== 1) throw new Error('Unclosed ' + stack.pop().tag)
  return top.kids
}
const wxml = p => read(p + '.wxml').replace(/<include src="([^"]+)"\/>/g, (_, s) => read(path.join(path.dirname(p), s)))
const val = s => {
  if (s === true) return 'true'
  const whole = s.match(/^\{\{((?:(?!\}\}).)*)\}\}$/)
  if (whole) return '(' + whole[1] + ')'
  return '[' + s.split(/\{\{(.*?)\}\}/).map((x, i) => i % 2 ? `T(${x})` : JSON.stringify(x)).join(',') + '].join("")'
}
const list = kids => {
  let out = []
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i], nx = kids[i + 1]
    if (k.a && k.a['wx:if'] && nx && nx.a && nx.a['wx:else']) { out.push(`${val(k.a['wx:if'])}?${node(k)}:${node(nx)}`); i++ }
    else if (k.a && k.a['wx:if']) out.push(`${val(k.a['wx:if'])}?${node(k)}:null`)
    else out.push(node(k))
  }
  return '[' + out.join(',') + ']'
}
const node = n => {
  if (typeof n === 'string') return val(n)
  const attrs = Object.keys(n.a).filter(k => !k.startsWith('wx:')).map(k => JSON.stringify(k) + ':' + val(n.a[k])).join(',')
  const body = `H(${JSON.stringify(n.tag)},{${attrs}},${list(n.kids)})`
  const f = n.a['wx:for'], item = n.a['wx:for-item'] || 'item'
  return f ? `${val(f)}.map((${item},index)=>${body})` : body
}
const css = s => s.replace(/(-?[\d.]+)rpx/g, 'calc($1 * var(--rpx))')
  .replace(/^([^{}@]+)\{/gm, (_, sel) => sel.split(',').map(x => x.trim() === 'page' ? '#page' : '#page ' + x.trim().replace(/^(view|input|textarea|button)$/, '.w-$1')).join(',') + '{')
const mods = {}
for (const f of fs.readdirSync(path.join(root, 'utils'))) mods['utils/' + f] = read('utils/' + f)
let js = 'const MODS={'
for (const k in mods) js += `${JSON.stringify(k)}:function(module,require){${mods[k]}\n},`
js += '};const PAGES={'
for (const p of conf.pages) js += `${JSON.stringify(p)}:{js:function(Page,require){${read(p + '.js')}\n},view:function(S,H,T){with(S){return ${list(parse(wxml(p)))}}}},`
const uri = f => 'data:image/' + (f.endsWith('jpg') ? 'jpeg' : 'png') + ';base64,' + fs.readFileSync(path.join(root, f)).toString('base64')
const imgs = {}
for (const f of ['bg.jpg', 'logo-light.png', 'branch.png', 'blossom.png', 'beans.png', 'brewer.png']) imgs['/images/' + f] = uri('images/' + f)
js += '};const IMAGES=' + JSON.stringify(imgs) + ';const CONF=' + JSON.stringify(conf) + ';'
const html = read('preview/shell.html').replace('/*CSS*/', () => css(read('app.wxss').replace(/@import "([^"]+)";/g, (_, f) => read(f)))).replace('PRESSED', uri('preview/pressed.jpg')).replace('/*APP*/', () => js + read('preview/runtime.js'))
fs.writeFileSync(path.join(root, 'preview/index.html'), html)
console.log('Wrote preview/index.html', html.length)
