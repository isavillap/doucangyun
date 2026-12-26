// Parse typed decimals to scaled integers without going through floats.
function toScaled(text, places) {
  const s = String(text).trim()
  if (!/^\d{1,9}(\.\d*)?$/.test(s)) return null
  const parts = s.split('.')
  const frac = (parts[1] || '') + '0'.repeat(places + 1)
  const n = Number(parts[0] + frac.slice(0, places))
  return n + (Number(frac[places]) >= 5 ? 1 : 0)
}
function fmt(minor, symbol) {
  const n = Math.abs(minor)
  const whole = String(Math.floor(n / 100)).replace(/\B(?=(\d{3})+$)/g, ',')
  return (minor < 0 ? '-' : '') + symbol + whole + '.' + String(n % 100).padStart(2, '0')
}
module.exports = { toScaled, usd: c => fmt(c, '$'), cny: f => fmt(f, '¥') }
