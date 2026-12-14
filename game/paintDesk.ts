import type {Look} from './career.ts';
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
const suits:Record<string,string[]>={
  ember:['#a6313c','#5a203b','#f05835','#ffdc75'],
  lagoon:['#14777b','#153451','#27bdaa','#82ffe1'],
  sakura:['#b04d86','#5a2658','#ff83ba','#ffddca'],
  solar:['#c1832b','#654026','#ffbf3e','#fff9ac'],
};
const cats:Record<string,string[]>={
  ginger:['#ffcc86','#c25e35','#fed489'],
  cloud:['#fcfbfd','#8ea6c9','#a1c7f2'],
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

function trader(pen:Pen,p:TraderPose,sheet:CanvasImageSource){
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
  line('M397 563L427 561L443 566','#97527c',5);
  line('M164 579L178 559L213 554L222 529L255 517','#b14f83',5);
  c.restore();
  chair(pen);
  if(p.joy>.05){
    c.save();c.globalAlpha=p.joy;
    for(const [x,y,s] of [[149,324,18],[121,383,10],[199,274,13]]){
      c.save();c.translate(x,y+p.nod);c.scale(s,s);path('M0 -1.5L.3 -.35L1.2 0L.3 .35L0 1.5L-.3 .35L-1.2 0L-.3 -.35Z','#fff5a3');c.restore();
    }c.restore();
  }
}
function chair({path,line}:Pen){
  path('M-19 956L-2 789L28 745L72 719L82 637L113 602L155 590L277 594L314 604L347 637L381 723L432 757L458 804L442 958Z','#312746',ink,10);
  path('M0 942L9 789L46 749L96 734L103 651L129 622L252 622L281 639L309 738L336 754L391 818L388 942Z','#211b35',ink,7);
  path('M35 873L37 785L84 737L151 745L181 862H157L131 795L92 789L79 864Z',ink);
  path('M224 824L231 765L254 743L303 744L356 786L387 862L375 912L339 850L293 790L270 790L255 836Z',ink);
  line('M90 830L90 775L100 759L142 760L160 805',mint,6);
  line('M243 802L258 763L300 764L329 788L341 822',mint,6);
  path('M66 939L74 826L98 798L298 798L339 820L369 960Z','#30284b',ink,8);
  path('M96 946L97 850L128 820H261L295 837L333 943Z','#1c182e');
  line('M64 725L79 705L86 639L113 606L157 594L284 596L322 613L347 641L376 724L427 754L453 801','#ec759a',6);
  line('M113 606L264 607L292 616L319 654L339 726','#65416a',6);
}


function cat(pen:Pen,q:CatPose){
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
  const hx=mix(-20,55*q.side,s)+stretch*8*q.side;
  const hy=mix(-86,-78,s)+k*18+stretch*25+bob+thrilled+f*10;
  c.save();c.translate(hx,hy);
  c.rotate(-.05+.055*sin(t*1.73)+.14*stretch*face+.1*f*face);
  const ear=4*Math.pow(Math.max(0,sin(4.1*t)),10);
  path('M-39 -5L-35 -44L-15 -28Q-2 -33 14 -28L35 '+(-45+ear)+'L38 -7Q50 21 17 33Q-12 40 -34 23Q-47 12 -39 -5Z',cream,ink,5);
  path('M-32 -12L-32 -35L-20 -22Z','#ee91a2');
  path('M-2 -29L16 -26L35 '+(-45+ear)+'L39 4L24 1L16 -10L5 -18Z','#261932');
  path('M23 -23L32 -35L33 -15Z','#e989a1');
  c.translate(face*13,0);
  for(const sign of [-1,1]){
    if(q.happy||q.blink||(!s&&sin(t*.95)>.62)){
      line('M'+(sign*16-6)+' 1q5 -8 12 0',ink,4);
    }else{
      oval(sign*16,-1,4,6,ink);
      box(sign*16-2,-5,3,3,'#fff');
    }
    oval(sign*24,10,6,3,'#ff9cac');
    line('M'+(sign*31)+' 7l'+(18*sign)+' -4M'+(sign*31)+' 13l'+(16*sign)+' 4','#ffdbe2',3);
  }
  path('M-4 6L4 6L0 10Z','#c56073',ink,2);
  line('M-8 13q4 6 8 -3q4 9 9 3',ink,3);
  c.restore();
  c.restore();
}

export function drawDesk(c:Ctx,heads:CanvasImageSource,p:TraderPose,q:CatPose,look?:Look){
  c.save();
  c.clearRect(0,0,c.canvas.width,c.canvas.height);
  c.scale(c.canvas.width/W,c.canvas.height/H);
  c.imageSmoothingEnabled=false;
  const pen=paint(c);
  mouse(pen,p);
  notebook(pen,p);
  const coat=look&&suits[look.wear],fur=look&&cats[look.cat];
  trader(coat?paint(c,{[mid]:coat[0],[dark]:coat[1],[light]:coat[2],[rim]:coat[3],[mint]:coat[3],'#312746':coat[1],'#30284b':coat[0]}):pen,p,heads);
  cat(fur?paint(c,{[cream]:fur[0],'#29203c':fur[1],'#281d37':fur[1],'#261932':fur[1],'#ce9cae':fur[2]}):pen,q);
  c.restore();
}
