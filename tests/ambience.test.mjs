import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DeskLife,catPose,pose} from '../game/ambience.ts';

const run=(life,seconds,visit)=>{
  for(let i=0;i<Math.round(seconds*60);i++){
    life.tick(1/60);
    visit(pose(life),catPose(life),life.action);
  }
};

test('Le trader alterne les gestes et revient à son écran sans saut du poignet',()=>{
  for(const r of [0,.23,.72,.999]){
    const life=new DeskLife(()=>r);
    const actions=new Set(),heads=new Set();
    let typing=false,click=false,reading=false,previous=pose(life);
    run(life,14,(p,cat,action)=>{
      actions.add(action);heads.add(p.head);
      if(p.tap>.8)typing=true;
      if(p.click>.6){
        assert.ok(Math.abs(p.wristX+40-p.mouseX)<1);
        assert.ok(Math.abs(p.cursorX-763-p.dx*9)<.001);
        click=true;
      }
      if(p.head===3 && p.flip>.45 && p.flip<.55)reading=true;
      assert.ok(Math.abs(p.wristX-previous.wristX)<18);
      assert.ok(Math.abs(p.head-previous.head)<=1);
      previous=p;
    });
    assert.deepEqual([...actions],['watch','type','mouse','notes']);
    assert.deepEqual([...heads],[0,1,2,3]);
    assert.ok(typing && click && reading);
  }
});

test('Le chat s’étire, marche, saute hors champ puis se repose à la même place',()=>{
  const life=new DeskLife(()=>.5),origin=catPose(life);
  let phases=new Set(),airborne=false,away=0;
  run(life,23,(_,cat)=>{
    phases.add(life.catPhase);
    if(cat.flight>.9 && cat.y<740)airborne=true;
    if(!cat.visible){away++;assert.equal(cat.pettable,false);}
  });
  assert.deepEqual([...phases],['sit','stretch','walk-out','jump-out','away','jump-in','walk-in','settle']);
  assert.ok(airborne && away>=60*4);
  const returned=catPose(life);
  assert.ok(returned.visible && returned.pettable);
  assert.equal(returned.x,origin.x);
  assert.equal(returned.y,origin.y);
});

test('Une caresse retarde le départ, sans rappeler un chat déjà parti',()=>{
  const life=new DeskLife(()=>0);
  life.tick(8.45);
  life.pet();life.tick(.7);
  assert.ok(catPose(life).happy && catPose(life).pettable);
  life.tick(4);
  assert.equal(life.catPhase,'away');
  life.pet();
  assert.ok(!catPose(life).visible && !catPose(life).happy);
});

test('Les sollicitations du joueur respectent le geste en cours et la pause',()=>{
  const life=new DeskLife(()=>.5);
  life.cue('notes');life.tick(.85);
  assert.equal(pose(life).head,3);
  life.cue('mouse');life.tick(1.5);
  assert.ok(pose(life).grip>.8);
  life.cue('type');life.tick(1.4);
  assert.equal(life.action,'type');
  const still=pose(life);
  for(const invalid of [0,-1,Infinity,NaN])life.tick(invalid);
  assert.deepEqual(pose(life),still);
});

test('Le rythme des gestes ne dépend pas de la fréquence de rafraîchissement',()=>{
  const a=new DeskLife(()=>.373),b=new DeskLife(()=>.373);
  a.tick(117.24);
  for(let i=0;i<11724;i++)b.tick(.01);
  assert.equal(a.action,b.action);assert.equal(a.catPhase,b.catPhase);
  assert.ok(Math.abs(pose(a).wristX-pose(b).wristX)<.0001);
  assert.ok(Math.abs(catPose(a).x-catPose(b).x)<.0001);
});
