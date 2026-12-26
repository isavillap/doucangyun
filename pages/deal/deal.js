const store = require('../../utils/store'), i18n = require('../../utils/i18n'), ui = require('../../utils/ui'), flow = require('../../utils/dealflow'), { usd, toScaled } = require('../../utils/money')
const p2 = n => String(n).padStart(2, '0')
const when = ms => { const d = new Date(ms); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) }
ui.page({
  tab: -1, art: 'beans', label: 'dealTitle',
  data: { t: {}, role: 'seller', link: '', d: {}, acts: [], log: [], kg: '', usd: '', error: '' },
  onLoad(q) { this.id = q.id; const d = store.deal(q.id); this.setData({ role: store.side() === 'cafe' ? 'shop' : 'seller', kg: String(d.kg), usd: String(d.cents / 100) }) },
  onShow() { this.refresh() },
  refresh() {
    const l = i18n.lang(), t = i18n.t(), d = store.deal(this.id), s = store.shop(d.shopId), role = this.data.role
    const acts = flow.actions(d.status, role), other = role === 'seller' ? 'shop' : 'seller'
        this.setData({ t, error: '', place: s.area[l], link: s.sources.length ? s.sources[0].url : '',
      d: { shop: s.name, coffee: d.coffee.name, note: d.note, status: t['s_' + d.status], kg: d.kg, price: usd(d.cents), value: usd(Math.round(d.cents * d.kg)) },
      acts: acts.map(k => ({ k, name: t['a_' + k], quiet: k === 'declined' || k === 'withdrawn' })), offering: acts.indexOf('offered') >= 0,
      waiting: !flow.isOpen(d) ? t.closed : flow.actions(d.status, role).length ? '' : t[other === 'shop' ? 'waitShop' : 'waitSeller'],
      log: d.log.slice().reverse().map((x, i) => ({ i, name: t['s_' + x.status], who: t[x.role], at: when(x.at) })) })
  },
  role(e) { this.data.role = e.currentTarget.dataset.r; this.setData({ role: this.data.role }); this.refresh() },
  type(e) { this.setData({ [e.currentTarget.dataset.k]: e.detail.value, error: '' }) },
  act(e) {
    const to = e.currentTarget.dataset.k, t = this.data.t; let terms
    if (to === 'offered') {
      const kg = toScaled(this.data.kg, 1), cents = toScaled(this.data.usd, 2)
      if (!kg || !cents) return this.setData({ error: !kg ? t.eKg : t.eUsd })
      terms = { kg: kg / 10, cents }
    }
    store.moveDeal(this.id, to, this.data.role, terms); this.refresh()
  },
  copy() { wx.setClipboardData({ data: this.data.link }) }
})
