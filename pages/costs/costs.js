const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), { landed } = require('../../utils/landed'), { toScaled, cny } = require('../../utils/money')
const FIELDS = [['kg', 'weightL'], ['usd', 'usdL'], ['freight', 'freightL'], ['ins', 'insL'], ['duty', 'dutyL'], ['vat', 'vatL'], ['clear', 'clearL'], ['fx', 'fxL']]
ui.page({
  tab: 'costs', art: 'beans',
  data: { t: {}, f: { kg: '45', usd: '36', freight: '420', ins: '0.5', duty: '8', vat: '9', clear: '1500', fx: '6.82' }, fields: [], r: null, bars: [] },
  onShow() {
    const c = store.activeCoffee();     if (c && c.id !== this.cid) { this.cid = c.id; this.data.f = Object.assign({}, this.data.f, { kg: String(c.kg), usd: (c.cents / 100).toFixed(2) }) }
    this.setData({ cafe: store.side() === 'cafe' }); this.calc()
  },
  type(e) { this.data.f = Object.assign({}, this.data.f, { [e.currentTarget.dataset.k]: e.detail.value }); this.calc() },
  group() { wx.navigateTo({ url: '/pages/group/group?coffee=' + this.cid }) },
  calc() {
    const f = this.data.f, t = i18n.t()
    const q = { grams: toScaled(f.kg, 3), priceCents: toScaled(f.usd, 2), freightCents: toScaled(f.freight, 2), insuranceBps: toScaled(f.ins, 2),
      dutyBps: toScaled(f.duty, 2), vatBps: toScaled(f.vat, 2), clearanceFen: toScaled(f.clear, 2), fx: toScaled(f.fx, 4) }
    const ok = Object.keys(q).every(k => q[k] !== null) && q.grams > 0 && q.fx > 0
    const r = ok ? landed(q) : null
    const row = (k, v) => ({ k, name: t['c_' + k], v: cny(v), w: r.total ? v * 100 / r.total : 0 })
    this.setData({ t, f, fields: FIELDS.map(x => ({ k: x[0], name: t[x[1]], v: f[x[0]] })),
      r: r && { perKg: cny(r.perKg), perCup: cny(r.perCup), total: cny(r.total) },
      bars: r ? [row('goods', r.goodsFen), row('freight', r.freightFen), row('ins', r.insuranceFen), row('duty', r.duty), row('vat', r.vat), row('clear', r.clearanceFen)] : [] })
  }
})
