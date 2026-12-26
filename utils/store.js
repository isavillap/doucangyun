// The only file that touches storage. Swap these bodies for wx.request calls
// when you have a server; pages will not need to change much.
const data = require('./data')
const flow = require('./dealflow')
const match = require('./match').match
const sourcing = require('./sourcing')
const group = require('./group')
const read = (k, d) => { const v = wx.getStorageSync(k); return v === '' || v == null ? d : v }
const write = (k, v) => wx.setStorageSync(k, v)

// Coffees people add themselves. Items saved by the first demo version are kept, its samples are not.
const mine = () => read('coffees', []).filter(c => ['c1', 'c2', 'c3'].indexOf(c.id) < 0).map(c => Object.assign({ variety: 'other' }, c))
const coffees = () => mine().concat(data.lots)
// Deals from the first demo pointed at fictional cafés, so they are left out.
const deals = () => read('deals', []).filter(d => shop(d.shopId))
const activeCoffee = () => { const l = coffees(); return l.find(c => c.id === read('active', '')) || l[0] || null }
const newId = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36)
const side = () => read('side', '')
const cafe = () => read('cafe', null)
const farm = () => read('farm', null)
// The café you create here appears to producers next to the listed ones.
function myShop() {
  const c = cafe()
  return c && { id: 'me', mine: true, city: c.city, name: c.name, area: { en: data.cities[c.city].en, zh: data.cities[c.city].zh }, about: { en: c.about, zh: c.about }, roasts: c.roasts, origins: c.origins, varieties: [], processes: c.processes, sources: [], bought: '', wants: c }
}
const shop = id => id === 'me' ? myShop() : data.shops.find(s => s.id === id)
const shopFit = (coffee, s) => s.mine ? sourcing.fit(coffee, s.wants) : match(coffee, s)
const openDeal = (coffeeId, shopId) => deals().find(d => d.coffee.id === coffeeId && d.shopId === shopId && flow.isOpen(d))

const groups = () => read('groups', [])
const groupFor = coffeeId => groups().find(g => g.coffee.id === coffeeId)

module.exports = {
  groups, groupFor, side, cafe, farm, mine, shopFit,
  setSide: s => write('side', s),
  saveCafe: c => write('cafe', c),
  saveFarm: f => write('farm', f),
  useSample(which) {
    if (which === 'cafe') return write('cafe', sourcing.SAMPLES.cafe)
    write('farm', sourcing.SAMPLES.farm)
    if (!mine().length) module.exports.addCoffee(sourcing.SAMPLES.lot)
  },
  producerOf: c => c.producer || (c.lot ? '' : (farm() || {}).name || ''),
  // A café sees its own deals. A producer sees every deal it is part of.
  sideDeals: () => side() === 'cafe' ? deals().filter(d => d.shopId === 'me') : deals(),
  rankedLots(origin) {
    const me = cafe()
    return coffees().filter(c => !origin || c.origin === origin).map(lot => ({ lot, fit: me ? sourcing.fit(lot, me) : null }))
      .sort((a, b) => me ? b.fit.total - a.fit.total || b.lot.score - a.lot.score : b.lot.score - a.lot.score)
  },
  // Asking twice returns the deal that is already open.
  requestSample(coffee) {
    const old = openDeal(coffee.id, 'me')
    if (old) return old
    if (!cafe()) write('cafe', Object.assign({}, sourcing.SAMPLES.cafe))
    const d = flow.request(newId('d'), coffee, myShop(), cafe().kg || 30, Date.now())
    write('deals', [d].concat(deals()))
    return d
  },
  // One group per lot, so starting twice returns the first.
  startGroup(coffee, grams, target) {
    const old = groupFor(coffee.id)
    if (old) return old
    const g = group.create(newId('g'), coffee, grams, target, Date.now())
    write('groups', [g].concat(groups()))
    return g
  },
  saveGroup: g => write('groups', groups().map(x => x.id === g.id ? g : x)),
  removeGroup: coffeeId => write('groups', groups().filter(g => g.coffee.id !== coffeeId)),
  coffees, deals, activeCoffee, shop, openDeal,
  setActive: id => write('active', id),
  addCoffee(c) { const n = Object.assign({ id: newId('c') }, c); write('coffees', [n].concat(mine())); write('active', n.id); return n },
  removeCoffee: id => write('coffees', mine().filter(c => c.id !== id)),
  rankedShops(coffee, city) {
    const me = myShop()
    return (me ? [me] : []).concat(data.shops).filter(s => !city || s.city === city)
      .map(s => ({ shop: s, match: coffee ? shopFit(coffee, s) : null }))
      .sort((a, b) => coffee ? b.match.total - a.match.total : 0)
  },
  // Pitching twice returns the deal that is already open.
  pitch(coffee, s, note) {
    const existing = openDeal(coffee.id, s.id)
    if (existing) return existing
    const d = flow.create(newId('d'), coffee, s, note, Date.now())
    write('deals', [d].concat(deals()))
    return d
  },
  moveDeal(id, to, role, terms) {
    let out
    write('deals', deals().map(d => d.id === id ? (out = flow.move(d, to, role, Date.now(), terms)) : d))
    return out
  },
  deal: id => deals().find(d => d.id === id)
}
