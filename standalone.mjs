import {readFileSync,writeFileSync} from 'node:fs';

// The small launcher loads the neighbouring web directory, also without a server.
// The single-file export embeds those exact same resources for sharing.
const data=(filename,kind)=>'data:'+kind+';base64,'+readFileSync('web/'+filename).toString('base64');
const source=readFileSync('index.html','utf8');
const launcher=source.replace('<head>', '<head>\n  <base href="./web/">')
  .replace(/  <link rel="manifest"[^>]*>\n/g,'')
  .replaceAll('href="/','href="./').replace('src="/game.js"','src="./game.js"');
writeFileSync('Jouer.html',launcher);

const css=readFileSync('web/game.css','utf8').replace(/url\(['"]?\.\/(fonts\/[^'"]+\.woff)['"]?\)/g,
  (_,file)=>'url("'+data(file,'font/woff')+'")').replace(/url\(\.\/(desk|room|mia)\.webp\)/g,'var(--$1)');
const js=readFileSync('web/game.js','utf8').replace(/<\/script/gi,'<\\/script')
  .replaceAll('"./neon.webp"','window.mb.neon').replaceAll('"./skyline.webp"','window.mb.skyline')
  .replaceAll('"./sakura.webp"','window.mb.sakura').replaceAll('"./fuji.webp"','window.mb.fuji')
  .replaceAll('"./homes.webp"','window.mb.homes').replaceAll('"./heights.webp"','window.mb.heights')
  .replaceAll('"./room.webp"','window.mb.room').replaceAll('"./mia.webp"','window.mb.mia').replaceAll('"./trader.webp"','window.mb.trader');
const images=Object.fromEntries(['desk','room','mia','trader','homes','heights','neon','skyline','sakura','fuji'].map(name=>[name,data(name+'.webp','image/webp')]));
const init='window.mb='+JSON.stringify(images)+';for(const [k,v] of Object.entries(window.mb))document.documentElement.style.setProperty("--"+k,"url("+v+")");';
const html=source.replace(/  <link[^>]*>\n/g,'').replace(/<script[^>]*><\/script>/,()=>'<style>'+css+'</style>')
  .replace('</body>',()=>'<script>'+init+js+'</script></body>');
writeFileSync('MarketBattle-hors-ligne.html',html);
