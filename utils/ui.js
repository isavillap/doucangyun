// Shared by every page: header, folder tabs, language switch and back button.
const i18n = require('./i18n'), brand = require('./brand')
const TABS = ['/pages/shops/shops', '/pages/coffees/coffees', '/pages/costs/costs', '/pages/deals/deals']
function frame(def) {
  const win = wx.getWindowInfo(), menu = wx.getMenuButtonBoundingClientRect(), t = i18n.t(), main = def.tab >= 0
  const k = win.windowWidth / 750, top = menu.top
  return {
    zh: i18n.lang() === 'zh', headH: Math.round(top + (main ? 440 : 170) * k), artTop: Math.round(top + (main ? 78 : -24) * k),
    brand: brand.name, main, other: t.other, backL: t.back, art: '/images/' + def.art + '.png',
    veil: top + 40, top, right: win.windowWidth - menu.left + 8, head: main ? t.heads[def.tab] : '',
    tabs: main ? t.tabs.map((name, i) => ({ i, name, on: i === def.tab })) : [{ i: -1, name: t[def.label], on: true }]
  }
}
function page(def) {
  const show = def.onShow
  Page(Object.assign({}, def, {
    data: Object.assign({ scrolled: false, ui: { tabs: [], main: false } }, def.data),
    onShow() { this.setData({ ui: frame(def) }); show.call(this) },
    goTab(e) { const i = Number(e.currentTarget.dataset.i); if (i >= 0 && i !== def.tab) wx.switchTab({ url: TABS[i] }) },
    back() { wx.navigateBack({ fail: () => wx.switchTab({ url: TABS[0] }) }) },
    // Keeps scrolled text from running under the status bar and menu button.
    onPageScroll(e) { const scrolled = e.scrollTop > 60; if (scrolled !== this.data.scrolled) this.setData({ scrolled }) },
    lang() { i18n.toggle(); this.onShow() }
  }))
}
module.exports = { page }
