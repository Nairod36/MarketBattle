import {build} from 'esbuild';
import {cp,mkdir} from 'node:fs/promises';
await mkdir('web',{recursive:true});
await build({entryPoints:['main.tsx'],bundle:true,jsx:'automatic',minify:true,legalComments:'eof',
  define:{'process.env.NODE_ENV':'"production"'},outfile:'web/game.js'});
await cp('game/style.css','web/game.css');
await cp('index.html','web/index.html');
await cp('public','web',{recursive:true});
await import('./standalone.mjs');
