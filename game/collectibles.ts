import {brush,type Ctx} from './materials.ts';
import {shop,type Item} from './career.ts';

// Printed on the shop shelf, the large inspection panel and the playing hand.
export function collectible(c:Ctx,id:Item){
  const {path,line,box,oval,ramp}=brush(c),color=shop[id].color;
  const ink='#0f1126',ivory='#fff1cf',warm='#ffb457',dim='#7b453b';
  const foil=ramp(7,8,115,142,color,ivory,color,'#865779',color);
  path('M16 5H104L115 16V135L104 146H16L5 135V16Z',foil,ink,5);
  path('M17 12H103L108 17V133L102 139H18L12 133V18Z',ramp(14,5,107,136,'#252138',ink,'#20223b'),ink,3);
  path('M18 24L31 16H89L102 24V118L90 127H30L18 118Z',ramp(0,16,0,130,color+'1f',color+'54','#18162d'),foil,2);
  for(let i=0;i<9;i++)line('M60 80L'+(20+i*10)+' 27',color+'38',2);
  for(const x of [19,101])for(const y of [21,129])oval(x,y,3,3,ivory);
  for(const x of [45,60,75])path('M'+x+' 126l4 5 -4 5 -4 -5Z',color);
  function coin(x:number,y:number){
    oval(x,y+4,16,16,dim,ink,3);oval(x,y,16,16,warm,ivory,3);
    oval(x,y,11,11,'#d48239',dim,2);path('M'+x+' '+(y-9)+'l6 9 -6 9 -6 -9Z',ivory);
  }
  if(id==='coupon'){
    path('M24 45L36 37H92L100 43V100L92 108H24Z','#505a79',ink,4);
    box(25,45,64,63,color);box(30,50,55,53,ink);
    for(const y of [54,87])box(22,y,9,12,ivory);
    oval(58,77,19,19,'#256475',color,3);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      line('M58 77L'+(58+13*Math.cos(a))+' '+(77+13*Math.sin(a)),ivory,4);
    }
    oval(58,77,7,7,ivory,ink,2);coin(86,97);
  }else if(id==='rally'){
    for(let i=0;i<3;i++){
      const h=19+15*i,x=27+i*24;
      box(x,105-h,17,h,'#b6673a');box(x+2,104-h,11,h,color);box(x,104-h,16,4,ivory);
    }
    line('M22 75L47 46L57 53L92 26',ink,10);
    line('M22 75L47 46L57 53L92 26',ivory,6);
    path('M69 25L99 21L96 47Z',warm,ink,2);
  }else if(id==='conviction'){
    for(let i=0;i<5;i++)oval(56,77,36-i*7,36-i*7,i%2?ink:color,ivory,2);
    line('M56 77L97 34',ink,9);line('M56 77L97 34',warm,5);
    path('M80 51L84 30L101 19L99 34L108 34L97 50Z',ivory,dim,2);
  }else if(id==='grant'){
    path('M24 70L60 38L96 70V100H24Z',ramp(0,50,0,100,'#94fff0','#204c55'),ink,4);
    coin(43,58);coin(68,43);coin(76,68);
    path('M25 65L60 87L95 65V105H25Z',color,ink,3);
    line('M25 103L52 82M95 103L68 82',ivory,3);
    oval(60,86,9,9,'#bc4647',warm,2);
  }else{
    oval(60,77,37,37,ink,color,5);
    for(let i=0;i<10;i++){
      const a=2.46+i*.51;
      line('M'+(60+26*Math.cos(a))+' '+(77+26*Math.sin(a))+'l'+6*Math.cos(a)+' '+6*Math.sin(a),i<7?color:warm,4);
    }
    path('M54 72L85 50L65 81Z',warm,ivory,2);oval(60,77,8,8,ivory,ink,3);
    for(let i=0;i<3;i++)box(48+9*i,93,6,6,color);
    box(49,28,22,8,ivory);
  }
  line('M36 15H84M28 116H92',foil,2);
}
