const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data')
const group = require('../../utils/group'), { fit } = require('../../utils/sourcing'), { usd, cny } = require('../../utils/money')
ui.page({
  tab: -1, art: 'beans', label: 'lotTitle',
  data: { t: {}, c: {}, parts: [], dealId: '', cafe: null },
  onLoad(q) { this.id = q.id; store.setActive(q.id) },
  onShow() {
    const l = i18n.lang(), t = i18n.t(), c = store.coffees().find(x => x.id === this.id), me = store.cafe(), f = me && fit(c, me), d = store.openDeal(c.id, 'me')
    const kg = Math.min(c.kg, me && me.kg ? me.kg : 30), ship = group.shipment(c.cents, Math.round(kg * 1000))
    this.setData({
      t, cafe: me, dealId: d ? d.id : '', total: f ? f.total : 0, lands: cny(ship.perKg), landsText: t.landsAt.replace('{kg}', kg),
      parts: f ? f.parts.map(p => ({ key: p.key, name: t['p_' + p.key], word: t[p.level], level: p.level })) : [],
      warn: me && !me.roasts ? t.needRoaster : '',
      c: { name: c.name, score: c.score, place: data.origins[c.origin][l] + (c.region ? ', ' + c.region : ''), producer: store.producerOf(c) || t.unknown, variety: data.varieties[c.variety][l], process: data.processes[c.process][l],
        price: usd(c.cents) + t.perKg, kg: c.kg + ' kg', notes: c.notes, buyer: c.buyer || '', source: c.source ? c.source.name + ', ' + c.source.year : '', url: c.source ? c.source.url : '' }
    })
  },
  request() { const d = store.requestSample(store.coffees().find(x => x.id === this.id)); wx.showToast({ title: this.data.t.sent, icon: 'none' }); wx.navigateTo({ url: '/pages/deal/deal?id=' + d.id }) },
  view() { wx.navigateTo({ url: '/pages/deal/deal?id=' + this.data.dealId }) },
  group() { wx.navigateTo({ url: '/pages/group/group?coffee=' + this.id }) },
  setUp() { store.setSide('cafe'); wx.navigateTo({ url: '/pages/profile/profile' }) },
  copy() { wx.setClipboardData({ data: this.data.c.url }) }
})
