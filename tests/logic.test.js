const test = require('node:test'), assert = require('node:assert')
const mem = {}
global.wx = { getStorageSync: k => k in mem ? JSON.parse(mem[k]) : '', setStorageSync: (k, v) => { mem[k] = JSON.stringify(v) } }
const { toScaled, usd } = require('../utils/money'), { landed } = require('../utils/landed'), { match } = require('../utils/match')
const flow = require('../utils/dealflow'), data = require('../utils/data'), store = require('../utils/store'), { packs } = require('../utils/i18n')

test('typed amounts become exact integers', () => {
  assert.equal(toScaled('1.005', 2), 101); assert.equal(toScaled('19.99', 2), 1999); assert.equal(toScaled('7.1', 4), 71000)
  for (const bad of ['', '-1', 'abc', '1,000', '1e5']) assert.equal(toScaled(bad, 2), null)
  assert.equal(usd(123456789), '$1,234,567.89')
})
test('landed cost matches a hand-worked example', () => {
  // 100 kg at $10, $200 freight, no insurance, fx 7 -> 8,400 customs value; 10% duty 840; 10% VAT 924; 500 clearance
  const r = landed({ priceCents: 1000, grams: 100000, freightCents: 20000, insuranceBps: 0, dutyBps: 1000, vatBps: 1000, clearanceFen: 50000, fx: 70000 })
  assert.equal(r.customsValue, 840000); assert.equal(r.duty, 84000); assert.equal(r.vat, 92400); assert.equal(r.total, 1066400); assert.equal(r.perKg, 10664)
  assert.equal(r.goodsFen + r.freightFen + r.insuranceFen + r.duty + r.vat + r.clearanceFen, r.total)
})
test('match uses published facts and never fills gaps', () => {
  const lot = id => data.lots.find(c => c.id === id), at = id => data.shops.find(s => s.id === id), level = (m, k) => m.parts.find(p => p.key === k).level
  assert.equal(match(lot('margaritas'), at('gee')).total, 100)
  const m = match(lot('roble'), at('rhrn')); assert.equal(m.total, 0); assert.ok(m.parts.every(p => p.level === 'unknown'))
  assert.equal(level(match(lot('injerto'), at('gout')), 'origin'), 'near'); assert.equal(level(match(lot('roble'), at('muse')), 'roasts'), 'no')
})
test('every listing has a source and uses known labels', () => {
  for (const s of data.shops) { assert.ok(s.sources.length && s.sources.every(x => /^https:/.test(x.url)), s.id); assert.ok(data.cities[s.city]); s.origins.forEach(o => assert.ok(data.origins[o], o)); s.varieties.forEach(o => assert.ok(data.varieties[o], o)); s.processes.forEach(o => assert.ok(data.processes[o], o)); if (s.bought) assert.ok(data.lots.some(c => c.id === s.bought)) }
  for (const c of data.lots) { assert.ok(/^https:/.test(c.source.url)); assert.ok(data.varieties[c.variety] && data.processes[c.process] && data.origins[c.origin].latin) }
  const r = data.lots.find(c => c.id === 'roble'); assert.equal(r.kg, 270); assert.equal(r.cents, 17637)
})
test('only the right side can move a deal', () => {
  const d = flow.create('x', data.lots[0], data.shops[0], '', 1)
  assert.throws(() => flow.move(d, 'sample_requested', 'seller', 2)); assert.throws(() => flow.move(d, 'agreed', 'shop', 2))
})
test('an offer without terms is refused', () => {
  assert.throws(() => flow.move({ status: 'approved', log: [] }, 'offered', 'seller', 1))
})
test('pitching twice does not create two deals', () => {
  const a = store.pitch(data.lots[0], data.shops[0], 'hi'), n = store.deals().length
  assert.equal(store.pitch(data.lots[0], data.shops[0], 'again').id, a.id); assert.equal(store.deals().length, n)
})
test('English and Chinese have the same strings', () => assert.deepEqual(Object.keys(packs.en).sort(), Object.keys(packs.zh).sort()))
test('every image a page uses exists', () => {
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..')
  for (const f of ['bg.jpg', 'logo-light.png', 'latte.png', 'sack.png', 'beans.png', 'brewer.png']) assert.ok(fs.existsSync(path.join(root, 'images', f)), f)
})

const group = require('../utils/group')
const lot = data.lots.find(c => c.id === 'roble')
test('group shares always add up to the exact total', () => {
  assert.deepEqual(group.split(100, [1, 1, 1]), [34, 33, 33])
  for (const w of [[30000, 40000, 25000, 25000], [5000, 5100, 7300], [33333, 66667]]) {
    const g = { cents: lot.cents, members: w.map((grams, i) => ({ id: 'm' + i, grams })) }, q = group.quote(g)
    assert.equal(q.members.reduce((n, m) => n + m.share, 0), q.all.total); assert.ok(q.members.every(m => m.saved > 0))
  }
})
test('group freight agrees with the Costs page at 270 kg', () => {
  assert.equal(group.shipment(lot.cents, 270000).total, landed({ priceCents: lot.cents, grams: 270000, freightCents: 42000, insuranceBps: 50, dutyBps: 800, vatBps: 900, clearanceFen: 150000, fx: 68200 }).total)
})
test('a group locks only when full, on time and with company', () => {
  let g = group.create('g', lot, 30000, 60000, 0)
  assert.throws(() => group.lock(g, 1)); assert.throws(() => group.create('g', lot, 1000, 60000, 0)); assert.throws(() => group.create('g', lot, 30000, 999000, 0))
  g = group.join(g, 'you', 70000, 1); assert.equal(g.members.length, 1); assert.equal(group.status(g, 1), 'filling')
  g = group.join(g, 's1', 40000, 1); assert.equal(group.status(g, 1), 'ready'); assert.throws(() => group.join(g, 's2', 200000, 1))
  assert.equal(group.status(g, 15 * group.DAY), 'expired'); assert.throws(() => group.lock(g, 15 * group.DAY))
  g = group.lock(g, 1); assert.throws(() => group.join(g, 's2', 20000, 2))
})

const sourcing = require('../utils/sourcing')
test('a café profile scores lots by its own wishes', () => {
  const w = sourcing.SAMPLES.cafe, by = id => data.lots.find(c => c.id === id), level = (id, k) => sourcing.fit(by(id), w).parts.find(p => p.key === k).level
  assert.equal(sourcing.fit(by('cascada'), w).total, 100)
  assert.equal(level('margaritas', 'process'), 'no'); assert.equal(level('roble', 'price'), 'no')
  assert.equal(sourcing.fit(by('roble'), { origins: [], processes: [] }).total, 100)
  assert.equal(Object.values(sourcing.WEIGHTS).reduce((a, b) => a + b), 100)
})
test('either side can start a deal, and each sees who must answer', () => {
  store.saveCafe(sourcing.SAMPLES.cafe); store.setSide('cafe')
  const d = store.requestSample(data.lots[0]); assert.equal(store.requestSample(data.lots[0]).id, d.id)
  assert.equal(d.status, 'sample_requested'); assert.ok(flow.needs(d, 'seller')); assert.ok(!flow.needs(d, 'shop'))
  assert.ok(store.sideDeals().every(x => x.shopId === 'me')); store.setSide('producer'); assert.ok(store.sideDeals().length > 1)
})
test('a café made here shows up for producers, scored by its profile', () => {
  const r = store.rankedShops(data.lots.find(c => c.id === 'cascada'), '').find(x => x.shop.id === 'me')
  assert.equal(r.match.total, 100); assert.equal(store.shop('me').name, 'Sample Café')
})
