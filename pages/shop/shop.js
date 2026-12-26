const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data')
const { usd } = require('../../utils/money')
ui.page({
  tab: -1, art: 'beans', label: 'shopTitle',
  data: { t: {}, note: '', s: {}, coffee: null, parts: [], sources: [], wants: [], dealId: '' },
  onLoad(q) { this.id = q.id },
  onShow() {
    const l = i18n.lang(), t = i18n.t(), s = store.shop(this.id), c = store.activeCoffee(), m = c && store.shopFit(c, s), w = s.wants
    const d = c && store.openDeal(c.id, s.id), lot = s.bought && data.lots.find(x => x.id === s.bought)
    const list = (keys, map) => keys.length ? keys.map(k => map[k][l]).join(l === 'en' ? ', ' : '、') : w ? t.any : t.unknown
    this.setData({
      t, coffee: c, total: m ? m.total : 0, dealId: d ? d.id : '',
      mine: !!w, wants: w ? [{ k: 's', name: t.scoreL, v: w.minScore ? w.minScore + ' ' + t.atLeast : t.any }, { k: 'c', name: t.priceL, v: w.maxCents ? t.upTo + ' ' + usd(w.maxCents) + t.perKg : t.any }, { k: 'kg', name: t.monthly, v: w.kg ? w.kg + ' kg' : t.any }] : [],
      factsTitle: w ? t.sourcing : t.wants, fitNote: w ? t.byProfile : t.bySrc,
      s: { name: s.name, area: s.area[l], about: s.about[l], char: data.cities[s.city].char, city: data.cities[s.city][l],
        origins: list(s.origins, data.origins), varieties: list(s.varieties, data.varieties), processes: list(s.processes, data.processes),
        roasts: s.roasts === null ? t.unknown : s.roasts ? t.roastY : t.roastN,
        bought: lot ? lot.name + ', ' + data.origins[lot.origin][l] + ', 2026' : '' },
      sources: s.sources.map(x => ({ url: x.url, name: x.name + (x.year ? ', ' + x.year : '') })),
      parts: m ? m.parts.map(p => ({ key: p.key, name: t['p_' + p.key], word: t[p.level], level: p.level, points: p.points, max: p.max })) : []
    })
  },
  note(e) { this.setData({ note: e.detail.value }) },
  pitch() {
    const d = store.pitch(this.data.coffee, store.shop(this.id), this.data.note.trim())
    wx.showToast({ title: this.data.t.sent, icon: 'none' })
    wx.navigateTo({ url: '/pages/deal/deal?id=' + d.id })
  },
  copy(e) { wx.setClipboardData({ data: e.currentTarget.dataset.url }) },
  view() { wx.navigateTo({ url: '/pages/deal/deal?id=' + this.data.dealId }) },
  add() { wx.navigateTo({ url: '/pages/coffee-form/coffee-form' }) }
})
