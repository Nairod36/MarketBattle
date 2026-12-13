// Browser smoke test against a disposable build. No production rooms or player data.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const url=process.argv[2];
assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const errors=[];
const browser=await chromium.launch({channel:'chrome'});
async function phone(locale,width){
  const p=await browser.newPage({locale,viewport:{width,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(12000);
  p.on('pageerror',error=>errors.push(error.message));
  await p.goto(url);
  await p.locator('.scene-top').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
const tap=(p,selector)=>p.locator(selector).tap();
const button=(p,name)=>p.getByRole('button',{name,exact:true}).tap();
const language=(p,lang)=>p.locator('html[lang="'+lang+'"]').waitFor({state:'attached'});
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('marketbattle-v1')).solo);
async function checkControls(p){
  const controls=await p.locator('.scene-top button').evaluateAll(buttons=>buttons.map(b=>{
    const {left,right,width,height}=b.getBoundingClientRect();
    return {left,right,width,height};
  }));
  assert.equal(controls.length,3);
  const [day,globe,expand]=controls;
  assert.ok(day.right<=globe.left && globe.right<=expand.left && globe.width>=44 &&
    globe.height>=36 && expand.right<=p.viewportSize().width,JSON.stringify(controls));
}
try{
  const a=await phone('fr-FR',320);
  await checkControls(a);
  await a.locator('.stock').first().tap();
  await tap(a,'.sheet .primary');
  await a.locator('.sheet').waitFor({state:'detached'});
  const before=await saved(a);
  assert.equal(before.players[0].holdings[0],1);
  await button(a,'Switch to English');
  await language(a,'en');
  await checkControls(a);
  assert.deepEqual(await saved(a),before);
  await a.reload();
  await language(a,'en');
  await a.locator('.stock').first().waitFor();
  assert.deepEqual(await saved(a),before);
  await button(a,'Settings');
  await button(a,'Français');
  await language(a,'fr');
  await button(a,'English');
  await language(a,'en');
  await button(a,'Close');
  await tap(a,'.next');
  await a.getByRole('heading',{name:'Day 1 close'}).waitFor();
  await button(a,'Start day 2');
  await a.locator('.panic').waitFor();
  const deadline=(await saved(a)).market.deadline;
  await tap(a,'.scene-top .language-switch');
  await language(a,'fr');
  assert.equal((await saved(a)).market.deadline,deadline);
  console.log('320px · language switch, purchase, reload, settings, closing and rush timer OK');

  const b=await phone('en-GB',390);
  await language(b,'en');
  await checkControls(b);
  await button(b,'Duel');
  await button(b,'Create room');
  const code=await b.locator('.code').innerText();
  await button(a,'Duel');
  await a.getByLabel('Code du salon').fill(code);
  await button(a,'Rejoindre');
  await a.locator('.versus').waitFor();
  await b.locator('.versus').waitFor();
  const session=p=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('marketbattle-v1')));
  const first=await session(a),second=await session(b);
  assert.deepEqual(first.view.market,second.view.market);
  assert.notEqual(first.view.seat,second.view.seat);
  assert.match(await a.locator('.day').innerText(),/Jour/i);
  assert.match(await b.locator('.day').innerText(),/Day/i);
  await tap(b,'.scene-top .language-switch');
  await language(b,'fr');
  assert.deepEqual((await session(b)).session,second.session);
  assert.deepEqual((await session(b)).view.market,first.view.market);
  assert.deepEqual(errors,[]);
  console.log('390px · English browser, shared FR/EN duel and unchanged session OK');
}finally{await browser.close();}
