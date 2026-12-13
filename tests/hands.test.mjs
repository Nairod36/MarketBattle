import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DeskLife,pose} from '../game/ambience.ts';
import {handPose} from '../game/hands.ts';

test('Les doigts pointent vers l’écran, pouces vers le centre du clavier',()=>{
  const life=new DeskLife(()=>.375);
  const strokes=new Set();
  for(let frame=0;frame<60*60;frame++){
    life.tick(1/60);
    const p=pose(life);
    const left=handPose(p,true),right=handPose(p,false);
    for(const h of [left,right]){
      const direction=h.left?-1:1;
      let x=h.thumb.tipX;
      for(const [i,f] of h.fingers.entries()){
        assert.ok(f.tipY<f.y && f.y<0);
        assert.ok((f.tipX-x)*direction>0);
        x=f.tipX;
        if(f.press>.8){
          assert.equal(life.action,'type');
          assert.ok(h.wristY+f.tipY>=728 && h.wristY+f.tipY<=790);
          strokes.add((h.left?'L':'R')+i);
        }
      }
    }
    // Allow for each thumb's painted radius, including its outline.
    assert.ok(right.wristX+right.thumb.tipX-left.wristX-left.thumb.tipX>=24);
    assert.ok([...left.fingers,...right.fingers].filter(f=>f.press>.01).length<=1);
  }
  assert.equal(strokes.size,8);
});

test('Sur la souris, seul l’index droit appuie sur le bouton gauche',()=>{
  const life=new DeskLife(()=>.5);
  life.cue('mouse');
  life.tick(.12+.95);
  const p=pose(life);
  assert.ok(p.click>.99);
  const hand=handPose(p,false);
  const [index,middle]=hand.fingers;
  const up=handPose({...p,click:0},false);
  assert.deepEqual(hand.fingers.slice(1),up.fingers.slice(1));
  assert.deepEqual(handPose(p,true),handPose({...p,click:0,reach:0},true));
  assert.ok(index.tipY>up.fingers[0].tipY);
  assert.ok(hand.wristX+hand.thumb.tipX<p.mouseX-30);
  for(const [f,side] of [[index,-1],[middle,1]]){
    const x=(hand.wristX+f.tipX-p.mouseX)*side;
    const y=hand.wristY+f.tipY-p.mouseY;
    assert.ok(x>5 && x<26 && y>=-35 && y<=-6);
  }
});
