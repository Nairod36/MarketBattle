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

function terminal(p:Brush,light:Light,theme:Theme,rank:number,owner:boolean){
  const {c,path,oval,line,box,ramp}=p;
  const {metal:[bronze,brass,gold],line:ink,key,rim,hide}=light;
  const old=rank===1,neon=theme==='cyber',privateDesk=rank===6,pro=rank>=4;
  const bright=neon?key:gold;
  const housing=old?(neon?['#88849f','#554e75','#28223a']:['#ffe6af','#ae8e73','#6e4f48']):
    rank===2?['#c7b7b3','#615968','#312943']:pro?[brass,hide,'#161425']:['#534b63','#2a283d','#111224'];
  const [edge,body,shadow]=housing;
  const bevel=ramp(614,349,672,688,edge,body,body,shadow);
  const steel=ramp(625,0,798,0,ink,body,edge,shadow,ink);
  oval(719,708,320,23,'#0e081b72');oval(687,713,195,19,'#100b1baa');
  // Cables disappear behind the back edge.
  line('M761 652q14 78 165 31t206 15M679 667q-48 53 -137 23L404 681',ink,11);
  line('M762 653q15 77 165 29t206 14',shadow,4);
  path('M615 686L797 683L865 705V719L558 724V709Z',steel,ink,6);
  path('M562 708L625 685L797 683L862 705Z',bevel,ink,4);
  line('M565 712L856 709',pro?bright:edge,4);
  path('M633 635H757L780 690L749 703H638L614 699Z',steel,ink,5);
  if(old){
    // Salvaged CRT, vents, tape and two mismatched push buttons.
    path('M999 359L1111 429L1083 614L996 668Z',ramp(1017,380,1094,621,body,shadow,ink),ink,8);
    for(let i=0;i<8;i++)line('M1043 '+(430+15*i)+'l46 12',ink,6);
    line('M1044 385L1106 428L1100 465',edge,4);
  }else{
    path('M1022 368L1045 379L1019 643L992 663Z',shadow,ink,7);
  }
  path('M437 379Q438 369 455 369L1017 350Q1037 350 1034 374L1008 653Q1005 672 988 672L427 670Q406 670 409 650Z',bevel,ink,9);
  line('M418 613L441 386Q443 374 457 374L1016 355',old?edge:pro?bright:rim,5);
  line('M431 663L988 665L998 658',shadow,6);
  path('M456 397L1010 379L987 642L435 640Z',ink,old?shadow:privateDesk?bright:body,8);
  line('M437 635L439 644L985 645L993 636',edge,3);
  line('M1014 381L1000 550',rim,3);
  if(old){
    for(let i=0;i<12;i++)line('M'+(506+i*10)+' 652l-1 7',shadow,4);
    path('M821 351L879 349L864 399L849 395L840 401L808 400Z','#cd9f62db','#704934',3);
    line('M821 355L876 353M824 363l-7 29',gold,3);
    line('M1008 591l-8 18m6 -8l-3 9M952 370l17 -6M478 390l12 -6',edge,3);
    box(861,649,40,12,ink);box(864,648,32,8,body);box(912,649,18,10,'#f97950');
  }else if(pro){
    line('M639 657h48m49 0h48',brass,3);
    line('M696 656l12 -6 12 6 -12 5Z',owner?gold:bright,4);
    if(privateDesk){
      line('M474 378l60 -2 23 8 144 -4M958 363l-36 2 -15 10 -61 2',bright,4);
      for(let i=0;i<5;i++)box(851+14*i,651,8,6,owner?gold:key);
    }
  }
  oval(960,655,9,7,ink);oval(960,654,5,4,key);
  if(rank>=3){
    oval(1128,707,116,15,'#100b1c88');
    path('M1100 595H1145L1152 689L1198 701V712L1030 714V702L1098 687Z',ramp(1100,650,1144,650,shadow,edge,shadow),ink,6);
    line('M1036 705h157',edge,4);
    path('M1046 438L1233 406L1244 421L1219 653L1203 663L1024 652Z',bevel,ink,8);
    path('M1053 449L1219 423L1200 640L1035 636Z','#11192c',ink,6);
    line('M1049 439L1231 409',bright,4);
    line('M1041 644L1198 650',key,3);
    line('M1226 453L1209 629',shadow,5);
    if(rank>=5){
      // Narrow glass ticker on an articulated support. No floating panels.
      path('M1126 430V366L1176 336L1191 342L1151 381V419Z',steel,ink);
      path('M1018 310L1308 282L1315 299L1307 385L1020 414L1008 405Z','#10182cef',ink,7);
      line('M1017 400L1023 315L1305 289M1307 308L1301 380L1022 407',privateDesk?bright:key,4);
      for(let i=0;i<4;i++)line('M1034 '+(332+i*17)+'l252 -24','#505f7c80',2);
      if(privateDesk)line('M1041 319L1114 312M1269 376L1295 373L1297 351',gold,4);
    }
  }
  // Hard specular light along the exposed edge of the chassis.
  c.save();c.globalAlpha=.46;
  line('M449 376L681 368M1020 391L1014 454',gold,3);c.restore();
}
function keyboard(p:Brush,light:Light,rank:number){
  const {c,path,line,box,ramp}=p;
  const {key,metal:[,brass,gold],line:ink,hide}=light;
  const old=rank===1;
  c.save();c.translate(513,724);c.transform(1,.012,-.55,1,0,0);
  path('M-13 2H362L368 14V91H-5L-14 79Z','#0c081eda');
  path('M-9 2H358V84H-9Z',old?'#786262':hide,ink,6);
  box(-6,3,361,69,ink);
  line('M-8 77H355',old?'#d0a67a':rank>=4?brass:key,4);
  for(let row=0;row<4;row++)for(let col=0;col<16;col++){
    if(row===3&&col>3&&col<11)continue;
    const x=22*col,y=17*row+2,w=row===3&&col===3?173:19;
    const accent=col===15||row===0&&col===0;
    const color=accent?(old?'#dd7352':rank>=4?gold:key):old?['#bda584','#dfc697','#c5ad91'][(row+col*2)%3]:rank===2?'#a69caa':hide;
    box(x,y,w,15,old?'#745650':'#423551');
    box(x,y,w,11,color);
    box(x+2,y,w-4,2,old?'#ffdeae':key);
    box(x+5,y+4,5,3,old||accent?ink:key);
  }
  if(rank>=3)box(0,69,350,3,ramp(0,0,350,0,hide,key,hide));
  c.restore();
}
export function furniture(c:Ctx,theme:Theme,floor:number,rank:number,owner:boolean){
  const light=lighting(theme,floor),p=brush(c);
  joinery(p,light,theme,rank);
  terminal(p,light,theme,rank,owner);
  keyboard(p,light,rank);
  p.oval(1070,817,111,15,'#14091e83');
}
