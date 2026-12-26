// Who may move a deal, and to where. Anything not listed is refused.
const FLOW = {
  pitched: { shop: ['sample_requested', 'declined'], seller: ['withdrawn'] },
  sample_requested: { seller: ['sample_sent', 'withdrawn'], shop: ['withdrawn'] },
  sample_sent: { shop: ['approved', 'declined'] },
  approved: { seller: ['offered', 'withdrawn'] },
  offered: { shop: ['agreed', 'declined'], seller: ['withdrawn'] },
  agreed: {}, declined: {}, withdrawn: {}
}
const STEPS = ['pitched', 'sample_requested', 'sample_sent', 'approved', 'offered', 'agreed']
const actions = (status, role) => (FLOW[status] && FLOW[status][role]) || []
const isOpen = d => Object.keys(FLOW[d.status]).length > 0
function move(deal, to, role, at, terms) {
  if (actions(deal.status, role).indexOf(to) < 0) throw new Error(role + ' cannot move ' + deal.status + ' to ' + to)
  if (to === 'offered' && !(terms && terms.kg > 0 && terms.cents > 0)) throw new Error('An offer needs a weight and a price')
  return Object.assign({}, deal, to === 'offered' ? { kg: terms.kg, cents: terms.cents } : {},
    { status: to, log: deal.log.concat({ status: to, role, at }) })
}
function create(id, coffee, shop, note, at) {
  return { id, shopId: shop.id, coffee: Object.assign({}, coffee), kg: Math.min(coffee.kg, 30), cents: coffee.cents,
    note, status: 'pitched', log: [{ status: 'pitched', role: 'seller', at }] }
}
// A café can start the deal too, by asking for a sample.
function request(id, coffee, shop, kg, at) {
  return Object.assign(create(id, coffee, shop, '', at), { kg: Math.min(coffee.kg, kg), status: 'sample_requested', log: [{ status: 'sample_requested', role: 'shop', at }] })
}
// True when this side has something to answer. Being able to withdraw does not count.
const needs = (d, role) => actions(d.status, role).some(a => a !== 'withdrawn')
module.exports = { FLOW, STEPS, actions, isOpen, move, create, request, needs }
