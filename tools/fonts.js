// Puts the fonts inside fonts/fonts.wxss, because WXSS cannot load local font files.
// Add your own files as fonts/primary.otf (Caffè Lungo) and fonts/secondary.otf
// (ZT Bros Oskon 90s), then run: npm run fonts
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../fonts')
const types = { otf: 'opentype', ttf: 'truetype', woff: 'woff', woff2: 'woff2' }
const css = ['primary', 'secondary'].map(role => {
  const ext = Object.keys(types).find(e => fs.existsSync(path.join(dir, role + '.' + e)))
  const file = ext ? role + '.' + ext : 'standin-' + role + '.woff2'
  console.log(role + ': ' + file)
  const type = types[file.split('.').pop()]
  return `@font-face { font-family: "Brand ${role}"; src: url("data:font/${type};base64,${fs.readFileSync(path.join(dir, file)).toString('base64')}") format("${type}"); }`
})
fs.writeFileSync(path.join(dir, 'fonts.wxss'), css.join('\n') + '\n')
