// Scores a lot against what a café says it wants, out of 100.
// A preference left empty counts as "anything goes".
const WEIGHTS = { origin: 30, process: 20, score: 20, price: 20, volume: 10 }
function fit(lot, w) {
  const has = (list, v) => !list.length || list.indexOf(v) >= 0
  const gap = (w.minScore || 0) - lot.score, over = w.maxCents ? (lot.cents - w.maxCents) / w.maxCents : 0
  const levels = {
    origin: has(w.origins, lot.origin) ? 'yes' : 'no',
    process: has(w.processes, lot.process) ? 'yes' : 'no',
    score: gap <= 0 ? 'yes' : gap <= 1.5 ? 'near' : 'no',
    price: over <= 0 ? 'yes' : over <= 0.15 ? 'near' : 'no',
    volume: !w.kg || lot.kg >= w.kg ? 'yes' : lot.kg >= w.kg / 2 ? 'near' : 'no'
  }
  const parts = Object.keys(WEIGHTS).map(key => ({ key, level: levels[key], max: WEIGHTS[key], points: levels[key] === 'yes' ? WEIGHTS[key] : levels[key] === 'near' ? WEIGHTS[key] / 2 : 0 }))
  return { total: parts.reduce((n, p) => n + p.points, 0), parts }
}
// Made-up profiles, so anyone can try a side without typing.
const SAMPLES = {
  cafe: { name: 'Sample Café', city: 'cd', about: 'Twelve seats, one new single origin every week.', roasts: true, origins: ['costarica', 'honduras', 'guatemala'], processes: ['washed', 'honey'], minScore: 89, maxCents: 10000, kg: 40 },
  farm: { name: 'Sample Farm', origin: 'costarica', region: 'Los Santos', altitude: '1,750 m', about: 'Family farm that picks and dries its own coffee.' },
  lot: { name: 'Sample Lot 7', origin: 'costarica', process: 'honey', variety: 'caturra', score: 87.5, kg: 120, cents: 2400, notes: 'Peach, honey, black tea' }
}
module.exports = { fit, WEIGHTS, SAMPLES }
