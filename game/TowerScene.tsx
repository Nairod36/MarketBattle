import {useLayoutEffect,useRef} from 'react';
import type {BattleState as B} from './useBattle';
import {W,H} from './paintDesk';
import {furniture} from './furniture';
import type {Theme} from './career';
import {companies,change,last} from './engine';
import {useLocale} from './Language';

export function FloorArt({level,theme}:{level:number;theme:Theme}){
  // Each atlas contains three floors. Crop within each panel, including at tall aspect ratios.
  const row=(level-1)%3, src=theme==='sakura'?(level<=3?'./sakura.webp':'./fuji.webp'):theme==='cyber'?(level<=3?'./neon.webp':'./skyline.webp'):(level<=3?'./homes.webp':'./heights.webp');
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

export function Workstation({b}:{b:B}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const {theme,floor,owner}=b.career,rank=b.level;
  useLayoutEffect(()=>{
    const c=canvas.current?.getContext('2d');
    if(!c)return;
    c.clearRect(0,0,c.canvas.width,c.canvas.height);
    c.save();c.scale(c.canvas.width/W,c.canvas.height/H);
    furniture(c,theme,floor,rank,owner);
    c.restore();
  },[theme,floor,rank,owner]);
  const accent=theme==='sakura'?'#ffd4ad':theme==='cyber'?'#78ffff':'#a7f4cd';
  const values=b.me.values;
  // Give a new account a flat initial mark, never an invented positive move.
  const points=values.length<2?[values[0],values[0]]:values;
  return <>
    <canvas ref={canvas} width={W/2} height={Math.round(H/2)} className="city desk-plate" aria-hidden="true"/>
    {rank>=3&&<svg className="city" viewBox="0 0 1672 941" aria-hidden="true">
      {b.market.charts.map((chart,i)=><g key={i} transform={'translate('+(1062-i*3)+' '+(461+i*36)+') skewY(-5)'}>
        <rect width="133" height="26" fill="#202940"/>
        <rect width="19" height="24" fill={change(chart)<0?'#ff7696':accent}/>
        <polyline fill="none" stroke={change(chart)<0?'#ff7696':accent} strokeWidth="4" points={chart.map((v,k)=>
          [26+k*105/(chart.length-1),23-20*(v-Math.min(...chart))/(Math.max(...chart)-Math.min(...chart)||1)].join(',')).join(' ')}/>
      </g>)}
      {rank>=5&&<g transform="translate(1032 320) skewY(-5)">
        <polyline stroke={accent} strokeWidth="6" fill="none" points={points.map((v,i)=>[i*252/(points.length-1),38-Math.max(-31,Math.min(31,(v/points[0]-1)*180))].join(',')).join(' ')}/>
      </g>}
    </svg>}
  </>;
}

export function OnScreen({b}:{b:B}){
  const {money,lang}=useLocale();
  const i=b.focus??b.market.news.asset,ticker=companies[i].ticker,signal=b.signal;
  const down=signal&&['sell','loss','down'].includes(signal.kind);
  const text=signal?{
    buy:(lang==='en'?'BUY':'ACHAT')+' ×'+signal.qty,
    sell:(lang==='en'?'SELL':'VENTE')+' ×'+signal.qty,
    up:'▲',down:'▼',notes:'✓',shop:'★',win:'▲',loss:'▼',scan:money(last(b.market.charts[i]))
  }[signal.kind]:money(last(b.market.charts[i]));
  return <g transform="translate(470 578)">
    <path d="M-16 -3h528l-5 57H-22z" fill="#0b132a"/>
    <text key={signal?.stamp} className="terminal-text" x="447" textAnchor="end" y="40" fontFamily="monospace" fontWeight="bold" fontSize="41" fill={down?'#ff91ad':'#6fefcf'}>{ticker} {text}</text>
    <rect className="window-light" x="460" y="10" width="13" height="32" fill="#f2e4b3"/>
  </g>;
}

