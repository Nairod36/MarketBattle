import {bedtimePose,bone,ease,type Leg} from './bedtime.ts';
import {suits} from './paintDesk.ts';
import {brush,lighting,blossom,type Ctx,type Brush} from './materials.ts';
import type {SceneLook} from './outfit.ts';
import type {Theme} from './career.ts';

export type Night={kind:'night';day:number;wear:SceneLook['wear'];theme?:Theme;level:number};
const {PI,sin}=Math;

// Work in each segment's own frame to keep seams and hems attached as the
// knees bend. The shoe pitches around the ankle behind the trouser cuff.
function trouser({c,path,line}:Brush,leg:Leg,near:boolean,edge:string,rim:string){
  const {hip,knee,ankle,angle,dir}=leg;
  const [base,shade,light,shoe,top]=near
    ?['#3b355a','#282340','#5b5276','#b7a5bc','#efd6c6']
    :['#292541','#191831','#41395c','#82748f','#b7a2ac'];
  c.save();c.translate(ankle.x,ankle.y);c.rotate(angle);
  // As the foot turns away, the toe is foreshortened behind the heel.
  if(dir<0)c.scale(-1,1);
  const toe=17+21*Math.abs(dir);
  path('M-15 -11L12 -12Q14 -1 '+(toe-6)+' 2Q'+(toe+2)+' 5 '+toe+' 15Q'+(toe-2)+' 17 '+(toe-6)+' 17H-14Q-19 10 -15 -11Z',shoe,edge,4);
  path('M-15 6L6 8L'+toe+' 7V14H-15Z',near?'#6c5777':'#4e405d');
  line('M-14 8Q1 10 '+(toe-1)+' 8',top,3);
  line('M8 -5L'+(toe-7)+' 3',top,3);
  c.restore();

  const thigh=Math.hypot(knee.x-hip.x,knee.y-hip.y);
  const shin=Math.hypot(ankle.x-knee.x,ankle.y-knee.y);
  const a=Math.atan2(hip.x-knee.x,knee.y-hip.y);
  const b=Math.atan2(knee.x-ankle.x,ankle.y-knee.y);
  // Round joins behind the tailored silhouette keep the knee closed even
  // when the two segments fold against each other on the edge of the bed.
  const legPath='M'+hip.x+' '+hip.y+'L'+knee.x+' '+knee.y+'L'+(ankle.x*.74+knee.x*.26)+' '+(ankle.y*.74+knee.y*.26);
  line(legPath,edge,44);
  c.save();c.translate(hip.x,hip.y);c.rotate(a);
  c.scale(1,thigh/bone);
  path('M-24 -10Q-28 17 -21 52L-19 80H19L22 53L26 -9Z',base,edge,5);
  path('M-21 -8H22L17 21L-10 33L-3 33L-18 71L-21 38Z',shade);
  line('M21 19L17 55',near?light:base,3);
  c.restore();
  c.save();c.translate(knee.x,knee.y);c.rotate(b);c.scale(1,shin/bone);
  path('M-19 0Q-19 -17 0 -19Q19 -17 19 0L21 22L16 61L18 72Q5 77 -17 72L-15 62Z',base);
  path('M-19 1L5 -2L-4 11L-13 16L-11 53L-1 59L-15 62Z',shade);
  line('M-17 -6L-4 -10L9 -9L3 -4M12 23L10 49',light,3);
  path('M-17 63Q-5 67 16 63L17 73Q5 78 -17 74Z',shade,edge,3);
  line('M-12 65L5 68L14 65',light,2);
  if(near)line('M18 8L19 19L16 34',rim+'80',2);
  c.restore();
}

// The background is a crop of the actual room. At night the camera follows
// the avatar to the sleeping corner. The trader atlas supplies the profile.
export function night(c:Ctx,sheet:CanvasImageSource,t:number,shot:Night){
  const pen=brush(c),{box,oval,line,path,ramp}=pen;
  const theme=shot.theme??'cyber',p=lighting(theme,shot.level);
  const {line:edge,wood,metal,rim}=p;
  const [cloth,shade,light,trim]=suits[shot.wear]??suits.basic;
  const [linen,fold,shadow,piping]={
    cyber:['#6552a5','#3a3369','#241f48','#ee91ce'],
    sakura:['#b45777','#763555','#451c3b','#ffd0b6'],
    london:['#376365','#24404e','#172638','#e9bf76']
  }[theme];
  const pose=bedtimePose(t);
  const {x,y,lean,tuck,turn,facing,swing,tilt,sit}=pose;
  const breath=3*tuck*sin(t*19),dark=ease(t,.77,.91);
  c.clearRect(0,0,960,540);
  box(0,0,960,540,ramp(0,0,0,500,'#19122d3d','#11132b80','#141326e6'));
  box(0,362,960,178,ramp(0,362,0,540,wood[0],edge,'#100f22'));
  for(let i=-8;i<10;i++)line('M'+(480+i*92)+' 362l'+(i*43)+' 178',edge,3);
  box(0,359,960,4,wood[2]);box(0,364,960,7,edge);
  // Reading light and woodwork. The light switches off as the quilt settles.
  const halo=c.createRadialGradient(76,247,10,76,247,266);
  halo.addColorStop(0,'#ffbc628a');halo.addColorStop(1,'#ff753200');
  c.globalAlpha=1-dark;box(0,0,360,500,halo);c.globalAlpha=1;
  oval(390,487,422,41,'#070812ae');
  box(0,371,163,91,wood[1]);box(0,377,147,70,wood[0]);
  box(0,361,160,12,wood[2]);box(0,361,158,3,metal[2]);
  for(let i=0;i<2;i++){
    box(0,383+i*31,128,28,wood[1]);oval(57,396+i*31,7,5,metal[1],edge,2);
  }
  oval(66,355,39,7,metal[0],edge);box(60,245,11,110,metal[1]);box(62,249,3,102,metal[2]);
  path('M28 214Q68 207 105 214L121 294Q68 301 11 294Z',metal[0],edge);
  c.globalAlpha=1-dark;
  path('M30 216Q68 211 102 216L117 292Q68 298 14 292Z',ramp(13,0,122,0,'#d77b4d','#fff5ae','#ffbc61'));
  c.globalAlpha=1;
  line('M25 218Q66 213 106 218M14 287Q66 292 116 287M37 218L30 289M96 218L104 289',wood[0]+'a6',3);
  const timber=ramp(0,253,0,487,wood[2],wood[1],wood[0]);
  path('M133 483V270Q133 252 154 250H177V460H735V491H699V474H177V486Z',timber,edge,6);
  line('M137 365V271Q137 258 157 255H174',metal[1]);
  // Compressed pillow under the head.
  path('M162 423Q142 376 192 370H697Q730 370 735 410L740 457H162Z',ramp(0,368,0,459,'#fbdaa9','#ac8092','#805e79'),edge);
  line('M165 430H711M180 441L235 439',shadow,3);
  c.save();c.translate(0,lean*11);
  path('M174 394Q142 338 166 324Q216 321 270 351Q306 364 325 398Q313 418 271 410L183 401Z','#c298a4',edge);
  path('M170 330Q192 320 272 357L299 377L263 369L281 379Q241 374 212 357L229 372Q197 365 177 380Z','#ffe1bb');
  line('M172 334Q159 360 181 397L256 405','#835e84',3);c.restore();
  if(t<=.55)quilt();
  const turned=turn>.5;
  const [far,near]=turned?[pose.left,pose.right]:[pose.right,pose.left];
  for(const leg of [far,near]){
    const contact=1-ease(leg.floor-leg.ankle.y,17,55);
    c.globalAlpha=contact;
    oval(leg.ankle.x+leg.dir*10,leg.floor,30+10*contact,5,'#080618c4');
    c.globalAlpha=1;
  }
  function arm(back:boolean){
    const shoulder=sin(PI*turn);
    c.save();c.translate(back?8+30*shoulder:-4-35*shoulder,-88+breath);
    c.rotate(back?-swing-.12*shoulder:swing+.12*shoulder-.42*sit-.30*lean+.94*tuck);
    const hand=(back?13:16)*facing;
    path('M-22 7Q-20 -23 5 -26Q28 -22 26 19L23 46L'+(hand+17)+' 88L'+(hand-22)+' 99L-20 58Z',back?shade:cloth,edge,5);
    line('M-16 5Q-14 -15 4 -18L14 -12M-15 50L6 42L-6 56',back?cloth:light,5);
    c.translate(hand,97);
    path('M-15 -5L-14 14Q-10 30 4 24L12 17L14 3L19 7Q25 4 15 -10Z','#f3a47e',edge,4);
    path('M-25 -12L16 -22L19 -6L-22 3Z',shade,edge,3);
    line('M-19 -9L12 -16',trim,3);c.restore();
  }
  c.save();c.translate(x,y);c.rotate(tilt);
  arm(true);c.restore();
  trouser(pen,far,false,edge,rim);
  trouser(pen,near,true,edge,rim);
  c.save();c.translate(x,y);c.rotate(tilt);
  path('M-44 -8L-38 -82Q-34 -125 4 -126Q42 -121 47 -79L53 6Q-5 24 -46 10Z',cloth,edge,6);
  path('M-42 -63L22 -57L6 -46L44 -50L24 -26L-6 -20L34 -12L-34 -3Z',shade);
  line('M39 -81L46 -24M-36 6Q9 13 49 2',light,6);
  line('M-40 -81Q-25 -111 5 -112L26 -104',trim,4);
  c.save();c.translate(0,-111+breath);c.rotate(.075-.11*sin(PI*sit)+lean*.135);
  if(t<.423)c.scale(-1,1);
  const cell=Number((sheet as HTMLImageElement).width)/2;
  const glance=Math.abs(t-.423);
  const frame=glance<.028?0:glance<.044?1:glance<.062?2:3;
  if(glance<.014){
    // A centred back view connects the left and right three-quarter poses.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      c.drawImage(sheet,cell/2,0,cell/2,cell,-.5,-147,92.5,185);c.restore();
    }
    path('M-21 -102Q-12 -115 6 -114L21 -109L9 -101L16 -87L7 -91L-11 -75L-6 -95Z','#15112a');
    path('M-15 -100L-6 -111L9 -110L2 -106L6 -100L-6 -90L-3 -102Z','#312352');
  }else{
    c.drawImage(sheet,(frame%2)*cell,Math.floor(frame/2)*cell,cell,cell,-92,-147,185,185);
  }
  if(t>.754){
    // Replace the open eye on the profile cell with a resting eyelid.
    path('M28 -30L41 -23L36 -14L29 -16Z','#f8a283');
    line('M29 -23Q32 -18 38 -19',edge,2.6);
  }
  c.restore();
  c.save();c.translate(-9*facing+9,0);
  path('M-45 -126Q-29 -107 24 -108L40 -100Q-12 -74 -51 -95L-65 -115Z',light,edge,5);
  line('M-58 -114Q-35 -88 24 -102',shade,6);
  c.restore();arm(false);c.restore();
  // The duvet slides from the foot of the bed, with a turned-back hem.
  if(t>.55)quilt();
  function quilt(){
  const left=633-303*tuck,top=352-33*tuck+breath;
  c.save();c.translate(left,top);
  const width=744-left;
  c.beginPath();c.rect(-3,-30,width+5,215);c.clip();
  c.scale(1,(478-top)/156);
  path('M7 12Q52 -12 144 1Q187 11 232 8Q272 -4 369 14Q420 23 413 77L408 145Q359 159 287 146Q232 158 133 147L16 151Z',ramp(0,0,0,151,linen,fold,shadow),edge,6);
  path('M32 18Q84 -4 182 13L108 19L170 29L86 36L50 73L67 27M198 28Q313 5 388 26L355 35L281 29L307 44Z',linen);
  path('M106 133L135 47L141 113L160 76L149 134M270 131L278 50L309 123L294 106L302 132M354 132L394 52L384 131Z',shadow);
  line('M34 137Q92 129 164 139T287 137Q352 145 407 133',piping,3);
  for(let j=0;j<5;j++){
    const a=94+j*63;
    if(theme==='sakura')blossom(pen,a,87+j%2*14,13,piping,metal[1]);
    else if(theme==='london')line('M'+a+' 35v97m7 0V35',linen,3);
    else line('M'+a+' 77l12 6 -12 6 -12 -6Z',piping,3);
  }
  if(tuck<1){
    line('M'+width+' 19v126',edge,7);
    line('M'+(width-5)+' 22v115',fold,5);
  }
  path('M8 3Q32 -11 66 1L56 61L65 150L18 157L3 73Z',ramp(0,0,64,0,fold,piping,linen),edge);
  line('M14 8L11 66L24 148',piping);c.restore();
  }
  box(0,0,960,540,ramp(0,0,0,540,'#22174715','#1511390b','#100d2f80'));
  c.globalAlpha=dark;
  box(0,0,960,540,ramp(320,0,450,460,'#1110376b','#17224c59','#101028a6'));
  // Three ascending wisps echo the handheld game's pixel alphabet.
  for(let j=0;j<3;j++){
    const n=(t-.81)*4.25-j*.2;
    if(n<=0)continue;
    c.save();c.globalAlpha=dark*Math.min(n*7,1);c.translate(273+60*n,245-111*n);
    c.scale(.6+n,.6+n);line('M-8 -8H9L-8 9H9','#e6e4ff',4);c.restore();
  }
  c.globalAlpha=1;
}
