const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data')
const flow = require('../../utils/dealflow'), { usd } = require('../../utils/money')
ui.page({
  tab: 'home', art: side => side === 'producer' ? 'sack' : 'latte',
  data: { t: {}, side: '', profile: null, facts: [], stats: [], todo: [], matches: [], lots: [] },
  onShow() {
    const l = i18n.lang(), t = i18n.t(), side = store.side(), cafe = side === 'cafe', join = l === 'en' ? ', ' : '、'
    if (!side) return this.setData({ t, side: '' })
    const p = cafe ? store.cafe() : store.farm(), role = cafe ? 'shop' : 'seller', deals = store.sideDeals(), open = deals.filter(flow.isOpen)
    const names = (keys, map) => keys.length ? keys.map(k => map[k][l]).join(join) : t.any
    const row = (id, lead, name, sub, pct) => ({ id, lead, name, sub, pct })
    const lot = store.activeCoffee()
    const todo = open.filter(d => flow.needs(d, role)).map(d => ({ id: d.id, name: cafe ? d.coffee.name : store.shop(d.shopId).name, sub: t['s_' + d.status] }))
    const matches = cafe
      ? (p ? store.rankedLots('').slice(0, 3).map(r => row(r.lot.id, '', r.lot.name, data.origins[r.lot.origin][l] + ', ' + usd(r.lot.cents) + t.perKg, r.fit.total)) : [])
      : store.rankedShops(lot, '').slice(0, 3).map(r => row(r.shop.id, data.cities[r.shop.city].char, r.shop.name, data.cities[r.shop.city][l], r.match.total))
    this.setData({
      t, side, cafe, profile: p, todo, matches,
      title: p ? p.name : cafe ? t.yourCafe : t.yourFarm, about: p ? p.about : cafe ? t.cafeStart : t.farmStart,
      matchTitle: cafe ? t.bestLots : t.bestCafes.replace('{lot}', lot.name),
      stats: [{ k: 'todo', n: String(todo.length), name: t.toAnswer }, { k: 'open', n: String(open.length), name: t.openDeals },
        { k: 'value', n: usd(open.reduce((n, d) => n + Math.round(d.cents * d.kg), 0)).replace(/\.\d+$/, ''), name: t.inPlay }],
      facts: !p ? [] : cafe ? [
        { k: 'city', name: t.cityL, v: data.cities[p.city][l] }, { k: 'roast', name: t.roastL, v: p.roasts ? t.roastY : t.roastN },
        { k: 'o', name: t.p_origin, v: names(p.origins, data.origins) }, { k: 'p', name: t.processL, v: names(p.processes, data.processes) },
        { k: 's', name: t.scoreL, v: p.minScore ? p.minScore + ' ' + t.atLeast : t.any }, { k: 'c', name: t.priceL, v: p.maxCents ? t.upTo + ' ' + usd(p.maxCents) + t.perKg : t.any },
        { k: 'kg', name: t.monthly, v: p.kg ? p.kg + ' kg' : t.any }
      ] : [
        { k: 'o', name: t.originL, v: data.origins[p.origin][l] }, { k: 'r', name: t.regionL, v: p.region || t.unknown }, { k: 'a', name: t.altL, v: p.altitude || t.unknown }
      ],
      lots: cafe ? [] : store.mine().map(c => ({ id: c.id, name: c.name, sub: c.kg + ' kg, ' + usd(c.cents) + t.perKg, score: c.score }))
    })
  },
  choose(e) { store.setSide(e.currentTarget.dataset.side); this.onShow() },
  swap() { store.setSide(this.data.cafe ? 'producer' : 'cafe'); wx.pageScrollTo({ scrollTop: 0, duration: 0 }); this.onShow() },
  sample() { store.useSample(this.data.side); this.onShow() },
  edit() { wx.navigateTo({ url: '/pages/profile/profile' }) },
  addLot() { wx.navigateTo({ url: '/pages/coffee-form/coffee-form' }) },
  openDeal(e) { wx.navigateTo({ url: '/pages/deal/deal?id=' + e.currentTarget.dataset.id }) },
  openMatch(e) { const id = e.currentTarget.dataset.id; wx.navigateTo({ url: this.data.cafe ? '/pages/lot/lot?id=' + id : '/pages/shop/shop?id=' + id }) },
  findFor(e) { store.setActive(e.currentTarget.dataset.id); wx.switchTab({ url: '/pages/shops/shops' }) },
  removeLot(e) {
    const id = e.currentTarget.dataset.id, t = this.data.t
    wx.showModal({ title: t.removeQ, content: t.removeT, confirmText: t.remove, cancelText: t.cancel, confirmColor: '#2f4a35', success: r => { if (r.confirm) { store.removeCoffee(id); this.onShow() } } })
  }
})
