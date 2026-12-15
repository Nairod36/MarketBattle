import {brush,blossom,lighting,type Brush,type Ctx,type Light} from './materials.ts';
import type {Theme} from './career.ts';

function joinery(p:Brush,light:Light,theme:Theme,rank:number){
  const {c,path,oval,box,line,ramp}=p;
  const {line:ink,wood:[deep,walnut,grain,sun],metal:[bronze,brass,gold],hide,key,rim}=light;
  const premium=rank>=4,neon=theme==='cyber',lacquer=theme==='sakura',worn=rank===1;
  const trim=ramp(980,828,1456,800,bronze,brass,gold,brass,bronze,gold);
  // Kneehole, return, drawers and the little lock below the overhang.
  oval(1230,957,478,72,'#11082287');
  path('M0 848H1368L1470 816V968H0Z',ramp(0,845,0,965,ink,deep,walnut),ink,9);
  path('M988 879L1368 876V961H982Z',ink);
  path('M1366 866L1465 811V956H1366Z',ramp(1366,0,1465,0,walnut,deep,ink),ink);
  path('M1026 902L1323 908V972H1026Z',ramp(0,901,0,950,ink,walnut,deep),deep,9);
  line('M1034 944V911L1317 915V944',grain,4);
  line('M1364 861V944M1000 889V944',premium?trim:grain,6);
  path('M1107 922H1239L1230 939H1117Z',ink,ink);
  line('M1116 925H1231L1226 931H1121Z',neon?key:trim,5);
  if(premium)line('M990 910H0M0 916H985',brass,3);
  // Curved, layered edge. The back edge sits behind all four contact points.
  const slab='M-8 687L1266 665Q1302 665 1330 679L1487 766Q1516 783 1487 803L1390 856Q1374 866 1336 865L-8 844Z';
  path('M-8 809L1500 780V825Q1500 838 1480 849L1386 898Q1366 907 1341 907L-8 886Z',ramp(0,845,0,909,walnut,deep,ink),ink,9);
  line('M-8 867L1342 888Q1372 888 1393 876L1496 820',neon?key:premium?trim:grain,neon?6:4);
  line('M-8 876L1340 898Q1372 898 1395 886L1493 832',deep,5);
  path(slab,ramp(0,700,0,866,walnut,grain,walnut,deep),ink,9);
  c.save();c.clip(new Path2D(slab));
  // Grain follows the vanishing lines. Carbon gets a quieter cross weave.
  let seed=216+rank;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<(neon?100:380);i++){
    const x=Math.floor(random()*1490),y=Math.floor(670+random()*194);
    const w=8+Math.floor(random()*(neon?48:190));
    c.globalAlpha=.07+.18*random();
    line('M'+x+' '+y+'q'+(w*.5)+' '+Math.round(random()*8-4)+' '+w+' '+Math.round(random()*4-2),i%3?ink:sun,1+random()*3);
  }
  c.globalAlpha=1;
  if(worn){
    for(const y of [710,757,805]){
      line('M0 '+y+'l1495 5',deep,5);
      line('M0 '+(y+3)+'l1495 6',grain,3);
    }
    for(const [x,y] of [[1317,692],[1436,772],[1364,837],[967,842]]){
      oval(x,y,7,4,ink);line('M'+(x-4)+' '+(y-2)+'h8',brass,3);
    }
    line('M929 840l17 -6m-7 9l23 -7M1409 800l34 -4m-39 9l22 -5',sun,3);
  }else{
    // Bound desk blotter. Larger ranks get a second embossed border.
    path('M372 702L1104 692L1212 832L300 818Z',ramp(440,700,750,847,deep,hide,ink),deep,7);
    line('M391 709L1098 700L1196 824L313 812Z',neon?grain:brass,3);
    if(premium){
      line('M471 688L1251 679L1467 786L1356 848L399 834',neon?key:trim,4);
      line('M1310 842H1355L1447 791L1421 779',neon?rim:gold,3);
      if(lacquer){blossom(p,1322,823,14,'#ffbaba',gold);blossom(p,1352,812,9,rim,gold)}
      else if(neon)line('M1320 829l24 -14h22l49 -26M1292 837l41 -22',key,4);
      else line('M1331 837l32 -27 5 15 -17 9 -12 -11 46 -19',brass,3);
    }
  }
  // Narrow reflected bands from the window and monitor.
  box(0,656,1500,220,ramp(550,720,1385,657,'#220f2559',key+'22','#00000025',rim+'51','#120e2424'));
  box(0,659,1500,218,ramp(0,676,0,870,'#ffffff00','#ffffff00','#16092159'));
  c.restore();
  line('M0 841L1335 862Q1374 863 1390 852L1488 799',neon?rim:sun,5);
  line('M1189 670L1278 669L1310 674L1436 743',neon?key:gold,4);
  if(premium){
    for(let i=0;i<6;i++){
      const x=688+i*84;
      line('M'+x+' '+(877+i)+'l11 -5 11 5 -11 5Z',brass,3);
    }
  }
}

// One lower hinge for the glass, frame and touch target. Keep the desk
// and the actor's hands fixed while the display gets wider and thinner.
export function panelMatrix(tier:number):[number,number,number,number,number,number]{
  const [w,h,bottom]=[
    [.77,.94,671],[.94,.93,665],[1.04,1,655],
    [1.12,1.1,651],[1.26,1.09,649],[1.34,1.22,646],
  ][tier-1];
  return [w,0,0,h,721*(1-w),bottom-670*h];
}

function terminal(p:Brush,light:Light,theme:Theme,tier:number){
  const {c,path,oval,line,box,ramp}=p;
  const {metal:[bronze,brass,gold],line:ink,key,rim,hide,glaze}=light;
  const old=tier===1,neon=theme==='cyber',wide=tier>=5;
  const [edge,body,shadow]=[
    neon?['#ada4bf','#756598','#392e54']:['#ffe6af','#bc9874','#6e4f48'],
    ['#d0c8c3','#8b838b','#423747'],
    ['#89849b','#413b54','#18182c'],
    [key,hide,'#141324'],
    [brass,'#31273c','#150f21'],
    [neon?key:gold,glaze,hide],
  ][tier-1];
  const steel=ramp(625,0,798,0,ink,body,edge,shadow,ink);
  oval(724,709,303,19,'#100b1b99');
  if(tier<3){
    line('M724 641Q740 727 857 685T1010 686',ink,10);
    line('M726 641Q742 725 857 683T1010 684',shadow,3);
    if(old){
      // A low swivel plinth under the weight of the tube.
      oval(719,700,160,24,shadow,ink,6);
      oval(719,689,158,23,body,ink,5);
      path('M595 650H832V686Q716 717 595 686Z',steel,ink);
      line('M591 697Q681 716 800 703',edge,4);
    }else{
      path('M614 684H801L857 706V717H561V706Z',steel,ink);
      line('M566 706H850',edge,5);
      path('M674 625H744L758 693H656Z',steel,ink);
    }
  }else{
    // The computer sits on rubber feet under the display. Its front
    // stays clear of the keys. The vents pick up light from the window.
    const left=wide?477:528,right=wide?953:902;
    const face=ramp(left,665,right,710,shadow,body,shadow,body);
    for(const x of [left+24,right-53])box(x,710,32,11,ink);
    path('M'+left+' 673l28 -14H'+(right-18)+'L'+right+' 673V713H'+left+'Z',face,ink,6);
    line('M'+(left+3)+' 675H'+(right-4),edge,4);
    line('M'+(left+8)+' 707H'+(right-8),ink,4);
    for(let i=0;i<(wide?17:12);i++)box(left+20+10*i,684,5,16,ink);
    if(tier===3){
      box(717,683,101,17,ink);
      box(727,687,68,4,edge);box(800,687,8,7,key);
    }else{
      for(let i=0;i<2;i++){
        box(right-124+i*29,685,22,12,ink);box(right-121+i*29,687,16,3,rim);
      }
      if(wide)line('M514 713H919',tier===6?gold:key,3);
    }
    oval(right-32,692,11,10,ink,edge,3);
    line('M'+(right-32)+' 686v7',key,3);
    if(wide){
      path('M568 634H638L614 666H533ZM782 633H855L900 666H814Z',steel,ink,5);
      line('M580 640L546 663M840 638L888 663',edge,4);
    }else path('M657 610H763L788 665H631Z',steel,ink,5);
  }
  c.save();
  c.transform(...panelMatrix(tier));
  const bevel=ramp(614,349,672,688,edge,body,body,shadow);
  if(old){
    path('M999 359L1111 429L1083 614L996 668Z',ramp(1017,380,1094,621,body,shadow,ink),ink,8);
    for(let i=0;i<8;i++)line('M1043 '+(430+15*i)+'l46 12',ink,6);
    line('M1044 385L1106 428L1100 465',edge,4);
    path('M437 379Q438 369 455 369L1017 350Q1037 350 1034 374L1008 653Q1005 672 988 672L427 670Q406 670 409 650Z',bevel,ink,9);
    line('M418 613L441 386Q443 374 457 374L1016 355',edge,5);
    line('M431 663L988 665L998 658',shadow,6);
    for(let i=0;i<12;i++)line('M'+(506+i*10)+' 652l-1 7',shadow,4);
    path('M821 351L879 349L864 397L849 393L840 399L808 398Z','#cd9f62db','#704934',3);
    line('M821 355L876 353M824 363l-7 29',gold,3);
    line('M1008 591l-8 18m6 -8l-3 9M952 370l17 -6M478 390l12 -6',edge,3);
    box(861,649,40,12,ink);box(864,648,32,8,body);box(912,649,18,10,'#f97950');
  }else{
    const frame=wide?'M449 390L1015 371L1020 377L996 654L985 661H435L426 652Z':
      tier===2?'M439 379L1030 358L1004 670H415Z':'M447 382L1014 363L1025 373L1000 655L989 667H429L419 656Z';
    c.save();c.translate(wide?5:11,wide?3:6);path(frame,shadow,ink,5);c.restore();
    path(frame,bevel,ink,wide?5:7);
    if(tier===2){
      line('M425 653L446 385L1024 365',edge,5);
      for(let j=0;j<4;j++)box(828+j*23,651,14,6,shadow);
    }else{
      line(wide?'M449 391L1014 372':'M447 383L1013 364',edge,4);
      line('M1017 387L1007 503',rim,3);
      if(tier===4)line('M433 660H604L613 655H786L796 660H979',key,3);
      if(tier===5)line('M436 653H983',brass,3);
      if(tier===6){
        line('M435 654H669L678 649M983 654H734L726 649',edge,3);
        if(theme==='sakura')blossom(p,703,652,9,'#ffcac2',gold);
        else line('M692 653l10 -5 10 5 -10 4Z',edge,3);
      }
    }
  }
  path('M456 397L1010 379L987 642L435 640Z',ink,old?shadow:ink,5);
  line('M437 638L439 643L985 645L991 639',edge,3);
  oval(960,654,7,5,ink);oval(960,653,4,3,key);
  c.restore();
}
function keyboard(p:Brush,light:Light,tier:number){
  const {c,path,line,box,ramp}=p;
  const {key,metal:[,brass,gold],line:ink,hide}=light;
  const old=tier===1;
  c.save();c.translate(513,724);c.transform(1,.012,-.55,1,0,0);
  path('M-13 2H362L368 14V91H-5L-14 79Z','#0c081eda');
  path('M-9 2H358V84H-9Z',old?'#786262':hide,ink,6);
  box(-6,3,361,69,ink);
  line('M-8 77H355',old?'#d0a67a':tier>=4?brass:key,4);
  for(let row=0;row<4;row++)for(let col=0;col<16;col++){
    if(row===3&&col>3&&col<11)continue;
    const x=22*col,y=17*row+2,w=row===3&&col===3?173:19;
    const accent=col===15||row===0&&col===0;
    const color=accent?(old?'#dd7352':tier>=4?gold:key):old?['#bda584','#dfc697','#c5ad91'][(row+col*2)%3]:tier===2?'#a69caa':tier===6&&row===0?brass:hide;
    box(x,y,w,15,old?'#745650':'#423551');
    box(x,y,w,11,color);
    box(x+2,y,w-4,2,old?'#ffdeae':key);
    box(x+5,y+4,5,3,old||accent?ink:key);
  }
  if(tier>=4)box(0,69,350,3,ramp(0,0,350,0,hide,tier===6?gold:key,hide));
  c.restore();
}
export function furniture(c:Ctx,theme:Theme,floor:number,rank:number,tier:number){
  const light=lighting(theme,floor),p=brush(c);
  joinery(p,light,theme,rank);
  terminal(p,light,theme,tier);
  keyboard(p,light,tier);
  p.oval(1070,817,111,15,'#14091e83');
}
