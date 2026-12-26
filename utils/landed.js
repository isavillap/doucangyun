// Landed cost in China. Inputs are integers: cents, grams, fen,
// basis points (1% = 100) and fx as CNY per USD x 10,000.
function landed(q) {
  const goods = Math.round(q.priceCents * q.grams / 1000)
  const insurance = Math.round(goods * q.insuranceBps / 10000)
  const toFen = c => Math.round(c * q.fx / 10000)
  const goodsFen = toFen(goods), freightFen = toFen(q.freightCents), insuranceFen = toFen(insurance)
  const customsValue = goodsFen + freightFen + insuranceFen
  const duty = Math.round(customsValue * q.dutyBps / 10000)
  const vat = Math.round((customsValue + duty) * q.vatBps / 10000)
  const total = customsValue + duty + vat + q.clearanceFen
  // 18 g of roasted coffee per cup, after 15% weight loss in roasting.
  const cups = Math.floor(q.grams * 0.85 / 18)
  return { goodsFen, freightFen, insuranceFen, customsValue, duty, vat, clearanceFen: q.clearanceFen, total,
    perKg: Math.round(total * 1000 / q.grams), perCup: cups ? Math.round(total / cups) : 0 }
}
module.exports = { landed }
