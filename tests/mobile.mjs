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
  // Use a fresh disposable profile. Sample actual canvas pixels as well as
  // the save so a regression in the rendering layer cannot go unnoticed.
  const shop=await phone('fr-FR',320);
  const read=()=>shop.evaluate(()=>JSON.parse(localStorage.getItem('marketbattle-v1')));
  const actor='.scene .actors';
  async function pixels(selector){
    const image=shop.locator(selector);
    await shop.waitForFunction(s=>{
      const c=document.querySelector(s);
      return c&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x!==0);
    },selector);
    return image.evaluate(c=>{
      const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let hash=17;
      for(const b of bytes)hash=Math.imul(hash,31)+b|0;
      return hash;
    });
  }
  const original=await pixels(actor);
  await button(shop,'Carrière');
  const old=await read();
  const desk=await pixels(actor);
  const width=await shop.locator('.work-plane').evaluate(x=>x.clientWidth/x.parentElement.clientWidth);
  assert.ok(width>=.72&&width<=.83);
  await button(shop,'Boutique');
  for(const [label,n] of [['Style',12],['Cartes',3],['Bonus',2],['Stock',3],['Bureau',6]]){
    await button(shop,label);
    assert.equal(await shop.locator('.shelves canvas').count(),n);
    assert.ok(await shop.locator('.sheet').evaluate(x=>x.scrollWidth<=x.clientWidth+1));
  }
  await tap(shop,'[data-item="droid"]');
  assert.ok(await shop.locator('.sheet .primary').isDisabled());
  await tap(shop,'[data-item="coffee"]');
  const fitting='.fitting .actors[data-prop="coffee"]';
  const mug=await pixels(fitting);
  assert.notEqual(mug,desk);
  assert.equal(await pixels(actor),desk);
  await button(shop,'Vue entière');
  await shop.locator('.fitting-world.full').waitFor();
  await button(shop,'Fermer');
  assert.deepEqual(await read(),old);
  await button(shop,'Boutique');
  await button(shop,'Bureau');
  await tap(shop,'.sheet .primary');
  await button(shop,'Fermer');
  await shop.locator('.scene .actors[data-prop="coffee"]').waitFor();
  assert.equal(await pixels(actor),mug);
  const equipped=await read();
  assert.equal(equipped.campaigns.london.bank,3800);
  assert.deepEqual(equipped.solo,old.solo);
  assert.deepEqual(equipped.campaigns.sakura,old.campaigns.sakura);
  await button(shop,'Partie rapide');
  assert.equal(await pixels(actor),original);
  await button(shop,'Personnaliser le personnage');
  await shop.getByRole('heading',{name:'Vestiaire rapide'}).waitFor();
  assert.equal(await shop.locator('[data-item]').count(),0);
  await button(shop,'Fermer');
  await button(shop,'Agrandir la scène');
  assert.equal(await pixels('.panorama .actors'),original);
  await button(shop,'Fermer');
  await shop.reload();
  await shop.locator('.scene-top').waitFor();
  assert.equal(await pixels(actor),original);
  await button(shop,'Carrière');
  assert.equal(await pixels(actor),mug);
  assert.deepEqual((await read()).campaigns,equipped.campaigns);
  // Test the old save path, including a fully ranked campaign with no PC key.
  await tap(shop,'.pc-link');
  await tap(shop,'[data-tier="2"]');
  assert.ok(await shop.locator('.sheet .primary').isDisabled());
  await button(shop,'Fermer');
  await shop.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('marketbattle-v1'));
    Object.assign(s.campaigns.london,{rep:3300,bank:26000,points:99,floor:6});
    delete s.campaigns.london.pc;
    localStorage.setItem('marketbattle-v1',JSON.stringify(s));
  });
  await shop.reload();
  const plate='.scene .desk-plate',sample='.pc-view .desk-plate';
  const models=new Set([await pixels(plate)]);
  await button(shop,'Boutique');
  await button(shop,'Bureau');
  await tap(shop,'.shop-pc');
  await tap(shop,'[data-tier="6"]');
  assert.ok(await shop.locator('.sheet .primary').isDisabled());
  for(let tier=2;tier<=6;tier++){
    await tap(shop,'[data-tier="'+tier+'"]');
    const preview=await pixels(sample);
    models.add(preview);
    assert.ok(await shop.locator('.sheet').evaluate(x=>x.scrollWidth<=x.clientWidth+1));
    assert.equal(await shop.locator(plate).getAttribute('data-pc'),String(tier-1));
    await tap(shop,'.sheet .primary');
    await shop.locator(plate+'[data-pc="'+tier+'"]').waitFor({state:'attached'});
    assert.equal(await pixels(plate),preview);
  }
  assert.equal(models.size,6);
  await button(shop,'Fermer');
  await shop.reload();
  await shop.locator(plate+'[data-pc="6"]').waitFor();
  // The space to the right of the one monitor is transparent down to the desk.
  assert.equal(await shop.locator(plate).evaluate(c=>c.getContext('2d')
    .getImageData(580,120,75,206).data.some(v=>v!==0)),false);
  assert.equal(await shop.locator('.scene .work-plane svg.city').count(),1);
  const built=await read();
  assert.equal(built.campaigns.london.pc,6);
  assert.equal(built.campaigns.london.bank,17100);
  assert.equal(built.campaigns.london.points,65);
  assert.deepEqual(built.campaigns.cyber,equipped.campaigns.cyber);
  assert.deepEqual(built.solo,equipped.solo);
  await button(shop,'Choisir un contrat');
  await tap(shop,'.sheet .primary');
  await shop.locator('.stock').first().tap();
  await shop.locator('.ma-curve').waitFor();
  await tap(shop,'.conditional summary');
  assert.equal(await shop.locator('.conditional>div button').count(),5);
  await button(shop,'Fermer');
  await button(shop,'Partie rapide');
  await shop.locator('.stock').first().tap();
  assert.equal(await shop.locator('.ma-curve,.conditional,.desk-plate').count(),0);
  await shop.close();
  console.log('320px · six PC models, single display, upgrades, trade tools and persistence OK');
  console.log('320px · preview pixels match purchase, Solo and expanded scene isolated on reload');
  const checks=[];
  try{
  const guide=await phone('fr-FR',360);
  await guide.emulateMedia({reducedMotion:'no-preference'});
  const tour=async selectors=>{
    let step=0;
    for(const selector of selectors){
      await guide.locator('.tour-note b').filter({hasText:'· '+(++step)+'/'+selectors.length}).waitFor({timeout:4500}).catch(async e=>{
        console.error('Step',step,await guide.locator('.sheet h2,.tour-note').allTextContents(),errors);throw e
      });
      const current=await guide.locator('[aria-describedby="mia-hint"]').getAttribute('data-step');
      assert.equal(current,selector.split(' ')[0]);
      const [id,child]=selector.split(' ');
      await guide.locator('[data-step="'+id+'"]'+(child?' '+child:'')).first().tap();
    }
    await guide.locator('.tour-note').waitFor({state:'detached'});
  };
  await tap(guide,'.day');
  await tour(['monitor','news','quote','side button','place','positions','market','journal','company','close','market','cards','close','closeDay']);
  await guide.locator('[data-film="night"]').waitFor();
  await guide.waitForFunction(()=>{
    const c=document.querySelector('.film-world canvas');
    return c&&c.getContext('2d').getImageData(200,400,1,1).data[3]>0;
  });
  assert.equal((await saved(guide)).market.day,2);
  await tap(guide,'.skip-film');
  await tap(guide,'.sheet .primary');
  await button(guide,'Carrière');
  await tap(guide,'.estate-tip');
  await tour(['monitor','lift','close','shop','props','preview [data-item="droid"]','close','contract']);
  await button(guide,'Fermer');
  await guide.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('marketbattle-v1'));
    s.campaigns.london.rep=800;
    localStorage.setItem('marketbattle-v1',JSON.stringify(s));
  });
  await guide.reload();
  await tap(guide,'[data-step="lift"]');
  await guide.locator('.lift button:enabled').first().tap();
  await guide.locator('.indicator b').filter({hasText:'5'}).waitFor();
  await guide.locator('.cinema').waitFor({state:'detached'});
  await tap(guide,'[data-step="lift"]');
  await guide.locator('.lift button:enabled').last().tap();
  await guide.locator('[data-film="lift"]').waitFor();
  await tap(guide,'.skip-film');
  await guide.locator('.floor-sign').filter({hasText:'RDC'}).waitFor();
  await guide.close();
  console.log('360px · real tutorial actions, night, elevator up and down OK');

  }catch(e){checks.push(e);console.error(e)}
  try{
  // Separate browser contexts and a disposable SQLite database only.
  const firstPhone=await phone('fr-FR',360);
  const secondPhone=await phone('en-GB',390);
  const name='tester_'+Math.random().toString(36).slice(2);
  const password=crypto.randomUUID();
  async function enter(p,create){
    await tap(p,'.profile');
    await tap(p,'button.cloud-link');
    if(create)await button(p,'Créer un compte');
    await p.locator('.sign-in input[name=username]').fill(name);
    await p.locator('.sign-in input[name=password]').fill(password);
    await tap(p,'.sign-in .primary');
    await p.locator('.sync-led.saved').waitFor();
  }
  await firstPhone.locator('.stock').first().tap();
  await tap(firstPhone,'.sheet .primary');
  await enter(firstPhone,true);
  await button(firstPhone,'Carrière');
  await button(firstPhone,'Boutique');
  await button(firstPhone,'Bureau');
  await tap(firstPhone,'.sheet .primary');
  await button(firstPhone,'Fermer');
  await firstPhone.locator('.scene .actors[data-prop="coffee"]').waitFor();
  await firstPhone.locator('.sync-led.saved').waitFor();
  await firstPhone.reload();
  await firstPhone.locator('.sync-led.saved').waitFor();
  await firstPhone.locator('.scene .actors[data-prop="coffee"]').waitFor();
  await enter(secondPhone,false);
  await secondPhone.locator('.scene .actors[data-prop="coffee"]').waitFor();
  await button(secondPhone,'Quick play');
  await secondPhone.locator('.scene .actors[data-prop="bare"]').waitFor();
  assert.equal(await secondPhone.locator('.tabs .number').innerText(),'1');
  await secondPhone.locator('.sync-led.saved').waitFor();
  await tap(secondPhone,'.profile');
  await tap(secondPhone,'button.cloud-link');
  await button(secondPhone,'Sign out');
  await secondPhone.locator('.sync-led').waitFor({state:'detached'});
  await button(secondPhone,'Career');
  await secondPhone.locator('.scene .actors[data-prop="bare"]').waitFor();
  await firstPhone.reload();
  await firstPhone.locator('.sync-led.saved').waitFor();
  await button(firstPhone,'Carrière');
  await firstPhone.locator('.scene .actors[data-prop="coffee"]').waitFor();
  await firstPhone.close();await secondPhone.close();
  console.log('390px · sign up, autosave, reload, second phone login, separate guest and logout OK');
  }catch(e){checks.push(e);console.error(e)}
  if(checks.length)throw checks[0];
  const trial=await phone('fr-FR',320);
  await button(trial,'Partie rapide');
  await button(trial,'Avancé');
  await tap(trial,'.sheet .primary');
  await trial.locator('.sheet').waitFor({state:'detached'});
  assert.equal((await saved(trial)).market.difficulty,'advanced');
  await button(trial,'News');
  assert.equal(await trial.locator('.wire-line').count(),5);
  assert.ok(await trial.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await trial.locator('.wire-line').first().tap();
  await trial.locator('.drivers').waitFor();
  await tap(trial,'.sheet .primary');
  await tap(trial,'.strategy summary');
  await button(trial,'Vente à découvert');
  await tap(trial,'.strategy .secondary');
  await trial.locator('.sheet').waitFor({state:'detached'});
  assert.equal((await saved(trial)).players[0].plan.kind,'short');
  await tap(trial,'.next');
  await trial.locator('.closing-news').waitFor();
  await button(trial,'Ouvrir le jour 2');
  await button(trial,'News');
  await trial.locator('.wire-line').first().tap();
  await trial.locator('.wire-history').waitFor();
  await button(trial,'Fermer');
  await button(trial,'Carrière');
  await button(trial,'Boutique');
  await button(trial,'Stock');
  await tap(trial,'.sheet .primary');
  await button(trial,'Fermer');
  await button(trial,'Choisir un contrat');
  await tap(trial,'.sheet .primary');
  await tap(trial,'.pocket');
  await tap(trial,'[data-use=ticket]');
  await button(trial,'Fermer');
  await trial.locator('.power-meter').filter({hasText:'4/4'}).waitFor();
  await trial.close();
  console.log('320px · mode avancé, News, stratégie, clôture et consommable de carrière OK');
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

  const career=await phone('en-GB',360);
  const data=()=>career.evaluate(()=>JSON.parse(localStorage.getItem('marketbattle-v1')));
  const solo=await saved(career);
  await button(career,'Career');
  await career.locator('.estate').waitFor();
  for(const [index,tower] of ['Horizon Tower','Neon Spire','Sakura Heights'].entries()){
    await career.locator('.theme-choice button').nth(index).tap();
    await career.locator('.estate-title').filter({hasText:tower}).waitFor();
    assert.ok(await career.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await button(career,'Elevator');
    assert.equal(await career.locator('.lift button').count(),6);
    assert.equal(await career.locator('.lift button:disabled').count(),5);
    await button(career,'Close');
  }
  await button(career,'Shop');
  await tap(career,'.sheet .primary');
  await button(career,'Close');
  assert.equal((await data()).campaigns.sakura.bank,3700);
  await button(career,'Choose a contract');
  await tap(career,'.sheet .primary');
  await tap(career,'.career-score .score-gap');
  await button(career,'Activate now');
  await career.locator('.stock').first().tap();
  await tap(career,'.sheet .primary');
  await tap(career,'.next');
  await career.locator('.select-list button').first().tap();
  await button(career,'Start day 2');
  await career.locator('.panic').waitFor();
  const active=(await data()).campaigns.sakura.trip;
  assert.equal(active.picks.length,1);
  assert.equal(active.skillDay,1);
  await button(career,'Career');
  await career.locator('.theme-choice button').nth(1).tap();
  await button(career,'Choose a contract');
  await tap(career,'.sheet .primary');
  await tap(career,'.career-score .score-gap');
  await button(career,'Activate now');
  await career.locator('.power-meter').filter({hasText:'6/6'}).waitFor();
  await career.reload();
  await career.locator('.career-score').waitFor();
  await button(career,'Career');
  await career.locator('.theme-choice button').nth(2).tap();
  await tap(career,'.brief .primary');
  await career.locator('.career-score').waitFor();
  const current=await data();
  assert.deepEqual(current.campaigns.sakura.trip,active);
  assert.equal(current.campaigns.london.trip,null);
  assert.equal(current.campaigns.cyber.bank,4000);
  assert.deepEqual(current.solo,solo);
  await career.close();
  console.log('360px · 3 campaigns, 18 floors, shop, ability, draft and independent resume OK');

  const b=await phone('en-GB',390);
  await language(b,'en');
  await checkControls(b);
  await button(b,'Duel');
  await button(b,'Advanced');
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
  assert.equal(first.view.market.difficulty,'advanced');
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
