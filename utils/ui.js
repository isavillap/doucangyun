// Shared by every page: header, folder tabs, language switch and back button.
const i18n = require('./i18n'), brand = require('./brand')
// Each side sees its own four tabs. All five pages stay in app.json so switchTab works.
const TABS = { cafe: ['home', 'coffees', 'costs', 'deals'], producer: ['home', 'shops', 'costs', 'deals'] }
const url = k => '/pages/' + k + '/' + k
function frame(def) {
  const win = wx.getWindowInfo(), menu = wx.getMenuButtonBoundingClientRect(), t = i18n.t(), main = def.tab !== -1, side = wx.getStorageSync('side') || ''
  const k = win.windowWidth / 750, top = menu.top, art = typeof def.art === 'function' ? def.art(side) : def.art
  return {
    zh: i18n.lang() === 'zh', headH: Math.round(top + (main ? 440 : 170) * k), artTop: Math.round(top + (main ? 78 : -24) * k),
    brand: brand.name, main, other: t.other, backL: t.back, art: '/images/' + art + '.png',
    veil: top + 40, top, right: win.windowWidth - menu.left + 8, head: !main ? '' : def.tab !== 'home' ? t.heads[def.tab] : side ? t.heads[side] : t.heads.choose,
    tabs: !main ? [{ i: '', name: t[def.label], on: true }] : (TABS[side] || []).map(x => ({ i: x, name: t.tabs[x], on: x === def.tab }))
  }
}
function page(def) {
  const show = def.onShow
  Page(Object.assign({}, def, {
    data: Object.assign({ scrolled: false, ui: { tabs: [], main: false } }, def.data),
    onShow() { this.setData({ ui: frame(def) }); show.call(this) },
    goTab(e) { const k = e.currentTarget.dataset.i; if (k && k !== def.tab) wx.switchTab({ url: url(k) }) },
    back() { wx.navigateBack({ fail: () => wx.switchTab({ url: url('home') }) }) },
    // Keeps scrolled text from running under the status bar and menu button.
    onPageScroll(e) { const scrolled = e.scrollTop > 60; if (scrolled !== this.data.scrolled) this.setData({ scrolled }) },
    lang() { i18n.toggle(); this.onShow() }
  }))
}
module.exports = { page }
