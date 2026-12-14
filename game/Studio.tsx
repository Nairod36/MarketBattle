import {useLocale} from './Language';
import {useEffect,useId,useState,type CSSProperties} from 'react';
import {Workstation,OnScreen,Backdrop} from './TowerScene';
import {DeskActors} from './DeskActors';
import {Radio,TrendingDown,TrendingUp,Flame,Check,RotateCcw} from 'lucide-react';
import {companies,DAYS,bonusFor,urgency,change,type Market,type Player} from './engine';
import type {BattleState} from './useBattle';
import {CardIcon} from './Sprites';
import {Pixel} from './Art';


type Props={b:BattleState};
const skyline=[[538,270],[601,90],[584,140],[803,277],[520,301],[1447,180],[1519,74],[1293,324],[1197,310],[1425,360],[995,367],[756,195]];
// The screen, windows and headset are registered against the native 1672 × 941 plate.
function City({b}:Props){
  const {market}=b;
  const clip='glass'+useId().replace(/:/g,'');
  const series=market.charts[b.focus??market.news.asset];
  const high=Math.max(...series), low=Math.min(...series);
  const y=(n:number)=>548-112*(n-low)/(high-low||1);
  return <svg className="city" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <clipPath id={clip}><path d="M467 408L997 391L981 576L454 576Z"/></clipPath>
    </defs>
    {!b.inCareer&&<><g className="shuttle">
      <path fill="#432857" d="M-42 0h22v-6h10v-7H4v5h17v4h14v6H21v6h-46V4h-17z"/>
      <path fill="#fbadc7" d="M-21 -6h15v-6h10v5h13v4h-38z"/>
      <path stroke="#fff6ba" strokeWidth="4" d="M-46 2h12m51-3h12"/>
      <path stroke="#ffbbba" opacity=".6" strokeWidth="3" d="M-122 3h70"/>
    </g>
    {skyline.map(([x,y],i)=><rect key={i} x={x} y={y} width={i%2?7:11} height={i%3?10:5} fill={i%2?'#fff3a3':'#82fffd'} className="window-light" style={{animationDelay:-i*.71+'s'}}/>)}
    </>}
    <g clipPath={'url(#'+clip+')'}>
      <path fill="#192941" d="M450 384H1000V580H450Z"/>
      <path stroke="#334468" strokeWidth="2" fill="none" d="M490 428L1000 417M490 465L1000 454M490 502L1000 491M490 539L1000 528M555 393L535 580M625 393L605 580M695 393L675 580M765 393L745 580M835 393L815 580M905 393L885 580M975 393L955 580"/>
      <g key={market.day+'-'+b.focus} className="draw-candles">
        {series.slice(1).map((n,i)=>{
          const x=473+498*i/(series.length-2),prev=y(series[i]),today=y(n),ink=n>=series[i]?'#5bffce':'#ff6885';
          return <g key={i} fill={ink} stroke={ink}>
            <path strokeWidth="3" d={'M'+x+' '+(Math.min(today,prev)-7)+'V'+(Math.max(today,prev)+8)}/>
            <rect x={x-6} y={Math.min(today,prev)} width="12" height={Math.max(6,Math.abs(today-prev))}/>
            <rect x={x-6} y={576-6-(i*7)%17} width="11" height="32" opacity=".65"/>
          </g>
        })}
      </g>
      <path stroke={change(series)>=0?'#54ffd3':'#ff7188'} className="live-line" opacity=".74" strokeDasharray="10 9" strokeWidth="3" d={'M500 '+y(series.at(-1)!)+'h500'}/>
      <path className="scan" fill="#8ecff8" opacity=".12" d="M450 385h585v10H450z"/>
    </g>
    <OnScreen b={b}/>
    {b.inCareer&&<path d="M479 406L671 400L540 623L456 625Z" fill="#dceaff0b"/>}
  </svg>
}

export function Equipment({b}:{b:BattleState}){
  return <>{b.inCareer&&<Workstation b={b}/>}<City b={b}/></>;
}

export function Studio({b,expanded=false}:Props & {expanded?:boolean}){
  const {t}=useLocale();
  const [ready,setReady]=useState(false);
  const [lastCall,remind]=useState(false);
  const [arrived,arrive]=useState(false);
  const urgent=!b.hub&&urgency(b.market)&&!b.me.rush.includes(b.day)&&b.rushLeft>0;
  const asset=b.market.news.asset;
  useEffect(()=>{
    if(urgent && b.rushLeft<=10 && !lastCall)remind(true);
  },[b.rushLeft,urgent,lastCall]);
  const visit=b.visit+'-'+lastCall;
  useEffect(()=>{
    if(!ready)return;
    arrive(false);
    const t=setTimeout(()=>{arrive(true);if(!b.hub&&!b.desk.pending && b.desk.time>2 && !b.signal)b.desk.cue('listen');},920);
    return ()=>clearTimeout(t);
  },[visit,ready]);
  return <>
    {b.inCareer?<Backdrop b={b}/>:<img className="room" src="./room.webp" alt={t('Le trader consulte son carnet, tape au clavier et utilise la souris. Le chat va et vient. Mia apporte les nouvelles.')}/>}
    {!b.inCareer&&<div className="sunshine"/>}
    {b.rival && b.rival.id>0 && <div aria-hidden="true" className={'weather sky-'+b.rival.id}>
      {Array.from({length:18},(_,i)=><i key={i} style={{left:((i*23+8)%100)+'%',animationDelay:-i*.37+'s',animationDuration:(b.rival?.id===1?1.1+i%3*.25:3.1+i%4*.25)+'s'}}/>)}
    </div>}
    <img src="./mia.webp" className="atlas" alt="" onLoad={()=>setReady(true)}
      ref={img=>{if(img?.complete && img.naturalWidth && !ready)setReady(true)}}/>
    {!b.hub && ready && <div key={visit} className={'visitor '+(urgent?'alerting':'')}>
      <button className="walk" aria-label={t('Écouter Mia')} onClick={()=>b.show('news')}>
        <span className="sprite-mia"/>
        <span className="speech">{urgent?'!':<Radio size={20}/>}</span>
      </button>
    </div>}
    {!b.hub && ready && <span className={'broadcast '+(arrived?'in':'')} key={'call'+visit}>
      {urgent? 'URGENT':companies[asset].ticker}
    </span>}
    <div className={b.inCareer?'work-plane':'solo-plane'}>
      <Equipment b={b}/>
      <DeskActors b={b} expanded={expanded}/>
    </div>
  </>;
}

export function Forecast({b}:Props){
  const {t}=useLocale();
  const p=b.me, next=bonusFor((b.lastReport?.streak??0)+1);
  return <div className="forecast">
    <span className="bet-title">{b.lastReport?.streak?<Flame size={17}/>:null}{companies[b.market.news.asset].ticker} <span>· +{next} XP</span></span>
    {p.guess?<span className={'picked '+(p.guess==='up'?'up':'down')}><Check size={16}/> {p.guess==='up'?t('Hausse prédite'):t('Baisse prédite')}</span>:
      <div className="choices" role="group" aria-label={t('Pronostic du jour')}>
        <button disabled={p.ready||b.busy} className="up" onClick={()=>b.act({kind:'guess',direction:'up'})}><TrendingUp size={17}/>{t('Hausse')}</button>
        <button disabled={p.ready||b.busy} className="down" onClick={()=>b.act({kind:'guess',direction:'down'})}><TrendingDown size={17}/>{t('Baisse')}</button>
      </div>}
    <button className="replay" aria-label={t('Rejouer l’arrivée de Mia')} onClick={()=>{b.recall();b.haptic(8)}}><RotateCcw size={17}/></button>
  </div>
}

export function Counter({amount,from,ratio=false}:{amount:number;from?:number;ratio?:boolean}){
  const {money,percent}=useLocale();
  const [number,set]=useState(from??amount);
  useEffect(()=>{
    if(number===amount || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still')){
      set(amount);return;
    }
    const start=performance.now();
    let frame:number;
    function spin(now:number){
      const progress=Math.min(1,Math.max(0,now-start)/540);
      set(progress===1?amount:number+(amount-number)*(1-(1-progress)**3));
      if(progress<1)frame=requestAnimationFrame(spin);
    }
    frame=requestAnimationFrame(spin);
    return ()=>cancelAnimationFrame(frame);
  },[amount]);
  return <>{ratio?percent(number):money(Math.round(number))}</>;
}

export function Bits(){
  return <span className="bits" aria-hidden="true">{Array.from({length:22},(_,i)=>{
    const a=(i/22)*Math.PI*2;
    return <i key={i} style={{'--x':Math.cos(a)*(64+i%3*34)+'px','--y':Math.sin(a)*(70+i%4*20)+'px',
      '--spin':i*43+'deg',animationDelay:i%5*.04+'s'} as CSSProperties}/>;
  })}</span>;
}
export function Receipt({b}:Props){
  const {t,cards}=useLocale();
  const r=b.reward;
  if(!r || !b.active || b.modal)return null;
  const title=r.card?t('{card} activé',{card:cards[r.card].name}):r.xp>=50?t('Quête accomplie !'):r.xp?t('Urgence réussie !'):r.order.side==='buy'?t('Achat confirmé'):t('Vente confirmée');
  const label=r.card?t('Effet à la clôture du jour {day}',{day:r.day}):(r.order.side==='buy'?t('Achat'):t('Vente'))+' · '+r.order.qty+' '+companies[r.order.asset].ticker;
  return <div className="receipt" key={r.stamp} role="status">
    {!!r.xp && <Bits/>}
    {r.card?<CardIcon card={r.card} size={40}/>:<Pixel name={r.xp?'trophy':'coin'} size={36}/>}
    <div><b>{title}</b><small>{label}</small></div>
    {!!r.xp && <strong>+{r.xp} XP</strong>}
  </div>
}
export function Recap({p,market:m,compact=false}:{p:Player;market:Market;compact?:boolean}){
  const {t,money,percent,cards}=useLocale();
  const r=p.history?.at(-1);
  if(!r)return null;
  const delta=r.difference;
  const move=r.moves.map((n,i)=>({n,i})).sort((a,b)=>Math.abs(b.n)-Math.abs(a.n))[0];
  return <div className="summary">
    {!compact && <div className="closing">
      {delta>0 && <Bits/>}
      <small>{t('Variation du capital')}</small>
      <strong className={delta<0?'down':'up'}>{delta>=0?'+':''}<Counter amount={delta} from={0}/></strong>
      <span>{money(p.values.at(-2)!)} → {money(p.values.at(-1)!)}</span>
    </div>}
    <div className="score-line"><b>{companies[r.asset].ticker} <span className={r.change>=0?'up':'down'}>{percent(r.change,1)}</span></b>
      <span>{r.guess?r.streak?t('Série ×{n}',{n:r.streak})+' · +'+r.bonus+' XP':t('Prono manqué'):t('Sans prono')}</span></div>
    {r.card && <div className="card-result"><CardIcon card={r.card} size={34}/><span><b>{cards[r.card].name}</b>
      <small>{r.cardGain?t('Bonus inclus dans le capital'):r.card==='boost'?(!r.streak?t('Pronostic manqué ou absent'):t('Aucun gain à doubler')):r.card==='guard'?t('Aucune perte à couvrir'):t('Trio incomplet ou moins de deux hausses')}</small></span><b className="up">+{money(r.cardGain??0)}</b></div>}
    {!compact && <div className="moves">
      {companies.map((c,i)=><div key={i}><span>{c.ticker}</span>
        <div><i className={change(m.charts[i])>=0?'up':'down'} style={{width:Math.min(100,Math.abs(change(m.charts[i]))*100/(r.day===DAYS?27:21))+'%'}}/></div>
        <b className={change(m.charts[i])>=0?'up':'down'}>{percent(change(m.charts[i]),1)}</b></div>)}
    </div>}
    {!compact && <p>{move.n?t(move.n>0?'{company} t’a rapporté {amount} sur cette séance.':'{company} t’a coûté {amount} sur cette séance.',{company:companies[move.i].name,amount:money(Math.abs(move.n))}):t('Tes liquidités sont restées à l’abri des variations.')}</p>}
  </div>
}
