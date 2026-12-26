const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data'), { toScaled } = require('../../utils/money')
const O = Object.keys(data.origins), R = Object.keys(data.processes), V = Object.keys(data.varieties)
ui.page({
  tab: -1, art: 'beans', label: 'formTitle',
  data: { t: {}, name: '', score: '', kg: '', usd: '', notes: '', o: 0, p: 0, v: 0, varieties: [], origins: [], processes: [], error: '' },
  onLoad() { const f = store.farm(); if (f) this.setData({ o: Math.max(0, O.indexOf(f.origin)) }) },
  onShow() {
    const l = i18n.lang();     this.setData({ t: i18n.t(), origins: O.map(k => data.origins[k][l]), processes: R.map(k => data.processes[k][l]), varieties: V.map(k => data.varieties[k][l]) })
  },
  type(e) { this.setData({ [e.currentTarget.dataset.k]: e.detail.value, error: '' }) },
  pick(e) { this.setData({ [e.currentTarget.dataset.k]: Number(e.detail.value) }) },
  save() {
    const d = this.data, t = d.t, score = toScaled(d.score, 2), kg = toScaled(d.kg, 1), cents = toScaled(d.usd, 2)
    const error = !d.name.trim() ? t.eName : score === null || score > 10000 ? t.eScore : !kg ? t.eKg : !cents ? t.eUsd : ''
    if (error) return this.setData({ error })
    store.addCoffee({ name: d.name.trim(), origin: O[d.o], process: R[d.p], variety: V[d.v], score: score / 100, kg: kg / 10, cents, notes: d.notes.trim() })
    wx.switchTab({ url: '/pages/home/home' })
  }
})
