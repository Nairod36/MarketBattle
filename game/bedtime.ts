// Art-space choreography for the side view by the bed (960 × 540).
// Time is absolute so a slow device can skip frames without moving a footfall.
export const nightMs=3900;
export function ease(t:number,start:number,end:number){
  const u=Math.min(1,Math.max(0,(t-start)/(end-start)));
  return u*u*(3-2*u);
}
const mix=(a:number,b:number,u:number)=>a+(b-a)*u;
const {sin,cos,PI,hypot,sqrt}=Math;
const startX=858,step=106,sole=17,footLength=38,heel=16;
export const bone=79;
type Point={x:number;y:number};

// The front of the knee is left in profile. During the pivot the bend
// points into the scene and then to the right, without snapping sides.
function knee(hip:Point,ankle:Point,facing:number){
  const dx=ankle.x-hip.x,dy=ankle.y-hip.y,d=hypot(dx,dy);
  const bend=facing*sqrt(Math.max(0,bone*bone-d*d/4))/d;
  return {x:hip.x+dx/2+dy*bend,y:hip.y+dy/2-dx*bend};
}

// A step starts at heel strike. For the first fifth of the next step the
// rear foot is still pushing off, so one foot is always bearing weight.
function stride(s:number,right:boolean){
  const contact=2*Math.floor((s+(right?1:0))/2)-(right?1:0);
  const phase=s-contact;
  const start=startX-step*(contact+.5);
  const last=contact===2;
  const next=last?441:start-2*step;
  const planted=contact>=3;
  const landing=contact===4;
  const x=landing?441:mix(start,next,ease(phase,1.225,2));
  const lift=planted?0:sin(PI*Math.max(0,(phase-1.2)/.8))**2*(last?18:20);
  const rock=.17*(1-ease(phase,0,.17)+ease(phase,1.73,2));
  const push=.56*(ease(phase,.82,1.28)-ease(phase,1.37,1.8));
  const pitch=landing?0:planted?rock:last?rock*(1-ease(phase,1,1.3))-push*.72:rock-push;
  // Rotate on the heel for contact and on the ball for toe-off.
  const pivot=mix(heel,-footLength,ease(phase,.3,.8)-ease(phase,1.52,1.88));
  return {
    x:x+pivot*(1-cos(pitch))+sole*sin(pitch),
    rise:lift+pivot*sin(pitch)-sole*(1-cos(pitch)),
    pitch,
  };
}

export function bedtimePose(t:number){
  const s=t*9;
  const turn=ease(t,.365,.506),facing=-cos(PI*turn);
  const sit=ease(t,.487,.585),lean=ease(t,.564,.772);
  const tuck=ease(t,.68,.855);
  // Brake on the last stride. The trailing foot takes a shorter step.
  const stop=Math.min(1,Math.max(0,(s-3)/1.44));
  const travel=Math.min(s,3)+1.44*stop*(1-stop/2);
  const gait=1-ease(s,3,4);
  const x=mix(startX-step*travel,412,sit);
  const y=mix(336+4*cos(2*PI*(s-.145))*gait,381,sit);
  function leg(right:boolean){
    const side=right?1:-1;
    // Pivot on the right foot. Only the swinging foot steps away from the camera.
    const floor=right?500:508-16*ease(t,.362,.44);
    const hip={x:x+side*18*sin(PI*turn),y:y+floor-504+8*turn};
    const foot=stride(Math.min(s,4),right);
    const swivel=right?ease(t,.389,.503):ease(t,.374,.452);
    const toBed=right?ease(t,.604,.762):ease(t,.575,.728);
    const unweight=ease(t,.56,.615);
    const ankle={
      x:mix(mix(foot.x,487+side*11,unweight),557+side*4,toBed),
      y:floor-sole-foot.rise-13*unweight-89*toBed-13*sin(PI*toBed),
    };
    return {hip,knee:knee(hip,ankle,facing),ankle,floor,
      angle:foot.pitch-1.23*toBed,dir:-cos(PI*swivel)};
  }
  // Positive rotation takes the hand left. The arm opposes the same-side foot.
  const swing=-.46*cos(PI*(s-.045))*gait;
  const tilt=-.08*gait+.19*sin(PI*sit)-1.51*lean;
  return {x,y,turn,facing,sit,lean,tuck,swing,tilt,left:leg(false),right:leg(true)};
}
export type Leg=ReturnType<typeof bedtimePose>['left'];
