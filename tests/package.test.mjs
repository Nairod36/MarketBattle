import {readFileSync,existsSync} from 'node:fs';
import {Script} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
import assert from 'node:assert/strict';

test('Le fichier autonome contient la scène, les polices et un script complet',()=>{
  execFileSync(process.execPath,['standalone.mjs'],{cwd:new URL('../',import.meta.url)});
  const h=readFileSync(new URL('../MarketBattle-hors-ligne.html',import.meta.url),'utf8');
  assert.equal(h.match(/data:image\/webp/g)?.length,10);
  assert(!h.includes('./neon.webp') && !h.includes('./skyline.webp'));
  assert(!h.includes('./sakura.webp') && !h.includes('./fuji.webp'));
  assert(!h.includes('./homes.webp') && !h.includes('./heights.webp'));
  assert(!h.includes('./room.webp') && !h.includes('./mia.webp') && !h.includes('./trader.webp'));
  assert.equal(h.match(/data:font\/woff/g)?.length,4);
  assert(h.includes('data:image/webp;base64,'));
  assert(!h.includes('/desk.webp') && !h.includes('/fonts/'));
  const js=h.slice(h.indexOf('<script>')+8,h.lastIndexOf('</script>'));
  assert(!js.toLowerCase().includes('</script>'));
  assert.doesNotThrow(()=>new Script(js));
});
test('Les ressources du manifeste et du jeu sont présentes dans la distribution',()=>{
  const web=new URL('../web/',import.meta.url);
  const manifest=JSON.parse(readFileSync(new URL('manifest.webmanifest',web)));
  for(const file of [...manifest.icons.map(i=>i.src.slice(1)),'sw.js','game.js','game.css','index.html','desk.webp','homes.webp','heights.webp','neon.webp','skyline.webp','sakura.webp','fuji.webp','room.webp','mia.webp','trader.webp']){
    assert.ok(existsSync(new URL(file,web)),file);
  }
  assert.equal(manifest.display,'standalone');
  assert.doesNotThrow(()=>new Script(readFileSync(new URL('game.js',web),'utf8')));
});
test('Le lanceur local et la scène animée utilisent des fichiers du dépôt',()=>{
  const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
  const launcher=read('Jouer.html'),css=read('web/game.css');
  assert(launcher.includes('<base href="./web/">'));
  assert(launcher.includes('src="./game.js"'));
  assert.equal(css,read('game/style.css'));
  assert(css.includes('url(./mia.webp)'));
  assert(css.includes('@keyframes arrive'));
  assert(css.includes('@keyframes poses'));
  assert(css.includes('prefers-reduced-motion:reduce'));
  assert(read('web/game.js').includes('./room.webp'));
  for(const m of css.matchAll(/url\(['"]?\.\/([\w\-./]+)['"]?\)/g))assert(existsSync(new URL('../web/'+m[1],import.meta.url)),m[1]);
});
