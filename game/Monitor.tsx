import {panelMatrix} from './furniture';
import {movingAverage,pcTier} from './career';
import {useId} from 'react';
import {ChevronRight} from 'lucide-react';
import {companies,change,last} from './engine';
import {useGuide} from './guide';
import type {BattleState as B} from './useBattle';

// Follow all four corners of the inset glass. The ticker and the chart
// share the same surface in the shop, the live room and the expanded view.
export function Monitor({b,tier=b.inCareer?pcTier(b.career):0}:{b:B;tier?:number}){
  const {money,L}=useGuide(),id='glass'+useId().replace(/[^a-z0-9_-]/gi,'');
  const {market,signal}=b,i=b.focus??market.news.asset,series=market.charts[i];
  const [base,glow,up,down]={
    cyber:['#10162e','#26365a','#68ffe1','#ff779a'],
    london:['#0c1b23','#1a3c3a','#99fac1','#ff977a'],
    sakura:['#221932','#453250','#96f2df','#ff92b3']
  }[b.inCareer?b.career.theme:'cyber'];
  const slope=b.inCareer?-12:0;
  const point=(u:number,v:number)=>[466+533*u-22*v,408-18*u+v*(238+slope+23*u)];
  const p=(u:number,v:number)=>point(u,v).join(' ');
  const outline='M'+p(0,0)+'L'+p(1,0)+'L'+p(1,1)+'L'+p(0,1)+'Z';
  const high=Math.max(...series),low=Math.min(...series);
  const y=(n:number)=>.645-.52*(n-low)/(high-low||1);
  const dy=y(last(series)),color=change(series)>=0?up:down;
  const value=signal?{
    buy:L('ACHAT','BUY')+' ×'+signal.qty,sell:L('VENTE','SELL')+' ×'+signal.qty,
    up:'▲',down:'▼',notes:'✓',shop:'★',win:'▲',loss:'▼',scan:money(last(series))
  }[signal.kind]:money(last(series));
  const ink=signal&&signal.kind!=='scan'?(['sell','loss','down'].includes(signal.kind)?down:up):color;
  const average=tier>=3?movingAverage(series):[];
  return <g transform={tier?'matrix('+panelMatrix(tier).join(' ')+')':undefined}>
    <defs>
      <clipPath id={id}><path d={outline}/></clipPath>
      <linearGradient id={id+'bg'} x2="0.3" y2="1">
        <stop stopColor={glow}/><stop offset="1" stopColor={base}/>
      </linearGradient>
    </defs>
    <path d={outline} fill={'url(#'+id+'bg)'} stroke={base} strokeWidth="5"/>
    <g clipPath={'url(#'+id+')'}>
      <g stroke="#c1ecff" strokeWidth="2" opacity=".11">
        {Array.from({length:9},(_,k)=><path key={k} d={'M'+p((k+1)/10,0)+'L'+p((k+1)/10,.75)}/>)}
        {[.15,.30,.45,.60].map(v=><path key={v} d={'M'+p(0,v)+'L'+p(1,v)}/>)}
      </g>
      <g key={market.day+'-'+i+'-'+tier} className="draw-candles">
        <path d={'M'+p(0,dy)+'L'+p(1,dy)} stroke={color} strokeWidth="3" strokeDasharray="8 9" opacity=".6"/>
        {series.slice(1).map((n,k)=>{
          const u=.055+.87*k/Math.max(1,series.length-2),a=y(series[k]),v=y(n);
          const ink=n>=series[k]?up:down;
          return <g key={k} stroke={ink} strokeLinecap="square">
            <path strokeWidth="3" d={'M'+p(u,Math.min(a,v)-.026)+'L'+p(u,Math.max(a,v)+.026)}/>
            <path strokeWidth={Math.min(18,270/series.length)} d={'M'+p(u,a)+'L'+p(u,v)}/>
          </g>
        })}
        {average.length>1&&<polyline fill="none" stroke="#ffe1a1" strokeWidth="4" strokeLinejoin="round"
          points={average.map((n,k)=>p(.055+.87*(k+3)/(series.length-2),y(n))).join(' ')}/>}
        <circle cx={point(.979,dy)[0]} cy={point(.979,dy)[1]} r="6" fill={color} className="trade-dot"/>
      </g>
      <path d={'M'+p(0,.735)+'L'+p(1,.735)+'V665H420Z'} fill={base} stroke={glow} strokeWidth="4"/>
      <g transform={'translate(446 '+(639+slope)+') skewX(-5)'} fontFamily="Space, sans-serif" fontSize="42" fontWeight="bold">
        <text x="148" y="-5" fill="#f5f6ff">{companies[i].ticker}</text>
        <text key={signal?.stamp} className="terminal-text" x="511" y="-5" textAnchor="end" fill={ink}>{value}</text>
      </g>
      <path d="M476 393H630L485 662H425Z M646 393H674L525 662H497Z" fill="#e6ffff" opacity=".045"/>
    </g>
    <path d={outline} stroke={glow} fill="none" strokeWidth="4"/>
    <path d={'M'+p(.04,1)+'L'+p(.96,1)} stroke={up} strokeWidth="2" opacity=".39"/>
  </g>;
}

export function QuoteStrip({b,expanded}:{b:B;expanded?:boolean}){
  const {L,money,percent}=useGuide();
  const i=b.focus??b.market.news.asset,series=b.market.charts[i],delta=change(series);
  return <div className={'quote-strip '+(expanded?'full-quote':'mini-quote')}>
    <span role="status" key={i}>
      <b>{companies[i].ticker}</b> {money(last(series))}
      <strong className={delta<0?'down':'up'}>{percent(delta,1)}</strong>
    </span>
    {expanded&&<button onClick={b.scan} aria-label={L('Titre suivant','Next stock')}><ChevronRight size={20}/></button>}
  </div>;
}
