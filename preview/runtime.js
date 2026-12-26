// A small stand-in for the parts of the WeChat runtime this app uses.
const $ = id => document.getElementById(id), mem = {}
const load = f => { const k = 'yuandou:' + f; try { const v = localStorage.getItem(k); if (v !== null) return v } catch (e) {} return mem[k] }
const cache = {}
const req = p => { const k = 'utils/' + p.split('/').pop() + '.js'; if (!cache[k]) { const m = { exports: {} }; cache[k] = m; MODS[k](m, req) } return cache[k].exports }
const T = v => v === undefined || v === null ? '' : v
const H = (tag, a, kids) => ({ tag, a, kids: kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== '') })
const TAG = { view: 'div', block: 'div', 'scroll-view': 'div', text: 'span', picker: 'label', input: 'input', textarea: 'textarea', button: 'button', image: 'img' }
const flat = ks => ks.filter(k => k !== null && k !== undefined && k !== '').flatMap(k => k.tag === 'block' ? flat(k.kids) : [k])
function patch(par, kids, page) {
  kids = flat(kids)
  kids.forEach((v, i) => {
    let el = par.childNodes[i]
    if (!v.tag) { if (!el || el.nodeType !== 3) { const n = document.createTextNode(''); el ? el.replaceWith(n) : par.append(n); el = n } if (el.data !== String(v)) el.data = v; return }
    if (!el || el._t !== v.tag) { const n = document.createElement(TAG[v.tag]); n._t = v.tag; if (v.tag === 'button') n.type = 'button'; el ? el.replaceWith(n) : par.append(n); el = n }
    const a = v.a
    el.className = 'w-' + v.tag + ' ' + T(a.class)
    if (a.style) el.style.cssText = a.style; else el.removeAttribute('style')
    for (const k of Object.keys(el.dataset)) delete el.dataset[k]
    for (const k in a) if (k.startsWith('data-')) el.setAttribute(k, T(a[k]))
    const ev = x => ({ detail: { value: x }, currentTarget: { dataset: Object.assign({}, el.dataset) } })
    if (a['aria-label']) el.setAttribute('aria-label', a['aria-label'])
    if (v.tag === 'image') { const u = IMAGES[a.src]; if (u && el._u !== a.src) { el._u = a.src; el.src = u } el.alt = ''; return }
    el.onclick = a.bindtap ? () => page[a.bindtap](ev()) : null
    if (a['open-type'] === 'share') el.onclick = () => shareCard(page.onShareAppMessage())
    if (a.bindtap && v.tag === 'view') { el.tabIndex = 0; el.setAttribute('role', 'button'); el.onkeydown = e => { if (e.key === 'Enter') el.click() } } else { el.removeAttribute('role'); el.removeAttribute('tabindex'); el.onkeydown = null }
    if (v.tag === 'input' || v.tag === 'textarea') {
      if (el.value !== String(T(a.value))) el.value = T(a.value)
      if (a.type === 'digit') el.inputMode = 'decimal'
      el.placeholder = T(a.placeholder); if (a.maxlength) el.maxLength = a.maxlength
      el.oninput = () => page[a.bindinput](ev(el.value))
      const lab = el.previousSibling; if (lab) el.setAttribute('aria-label', lab.textContent)
      return
    }
    if (v.tag === 'picker') {
      if (!el._s) { el._s = document.createElement('select'); el._b = document.createElement('div'); el.append(el._b, el._s) }
      const o = a.range.map(x => { const n = document.createElement('option'); n.textContent = x; return n })
      el._s.replaceChildren(...o); el._s.selectedIndex = a.value; el._s.setAttribute('aria-label', el.previousSibling ? el.previousSibling.textContent : 'Coffee')
      el._s.onchange = () => page[a.bindchange](ev(String(el._s.selectedIndex)))
      return patch(el._b, v.kids, page)
    }
    patch(el, v.kids, page)
  })
  while (par.childNodes.length > kids.length) par.lastChild.remove()
}
let stack = [], tabs = {}
const top_ = () => stack[stack.length - 1]
function draw(p) { if (p !== top_()) return; const S = new Proxy(p.data, { has: (o, k) => typeof k === 'string' && !['H', 'T'].includes(k), get: (o, k) => k === Symbol.unscopables ? undefined : o[k] }); patch($('page'), PAGES[p.route].view(S, H, T), p) }
function make(route, q) {
  let def; window.Page = d => { def = d }; PAGES[route].js(window.Page, req)
  const p = Object.assign({}, def, { route, data: JSON.parse(JSON.stringify(def.data)) })
  p.setData = function (d) { Object.assign(p.data, d); draw(p) }
  p.query = q; return p
}
function show(p, fresh) {
  $('page').replaceChildren(); $('scroll').scrollTop = fresh ? 0 : p.y || 0
  if (!p.ready) { p.ready = true; if (p.onLoad) p.onLoad(p.query) }
  if (p.onShow) p.onShow()
  $('scroll').scrollTop = fresh ? 0 : p.y || 0
}
$('scroll').addEventListener('scroll', () => { const p = top_(); if (p && p.onPageScroll) p.onPageScroll({ scrollTop: $('scroll').scrollTop }) })
let timer
const wx = window.wx = {
  getStorageSync: k => { const v = load(k); return v === undefined ? '' : JSON.parse(v) },
  setStorageSync: (k, v) => { const s = JSON.stringify(v); mem['yuandou:' + k] = s; try { localStorage.setItem('yuandou:' + k, s) } catch (e) {} },
  getWindowInfo: () => ({ windowWidth: $('phone').clientWidth }),
  getMenuButtonBoundingClientRect: () => ({ top: innerWidth > 480 ? 50 : 12, left: $('phone').clientWidth - 104 }),
  switchTab: o => { const r = o.url.slice(1); stack = [tabs[r] = tabs[r] || make(r, {})]; show(stack[0], true) },
  navigateTo: o => { const [r, s] = o.url.slice(1).split('?'); top_().y = $('scroll').scrollTop; stack.push(make(r, Object.fromEntries(new URLSearchParams(s || '')))); show(top_(), true) },
  navigateBack: () => { if (stack.length > 1) { stack.pop(); show(top_()) } },
  showToast: o => { $('toast').textContent = o.title; $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => { $('toast').hidden = true }, 1500) },
  pageScrollTo: o => { $('scroll').scrollTop = o.scrollTop },
  setClipboardData: o => { const done = () => wx.showToast({ title: o.data }); try { navigator.clipboard.writeText(o.data).then(done, done) } catch (e) { done() } },
  showModal: o => {
    $('mt').textContent = o.title; $('mc').textContent = o.content; $('mok').textContent = o.confirmText; $('mno').textContent = o.cancelText
    const end = confirm => { $('modal').hidden = true; o.success({ confirm }) }
    $('mok').onclick = () => end(true); $('mno').onclick = () => end(false); $('modal').hidden = false; $('mno').focus()
  }
}
const fit = () => { const p = $('phone'); p.style.setProperty('--rpx', p.clientWidth / 750 + 'px'); p.style.setProperty('--ph', p.clientHeight + 'px') }
new ResizeObserver(fit).observe($('phone')); fit()
$('reset').onclick = () => { try { Object.keys(localStorage).filter(k => k.startsWith('yuandou:')).forEach(k => localStorage.removeItem(k)) } catch (e) {} Object.keys(mem).forEach(k => delete mem[k]); tabs = {}; wx.switchTab({ url: '/pages/shops/shops' }) }
wx.switchTab({ url: '/' + CONF.pages[0] })

// Portfolio framing: how the app opens, closes and is shared inside a messaging app.
const appName = req('brand').name || 'Coffee mini program', still = matchMedia('(prefers-reduced-motion:reduce)').matches
document.querySelectorAll('.appname').forEach(n => { n.textContent = appName })
let loading
const launch = () => { $('chat').hidden = true; $('sheet').hidden = true; $('status').className = ''; $('splash').hidden = false; clearTimeout(loading); loading = setTimeout(() => { $('splash').hidden = true }, still ? 300 : 1300) }
const close = () => { clearTimeout(loading); $('splash').hidden = true; $('sheet').hidden = true; $('chat').hidden = false; $('status').className = 'dark'; $('card').focus({ preventScroll: true }) }
let shared = ''
function shareCard(o) { $('card').querySelector('strong').textContent = o.title; shared = o.path; $('said').textContent = 'Want to split the shipping on this one?'; close() }
$('card').onclick = () => { if (shared) { stack = []; wx.switchTab({ url: '/' + CONF.pages[0] }); wx.navigateTo({ url: shared }) } launch() }
$('exit').onclick = close
$('more').onclick = () => { $('sheet').hidden = false; $('cancel').focus() }
$('cancel').onclick = () => { $('sheet').hidden = true; $('more').focus() }
$('share').onclick = close
$('reload').onclick = () => { stack = []; tabs = {}; wx.switchTab({ url: '/' + CONF.pages[0] }); launch() }
$('sheet').onclick = e => { if (e.target === $('sheet')) $('cancel').click() }
const tick = () => { const d = new Date(); $('clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') }
tick(); setInterval(tick, 20000); $('cardart').src = IMAGES['/images/bg.jpg']; $('cardlogo').src = $('splashlogo').src = IMAGES['/images/logo-light.png']
launch()
