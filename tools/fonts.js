// Puts the fonts inside fonts/fonts.wxss, because WXSS cannot load local font files.
// To change typeface, replace fonts/medium.woff2 and fonts/regular.woff2 (titles: fonts/title.woff2), then run: npm run fonts
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../fonts')
const face = (family, file) => `@font-face { font-family: "${family}"; src: url("data:font/woff2;base64,${fs.readFileSync(path.join(dir, file)).toString('base64')}") format("woff2"); }`
fs.writeFileSync(path.join(dir, 'fonts.wxss'), face('Brand title', 'title.woff2') + '\n' + face('Brand medium', 'medium.woff2') + '\n' + face('Brand regular', 'regular.woff2') + '\n')
