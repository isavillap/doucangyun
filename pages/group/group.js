const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), data = require('../../utils/data')
const group = require('../../utils/group'), { toScaled, cny, usd } = require('../../utils/money')
const kg = g => String(Math.round(g / 100) / 10)
// Made-up cafés, so a practice group never suggests that a real one has joined.
const SAMPLES = [['s1', 40000, 'cd'], ['s2', 25000, 'hz'], ['s3', 30000, 'gz'], ['s4', 20000, 'bj']]
ui.page({
  tab: -1, art: 'beans', label: 'groupTitle',
  data: { t: {}, c: {}, mine: '', target: '', started: false, cols: [], rows: [], members: [], error: '' },
  onLoad(q) {
    this.coffeeId = q.coffee
    const c = store.coffees().find(x => x.id === q.coffee) || store.activeCoffee(), g = store.groupFor(c.id), limit = Math.round(c.kg * 1000)
    const target = Math.min(120000, limit), mine = Math.max(group.MIN_GRAMS, Math.min(30000, Math.floor(target / 4)))
    this.coffee = c
    this.setData({ mine: kg(g ? g.members[0].grams : mine), target: kg(g ? g.target : Number(q.target) || target) })
  },
  onShow() { this.refresh() },
  refresh() {
    const l = i18n.lang(), t = i18n.t(), c = this.coffee, now = Date.now(), g = store.groupFor(c.id), d = this.data
    const mine = toScaled(d.mine, 3), target = g ? g.target : toScaled(d.target, 3), limit = Math.round(c.kg * 1000)
    let error = !(mine >= group.MIN_GRAMS) ? t.gMin : !target || target <= mine ? t.gTarget : target > limit ? t.gLimit : ''
    if (g && group.editable(g, now) && !error && mine !== g.members[0].grams) {
      try { store.saveGroup(group.join(g, 'you', mine, now)) } catch (e) { error = e.message === 'limit' ? t.gLimit : t.gMin }
    }
    const cur = store.groupFor(c.id), st = cur ? group.status(cur, now) : '', q = cur && group.quote(cur), own = cur ? cur.members[0].grams : mine
    const view = { t, error, started: !!cur, status: st, statusText: st ? t['g_' + st] : '', open: st === 'filling' || st === 'ready', ready: st === 'ready', locked: st === 'locked', expired: st === 'expired',
      c: { name: c.name, place: data.origins[c.origin][l], vendor: store.producerOf(c) || t.yourself, price: usd(c.cents) + t.perKg } }
    if (!error || cur) {
      const total = cur ? group.weight(cur) : 0, use = error ? own : mine
      const alone = group.shipment(c.cents, use), full = group.shipment(c.cents, Math.max(target, total)), nowQ = cur && cur.members.length > 1 && total < target ? group.shipment(c.cents, total) : null
      const cols = [{ k: 'alone', name: t.gAlone, q: alone, g: use }].concat(nowQ ? [{ k: 'now', name: t.gNow, q: nowQ, g: total }] : [], [{ k: 'full', name: t.gTogether, q: full, g: Math.max(target, total) }])
      const per = (n, g) => cny(Math.round(n * 1000 / g)), taxes = x => x.duty + x.vat
      const share = cur && !nowQ && cur.members.length > 1 ? q.members[0].share : Math.round(full.total * use / Math.max(target, total)), saved = alone.total - share
      Object.assign(view, {
        cols: cols.map(x => ({ k: x.k, name: x.name, v: per(x.q.total, x.g), kg: kg(x.g) })),
        rows: [['c_goods', x => x.goodsFen], ['c_freight', x => x.freightFen], ['c_clear', x => x.clearanceFen], ['c_ins', x => x.insuranceFen], ['gTaxes', taxes]]
          .map(r => ({ k: r[0], name: t[r[0]], cells: cols.map(x => ({ k: x.k, v: per(r[1](x.q), x.g) })) })),
        saved: cny(saved), savedText: (st === 'ready' || st === 'locked' ? t.gSaved : t.gWould).replace('{kg}', kg(use)).replace('{pct}', (Math.round(saved * 1000 / alone.total) / 10) + '%')
      })
      if (cur) Object.assign(view, {
        weight: kg(total), goal: kg(target), days: Math.max(0, Math.ceil((cur.closesAt - now) / group.DAY)), sum: cny(q.all.total),
        members: q.members.map((m, i) => { const s = SAMPLES.find(x => x[0] === m.id)
          return { id: m.id, name: s ? t.sampleCafe + ' ' + 'ABCD'[SAMPLES.indexOf(s)] : t.you, city: s ? data.cities[s[2]][l] : '', kg: kg(m.grams), share: cny(m.share), w: Math.min(100, m.grams * 100 / Math.max(target, total)), shade: i % 5 } }),
        canAdd: SAMPLES.some(s => !cur.members.some(m => m.id === s[0]) && total + s[1] <= cur.limit)
      })
    }
    this.setData(view)
  },
  type(e) { this.data[e.currentTarget.dataset.k] = e.detail.value; this.setData({ [e.currentTarget.dataset.k]: e.detail.value }); this.refresh() },
  start() {
    if (this.data.error) return
    store.startGroup(this.coffee, toScaled(this.data.mine, 3), toScaled(this.data.target, 3)); this.refresh()
  },
  addSample() {
    const g = store.groupFor(this.coffee.id), s = SAMPLES.find(x => !g.members.some(m => m.id === x[0]) && group.weight(g) + x[1] <= g.limit)
    if (s) { store.saveGroup(group.join(g, s[0], s[1], Date.now())); this.refresh() }
  },
  lockIt() { store.saveGroup(group.lock(store.groupFor(this.coffee.id), Date.now())); this.refresh() },
  leave() {
    const t = this.data.t
    wx.showModal({ title: t.gLeaveQ, content: t.gLeaveT, confirmText: t.remove, cancelText: t.cancel, confirmColor: '#2f4a35',
      success: r => { if (r.confirm) { store.removeGroup(this.coffee.id); this.refresh() } } })
  },
  onShareAppMessage() {
    const t = this.data.t, c = this.coffee
    return { title: t.gShare.replace('{coffee}', c.name).replace('{kg}', this.data.target), path: '/pages/group/group?coffee=' + c.id }
  }
})
