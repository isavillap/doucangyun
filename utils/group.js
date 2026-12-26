// Group orders: several cafés buy one lot from one vendor and ship it together.
// Freight has a fixed part and clearance is charged once per shipment, so both shrink per kg.
const { landed } = require('./landed')
// Sample rates. At 270 kg this gives the same $420 freight as the Costs page.
const RATES = { freightBase: 28500, freightPerKg: 50, insuranceBps: 50, dutyBps: 800, vatBps: 900, clearanceFen: 150000, fx: 68200 }
const MIN_GRAMS = 5000, DAYS = 14, DAY = 86400000

const shipment = (cents, grams) => landed({ priceCents: cents, grams, freightCents: RATES.freightBase + Math.round(RATES.freightPerKg * grams / 1000),
  insuranceBps: RATES.insuranceBps, dutyBps: RATES.dutyBps, vatBps: RATES.vatBps, clearanceFen: RATES.clearanceFen, fx: RATES.fx })

// Splits a whole amount by weight. Leftover fen go to the largest remainders,
// so the shares always add up to the exact total.
function split(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0)
  const out = weights.map(w => Math.floor(total * w / sum))
  let left = total - out.reduce((a, b) => a + b, 0)
  weights.map((w, i) => ({ i, rest: total * w % sum })).sort((a, b) => b.rest - a.rest || a.i - b.i).forEach(x => { if (left > 0) { out[x.i]++; left-- } })
  return out
}
const weight = g => g.members.reduce((n, m) => n + m.grams, 0)
function quote(g) {
  const all = shipment(g.cents, weight(g)), shares = split(all.total, g.members.map(m => m.grams))
  return { all, members: g.members.map((m, i) => { const alone = shipment(g.cents, m.grams).total; return Object.assign({}, m, { share: shares[i], alone, saved: alone - shares[i] }) }) }
}
// filling: under target. ready: can be locked. expired: the deadline passed first.
function status(g, now) {
  if (g.locked) return 'locked'
  if (now > g.closesAt) return 'expired'
  return g.members.length > 1 && weight(g) >= g.target ? 'ready' : 'filling'
}
const editable = (g, now) => status(g, now) === 'filling' || status(g, now) === 'ready'
function check(g, grams, others) {
  if (!(grams >= MIN_GRAMS)) throw new Error('min')
  if (others + grams > g.limit) throw new Error('limit')
}
function create(id, coffee, grams, target, now) {
  const g = { id, coffee: Object.assign({}, coffee), cents: coffee.cents, limit: Math.round(coffee.kg * 1000), target, closesAt: now + DAYS * DAY, locked: 0, members: [{ id: 'you', grams }] }
  check(g, grams, 0)
  if (target <= grams || target > g.limit) throw new Error('target')
  return g
}
// Joining again changes your weight instead of adding you twice.
function join(g, id, grams, now) {
  if (!editable(g, now)) throw new Error('closed')
  check(g, grams, weight({ members: g.members.filter(m => m.id !== id) }))
  const known = g.members.some(m => m.id === id)
  return Object.assign({}, g, { members: known ? g.members.map(m => m.id === id ? { id, grams } : m) : g.members.concat({ id, grams }) })
}
function lock(g, now) {
  if (status(g, now) !== 'ready') throw new Error('not ready')
  return Object.assign({}, g, { locked: now })
}
module.exports = { RATES, MIN_GRAMS, DAY, shipment, split, weight, quote, status, editable, create, join, lock }
