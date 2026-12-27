const fs=require('fs')
const read=n=>fs.readFileSync('game/'+n)
const images=Object.fromEntries(fs.readdirSync('game').filter(n=>n.endsWith('.png')).map(n=>[n.slice(0,-4),'data:image/png;base64,'+read(n).toString('base64')]))
fs.writeFileSync('Fuse Cut.html',read('index.html').toString().replace('font.woff2','data:font/woff2;base64,'+read('font.woff2').toString('base64')).replace('<script src="game.js"></script>',()=>'<script>const embedded='+JSON.stringify(images)+';\n'+read('game.js').toString().replace("name+'.png'","embedded[name]")+'</script>\n<!--'+read('FONT-LICENSE.txt')+'-->'))
