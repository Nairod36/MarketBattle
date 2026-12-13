import {mix, type TraderPose} from './ambience.ts';

// Dorsal view. Coordinates in desk pixels, relative to each wrist.
// Index, middle, ring, little finger. The keyboard recedes towards the right.
type Digit = [knuckleX:number, knuckleY:number, tipX:number, tipY:number];
const leftKeys:Digit[] = [
  [41,-24,58,-43], [25,-26,39,-48], [10,-24,18,-44], [-3,-17,0,-32],
];
const rightKeys:Digit[] = [
  [14,-24,26,-46], [32,-27,48,-51], [49,-23,68,-44], [60,-12,82,-29],
];
const rightMouse:Digit[] = [
  [14,-20,25,-44], [36,-21,56,-45], [51,-13,70,-28], [55,-3,74,-12],
];

// Alternate hands, with more work for the index and middle fingers.
const pattern=[0,1,2,0,1,3,0,2,1,0,3,1];
export function handPose(p:TraderPose,left:boolean){
  const wristX=left?p.leftX:p.wristX,wristY=left?p.leftY:p.wristY;
  const reach=left?0:p.reach;
  const beat=p.time*10.5,step=Math.round(beat);
  const active=(step%2===1)===left?pattern[step%pattern.length]:-1;
  const pressure=p.typing*Math.cos((beat-step)*Math.PI)**2;
  const fingers=(left?leftKeys:rightKeys).map(([x,y,u,v],i)=>{
    const [mx,my,mu,mv]=rightMouse[i];
    const press=i===active?pressure:0;
    const click=!left && i===0?p.click:0;
    return {
      x:mix(x,mx,reach), y:mix(y,my,reach)+press*3,
      tipX:mix(u,mu,reach)-press*2,
      tipY:mix(v,mv,reach)+press*10+click*6,
      press,
    };
  });
  const thumb=left?{x:38,y:0,tipX:60,tipY:-11}
    :{x:2,y:-4,tipX:mix(-7,-4,reach),tipY:mix(-22,-24,reach)};
  return {wristX,wristY,thumb,fingers,left};
}
export type HandPose=ReturnType<typeof handPose>;
