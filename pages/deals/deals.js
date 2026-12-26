const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data'), flow = require('../../utils/dealflow')
ui.page({
  tab: 3, art: 'brewer',
  data: { t: {}, list: [] },
  onShow() {
    const l = i18n.lang(), t = i18n.t();     this.setData({ t, list: store.deals().map(d => { const s = store.shop(d.shopId), at = flow.STEPS.indexOf(d.status)
      return { id: d.id, char: data.cities[s.city].char, shop: s.name, coffee: d.coffee.name, status: t['s_' + d.status], ended: at < 0,
        steps: flow.STEPS.map((k, i) => ({ k, on: i <= at })) } }) })
  },
  open(e) { wx.navigateTo({ url: '/pages/deal/deal?id=' + e.currentTarget.dataset.id }) },
  find() { wx.switchTab({ url: '/pages/shops/shops' }) }
})
