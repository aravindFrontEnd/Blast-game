const fs = require('fs')
const read = name => fs.readFileSync('game/' + name)
const data = (name, type) => 'data:' + type + ';base64,' + read(name).toString('base64')
const images = {}
for (const file of fs.readdirSync('game')) {
  if (!/\.(png|jpg)$/.test(file)) continue
  images[file.slice(0,-4)] = data(file, file.endsWith('.jpg') ? 'image/jpeg' : 'image/png')
}
const script = read('game.js').toString().replace('im.src=assetUrl(name)', 'im.src=embedded[name]')
const html = read('index.html').toString()
  .replace('font.woff2', data('font.woff2', 'font/woff2'))
  .replace('<script src="game.js"></script>', () =>
    '<script>const embedded=' + JSON.stringify(images) + ';\n' + script + '</script>\n<!--' + read('FONT-LICENSE.txt') + '-->')
fs.writeFileSync('Fuse Cut.html', html)
