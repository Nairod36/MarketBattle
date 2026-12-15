import {blossom,brush,lighting,type Brush,type Light,type Ctx} from './materials.ts';
import type {Theme,Item} from './career.ts';

function coffee(p:Brush,l:Light,t:number,theme:Theme){
  const {c,box,path,oval,line,ramp}=p;
  const {line:ink,glaze,rim,metal:[dark,brass,gold]}=l;
  // A glazed demitasse on a gilt saucer, with reflected window and latte rosette.
  oval(0,-3,80,19,glaze,ink,6);
  oval(-2,-8,79,17,ramp(-77,0,80,0,'#f6c280','#fff2cb','#ac6656','#ffd397'),dark);
  oval(-3,-8,67,12,'#8c4d4655',brass,3);
  oval(-6,-9,51,10,'#320d228c');
  const handle='M35 -89C102 -109 83 -49 39 -43';
  line(handle,ink,25);line(handle,'#cb7044',17);line(handle,gold,10);line('M65 -90q14 3 8 15','#fffce7',5);
  path('M-60 -102L-54 -43Q-52 -25 -37 -20L-36 -14Q-6 -3 24 -14L26 -21Q41 -27 45 -47L51 -101Z',
    ramp(-60,-52,50,-66,ink,glaze,glaze,'#291631',glaze),ink,6);
  line('M-42 -24Q-4 -9 31 -25M-57 -86Q-6 -64 47 -85',brass,5);
  line('M-52 -76l4 30 5 9M-38 -78l2 13',rim,5);
  line('M34 -49L38 -75',glaze,6);
  oval(-5,-100,56,16,'#ffefc7',ink,5);oval(-5,-99,48,12,'#442032','#ecab65',3);
  oval(-5,-96,42,8,'#a4512b');
  line('M-35 -96Q-18 -105 4 -96T30 -99M-24 -94Q-3 -89 19 -96','#ffdca0',4);
  if(theme==='sakura')blossom(p,-4,-51,20,'#ffe0cf',brass);
  else if(theme==='london'){
    line('M-23 -41H15M-19 -48H11M-18 -49A14 14 0 0 1 10 -49M-4 -48V-63M-14 -58L-5 -48L6 -58',gold,3);
  }else line('M-20 -47L-10 -60L-3 -54L13 -64L0 -44L-7 -49L-16 -41',l.key,5);
  // Two independent wisps rising from the surface.
  for(let j=0;j<2;j++){
    c.save();c.globalAlpha=.48;
    for(let i=0;i<18;i++){
      c.globalAlpha=.65*(1-i/18);
      const x=-23+j*32+Math.sin(i*.42-t*3+j*1.5)*(5+i*.41);
      box(Math.round(x),-124-i*4,8-i*.18,5,'#ffeacb');
    }
    c.restore();
  }
}
function cradle(p:Brush,l:Light,trim:string){
  const {path,line,oval,ramp}=p;
  const [dark,mid,shine]=l.metal;
  path('M-62 -21L-46 -34H46L62 -21V-6L45 3H-45L-62 -6Z',
    ramp(-64,0,60,0,dark,mid,shine,mid,dark,l.line,mid),l.line,6);
  line('M-60 -15L-44 -7H46L60 -15',l.line,6);
  oval(0,-23,49,10,l.line,mid);
  oval(0,-24,29,6,trim);
  line('M-12 -9H12',trim,4);
}
function bot(p:Brush,l:Light,t:number){
  const {c,box,path,line,oval,ramp}=p;
  const ink='#100e25',key='#74ffed',hull=ramp(-66,-110,62,-149,'#836292','#ede0d9','#fff5dc','#9cc6dc','#573f79');
  cradle(p,l,key);
  const lift=Math.round(7*Math.sin(t*2.4));
  c.save();c.translate(0,lift);
  line('M31 -150L47 -191',ink,9);line('M32 -150L48 -191','#ffc365',4);
  oval(48,-193,11,11,'#ee624b',ink,5);oval(45,-197,4,4,'#fff0b2');
  path('M-28 -76L32 -77L23 -50L-20 -46Z',hull,ink,6);
  box(-15,-64,24,9,ink);box(-12,-62,16,4,key);
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.translate(69,Math.sin(t*3)*4);
    path('M-23 -104L5 -122L13 -110V-77L-3 -65L-20 -77Z',l.glaze,ink,6);
    line('M6 -108V-85',key,5);c.restore();
  }
  path('M-63 -107Q-63 -156 -22 -158L24 -157Q63 -155 63 -115V-96Q61 -70 25 -70H-27Q-63 -76 -63 -107Z',hull,ink,7);
  line('M-42 -140Q-27 -156 10 -151',l.rim,6);
  path('M-54 -109Q-53 -133 -29 -133H23Q44 -131 45 -107Q45 -84 23 -84H-32Q-54 -87 -54 -109Z',
    ramp(0,-133,0,-84,'#39385c','#0b132b','#18364f'),ink,6);
  line('M-47 -117L-36 -125H-23','#8fcde3',4);
  const blink=t%3.8>3.6;
  for(const x of [-27,10]){
    box(x,blink?-106:-116,11,blink?4:21,key);box(x,-106,8,3,'#fffced');
  }
  line('M-11 -99h10',key,3);line('M48 -132L53 -120M48 -89L41 -82','#f69558',5);
  c.restore();
}
function saturn(p:Brush,l:Light,t:number){
  const {c,line,path,oval,ramp}=p;
  const {line:ink,metal:[dark,mid,gold]}=l;
  cradle(p,l,'#eab7ff');
  line('M0 -29V-74',ink,18);line('M0 -29V-74',mid,9);
  c.save();c.translate(0,-111+Math.round(4*Math.sin(t*1.9)));c.rotate(-.38);
  const ring=ramp(-92,-3,89,8,mid,gold,'#ffe197','#fffdec',mid);
  oval(0,0,91,22,'#66427344',ink,19);oval(0,0,91,22,'transparent','#e99386',12);oval(0,0,94,25,'transparent',ring,6);
  oval(0,0,60,60,ramp(-47,-40,42,50,'#ffdcab','#f080ac','#a25adc','#453282','#221d4a'),ink,6);
  c.save();c.beginPath();c.arc(0,0,58,0,Math.PI*2);c.clip();
  for(const [y,w,color] of [[-39,9,'#ffd3bd'],[-23,4,'#ff92c8'],[-14,6,'#f7b1f4'],[1,13,'#732694'],[8,4,'#f998d9'],[31,6,'#bd73db'],[40,3,'#edb0ff']] as const)
    line('M-67 '+y+'q66 26 134 0',color,w);
  oval(38,-33,28,89,'#29194b55');line('M-53 0q4 -42 35 -52','#fff5ce',4);
  c.restore();
  const front='M-91 0C-91 32 91 32 91 0';
  line(front,ink,18);line(front,dark,12);line(front,ring,7);
  line('M-80 -13L-86 -9M65 19L79 14',gold,5);
  oval(76,-32,10,10,'#fff0d1',ink,4);
  path('M-74 -64L-70 -52L-59 -49L-70 -45L-74 -33L-78 -45L-89 -49L-78 -52Z',gold);
  c.restore();
}

function bonsai(p:Brush,l:Light,t:number,theme:Theme){
  const {c,oval,ramp,path,line}=p,[deep,brass,gold]=l.metal;
  oval(0,-5,62,10,deep,l.line,4);
  path('M-67 -43H67L52 -10Q0 4 -52 -10Z',ramp(-67,0,67,0,l.line,l.glaze,l.rim,l.glaze,l.line),l.line,5);
  oval(0,-43,68,11,'#3f2724',brass,5);
  line('M-51 -17Q1 -5 51 -17',gold,3);
  line('M-19 -43Q25 -70 -16 -100T8 -163M0 -76Q19 -97 51 -97M-16 -100L-57 -113M-10 -132L42 -137',l.line,16);
  line('M-22 -44Q20 -69 -19 -99T6 -162M1 -77Q19 -95 53 -95M-16 -99L-54 -112M-9 -131L40 -136','#a86247',9);
  line('M-20 -46Q0 -56 -4 -76M-21 -104Q-34 -128 -12 -141',brass,4);
  for(const [x,y,r] of [[-49,-117,40],[51,-102,32],[33,-142,32],[-5,-167,46]]){
    c.save();c.translate(x+2*Math.sin(t*1.6+y),y);
    oval(0,0,r,14,'#17403c',l.line,5);
    for(let j=-1;j<=1;j++){
      oval(j*r*.54,-10+Math.abs(j)*5,r*.54,14,j===1?'#338769':'#417c54');
      line('M'+(j*r*.54-9)+' '+(-20+Math.abs(j)*6)+'l10 -3 9 3',theme==='cyber'?l.key:'#a3d380',5);
    }
    if(theme==='sakura')blossom(p,9,-8,11,'#ffb0bc',gold);
    c.restore();
  }
}
function timerGlass(p:Brush,l:Light,t:number){
  const {c,line,path,oval,ramp,box}=p,[deep,metal,gold]=l.metal;
  const phase=(t%9)/9,amount=Math.min(1,phase/.9);
  c.save();c.translate(0,-94);
  c.rotate(Math.PI*Math.max(0,(phase-.9)*10));
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    const brass=ramp(-56,0,56,0,deep,metal,gold,metal,deep);
    path('M-46 71V53Q-46 27 -6 5L-5 0H5L6 5Q46 27 46 53V71Z',ramp(-46,0,46,0,'#385877','#9befff95','#7e77bf8a','#23304c'),l.line,5);
    const fill=s>0?amount:1-amount;
    if(fill>0){
      const y=66-48*fill;
      const width=Math.min(39,y*.72);
      if(s<0)path('M-'+width+' '+y+'H'+width+'L3 4H-3Z','#ffcb64');
      else path('M-41 66L0 '+y+'L41 66Z','#f1aa42');
    }
    line('M-34 55Q-34 35 -17 25','#d2fcff',4);
    for(const x of [-54,54]){line('M'+x+' 0V71',l.line,13);line('M'+x+' 0V71',metal,7);}
    path('M-68 72H68V82L51 90H-51L-68 82Z',brass,l.line,6);
    line('M-50 78H41',gold,4);
    c.restore();
  }
  if(amount<1)for(let i=0;i<6;i++)box(-2,(t*65+i*10)%60,4,6,gold);
  c.restore();
}
export function ornament(c:Ctx,item:Item,theme:Theme,floor:number,time:number){
  if(item==='bare')return;
  const p=brush(c),l=lighting(theme,floor);
  c.save();c.translate(1351,752);
  p.oval(-11,5,92,18,'#13091b55');
  p.oval(-6,2,77,13,'#140c20ac');
  if(item==='coffee')coffee(p,l,time,theme);
  else if(item==='droid')bot(p,l,time);
  else if(item==='bonsai')bonsai(p,l,time,theme);
  else if(item==='hourglass')timerGlass(p,l,time);
  else if(item==='globe')saturn(p,l,time);
  c.restore();
}
