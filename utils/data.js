// Real cafés and real farm lots, taken from the public pages named in `src`.
// Only add what a source says. Leave a field empty when nothing is published.
// Listing here does not mean a café or farm is a partner of this app.
const SRC = {
  bean: ['Bean Portal', 'https://bean-portal.squarespace.com/blog/tag/China', '2024'],
  shgov: ['City of Shanghai', 'https://english.shanghai.gov.cn/en-Cafes/20250605/093287378e49409dbb1171859011ad47.html', '2025'],
  brian: ["Brian's Coffee Spot", 'https://www.brian-coffee-spot.com/2018/12/12/barista-speciality-coffee-roasters/', '2018'],
  silver: ['SilverKris', 'https://silverkris.singaporeair.com/explore/city-guide/the-ultimate-guide-to-chengdus-coffee-scene/', '2026'],
  gout: ['The Way to Coffee', 'https://astro.thewaytocoffee.com/roasters/gout-co', '2026'],
  puerh: ['Pu-erh Coffee blog', 'https://pu-erhcoffee.blogspot.com/search/label/Hangzhou%20coffee%20shop', '2026'],
  review: ['Coffee Review', 'https://www.coffeereview.com/review/china-zuoyuan-biodynamic-dark-room-dry-geisha/', ''],
  daily: ['China Daily', 'https://www.chinadaily.com.cn/a/202305/30/WS64756357a310b6054fad5c90.html', '2023'],
  sawasdee: ['Sawasdee', 'https://sawasdee.thaiairways.com/5-kunming-cafes-where-the-decor-is-as-memorable-as-the-coffee/', '2023'],
  xinhua: ['China Daily', 'https://govt.chinadaily.com.cn/s/202506/25/WS685b979d498edec913cdc880/guiyang-brews-chinas-most-competitive-coffee-scene.html', '2025'],
  cr: ['Cup of Excellence Costa Rica', 'https://allianceforcoffeeexcellence.org/costa-rica-2026/', '2026'],
  gt: ['Cup of Excellence Guatemala', 'https://allianceforcoffeeexcellence.org/guatemala-2026/', '2026'],
  hn: ['Cup of Excellence Honduras', 'https://allianceforcoffeeexcellence.org/honduras-2026/', '2026'],
  sv: ['Cup of Excellence El Salvador', 'https://allianceforcoffeeexcellence.org/el-salvador-2026/', '2026'],
  mx: ['Cup of Excellence Mexico', 'https://allianceforcoffeeexcellence.org/mexico-2026/', '2026']
}
const src = k => ({ name: SRC[k][0], url: SRC[k][1], year: SRC[k][2] })
const cities = {
  sh: { char: '沪', en: 'Shanghai', zh: '上海' }, bj: { char: '京', en: 'Beijing', zh: '北京' },
  cd: { char: '蓉', en: 'Chengdu', zh: '成都' }, gz: { char: '穗', en: 'Guangzhou', zh: '广州' },
  hz: { char: '杭', en: 'Hangzhou', zh: '杭州' }, cq: { char: '渝', en: 'Chongqing', zh: '重庆' },
  km: { char: '昆', en: 'Kunming', zh: '昆明' }, gy: { char: '筑', en: 'Guiyang', zh: '贵阳' }
}
const O = (en, zh, latin) => ({ en, zh, latin: !!latin })
const origins = {
  costarica: O('Costa Rica', '哥斯达黎加', 1), guatemala: O('Guatemala', '危地马拉', 1), honduras: O('Honduras', '洪都拉斯', 1),
  salvador: O('El Salvador', '萨尔瓦多', 1), mexico: O('Mexico', '墨西哥', 1), panama: O('Panama', '巴拿马', 1),
  nicaragua: O('Nicaragua', '尼加拉瓜', 1), colombia: O('Colombia', '哥伦比亚', 1), bolivia: O('Bolivia', '玻利维亚', 1),
  peru: O('Peru', '秘鲁', 1), ecuador: O('Ecuador', '厄瓜多尔', 1), brazil: O('Brazil', '巴西', 1), haiti: O('Haiti', '海地', 1),
  ethiopia: O('Ethiopia', '埃塞俄比亚'), kenya: O('Kenya', '肯尼亚'), indonesia: O('Indonesia', '印度尼西亚'), yunnan: O('Yunnan', '云南'),
  yemen: O('Yemen', '也门'), timor: O('Timor-Leste', '东帝汶'), malawi: O('Malawi', '马拉维'), laos: O('Laos', '老挝'),
  nepal: O('Nepal', '尼泊尔'), png: O('Papua New Guinea', '巴布亚新几内亚'), drc: O('DR Congo', '刚果（金）'), zambia: O('Zambia', '赞比亚')
}
const processes = {
  washed: O('Washed', '水洗'), natural: O('Natural', '日晒'), honey: O('Honey', '蜜处理'),
  anaerobic: O('Anaerobic', '厌氧'), experimental: O('Experimental', '实验处理')
}
const varieties = {
  geisha: O('Geisha', '瑰夏'), java: O('Java', '爪哇'), typica: O('Typica', '铁皮卡'), bourbon: O('Bourbon', '波旁'), pacas: O('Pacas', '帕卡斯'),
  bernardina: O('Bernardina', 'Bernardina'), anacafe14: O('Anacafé 14', 'Anacafé 14'), caturra: O('Caturra', '卡杜拉'),
  maracaturra: O('Maracaturra', '马拉卡杜拉'), mixed: O('Mixed varieties', '混合品种'), other: O('Other', '其他')
}
// roasts: true, false, or null when no source says.
const S = (id, city, name, areaEn, areaZh, aboutEn, aboutZh, roasts, o, v, p, s, bought) =>
  ({ id, city, name, area: { en: areaEn, zh: areaZh }, about: { en: aboutEn, zh: aboutZh }, roasts, origins: o, varieties: v, processes: p, sources: s.map(src), bought: bought || '' })
const shops = [
  S('gee', 'gz', 'Gee Coffee Roasters', 'Cafés in Guangzhou and Shenzhen', '广州与深圳均有门店', 'Roaster with 12 cafés. GEE COFFEE is named as a buyer of a 2026 Costa Rica winner.', '拥有 12 家门店的烘焙商。GEE COFFEE 出现在 2026 哥斯达黎加优胜批次的买家名单中。', true, ['costarica', 'yunnan'], ['geisha'], ['experimental'], ['review', 'cr'], 'margaritas'),
  S('george', 'gy', 'Captain George', 'Guiyang', '贵阳', 'Shop of 2025 World Brewers Cup champion Peng Jinyang. CaptainGeorge is named as a buyer of a 2026 Costa Rica winner.', '2025 世界咖啡冲煮大赛冠军 Peng Jinyang 的店。CaptainGeorge 出现在 2026 哥斯达黎加优胜批次的买家名单中。', null, ['costarica'], ['geisha'], ['washed'], ['xinhua', 'cr'], 'roble'),
  S('gout', 'cd', 'Gout & Co', 'Chengdu', '成都', 'In-house roaster with an unusually wide choice of Panama Geisha.', '自家烘焙，巴拿马瑰夏的选择格外丰富。', true, ['panama', 'costarica', 'nicaragua', 'honduras'], ['geisha', 'caturra', 'maracaturra'], ['washed', 'natural', 'anaerobic', 'experimental'], ['bean', 'gout']),
  S('oldspeak', 'cd', 'Old Speak Factory', '38-1-2 Dongjiao Memory, 4 Jianshe South Branch Road, Chenghua', '成华区建设南支路4号东郊记忆38-1-2', 'Single origins from Ethiopia and Colombia, plus coffee cocktails.', '供应埃塞俄比亚和哥伦比亚单品，也做咖啡鸡尾酒。', null, ['ethiopia', 'colombia'], [], [], ['silver']),
  S('luckydraw', 'sh', 'LuckyDraw', 'Near Jing’an Temple', '静安寺附近', 'Small roastery shop known for funky coffees with fermented notes.', '小型烘焙店，以带发酵风味的豆子闻名。', true, [], [], ['experimental'], ['bean']),
  S('beans', 'sh', '珈琲豆专门店', 'French Concession area', '原法租界一带', 'Bean specialist with several roast levels. A reviewer drank a Bolivian Geisha here.', '提供多种烘焙度的专门店，有评测者在此喝到玻利维亚瑰夏。', null, ['bolivia'], ['geisha'], [], ['bean']),
  S('rhrn', 'sh', 'Right Here Right Now', 'Near West Nanjing Road station', '南京西路站附近', 'Hidden shop pouring coffee from Chinese and international roasters.', '隐蔽小店，选用国内外多家烘焙商的豆子。', null, [], [], [], ['bean']),
  S('blacksheep', 'sh', 'Blacksheep', 'Huangpu', '黄浦区', 'Early Shanghai specialty shop with its own roasts and single-origin espresso.', '上海较早的精品咖啡店，自家烘焙，主打单品浓缩。', true, [], [], [], ['shgov']),
  S('barista', 'bj', 'Barista Speciality Coffee & Roasters', '47 Wudaoying Hutong, Dongcheng', '东城区五道营胡同47号', 'Roasts in-house. Costa Rica and Panama were on pour-over when reviewed.', '自家烘焙，评测时手冲单上有哥斯达黎加和巴拿马。', true, ['costarica', 'panama', 'kenya', 'ethiopia', 'indonesia'], [], [], ['brian']),
  S('muse', 'bj', 'Muse Coffee', 'Hutong near Miaoying Temple', '妙应寺附近胡同', 'Small hutong café. Its coffee is roasted by a friend in Shenzhen.', '胡同小店，豆子由深圳的朋友烘焙。', false, [], [], [], ['bean']),
  S('buzz', 'gz', 'Buzz Coffee', 'Guangzhou', '广州', 'Short menu, roasted in-house. A reviewer drank an anaerobic natural Geisha from Colombia.', '菜单精简，自家烘焙，有评测者在此喝到哥伦比亚厌氧日晒瑰夏。', true, ['colombia'], ['geisha'], ['natural', 'anaerobic'], ['bean']),
  S('lamp', 'hz', 'Endless Lamp Coffee', '22-1 Hefang Street, Shangcheng', '上城区河坊街22-1号', 'Roasts everything in-house, with a long pour-over menu.', '全部自家烘焙，手冲选择丰富。', true, ['ethiopia', 'indonesia'], [], ['washed', 'experimental'], ['puerh']),
  S('entrance', 'hz', 'Entrance Coffee Laboratory', 'Haier Lane', '海儿巷', 'Pours auction lots and fresh harvests. The list changes about every month.', '主打竞拍批次与新产季豆，约每月更换豆单。', null, ['ethiopia', 'colombia'], [], ['washed'], ['puerh']),
  S('parking', 'hz', 'Parking Coffee', '135 Chenghe Street, Xiaoshan', '萧山区，135 Chenghe Street', 'Five espressos and a Panama estate selection on pour-over.', '五款浓缩，手冲有巴拿马庄园系列。', null, ['panama', 'ethiopia', 'colombia'], ['geisha'], ['natural'], ['puerh']),
  S('gospel', 'hz', 'Gospel Coffee & Taproom', '341 Shunfu Road', '341 Shunfu Road', 'Mostly classic processing, with Colombia in the house blend and craft beer on tap.', '以传统处理法为主，招牌拼配含哥伦比亚豆，另有精酿啤酒。', null, ['colombia', 'ethiopia'], ['caturra'], ['washed', 'honey', 'natural'], ['puerh']),
  S('jisui', 'cq', 'Jisui', 'Chongqing', '重庆', 'Its Hotpot Base blend uses beans from Costa Rica and Colombia.', '“火锅底料”拼配使用哥斯达黎加和哥伦比亚的豆子。', null, ['costarica', 'colombia'], [], [], ['daily']),
  S('guangzong', 'km', 'Guangzong No. 3', '3 Guangzong Lane, off Wenlin Street, Wuhua', '五华区文林街旁', 'Pour-over café that guides beginners through rare beans.', '手冲咖啡馆，会为新手介绍少见的豆子。', null, [], [], [], ['sawasdee']),
  S('balianghai', 'km', 'Balianghai', 'Shop 2, 42 Wenhua Lane, Wuhua', '五华区文化巷42号2号铺', 'Roasts its own beans and focuses on Yunnan coffee.', '自家烘焙，主打云南咖啡。', true, ['yunnan'], [], [], ['sawasdee'])
]
// Cup of Excellence 2026 lots. lb100 = pounds x 100; bid = US cents per pound.
const L = (id, name, producer, origin, region, variety, process, score, lb100, bid, buyer, s) => ({
  id, name, producer, origin, region, variety, process, score, bid, buyer, lot: true, source: src(s),
  kg: Math.round(lb100 * 0.0045359237 * 10) / 10, cents: Math.round(bid / 0.45359237), notes: ''
})
const lots = [
  L('roble', 'El Roble', 'Victor Hugo Romero Madrigal', 'costarica', 'Los Santos', 'geisha', 'washed', 91.32, 59524, 8000, 'Ecofarm Coffee, for Captain George and others', 'cr'),
  L('rioblanco', 'Río Blanco', 'Alejandra Cordero Solano', 'costarica', 'Los Santos', 'java', 'washed', 91.36, 26455, 20010, 'Enwan Coffee', 'cr'),
  L('cayito', 'Don Cayito', 'Luis Ricardo Calderón Madrigal', 'costarica', 'Los Santos', 'geisha', 'honey', 90.89, 56217, 5220, 'Ecofarm Coffee, for Lagooon Coffee 百灵岛咖啡', 'cr'),
  L('margaritas', 'Las Margaritas Veintiséis', 'Emmanuel Solis Porras', 'costarica', 'Los Santos', 'geisha', 'experimental', 91.06, 23149, 11040, 'IngenuityCoffee, for GEE COFFEE and others', 'cr'),
  L('injerto', 'El Injerto I', 'El Injerto S.A.', 'guatemala', 'Huehuetenango', 'geisha', 'natural', 91.86, 21930, 16130, 'Enwan Coffee', 'gt'),
  L('aguacatones', 'Los Aguacatones', 'Rosa Maria De La Peña Illescas', 'guatemala', 'Huehuetenango', 'mixed', 'washed', 89.86, 76400, 3510, 'Nozy Coffee, Tysons & Company', 'gt'),
  L('cascada', 'La Cascada', 'Edras Nehemias Guevara Muñoz', 'honduras', 'Lempira', 'typica', 'washed', 89.82, 56218, 3790, 'Glitch Coffee & Roasters', 'hn'),
  L('acacias', 'Las Acacias', 'Evin Joel Moreno Reyes', 'honduras', 'Santa Bárbara', 'pacas', 'washed', 89.61, 66139, 2560, 'Massimo Coffee, Times Club', 'hn'),
  L('esperanza', 'La Esperanza', 'Inversiones Santonano', 'salvador', 'Apaneca-Ilamatepec', 'bernardina', 'honey', 91.95, 46900, 4120, 'L.TONE', 'sv'),
  L('carmen', 'El Carmen', 'Agricola San Agustin', 'salvador', 'Apaneca-Ilamatepec', 'bourbon', 'anaerobic', 90.13, 31700, 3070, 'Decameron Coffee 十日谈', 'sv'),
  L('pocitos', 'Finca Pocitos', 'Jesús Carlos Cadena Valdivia', 'mexico', 'Veracruz', 'geisha', 'washed', 90.67, 26455, 4100, 'Coffee Me Up and others', 'mx'),
  L('ranchoviejo', 'Rancho Viejo', 'Bernardo Zilli Cessa', 'mexico', 'Veracruz', 'anacafe14', 'honey', 91, 46297, 4020, 'Supremo Coffee, Savaya', 'mx')
]
module.exports = { cities, origins, processes, varieties, shops, lots }
