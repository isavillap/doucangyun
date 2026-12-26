const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data'), { toScaled } = require('../../utils/money')
const C = Object.keys(data.cities), R = Object.keys(data.processes), LATIN = Object.keys(data.origins).filter(k => data.origins[k].latin), O = Object.keys(data.origins)
ui.page({
  tab: -1, art: 'beans', label: 'profileTitle',
  data: { t: {}, cafe: true, name: '', about: '', city: 0, roasts: true, origins: [], processes: [], minScore: '', max: '', kg: '', origin: 0, region: '', altitude: '', error: '', cities: [], countries: [], originPicks: [], processPicks: [] },
  onLoad() {
    const cafe = store.side() === 'cafe', p = (cafe ? store.cafe() : store.farm()) || {}
    this.setData(cafe
      ? { cafe, name: p.name || '', about: p.about || '', city: Math.max(0, C.indexOf(p.city)), roasts: p.roasts !== false, origins: p.origins || [], processes: p.processes || [], minScore: p.minScore ? String(p.minScore) : '', max: p.maxCents ? String(p.maxCents / 100) : '', kg: p.kg ? String(p.kg) : '' }
      : { cafe, name: p.name || '', about: p.about || '', origin: Math.max(0, O.indexOf(p.origin)), region: p.region || '', altitude: p.altitude || '' })
  },
  onShow() {
    const l = i18n.lang(), d = this.data
    this.setData({ t: i18n.t(), cities: C.map(k => data.cities[k][l]), countries: O.map(k => data.origins[k][l]),
      originPicks: LATIN.map(k => ({ k, name: data.origins[k][l], on: d.origins.indexOf(k) >= 0 })), processPicks: R.map(k => ({ k, name: data.processes[k][l], on: d.processes.indexOf(k) >= 0 })) })
  },
  type(e) { this.setData({ [e.currentTarget.dataset.k]: e.detail.value, error: '' }) },
  pick(e) { this.setData({ [e.currentTarget.dataset.k]: Number(e.detail.value) }) },
  roast(e) { this.setData({ roasts: e.currentTarget.dataset.v === 'yes' }) },
  toggle(e) {
    const { list, k } = e.currentTarget.dataset, now = this.data[list]
    this.setData({ [list]: now.indexOf(k) >= 0 ? now.filter(x => x !== k) : now.concat(k) }); this.onShow()
  },
  save() {
    const d = this.data, t = d.t, num = (v, places) => v.trim() ? toScaled(v, places) : 0
    if (!d.name.trim()) return this.setData({ error: t.eName })
    if (!d.cafe) store.saveFarm({ name: d.name.trim(), about: d.about.trim(), origin: O[d.origin], region: d.region.trim(), altitude: d.altitude.trim() })
    else {
      const score = num(d.minScore, 2), max = num(d.max, 2), kg = num(d.kg, 1)
      if (score === null || score > 10000) return this.setData({ error: t.eScore })
      if (max === null || kg === null) return this.setData({ error: t.eNumber })
      store.saveCafe({ name: d.name.trim(), about: d.about.trim(), city: C[d.city], roasts: d.roasts, origins: d.origins, processes: d.processes, minScore: score / 100, maxCents: max, kg: kg / 10 })
    }
    wx.navigateBack()
  }
})
