const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data')
ui.page({
  tab: 'shops', art: 'latte',
  data: { t: {}, city: '', cities: [], list: [], coffee: null, names: [], index: 0 },
  onShow() { this.refresh() },
  refresh() {
    const l = i18n.lang(), t = i18n.t(), coffee = store.activeCoffee(), all = store.coffees()
        this.setData({
      t: i18n.t(), coffee, names: all.map(c => c.name), index: coffee ? all.findIndex(c => c.id === coffee.id) : 0,
      origin: coffee ? data.origins[coffee.origin][l] : '',
      cities: Object.keys(data.cities).map(id => ({ id, name: data.cities[id][l] })),
      list: store.rankedShops(coffee, this.data.city).map(r => ({
        id: r.shop.id, char: data.cities[r.shop.city].char, city: data.cities[r.shop.city][l] + (r.shop.mine ? ', ' + t.onDevice : ''),
        name: r.shop.name, about: r.shop.about[l], area: r.shop.area[l], total: r.match ? r.match.total : 0
      }))
    })
  },
  pickCity(e) { this.data.city = e.currentTarget.dataset.id; this.setData({ city: this.data.city }); this.refresh() },
  pickCoffee(e) { store.setActive(store.coffees()[Number(e.detail.value)].id); this.refresh() },
  open(e) { wx.navigateTo({ url: '/pages/shop/shop?id=' + e.currentTarget.dataset.id }) },
  add() { wx.navigateTo({ url: '/pages/coffee-form/coffee-form' }) }
})
