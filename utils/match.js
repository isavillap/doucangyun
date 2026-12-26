// Scores a coffee against what public sources say a café has served, out of 100.
// "unknown" means nothing is published. It earns no points and is never guessed.
const { origins } = require('./data')
const WEIGHTS = { origin: 40, roasts: 25, variety: 20, process: 15 }
const FERMENTED = ['anaerobic', 'experimental']
function match(coffee, shop) {
  const levels = {
    origin: !shop.origins.length ? 'unknown' : shop.origins.indexOf(coffee.origin) >= 0 ? 'yes'
      : origins[coffee.origin].latin && shop.origins.some(o => origins[o].latin) ? 'near' : 'no',
    // Green coffee can only be sold to a shop that roasts.
    roasts: shop.roasts === null ? 'unknown' : shop.roasts ? 'yes' : 'no',
    variety: !shop.varieties.length ? 'unknown' : shop.varieties.indexOf(coffee.variety) >= 0 ? 'yes' : 'no',
    process: !shop.processes.length ? 'unknown' : shop.processes.indexOf(coffee.process) >= 0 ? 'yes'
      : FERMENTED.indexOf(coffee.process) >= 0 && shop.processes.some(p => FERMENTED.indexOf(p) >= 0) ? 'near' : 'no'
  }
  const parts = Object.keys(WEIGHTS).map(key => ({ key, level: levels[key], max: WEIGHTS[key], points: levels[key] === 'yes' ? WEIGHTS[key] : levels[key] === 'near' ? Math.round(WEIGHTS[key] / 2) : 0 }))
  return { total: parts.reduce((n, p) => n + p.points, 0), parts }
}
module.exports = { match, WEIGHTS }
