import type {SceneLook} from './outfit.ts';
import type {Theme} from './career.ts';
import {brush,blossom,lighting} from './materials.ts';
import {ornament} from './ornaments.ts';
import {handPose, type HandPose} from './hands.ts';
import {mix, type TraderPose, type CatPose} from './ambience.ts';

// The backplate, SVG trading screen and foreground share one camera in art pixels.
// Geometry is rasterized at half resolution to keep a consistent pixel-art edge.
export const W=1672, H=941;
const ink='#100e25',dark='#191530',mid='#302457',light='#523779',rim='#fa789e';
const skin='#ffab86', shade='#c76166',peach='#ffd0a0',mint='#63ffe0';
const cream='#fff2e4',blush='#ebb5bf';
const {sin,cos,PI}=Math;
type Ctx=CanvasRenderingContext2D;
export const suits:Record<string,string[]>={
  basic:['#352955','#1d1835','#644489','#eb8eb0'],
  nox:['#175076','#111e40','#387cad','#78eaff'],
  iris:['#753b86','#311839','#a55bbc','#ff91c0'],
  kyo:['#773925','#241722','#b35c21','#ffbd48'],
  ember:['#942837','#431328','#e55837','#ffce70'],
  lagoon:['#14777b','#153451','#27bdaa','#82ffe1'],
  sakura:['#b04d86','#5a2658','#ff83ba','#ffddca'],
  alpine:['#215946','#142c38','#3f9671','#b5f8d0'],
  comet:['#384a99','#1c183e','#6775d9','#ffe3b2'],
  solar:['#b3742d','#522c25','#efab37','#fff6a5'],
};
const cats:Record<string,string[]>={
  ginger:['#ffc373','#ce632b','#c67046'],
  calico:['#ffe6c2','#433047','#cc805a'],
  mist:['#b6bfda','#525579','#78769d'],
  cloud:['#e5f3ff','#748cb9','#889ccd'],
};
function paint(c:Ctx,colors:Record<string,string>={}){
  c.lineJoin='round';c.lineCap='round';
  function path(d:string,fill:string,stroke='',width=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=colors[fill]??fill;c.fill(p);}
    if(stroke){c.lineWidth=width;c.strokeStyle=colors[stroke]??stroke;c.stroke(p);}
  }
  function line(d:string,color:string,width=4){path(d,'',color,width);}
  function oval(x:number,y:number,a:number,b:number,color:string,outline='',width=4){
    c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);
    c.fillStyle=colors[color]??color;c.fill();
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke();}
  }
  function box(x:number,y:number,w:number,h:number,color:string){c.fillStyle=colors[color]??color;c.fillRect(x,y,w,h);}
  return {c,path,line,oval,box};
}
type Pen=ReturnType<typeof paint>;

function notebook({c,line,path,box}:Pen,p:TraderPose){
  c.save();c.translate(1066,779);
  // Both pages live on the same tilted desk plane.
  c.transform(1,.036,-.18,.60,0,0);
  path('M-88 -70H88V80H-88Z','#251b3a',ink,6);
  path('M-87 -79H88V69H-87Z','#62d5c9',ink,5);
  path('M-80 -73H80V64H-80Z','#ba7e8b',ink,3);
  path('M-80 -76H-13L0 -71L14 -76H80V55H12L0 60L-14 55H-80Z','#ffdfb9','#6e4461',3);
  path('M-79 -75H-11V53H-79Z','#ffebc9');
  for(let i=0;i<6;i++){
    const y=-37+i*15;
    box(-70,y,54,2,'#cd9596');box(12,y,54,2,'#c9999c');
    if(i<3)box(-68,y-6,31+(i%3)*9,4,'#755476');
  }
  box(-69,-61,34,8,'#e16076');box(16,-59,46,8,'#65608c');
  box(-2,-69,4,126,'#c39193');
  for(let y=-64;y<51;y+=19)box(-7,y,14,4,'#764664');
  line('M15 16L26 1L34 7L47 -24L56 -14L68 -36','#2f948f',5);
  path('M27 52h15v30l-8 -8 -7 8Z','#fa6073');
  // The top corner lifts, curls and turns around the binding while he reads.
  if(p.flip>0 && p.flip<1){
    const t=p.flip,edge=80*cos(t*PI),lift=62*sin(t*PI);
    path('M0 -71 Q'+(edge*.5)+' '+(-76-lift)+' '+edge+' '+(-76-lift*.72)+
      ' L'+edge+' '+(55-lift*.48)+' Q'+(edge*.48)+' '+(54-lift)+' 0 60Z',
      t<.5?'#fff4d6':'#ebc4b1','#ae7585',2);
    for(let j=0;j<4;j++){
      const y=-39+17*j;
      line('M0 '+y+' Q'+(edge*.45)+' '+(y-lift)+' '+(edge*.8)+' '+(y-lift*.69),'#c094a7',3);
    }
  }
  line('M-57 38L-25 -21',ink,10);line('M-57 38L-25 -21','#ffab49',6);
  line('M-25 -21L-21 -29','#653644',5);
  c.restore();
  if(p.note>0){
    c.save();c.globalAlpha=p.note;
    for(const [x,y,s] of [[1024,702,9],[1097,685,13],[1134,710,6]]){
      const a=s*(.81+sin(p.time*6+x)*.21);
      line('M'+(x-a)+' '+y+'h'+(a*2)+'M'+x+' '+(y-a*1.5)+'v'+(a*3),'#fff29d',4);
    }
    c.restore();
  }
}
function mouse({c,path,oval,line}:Pen,p:TraderPose){
  path('M893 721H1001L965 821H853Z','#262039',ink);
  line('M859 818H964L996 726','#7762aa',3);
  c.save();c.translate(p.mouseX,p.mouseY);
  c.transform(1.17,0,-.18,1.09,0,0);
  oval(0,6,35,40,'#120e28');
  path('M-31 9Q-34 -35 -12 -38Q13 -47 27 -23Q38 12 22 27Q10 41 -17 34Q-30 30 -31 9','#4f4373',ink,5);
  path('M-27 1L-26 -20Q-25 -36 -4 -37V-4Z',p.click>.35?mint:'#bda6d2');
  path('M1 -37Q25 -37 28 -8L1 -4Z','#937fb9');
  line('M-2 -31V-15',mint,6);
  line('M-22 29Q0 42 21 27',mint,4);
  c.restore();
  if(p.grip>0){
    c.save();c.globalAlpha=p.grip;
    c.translate(p.cursorX,p.cursorY);
    if(p.click>.03){
      c.lineWidth=4;c.strokeStyle=mint;c.beginPath();
      c.arc(0,0,9+24*(1-p.click),0,PI*2);c.stroke();
    }
    path('M0 0L5 40L15 30L24 46L33 40L23 24L37 21Z','#fffaff',ink,4);
    c.restore();
  }
}
function hand({c,path,line,box}:Pen,h:HandPose){
  const {left,wristX,wristY,thumb,fingers}=h;
  c.save();
  c.translate(wristX,wristY);
  // The reflection belongs to the key just beyond the finger that made contact.
  for(const f of fingers){
    if(f.press<.05)continue;
    c.globalAlpha=f.press;
    box(f.tipX-8,Math.max(732-wristY,f.tipY-15),17,10,'#fff9ab');
    c.globalAlpha=1;
  }
  const palm=left?'M-24 9L-10 -18Q5 -38 30 -31L48 -23L52 -6Q43 17 18 21L-9 27Z'
    :'M-21 11L3 -23Q11 -34 32 -32Q51 -32 64 -12L61 0Q50 19 23 23L-4 27Z';
  const base='M'+thumb.x+' '+thumb.y+'L'+thumb.tipX+' '+thumb.tipY;
  path(palm,shade,ink,5);
  line(base,ink,24);
  line(base,shade,17);
  line(base,skin,12);
  // Paint the contours first so the finger roots blend into the back of the hand.
  for(const outline of [true,false]){
    for(const [i,f] of fingers.entries()){
      const width=[15,15,14,11][i];
      const {x,y,tipX:u,tipY:v}=f;
      const d='M'+x+' '+y+'Q'+(x+(u-x)*.39)+' '+(v-2)+' '+u+' '+v;
      if(outline)line(d,ink,width+7);
      else{
        line(d,shade,width);
        c.save();
        c.translate(-1,-2);
        line(d,i===3?'#ef937a':skin,width-2);
        line('M'+(u-4)+' '+(v-1)+'h5',peach,4);
        c.restore();
      }
    }
  }
  if(left){
    path('M-21 7L-6 -19L15 -27L35 -28L46 -22L46 -8L39 4L17 13L-14 17Z',skin);
    line('M-10 -12L-4 -20',peach,4);
    line('M37 -10L45 -10',shade,3);
  }else{
    path('M-17 10L-5 -10L7 -15L18 -26L34 -28L49 -23L60 -10L57 -3L40 9L16 15L-9 18Z',skin);
    line('M1 -9L10 -22',peach,4);
    line('M13 -16L18 -22',shade,3);
    line('M32 -18L37 -23',peach,4);
  }
  c.restore();
}

function sleeve({path,line,oval}:Pen,p:TraderPose){
  // The elbow travels as the wrist reaches to the right, with the cuff
  // rotating around the forearm rather than sliding over the palm.
  const sx=481+p.lean*.65,sy=664+p.breathing*3;
  const ex=535+57*p.reach+12*p.note,ey=851-5*p.reach+5*p.breathing;
  const wx=p.wristX-19,wy=p.wristY+31;
  const upper='M'+sx+' '+sy+'Q'+(sx+31)+' '+(sy+54)+' '+ex+' '+ey;
  const lower='M'+ex+' '+ey+'Q'+((ex+wx)*.5+10)+' '+(ey+28)+' '+(wx-54)+' '+(wy+8);
  line(upper,ink,161);line(lower,ink,128);
  line(upper,mid,150);
  line(upper,light,112);
  line(upper,mid,102);
  const seam='M'+(sx+13)+' '+(sy-29)+'q28 58 25 103l-28 -24 8 45';
  line(seam,dark,6);
  line('M'+(sx+21)+' '+(sy+52)+'l-14 -13 3 16',light,6);
  line('M'+(sx+31)+' '+(sy+11)+'l-32 20 -10 -18',light,5);
  path('M'+(sx-72)+' '+sy+'q-20 130 14 209l60 -8q-70 -141 -31 -201Z',dark);
  line(lower,mid,116);
  const l=wx-ex;
  const point=(u:number,v:number)=>(ex+u*l)+' '+(ey+(wy-ey)*u+v);
  path('M'+point(-.24,27)+'Q'+point(.08,47)+' '+point(.36,30)+'L'+point(.66,18)+'Q'+point(.56,46)+' '+point(.79,50)+'L'+point(.55,76)+'L'+point(.12,84)+'Q'+point(-.4,78)+' '+point(-.24,27),dark);
  path('M'+point(-.22,12)+'Q'+point(-.06,-40)+' '+point(.39,-31)+'L'+point(.18,-20)+'L'+point(.3,-14)+'Q'+point(-.05,-12)+' '+point(-.22,12),ink);
  path('M'+point(.04,59)+'Q'+point(.16,38)+' '+point(.32,32)+'L'+point(.16,57)+'L'+point(.16,85)+'L'+point(.04,82)+'Z',light);
  path('M'+point(.35,-38)+'L'+point(.61,-52)+'L'+point(.52,-34)+'L'+point(.64,-28)+'L'+point(.39,-27)+'Z',light);
  line('M'+(sx+51)+' '+(sy-58)+'Q'+(sx+74)+' '+(sy-27)+' '+(ex+55)+' '+(ey-45),'#b96594',6);
  line('M'+point(.38,-36)+'Q'+point(.48,-39)+' '+point(.63,-44),rim,5);
  path('M'+point(.64,-38)+'Q'+point(.65,12)+' '+point(.49,45)+'Q'+point(.76,21)+' '+point(.74,-18)+'Z',ink);
  const x=wx-20,y=wy+4;
  const cuff='M'+(x-18)+' '+(y-42)+'Q'+(x+30)+' '+(y-23)+' '+(x+23)+' '+(y+26)+'L'+(x+9)+' '+(y+44);
  line(cuff,ink,37);line(cuff,light,28);line(cuff,mid,18);
  line('M'+(x-21)+' '+(y-54)+'l19 9',rim,5);
  oval(x-14,y-40,8,5,light);
}

function trader(pen:Pen,p:TraderPose,sheet:CanvasImageSource,wear:string){
  const {c,path,line}=pen;
  hand(pen,handPose(p,true));
  const arm='M341 691L440 790L'+(p.leftX-33)+' '+(p.leftY+12);
  line(arm,ink,88);
  line(arm,mid,78);
  line('M'+(p.leftX-38)+' '+(p.leftY-26)+'l16 13 9 36',light,11);
  c.save();
  c.translate(p.lean*.74,p.breathing*3+p.nod*.5);
  path('M88 952L105 722Q124 618 181 568L295 529L441 558Q552 588 580 712L605 940Z',mid,ink,9);
  path('M310 954L320 681Q390 574 503 608Q436 636 423 756L475 936Z',dark);
  path('M390 708Q438 619 506 620L467 645L443 683L425 745Z',light);
  path('M358 824L371 711L418 642L437 640L401 746Z',ink);
  line('M409 546Q531 574 557 646',rim,8);
  line('M515 636Q545 653 553 686M426 665l-24 52M456 697l8 18 -18 -3',light,5);
  line('M522 645l20 15',rim,4);
  c.restore();
  hand(pen,handPose(p,false));
  sleeve(pen,p);
  c.save();
  c.translate(p.lean,3*p.breathing+10*p.note+p.nod);
  path('M291 572L318 478L421 482L424 561Z',shade,ink,5);
  // Each orientation is an independently drawn cell. The pivots are at the collar.
  const anchors=[[317,535],[259,534],[287,518],[222,515]];
  const [ax,ay]=anchors[p.head],scale=.6;
  c.save();
  c.translate(359,556);
  c.rotate(.012*sin(p.time*3)+.065*p.turn+.016*p.tap+.17*p.tired-.09*p.joy+.024*p.nod*p.listen);
  c.scale(scale,scale);
  const cell=Number((sheet as HTMLImageElement).width)/2;
  c.drawImage(sheet,(p.head%2)*cell,Math.floor(p.head/2)*cell,cell,cell,-ax,-ay,627,627);
  if(p.head===3 && p.time%2.45<.13)line('M175 -121l14 14','#f78c7b',10);
  c.restore();
  path('M155 594L178 559L213 554L221 527L251 516L312 533L384 531L428 544L437 555L474 565L491 581L529 592L552 618L503 614L444 641L398 673L354 713L197 677Z',mid,ink,7);
  path('M220 533L241 526L313 542L383 538L425 547L391 550L310 579L260 583L231 573Z',ink);
  path('M270 606Q384 564 459 567L405 584L350 609L311 645Z',ink);
  path('M341 667Q439 581 510 598L471 609L381 666L378 698Z',dark);
  line('M423 546L435 555L469 562L480 579L519 589L548 611',rim,6);
  line('M397 563L427 561L443 566',light,5);
  line('M235 540L270 563L305 567M330 621L388 586L451 573',light,5);
  line('M343 623L391 595L429 586',rim,3);
  for(let i=0;i<5;i++)line('M'+(346+13*i)+' '+(636-i*8)+'l4 5',dark,3);
  line('M164 579L178 559L213 554L222 529L255 517','#b14f83',5);
  c.restore();
  chair(pen,wear);
  if(p.joy>.05){
    c.save();c.globalAlpha=p.joy;
    for(const [x,y,s] of [[149,324,18],[121,383,10],[199,274,13]]){
      c.save();c.translate(x,y+p.nod);c.scale(s,s);path('M0 -1.5L.3 -.35L1.2 0L.3 .35L0 1.5L-.3 .35L-1.2 0L-.3 -.35Z','#fff5a3');c.restore();
    }c.restore();
  }
}
function chair({c,path,line,oval,box}:Pen,wear:string){
  const [,shadow,lit,thread]=suits[wear]??suits.basic;
  const p=brush(c);
  // Upholstery follows the backrest. Bound seams, perforations and a stitched crest.
  const shell='M-18 965L-2 780L25 744L62 718L81 628L115 597L161 584L282 589L317 601L352 634L386 716L426 745L454 793L446 965Z';
  p.path(shell,p.ramp(6,655,435,830,ink,shadow,lit,shadow,ink),ink,10);
  path('M4 956L14 788L41 751L85 732L101 647L128 621L164 610L268 614L308 629L328 664L354 743L394 772L419 833L412 964Z',dark,ink,8);
  path('M103 728L118 648L147 626L257 629L293 641L312 690L319 737L274 791L137 788Z',mid,ink,6);
  path('M119 717L131 654L153 638L254 640L281 649L302 705L284 734L141 739Z',dark);
  line('M84 723L102 641L126 616L162 604L282 608L313 622L336 667L362 738',light,6);
  line('M12 760L63 720L82 630L114 600L159 588L279 593L315 604L348 636L381 719L426 748L451 798',rim,6);
  line('M337 646L362 719L375 737L412 764L433 802',mid,7);
  for(let i=0;i<6;i++){
    line('M'+(120+i*28)+' 619l13 -2',thread,2);
    line('M'+(104-i*2)+' '+(657+i*11)+'l-2 5',thread,2);
  }
  path('M37 950L47 820L99 749L293 749L382 818L387 950Z',mid,ink,8);
  path('M72 949L79 832L115 776L288 776L353 831L365 956Z',dark,ink,5);
  c.save();c.clip(new Path2D('M84 950L92 844L123 798L278 798L336 841L348 946Z'));
  for(let i=0;i<12;i++){
    const x=i*48-155;
    line('M'+x+' 797l129 156M'+(x+127)+' 797L'+x+' 952',ink,5);
    line('M'+x+' 800l129 156',mid,3);
  }
  c.restore();
  line('M50 910L60 821L100 761L165 762M236 761L293 762L371 822L378 920',light,6);
  line('M16 838L28 778L66 746M400 921L394 808L365 768',rim,5);
  for(let y=655;y<726;y+=12)for(let x=145;x<284;x+=12){
    if(x<173||x>245)box(x,y,4,4,ink);
  }
  c.save();c.translate(210,689);c.transform(1,.025,.06,1,0,0);
  if(wear==='sakura'){
    blossom(p,0,0,44,thread,'#f2a048');
    blossom(p,45,33,16,lit,thread);
    line('M-46 30Q-51 9 -37 0Q-33 13 -46 30',lit,4);
  }else if(wear==='ember'){
    path('M-25 23Q-45 3 -17 -21L-14 -5Q5 -18 1 -45Q33 -21 18 -3L34 -14Q43 16 17 29L-5 35Z',lit,ink,4);
    path('M-14 25Q-25 13 -5 -7L-5 4L11 -12Q26 7 9 25L-3 31Z',thread);
  }else if(wear==='lagoon'){
    path('M-43 12Q-12 -33 15 -27Q37 -26 38 -3Q22 -20 13 -6Q1 23 41 16Q7 37 -43 12Z',lit);
    line('M-40 11Q7 -47 32 -14L21 -16L14 -7L7 -11L1 0M-28 19Q-9 3 8 13T38 19',thread,5);
  }else if(wear==='alpine'){
    path('M-46 25L-19 -22L-6 -6L9 -36L43 25Z',lit,ink,4);
    path('M-27 -7L-19 -22L-8 -8L-15 -11L-19 -5ZM-5 -9L9 -36L28 -4L14 -14L9 -5L4 -15Z',thread);
    line('M-40 33H32M-23 41H16',thread,4);
    oval(-33,-25,7,7,'#ffb66a');
  }else if(wear==='comet'){
    line('M-42 32L12 -24M-19 35L32 -19M-44 9L-13 -23',lit,6);
    path('M11 -42L18 -23L40 -17L21 -9L15 13L6 -7L-16 -12L3 -22Z',thread,ink,3);
    oval(30,21,4,4,thread);oval(-34,-24,3,3,thread);
    line('M-38 25L-16 3',thread,4);
  }else if(wear==='solar'){
    oval(0,0,19,19,thread,lit,5);
    for(let i=0;i<12;i++){path('M-4 -25L0 -43L4 -25Z',thread);c.rotate(Math.PI/6)}
  }else if(wear==='basic'){
    path('M-28 -7L-10 -30L10 -36L2 -21Q-12 11 24 15L36 10L22 28L-1 32L-21 22Z','#ab99ed');
    path('M11 -21L16 -10L29 -6L16 -1L11 12L6 -1L-5 -6L6 -10Z',thread);
  }else{
    line('M-35 8L-16 -13L-3 0L24 -30M5 -28H26V-8M-35 28H30',thread,8);
  }
  c.restore();
  for(const x of [25,402])for(let y=827;y<943;y+=75)oval(x,y,7,7,lit,ink,3);
}

function cat(pen:Pen,q:CatPose,coat:string){
  if(!q.visible)return;
  const {c,path,line,oval,box}=pen;
  const {stand:s,flight:f,walk:w,time:t,bend:k,stretch}=q;
  const face=q.side*s;
  const bob=sin(t*3.1)*2;
  const thrilled=q.happy?sin(q.petAge*PI/.45)*Math.max(0,1-q.petAge)*5:0;
  const bodyY=-43-9*s+19*k+bob+stretch*6;
  const bodyX=-face*8;
  c.save();c.translate(q.x,q.y);
  if(q.x<1315 && !f)oval(0,0,74,10,'#2813319c');

  // Tail sweeps from the hip and curls at the tip before takeoff.
  const turn=1-2*(q.side>0?s:0);
  const tx=turn*(72+6*sin(t*2.35))-face*f*36;
  const ty=mix(-31,-109,s)+12*sin(t*3.2)+f*63+k*38;
  const tail='M'+(34*turn)+' '+(bodyY+10)+' Q'+tx+' '+(bodyY+51*(1-s))+' '+tx+' '+(bodyY-13*s)+' Q'+tx+' '+(ty-24)+' '+(tx+turn*(16+12*sin(t*2.7)))+' '+ty;
  line(tail,ink,27);line(tail,'#29203c',19);
  line('M'+(tx+turn*8)+' '+(ty-5)+'L'+(tx+turn*(16+12*sin(t*2.7)))+' '+ty,cream,17);

  // Diagonal pairs alternate with the supporting paws planted. Legs extend
  // forward in flight and compress at touchdown.
  function leg(front:boolean,far:boolean){
    const offset=(front?1:-1)*(far?-1:1);
    const swing=sin(q.step*2*PI)*offset*w;
    const lift=Math.max(0,cos(q.step*2*PI)*offset)*w;
    const hip=mix(front?-19:25,(front?35:-37)*q.side,s)+(far?8:-6);
    const base=mix(front?(far?-7:-31):(far?16:37),hip,s);
    const x=base+q.side*(swing*21+(front?25:-16)*f+(front?14:0)*stretch);
    const y=-8-18*lift-14*f+(far?-3:0);
    const knee=hip+(front?-5:8)*face;
    const d='M'+hip+' '+bodyY+'Q'+knee+' '+(bodyY+21-k*14)+' '+x+' '+y;
    line(d,ink,26);line(d,far?'#ce9cae':cream,18);
    oval(x+face*2,y,11,7,far?'#e5b0ba':cream,ink,3);
    oval(x,y-5,8,5,far?'#d6a1ad':cream);
  }
  leg(true,true);leg(false,true);
  oval(bodyX,bodyY,48+17*s+f*7,37-6*s-k*6,cream,ink,5);
  oval(bodyX+28-28*s,bodyY+1,19+s*4,27-s*7,'#281d37');
  path('M'+(bodyX-19)+' '+(bodyY-26)+'q11 -14 33 -6l-4 8 -10 11 -13 -3z',ink);
  leg(false,false);leg(true,false);
  // Shoulder ruff masks the leg roots.
  oval(bodyX,bodyY-2,43+s*9,16,cream);
  oval(bodyX+29-28*s,bodyY-8,16,17,'#281d37');
  if(coat==='ginger'){
    for(let i=0;i<3;i++)path('M'+(bodyX-11+i*13)+' '+(bodyY-26)+'l8 1 -5 17Z','#b0512d');
    line('M'+(tx*.98)+' '+(ty-5)+'l-6 -3','#ffb24f',19);
  }else if(coat==='calico'){
    oval(bodyX-20,bodyY-3,15,16,'#b85d31');
    oval(bodyX+5,bodyY+7,9,10,'#e98d42');
  }else if(coat==='mist'){
    for(let i=0;i<3;i++)line('M'+(bodyX-24+i*12)+' '+(bodyY-24)+'q-8 8 -6 17','#69769b',6);
  }else if(coat==='cloud')oval(bodyX-9,bodyY,17,13,'#faffff');
  const hx=mix(-20,55*q.side,s)+stretch*8*q.side;
  const hy=mix(-86,-78,s)+k*18+stretch*25+bob+thrilled+f*10;
  line('M'+(hx-24)+' '+(hy+28)+'q22 17 49 0',ink,12);
  line('M'+(hx-24)+' '+(hy+28)+'q22 17 49 0',coat==='cloud'?'#4abeda':coat==='ginger'?'#258373':'#d94355',8);
  oval(hx+2,hy+41,7,8,'#ffc651',ink,3);box(hx,hy+37,3,5,'#fffde2');
  c.save();c.translate(hx,hy);
  c.rotate(-.05+.055*sin(t*1.73)+.14*stretch*face+.1*f*face);
  const ear=4*Math.pow(Math.max(0,sin(4.1*t)),10);
  path('M-39 -5L-35 -44L-15 -28Q-2 -33 14 -28L35 '+(-45+ear)+'L38 -7Q50 21 17 33Q-12 40 -34 23Q-47 12 -39 -5Z',cream,ink,5);
  path('M-32 -12L-32 -35L-20 -22Z','#ee91a2');
  path('M-2 -29L16 -26L35 '+(-45+ear)+'L39 4L24 1L16 -10L5 -18Z','#261932');
  path('M23 -23L32 -35L33 -15Z','#e989a1');
  if(coat==='ginger'){
    path('M-35 -14L-34 -38L-18 -25L-30 -19Z','#bc4f2c');
    path('M-13 -26l8 -2 -3 15ZM-3 -28l10 1 -6 17ZM11 -24h10l-6 13Z','#b04d2f');
    path('M-38 1l13 4 -12 2ZM-37 9l11 3 -10 2ZM37 2l-13 4 13 2Z','#c2522d');
  }else if(coat==='calico'){
    path('M-37 -5L-35 -37L-14 -25L-4 -27L-13 -11L-20 -5Z','#d27a39');
    path('M-31 -15L-31 -32L-22 -22Z','#ffb9af');oval(28,14,8,6,'#ce7d42');
  }else if(coat==='mist'){
    path('M-34 -7L-35 -36L-17 -25L-23 -12Z','#535779');
    line('M-15 -24L-10 -16M-2 -27V-14M12 -23L8 -17','#737495',5);
    path('M-32 -15L-31 -31L-23 -22Z','#d690ae');
  }else if(coat==='cloud'){
    path('M-40 -5L-36 -40L-20 -25L-8 -28L-22 -12L-28 -5Z','#8aa7ce');
    path('M-34 -18l2 -15 8 11Z','#ed9cb4');
    path('M-7 -31l12 -11 -2 11 10 -6 -3 10Z','#edf8ff',ink,3);
  }else path('M-32 -19L-37 -5L-24 -12L-16 -23Z','#392a49');
  c.translate(face*13,0);
  oval(0,11,15,11,'#fffae9');
  for(const sign of [-1,1]){
    if(q.happy||q.blink||(!s&&sin(t*.95)>.62)){
      line('M'+(sign*16-6)+' 1q5 -8 12 0',ink,4);
    }else{
      oval(sign*16,-1,4,6,ink);
      box(sign*16-2,-5,3,3,'#fff');box(sign*16-2,1,4,2,coat==='cloud'?'#3aaaff':'#d98b3b');
    }
    oval(sign*24,10,6,3,'#ff9cac');
    line('M'+(sign*31)+' 7l'+(18*sign)+' -4M'+(sign*31)+' 13l'+(16*sign)+' 4','#ffdbe2',3);
  }
  path('M-4 6L4 6L0 10Z','#c56073',ink,2);
  line('M-8 13q4 6 8 -3q4 9 9 3',ink,3);
  c.restore();
  c.restore();
}

export function peripherals(c:Ctx,p:TraderPose,theme?:Theme,floor=1){
  const lamp=theme&&lighting(theme,floor);
  const pen=paint(c,lamp?{[mint]:lamp.key,'#7762aa':lamp.metal[1],'#4f4373':lamp.hide,
    '#bda6d2':lamp.metal[2],'#937fb9':lamp.metal[1],'#62d5c9':lamp.glaze}:undefined);
  mouse(pen,p);
  notebook(pen,p);
}
export function actors(c:Ctx,heads:CanvasImageSource,p:TraderPose,q:CatPose,look:SceneLook,theme?:Theme,floor=1){
  const lamp=theme&&lighting(theme,floor);
  if(theme)ornament(c,look.prop,theme,floor,p.time);
  peripherals(c,p,theme,floor);
  const coat=suits[look.wear]??suits.basic,fur=cats[look.cat];
  trader(paint(c,{[mid]:coat[0],[dark]:coat[1],[light]:coat[2],[rim]:lamp?.rim??coat[3],
    '#b96594':coat[2],[mint]:coat[3]}),p,heads,look.wear);
  cat(fur?paint(c,{[cream]:fur[0],'#29203c':fur[1],'#281d37':fur[1],'#261932':fur[1],
    '#ce9cae':fur[2],'#e5b0ba':fur[2],'#d6a1ad':fur[0]}):paint(c),q,look.cat);
}
export function drawDesk(c:Ctx,heads:CanvasImageSource,p:TraderPose,q:CatPose,look:SceneLook,theme?:Theme,floor=1){
  c.save();
  c.clearRect(0,0,c.canvas.width,c.canvas.height);
  c.scale(c.canvas.width/W,c.canvas.height/H);
  c.imageSmoothingEnabled=false;
  actors(c,heads,p,q,look,theme,floor);
  // Source-atop colours only the foreground sprites on this transparent layer.
  if(theme){
    c.globalCompositeOperation='source-atop';
    c.fillStyle=lighting(theme,floor).bounce;
    c.fillRect(0,0,W,H);
  }
  c.restore();
}
