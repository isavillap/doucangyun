const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data'), { usd } = require('../../utils/money')
ui.page({
  tab: 1, art: 'blossom',
  data: { t: {}, list: [], country: '', countries: [] },
  onShow() { this.refresh() },
  refresh() {
    const l = i18n.lang(), t = i18n.t(), all = store.coffees(), pick = this.data.country
    this.setData({ t, countries: Object.keys(data.origins).filter(k => all.some(c => c.origin === k)).map(k => ({ id: k, name: data.origins[k][l] })),
      list: all.filter(c => !pick || c.origin === pick).map(c => ({
        id: c.id, name: c.name, score: c.score, lot: !!c.lot, kg: c.kg, notes: c.notes, producer: c.producer || '', buyer: c.buyer || '', url: c.source ? c.source.url : '',
        place: data.origins[c.origin][l] + (c.region ? ', ' + c.region : ''), kind: data.varieties[c.variety][l] + ', ' + data.processes[c.process][l],
        price: c.lot ? usd(c.bid) + t.perLb : usd(c.cents) + t.perKg })) })
  },
  pickCountry(e) { this.data.country = e.currentTarget.dataset.id; this.setData({ country: this.data.country }); this.refresh() },
  add() { wx.navigateTo({ url: '/pages/coffee-form/coffee-form' }) },
  copy(e) { wx.setClipboardData({ data: e.currentTarget.dataset.url }) },
  group(e) { wx.navigateTo({ url: '/pages/group/group?coffee=' + e.currentTarget.dataset.id }) },
  use(e) { store.setActive(e.currentTarget.dataset.id); wx.switchTab({ url: '/pages/shops/shops' }) },
  remove(e) {
    const id = e.currentTarget.dataset.id, t = this.data.t
    wx.showModal({ title: t.removeQ, content: t.removeT, confirmText: t.remove, cancelText: t.cancel, confirmColor: '#2f4a35',
      success: r => { if (r.confirm) { store.removeCoffee(id); this.refresh() } } })
  }
})
