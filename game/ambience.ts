// Times are in seconds of visible play. The clock belongs to the game, not a
// particular camera (the compact view and expanded view share it).
export type Activity = 'watch'|'type'|'mouse'|'notes'|'cheer'|'slump'|'listen';
export type CatPhase = 'sit'|'stretch'|'walk-out'|'jump-out'|'away'|'jump-in'|'walk-in'|'settle';

const clamp=(n:number)=>Math.min(1,Math.max(0,n));
export function ease(n:number){const v=clamp(n);return v*v*(3-2*v);}
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const wave=(t:number)=>Math.sin(2*Math.PI*t);
function pulse(t:number,duration:number,inTime:number,outTime=inTime){
  return ease(t/inTime)*ease((duration-t)/outTime);
}

export class DeskLife {
  time=0;
  action:Activity='watch';
  elapsed=0;
  duration=.58;
  pending:Activity|null=null;
  private queue:Activity[]=['type','mouse','notes'];
  private previous:Activity='watch';
  catPhase:CatPhase='sit';
  catTime=0;
  catDuration=0;
  petted=-20;
  private random:()=>number;

  constructor(random=Math.random){
    this.random=random;
    this.catDuration=8.5+this.random()*2;
  }

  cue(action:Activity){
    this.pending=action;
    // Finish an ongoing gesture without teleporting the hand.
    const end={watch:.12,type:.2,mouse:.5,notes:.54,cheer:.3,slump:.45,listen:.42}[this.action];
    if((this.action!==action && this.elapsed>=end) || this.action==='watch'){
      this.duration=Math.min(this.duration,this.elapsed+end);
    }
  }
  pet(){
    if(this.catPhase!=='sit')return;
    this.petted=this.time;
    this.catDuration=Math.max(this.catDuration+.85,this.catTime+1.55);
  }

  private nextActivity(){
    if(this.action!=='watch'){
      this.previous=this.action;
      this.action='watch';
      this.duration=this.pending ? .12 : (this.queue.length ? .34 : .7)+this.random()*(this.queue.length ? .32 : 1.9);
      return;
    }
    if(this.pending){
      this.action=this.pending;
      this.pending=null;
    }else{
      if(!this.queue.length){
        const next:Activity[]=['type','mouse','type','notes'];
        for(let i=next.length-1;i>0;i--){
          const j=Math.floor(this.random()*(i+1));
          [next[i],next[j]]=[next[j],next[i]];
        }
        if(next[0]===this.previous)next.push(next.shift()!);
        this.queue=next;
      }
      this.action=this.queue.shift()!;
    }
    this.duration=({type:1.65,mouse:2.25,notes:2.58,watch:1,cheer:1.32,slump:1.62,listen:1.55})[this.action]+this.random()*.84;
  }

  private nextCat(){
    const cycle:Record<CatPhase,[CatPhase,number]>={
      'sit':['stretch',.8], 'stretch':['walk-out',.91], 'walk-out':['jump-out',.84],
      'jump-out':['away',4.5], 'away':['jump-in',.86], 'jump-in':['walk-in',1.1],
      'walk-in':['settle',.62], 'settle':['sit',12],
    };
    [this.catPhase,this.catDuration]=cycle[this.catPhase];
    if(this.catPhase==='sit')this.catDuration+=this.random()*10;
    if(this.catPhase==='away')this.catDuration+=this.random()*2.5;
  }

  tick(seconds:number){
    if(!Number.isFinite(seconds)||seconds<=0)return;
    this.time+=seconds;
    this.elapsed+=seconds;
    this.catTime+=seconds;
    while(this.elapsed>=this.duration){
      this.elapsed-=this.duration;
      this.nextActivity();
    }
    while(this.catTime>=this.catDuration){
      this.catTime-=this.catDuration;
      this.nextCat();
    }
  }
}

export function pose(life:DeskLife){
  const {action,elapsed:t,duration:d,time}=life;
  const typing=action==='type'?pulse(t,d,.19):0;
  const reach=action==='mouse'?pulse(t,d,.48):0;
  const grip=action==='mouse'?ease((t-.44)/.18)*ease((d-t-.43)/.17):0;
  const note=action==='notes'?pulse(t,d,.64,.5):0;
  const joy=action==='cheer'?pulse(t,d,.32,.33):0;
  const tired=action==='slump'?pulse(t,d,.56,.45):0;
  const listen=action==='listen'?pulse(t,d,.5,.42):0;
  const looking=action==='notes'?pulse(t,d,.48,.47):reach*.24+listen;
  const nod=joy*(-19+9*wave(t*2.4))+tired*31+listen*6*wave(t*1.9);
  const flip=action==='notes'?clamp((t-1.02)/.8):0;
  const click=grip*Math.max(0,1-Math.abs(t-.95)*12,1-Math.abs(t-1.79)*12);
  const dx=grip*(12*wave((t-.5)*.69)+5*wave(t*1.26));
  const dy=grip*(7*wave(t*.9)+3*wave(t*1.41));
  const breathing=wave(time*.29);
  const tap=typing*Math.max(0,wave(t*5.25));
  return {
    time,typing,tap,reach,grip,note,flip,click,dx,dy,breathing,joy,tired,nod,listen,
    head:Math.round(looking*3),
    lean:reach*24+note*32+breathing*2+listen*22-joy*21+tired*36,
    turn:looking,
    cursorX:763+dx*9,cursorY:478+dy*4,
    wristX:mix(731+typing*(17*wave(t*1.24)+4*wave(t*3)),883+dx,reach)-note*12,
    wristY:mix(790+typing*(5*wave(t*2)+tap*3-5),800+dy,reach)-Math.sin(reach*Math.PI)*34,
    leftX:609+typing*(8*wave(t*1.72)+3*wave(t*.87)),
    leftY:787+typing*(4*wave(t*1.85)-2),
    mouseX:923+dx,mouseY:774+dy,
  };
}
export type TraderPose=ReturnType<typeof pose>;

export function catPose(life:DeskLife){
  const {catPhase:phase,catTime:t,catDuration:d,time}=life;
  const u=clamp(t/d);
  const petAge=time-life.petted;
  let x=1219,y=819,stand=0,bend=0,walk=0,step=0,flight=0,stretch=0;
  let side=1; // positive means facing towards the right edge
  if(phase==='stretch'){
    stand=ease(u*1.55);
    stretch=Math.sin(Math.PI*u);
    x+=8*ease(u);
  }else if(phase==='walk-out'||phase==='walk-in'){
    const leaving=phase==='walk-out';
    side=leaving?1:-1;
    x=leaving?mix(1227,1309,u):mix(1309,1219,u);
    stand=1;walk=pulse(u,1,.13);step=u*1.42;
    y-=walk*4*Math.abs(wave(step));
    bend=leaving?ease((u-.8)/.2):1-ease(u/.2);
  }else if(phase==='jump-out'||phase==='jump-in'){
    const leaving=phase==='jump-out',v=leaving?u:1-u;
    side=leaving?1:-1;
    x=1309+510*v;
    // A ballistic arc with a lower landing, just outside the camera.
    y=819+260*v-4*225*v*(1-v);
    bend=1-ease(v/.16);
    flight=ease(v/.2);stand=1;
  }else if(phase==='settle'){
    side=-1;stand=1-ease(u);bend=.32*Math.sin(u*Math.PI);
  }
  return {x,y,stand,bend,walk,step,flight,stretch,side,time,
    visible:phase!=='away',petAge,pettable:phase==='sit',
    happy:petAge<1.45,blink:time%3.75<.145};
}
export type CatPose=ReturnType<typeof catPose>;
