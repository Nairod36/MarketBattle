import {useState} from 'react';
import {ArrowDownRight,ArrowUpRight,ChevronRight,Newspaper,Radio,ShieldCheck,SlidersHorizontal} from 'lucide-react';
import {Badge,Graph} from './Art';
import {useGuide} from './guide';
import {companies,last,planLevel,planLimit,plans,supports,threshold,fee,type Market,type Plan,type News} from './engine';
import {calendar,priceHistory,quote,regimeOf,type Difficulty,type Quote} from './market';
import type {BattleState as B} from './useBattle';

type Props={b:B};
type Lang=ReturnType<typeof useGuide>;
export function difficultyName(L:Lang['L'],difficulty?:Difficulty){
  return difficulty==='advanced'?L('Avancé','Advanced'):L('Débutant','Beginner');
}
export function Rules({value,onChange}:{value:Difficulty;onChange:(d:Difficulty)=>void}){
  const {L}=useGuide();
  return <div className="rules">
    <div className="choose" role="group" aria-label={L('Difficulté','Difficulty')}>
      {(['beginner','advanced'] as const).map(d=><button key={d} aria-pressed={d===value} onClick={()=>onChange(d)}>
        {d==='beginner'?<ShieldCheck size={17}/>:<SlidersHorizontal size={17}/>}{difficultyName(L,d)}
      </button>)}
    </div>
    <small>{value==='advanced'?L('Secteurs plus volatils, frais de 0,5 % par ordre et une stratégie par séance, dont la vente à découvert.','Stronger sector swings, 0.5% per order and one strategy per session, including short selling.'):
      L('Trois ordres sans frais par jour. Repère les tendances dans News et joue tes cartes.','Three free orders a day. Read the news, spot trends and play your cards.')}</small>
  </div>;
}

function economic(L:Lang['L'],id:number){
  return [
    L('Baisse des taux · Le crédit relance la tech','Rate cut · Cheaper credit lifts tech'),
    L('Choc pétrolier · Le transport coûte plus cher','Oil shock · Freight costs surge'),
    L('Repli vers les services essentiels','Investors turn to essential services'),
    L('Rebond des dépenses de loisirs','Entertainment spending rebounds'),
    L('Hausse des taux · La tech sous pression','Rate hike · Tech comes under pressure'),
    L('Plan de rénovation des réseaux publics','Public infrastructure overhaul'),
    L('Nouvelles aides aux agriculteurs','New farm subsidies'),
  ][id];
}
type Bulletin={news:News;event?:number;regime:number};
// Follow-ups refer to yesterday's specific product or project. They use
// the same sign as the correction in the price model, including rebounds.
function story(g:Lang,h:Bulletin,q:Quote,i:number){
  const {L,briefs,events}=g;
  if(h.news.asset===i)return briefs[i][h.news.up?0:1];
  if(q.follow){
    const good=q.follow>0;
    return [
      good?L('Puces IA · Les premières livraisons sont confirmées.','AI chips · First shipments confirmed.'):L('Puces IA · La production ne suit pas la demande.','AI chips · Production falls short of demand.'),
      good?L('Solaire · Le raccordement au réseau est validé.','Solar · Grid connection approved.'):L('Solaire · Le chantier dépasse son budget.','Solar · Construction costs exceed budget.'),
      good?L('Lancement · Les joueurs reviennent chaque soir.','Launch · Players keep coming back.'):L('Lancement · Les remboursements se multiplient.','Launch · Refunds mount.'),
      good?L('Eau · La ville finance les réparations.','Water · The city funds repairs.'):L('Eau · Des conduites supplémentaires sont à changer.','Water · More pipes need replacing.'),
      good?L('Récolte · Les supermarchés réservent les stocks.','Harvest · Supermarkets reserve inventory.'):L('Récolte · Les prix de gros reculent.','Harvest · Wholesale prices drop.'),
    ][i];
  }
  if(h.event!==undefined&&events[h.event]?.asset===i)return events[h.event].headline;
  const sector=g.companies[i].sector;
  return sector+' · '+(q.sector>0?L('Le secteur attire les capitaux.','Money flows into the sector.'):L('Les investisseurs réduisent leur exposition.','Investors trim their exposure.'));
}
const bulletin=(m:Market)=>({...m,regime:regimeOf(m)});
function tone(n:number){return n>0?'up':n<0?'down':'';}
function source(g:Lang,h:Bulletin,i:number,q:Quote){
  if(h.news.asset===i)return 'Mia';
  if(q.follow)return Math.abs(q.follow)>350?g.L('Retournement','Reversal'):g.L('Confirmation','Confirmed');
  return q.headline?g.t('Écho'):g.L('Secteur','Sector');
}
function sales(g:Lang,q:Quote){
  const e=q.earnings;
  if(!e)return '';
  return g.L('Ventes ','Sales ')+g.percent(e.actual,0)+g.L(' · attendu ',' · expected ')+g.percent(e.expected,0);
}
function outlook(g:Lang,q:Quote){
  const n=q.headline+q.sector+q.trend+q.follow+(q.earnings?.impact??0);
  return {n,label:Math.abs(n)<100?g.L('Mitigé','Mixed'):n>0?g.L('Porté','Bullish'):g.L('Fragile','Bearish')};
}
export function Journal({b}:Props){
  const g=useGuide(),{L,t}=g,m=b.market,h=bulletin(m);
  const rows=companies.map((c,i)=>({c,i,q:quote(m,i)}));
  const order=({i,q}:typeof rows[number])=>m.news.asset===i?0:q.follow?1:q.headline?2:3;
  return <div className="wire">
    <div className="wire-head"><Newspaper size={17}/><span><small>{t('Jour')} {m.day} · {L('Conjoncture','Economy')}</small><b>{economic(L,h.regime)}</b></span></div>
    {rows.sort((a,b)=>order(a)-order(b)).map(({c,i,q})=>{
      const view=outlook(g,q);
      return <button key={i} className="wire-line" data-step={h.news.asset===i?'company':undefined} onClick={()=>b.dossier(i)}>
        <Badge id={i}/><span><b>{c.ticker} <em>{source(g,h,i,q)}</em></b><span>{story(g,h,q,i)}</span>{q.earnings&&<span className="sales">{sales(g,q)}</span>}</span>
        <small className={tone(view.n)}>{view.label}<ChevronRight size={14}/></small>
      </button>;
    })}
  </div>;
}
function Factor({label,points}:{label:string;points:number}){
  const {percent}=useGuide();
  return <div className="driver"><span>{label}</span><i><em className={tone(points)} style={{width:Math.min(50,Math.abs(points)/18)+'%',left:points<0?undefined:'50%',right:points<0?'50%':undefined}}/></i>
    <b className={tone(points)}>{percent(points/100,1)}</b></div>;
}

export function Company({b}:Props){
  const g=useGuide(),{L,t,money,percent}=g,m=b.market,i=b.id,c=g.companies[i],h=bulletin(m);
  const q=quote(m,i),view=outlook(g,q),past=m.tape??[];
  const {opening,archived}=priceHistory(m,i);
  const move=(q.open/opening-1)*100;
  const echo=h.event===undefined?undefined:g.events[h.event];
  return <>
    <div className="trade-title"><Badge id={i}/><div><h3>{c.name}</h3><small>{c.sector}</small></div>
      <div><h3>{money(q.open)}</h3><b className={tone(move)}>{percent(move,1)} · {L('partie','match')}</b></div></div>
    <div className="plot"><Graph series={m.charts[i]} big/></div>
    <div className="dispatch">
      <b><Radio size={16}/> {source(g,h,i,q)} · {t('Jour')} {m.day} <span className={tone(view.n)}>{view.label}</span></b>
      <p>{story(g,h,q,i)}</p>
      {q.earnings&&<small className="sales">{sales(g,q)} · {q.earnings.impact>0?L('Au-dessus des attentes','Beat estimates'):q.earnings.impact<0?L('Sous les attentes','Missed estimates'):L('En ligne','In line')}</small>}
      {!!q.follow&&echo?.asset===i&&<p>{echo.headline}</p>}
      <small>{economic(L,h.regime)}</small>
    </div>
    <div className="drivers">
      <Factor label={L('Annonce','Headline')} points={q.headline}/>
      <Factor label={L('Secteur','Sector')} points={q.sector}/>
      <Factor label={L('Tendance','Momentum')} points={q.trend}/>
      {q.earnings&&<Factor label={L('Résultats','Earnings')} points={q.earnings.impact}/>}
      {!!q.follow&&<Factor label={L('Suivi','Follow-up')} points={q.follow}/>}
      <small>{q.valuation< -100?L('Cours élevé face à sa moyenne. Attention aux prises de bénéfices.','Trading above its average. Watch for profit-taking.'):
        q.valuation>100?L('Titre décoté face à sa moyenne. Un rebond peut atténuer la baisse.','Below its average. A rebound could cushion a fall.'):
        L('Cours proche de sa moyenne. La réaction initiale peut évoluer à la clôture.','Trading near its average. The initial reaction may change by the close.')}</small>
    </div>
    <button className="primary" onClick={()=>b.inspect(i)}>{t('Passer un ordre')} · {c.ticker}<ChevronRight/></button>
    <h3>{L('Journal des clôtures','Closing journal')}</h3>
    {!past.length&&!archived.length&&<small>{L('La première clôture affichera ici la réaction du titre.','The first close will show this stock’s response here.')}</small>}
    {[...past].reverse().map(day=>{
      const old=day.quotes[i],delta=(old.close/old.open-1)*100;
      return <div key={day.day} className="wire-history">
        <b>{t('J')}{day.day}</b><span>{story(g,day,old,i)}{old.earnings&&<small>{sales(g,old)}</small>}<small>{money(old.open)} → {money(old.reaction)} → {money(old.close)}</small></span>
        <strong className={tone(delta)}>{percent(delta,1)}</strong>
      </div>;
    })}
    {archived.map(day=>{
      const delta=(day.close/day.open-1)*100;
      return <div key={day.day} className="wire-history">
        <b>{t('J')}{day.day}</b><span>{L('Cours archivé avant la mise à jour','Prices saved before the update')}
          <small>{money(day.open)} → {money(day.close)}</small></span>
        <strong className={tone(delta)}>{percent(delta,1)}</strong>
      </div>;
    })}
  </>;
}
export function ClosingNews({m}:{m:Market}){
  const g=useGuide(),day=m.tape?.at(-1);
  if(!day)return null;
  const index=day.quotes.findIndex(q=>Math.abs(q.follow)>350);
  const lead=day.quotes[day.news.asset],reversed=(lead.reaction-lead.open)*(lead.close-lead.open)<0;
  const i=reversed||index<0?day.news.asset:index,q=day.quotes[i];
  return <div className="closing-news"><b>{companies[i].ticker} · {reversed?g.L('Retournement','Reversal'):source(g,day,i,q)}</b>
    <span>{story(g,day,q,i)}</span>{q.earnings&&<span className="sales">{sales(g,q)}</span>}<small>{g.L('Ouverture → Réaction → Clôture','Open → Reaction → Close')}</small>
    <b>{g.money(q.open)} → {g.money(q.reaction)} → {g.money(q.close)}</b></div>;
}

export function WireTip({b}:Props){
  const {L,briefs}=useGuide(),m=b.market;
  if(b.trip?.supply!=='wire'||m.day>=5)return null;
  const {news}=calendar(m.cycle??0,m.day+1);
  return <div className="dispatch"><b>{L('Dépêche de demain','Tomorrow’s headline')}</b><p>{briefs[news.asset][news.up?0:1]}</p></div>;
}
export function planName(L:Lang['L'],kind:Plan['kind']){
  return {dip:L('Achat sur repli','Buy the dip'),stop:L('Stop de vente','Stop loss'),take:L('Prise de gains','Take profit'),short:L('Vente à découvert','Short sale')}[kind];
}
export function Strategy({b}:Props){
  const {L,money}=useGuide(),{market:m,id:i,me:p}=b;
  const pending=p.plan,open=last(m.charts[i]),current=pending?.asset===i?pending:undefined;
  const [kind,select]=useState<Plan['kind']>(current?.kind??'dip'),[qty,size]=useState(current?.qty??1);
  if(!supports(m,'dip'))return null;
  const trigger=threshold(open,kind),max=planLimit(m,p,i,kind);
  const locked=p.ready||b.busy||!!(b.online&&!b.seconds);
  const hint={
    dip:L('Achète à −3 % si le titre passe par ce prix.','Buy at −3% if the price reaches that level.'),
    stop:L('Vends à −3 % pour limiter une perte.','Sell at −3% to limit a loss.'),
    take:L('Vends à +5 % pour sécuriser un gain.','Sell at +5% to lock in a gain.'),
    short:L('Tu gagnes si le cours baisse et perds s’il monte. Solde à la clôture, exposition limitée à tes liquidités.','Profit on a drop, lose on a rise. Settled at the close, limited to your cash.'),
  };
  return <details className="strategy" open={pending?.asset===i||undefined}>
    <summary>{L('Stratégie du jour','Daily strategy')} · {pending?companies[pending.asset].ticker:'0 / 1'}</summary>
    <div className="plan-grid">{plans.map(key=>{
      const allowed=supports(m,key);
      return <button key={key} aria-pressed={kind===key} disabled={!allowed} onClick={()=>{select(key);size(1)}}>
        {key==='short'||key==='stop'?<ArrowDownRight size={16}/>:<ArrowUpRight size={16}/>}{planName(L,key)}{!allowed&&' · '+planLevel(key)}
      </button>;
    })}</div>
    <p>{hint[kind]}</p>
    <small>{L('Un seul plan. Expire si les titres ou le solde manquent après tes ordres manuels.','One plan. Expires if shares or cash are short after manual trades.')}</small>
    {max>0?<><div className="line"><b>{qty} × {money(trigger)}</b><span>{L('Frais','Fees')} · {money(fee(m,qty*trigger))}</span></div>
      {max>1&&<input className="size-range" aria-label={L('Quantité de la stratégie','Strategy quantity')} type="range" min={1} max={max} value={Math.min(qty,max)} onChange={e=>size(+e.target.value)}/>}
      <button className="secondary" disabled={locked||qty>max} onClick={()=>b.act({kind:'plan',plan:{kind,asset:i,qty}})}>
        {pending?L('Remplacer','Replace'):L('Programmer','Schedule')} · {planName(L,kind)}</button></>:
      <small>{L('Liquidités ou titres insuffisants.','Insufficient cash or shares.')}</small>}
    {pending&&<button className="text warn" disabled={locked} onClick={()=>b.act({kind:'plan',plan:null})}>
      {L('Annuler','Cancel')} · {planName(L,pending.kind)} · {pending.qty} {companies[pending.asset].ticker}</button>}
  </details>;
}
