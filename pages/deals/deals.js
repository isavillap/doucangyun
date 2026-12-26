const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data'), flow = require('../../utils/dealflow'), group = require('../../utils/group')
ui.page({
  tab: 'deals', art: 'brewer',
  data: { t: {}, list: [], groups: [] },
  onShow() {
    const l = i18n.lang(), t = i18n.t()
    this.setData({ t, cafe: store.side() === 'cafe', groups: (store.side() === 'cafe' ? store.groups() : []).map(g => ({ id: g.coffee.id, name: g.coffee.name, status: t['g_' + group.status(g, Date.now())], kg: Math.round(group.weight(g) / 100) / 10 + ' / ' + g.target / 1000 + ' kg', w: Math.min(100, group.weight(g) * 100 / g.target) })), list: store.sideDeals().map(d => { const s = store.shop(d.shopId), at = flow.STEPS.indexOf(d.status)
      return { id: d.id, char: data.cities[s.city].char, shop: store.side() === 'cafe' ? d.coffee.name : s.name, coffee: store.side() === 'cafe' ? store.producerOf(d.coffee) || t.unknown : d.coffee.name, status: t['s_' + d.status], ended: at < 0,
        steps: flow.STEPS.map((k, i) => ({ k, on: i <= at })) } }) })
  },
  open(e) { wx.navigateTo({ url: '/pages/deal/deal?id=' + e.currentTarget.dataset.id }) },
  openGroup(e) { wx.navigateTo({ url: '/pages/group/group?coffee=' + e.currentTarget.dataset.id }) },
  find() { wx.switchTab({ url: this.data.cafe ? '/pages/coffees/coffees' : '/pages/shops/shops' }) }
})
