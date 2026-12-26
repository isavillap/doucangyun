const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data'), { usd } = require('../../utils/money')
ui.page({
  tab: 'coffees', art: 'sack',
  data: { t: {}, list: [], country: '', countries: [], cafe: null },
  onShow() { this.refresh() },
  refresh() {
    const l = i18n.lang(), t = i18n.t(), all = store.coffees()
    this.setData({ t, cafe: store.cafe(), countries: Object.keys(data.origins).filter(k => all.some(c => c.origin === k)).map(k => ({ id: k, name: data.origins[k][l] })),
      list: store.rankedLots(this.data.country).map(r => ({ id: r.lot.id, name: r.lot.name, score: Math.round(r.lot.score), total: r.fit ? r.fit.total : 0,
        place: data.origins[r.lot.origin][l] + (r.lot.region ? ', ' + r.lot.region : ''), kind: data.varieties[r.lot.variety][l] + ', ' + data.processes[r.lot.process][l], price: usd(r.lot.cents) + t.perKg + ', ' + r.lot.kg + ' kg' })) })
  },
  pickCountry(e) { this.data.country = e.currentTarget.dataset.id; this.setData({ country: this.data.country }); this.refresh() },
  open(e) { wx.navigateTo({ url: '/pages/lot/lot?id=' + e.currentTarget.dataset.id }) },
  setUp() { wx.navigateTo({ url: '/pages/profile/profile' }) }
})
