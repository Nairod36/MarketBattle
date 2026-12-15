import {useLayoutEffect,useRef} from 'react';
import type {BattleState as B} from './useBattle';
import {W,H} from './paintDesk';
import {furniture} from './furniture';
import type {Theme} from './career';
import {pcTier} from './career';

export function floorSrc(level:number,theme:Theme){
  // Each atlas contains three floors. Crop within each panel, including at tall aspect ratios.
  return theme==='sakura'?(level<=3?'./sakura.webp':'./fuji.webp'):theme==='cyber'?(level<=3?'./neon.webp':'./skyline.webp'):(level<=3?'./homes.webp':'./heights.webp');
}

export function FloorArt({level,theme}:{level:number;theme:Theme}){
  const row=(level-1)%3,src=floorSrc(level,theme);
  return <svg className="floor-art" viewBox={'0 '+(row*557+13)+' 941 530'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <image href={src} x="0" y="0" width="941" height="1671" preserveAspectRatio="none"/>
  </svg>;
}

export function Backdrop({b}:{b:B}){
  const cyber=b.career.theme==='cyber',pink=b.career.theme==='sakura',room=b.career.floor;
  return <>
    <FloorArt level={room} theme={b.career.theme}/>
    <svg className="city" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {room===1&&!pink&&<g transform="translate(705 192)">{Array.from({length:18},(_,i)=>
        <path className="drizzle" key={i} stroke="#acd5ff" strokeWidth="3" d={'M'+(i*15)+' 0l-5 27'} style={{animationDelay:-i*.129+'s'}}/>)}</g>}
      {pink&&Array.from({length:14},(_,i)=><g transform={'translate('+(250+i*79)+' 0)'} key={i}><path className="petal" d="M0 0q-13 -6 -10 -20l8 4 4 -7Q12 -14 0 0" fill={i%3?'#ffb0cc':'#fff2ec'} style={{animationDelay:-i*1.45+'s',animationDuration:5+i%3+'s'}}/></g>)}
      {cyber&&room>=3&&<g className="air-traffic">
        <path d="M-43 0l18 -12h23l11 7h31v8h-70Z" fill="#221a45" stroke="#ff8cb8" strokeWidth="3"/>
        <path stroke="#74fcff" strokeWidth="4" d="M-26 5h12m22 0h16M-40 0h-65"/>
      </g>}
    </svg>
  </>;
}

export function Workstation({b,tier=pcTier(b.career)}:{b:B;tier?:number}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const {theme,floor}=b.career,rank=b.level;
  useLayoutEffect(()=>{
    const c=canvas.current?.getContext('2d');
    if(!c)return;
    c.clearRect(0,0,c.canvas.width,c.canvas.height);
    c.save();c.scale(c.canvas.width/W,c.canvas.height/H);
    furniture(c,theme,floor,rank,tier);
    c.restore();
  },[theme,floor,rank,tier]);
  return <canvas ref={canvas} width={W/2} height={Math.round(H/2)} data-pc={tier} className="city desk-plate" aria-hidden="true"/>;
}
