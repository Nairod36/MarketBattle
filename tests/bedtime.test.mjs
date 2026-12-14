import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bedtimePose,bone,nightMs} from '../game/bedtime.ts';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
function sole({ankle,angle,dir},tip){
  const offset=tip?17+21*Math.abs(dir):16;
  const x=(tip?1:-1)*Math.sign(dir)*offset;
  return {x:ankle.x+x*Math.cos(angle)-17*Math.sin(angle),
          y:ankle.y+x*Math.sin(angle)+17*Math.cos(angle)};
}
function gap(leg){
  return leg.floor-Math.max(sole(leg,true).y,sole(leg,false).y);
}

test('Marche · le talon, puis la semelle, puis la pointe restent ancrés pendant chaque appui',()=>{
  for(let i=0;i<5600;i++){
    const {left,right}=bedtimePose(i/10000);
    close(Math.min(gap(left),gap(right)),0);
  }
  for(let step=0;step<3;step++){
    const foot=phase=>bedtimePose((step+phase)/9)[step%2?'right':'left'];
    const flat=foot(.5);
    for(let n=0;n<=120;n++){
      const leg=foot(n/100);
      const tip=leg.angle<0;
      close(dist(sole(leg,tip),sole(flat,tip)),0);
    }
    assert.ok(gap(foot(1.6))>12);
  }
});

test('Marche · les genoux fléchissent vers l’avant, sans étirement ni saut entre deux images',()=>{
  let previous;
  for(let ms=0;ms<=nightMs;ms++){
    const pose=bedtimePose(ms/nightMs);
    for(const side of ['left','right']){
      const {hip,knee,ankle}=pose[side];
      const femur=dist(hip,knee),shin=dist(knee,ankle);
      assert.ok(femur<=bone+1e-6&&shin<=bone+1e-6);
      if(Math.abs(pose.facing)===1){close(femur,bone);close(shin,bone)}
      const cross=(knee.x-hip.x)*(ankle.y-hip.y)-(knee.y-hip.y)*(ankle.x-hip.x);
      assert.ok(cross*pose.facing>=-1e-6);
      if(previous){
        assert.ok(dist(knee,previous[side].knee)<1);
        assert.ok(dist(ankle,previous[side].ankle)<1);
      }
    }
    previous=pose;
  }
});

test('Coucher · balancement opposé, pivot en appui, assise puis montée des pieds sur le lit',()=>{
  for(let n=0;n<4;n++){
    const pose=bedtimePose(n/9);
    assert.ok((pose.left.ankle.x-pose.right.ankle.x)*pose.swing>0);
  }
  const planted=bedtimePose(.38).right.ankle;
  for(let i=38;i<=56;i++)close(dist(planted,bedtimePose(i/100).right.ankle),0);
  const seated=bedtimePose(.59),rest=bedtimePose(.8);
  assert.ok(seated.sit===1&&seated.lean<.1&&seated.facing===1);
  assert.ok(rest.lean===1);
  for(const side of ['left','right']){
    assert.ok(seated[side].ankle.y>seated.y+70);
    assert.ok(Math.abs(rest[side].ankle.y-rest.y)<18);
  }
});
