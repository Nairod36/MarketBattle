import {Rules,difficultyName} from './ExchangeUI';
import type {Difficulty} from './market';
import {useLocale} from './Language';
import {bonusHand} from './career';
import {useGuide} from './guide';
import {useState,type CSSProperties} from 'react';
import {Check,ChevronRight,Crown,Lock,Layers,Flag,Trophy,Wallet,ArrowUpRight,ArrowDownRight} from 'lucide-react';
import {available,companies,deck,DAYS,last,START,value,type Card,type Player} from './engine';
import {soloTarget,unlocked} from './circuit';
import {CardIcon,Face} from './Sprites';
import {Pixel} from './Art';

import {Counter} from './Studio';
import type {BattleState as B} from './useBattle';

type Props={b:B};
export function Race({b}:{b:B}){
  const {t,rivals,money,signed,L}=useGuide();
  const total=value(b.me,b.market),r=b.rival && rivals[b.rival.id];
  const solo=b.mode==='solo';
  const other=solo && !r?b.targetCash:b.other;
  const gap=total-other;
  const rival=r?.name??(solo?t('Objectif'):b.local?t('Joueur {n}',{n:2-b.seat}):t('Adversaire'));
  return <div className={b.openingCash>START?'wallet race high-stake':'wallet race'} style={{'--foe':r?.color??'#fe8ab7'} as CSSProperties}>
    <div className="scoreboard">
      <button className="my-score" onClick={()=>b.show('orders')} aria-label={t('Voir le capital et les ordres')}>
        <span className="avatar"><Pixel name="avatar" size={34}/></span>
        <span><small>{b.local?t('Joueur {n}',{n:b.seat+1}):t('Toi')}</small><strong><Counter amount={total}/></strong></span>
      </button>
      <button className="score-gap" onClick={()=>b.show(b.lastReport?'recap':solo?'league':'duel')}>
        <span>VS</span>{gap!==0 && <small className={gap>0?'up':'down'}>{signed(gap)}</small>}
      </button>
      <button className="foe-score" onClick={()=>b.show(solo?'league':'duel')}>
        <span><small>{rival}</small><strong><Counter amount={other}/></strong></span>
        {b.rival?<Face id={b.rival.id}/>:<Pixel name="trophy" size={32}/>}
      </button>
    </div>
    <div className="tug"><i style={{width:Math.min(96,Math.max(4,50+gap*200/b.openingCash))+'%'}}/></div>
    <div className="match-info">
      <button onClick={()=>b.show('orders')}><Wallet size={15}/>{t('Dispo')} <b>{money(b.me.cash)}</b></button>
      <button onClick={()=>b.show(solo?'league':'duel')}><Crown size={15}/>{difficultyName(L,b.market.difficulty)} · {solo?t('{amount} min.',{amount:money(b.targetCash,0)}):money(20000,0)}<ChevronRight size={14}/></button>
    </div>
  </div>;
}

export function League({b}:{b:B}){
  const {t,rivals,money}=useLocale();
  const current=b.market.difficulty??'beginner';
  const [difficulty,change]=useState<Difficulty>(current);
  const [pick,choose]=useState<number|null>(null);
  const active=b.rival?.id;
  const played=b.me.trades.length || b.me.guess || b.me.card || b.day>1;
  return <>
    <Rules value={difficulty} onChange={d=>{change(d);if(pick===null)choose(active??0)}}/>
    <p>{t('Termine les cinq jours avec')} <b>{t('{amount} ou plus',{amount:money(soloTarget(b.soloCapital),0)})}</b> {t('et dépasse ton rival pour débloquer le suivant.')}</p>
    <div className="ladder">
      {rivals.map((r,id)=>{
        const won=b.medals.includes(id),locked=!unlocked(id,b.medals),isActive=id===active;
        return <button key={r.name} style={{'--accent':r.color} as CSSProperties} disabled={locked} aria-pressed={pick===id || (pick===null && isActive)}
          onClick={()=>choose(id)}>
          <Face id={id} size={54}/>
          <span><small>{id+1} · {r.arena}</small><b>{r.name} <em>{r.style}</em></b>
            <small>{locked?t('Bats {name} pour débloquer',{name:rivals[id-1].name}):r.bio}</small></span>
          {locked?<Lock/>:won?<Trophy/>:isActive?<Flag/>:<ChevronRight/>}
        </button>;
      })}
    </div>
    {pick!==null && (pick!==active || b.finished || difficulty!==current) ? <>
      {!!played && !b.finished && <p className="warn">{t('Ce défi remplacera ta partie rapide en cours.')}</p>}
      <button className="primary" onClick={()=>b.reset('solo',pick,difficulty)}>{t('Défier {name}',{name:rivals[pick].name})} · {money(b.soloCapital,0)}</button>
    </>:<button className="primary" onClick={()=>b.show(null)}>{b.finished?t('Voir le résultat'):t('Retour au marché')}</button>}
    {b.active&&<button className="text" onClick={b.teach}>{t('Comment jouer ?')}</button>}
  </>;
}

export function CardButton({b}:Props){
  const {t,cards}=useLocale();
  const {names}=useGuide(),extra=b.trip?.card;
  const n=deck.filter(c=>available(b.me,c)).length+(b.trip?bonusHand(b.career).length:0);
  return <button data-step="cards" className={'pocket '+(b.me.card??'')} onClick={()=>{b.show('cards');b.haptic(8)}} aria-label={t('Cartes tactiques · {n} disponibles',{n})}>
    {extra?<Layers size={24}/>:b.me.card?<CardIcon card={b.me.card} size={30}/>:<><Layers size={22}/><i>{n}</i></>}
    {extra?names[extra]:b.me.card?cards[b.me.card].name:t('Cartes')}
  </button>;
}
export function CardHand({b}:Props){
  const {t,cards,money}=useLocale();
  const p=b.me;
  const used=p.card;
  const [pick,choose]=useState<Card|undefined>(used);
  const n=p.holdings.filter(Boolean).length;
  const ready=!b.busy && !p.ready && !used && (!b.online || b.seconds>0);
  const status={
    guard:n?t('Protection sur la perte nette du jour.'):t('Achète un titre avant la clôture pour être exposé.'),
    boost:p.guess?t('Prono validé · {ticker}',{ticker:companies[b.market.news.asset].ticker}):t('Pense à faire ton pronostic avant de clôturer.'),
    trio:n>=3?t('Trois titres en main. Il faut deux hausses !'):t('{n} / 3 titres différents en main.',{n}),
  };
  return <>
    <p>{t('Une carte par jour, une utilisation par carte. Tu gardes tes trois ordres.')}</p>
    <div className="hand-list">
      {deck.map(id=>{
        const active=used===id,spent=p.history?.find(r=>r.card===id);
        return <button key={id} className={id} aria-pressed={pick===id} disabled={!!spent || !!used && !active}
          onClick={()=>{choose(id);b.haptic(8)}}>
          <CardIcon card={id} size={56}/>
          <span><b>{cards[id].name}{active?' · '+t('En jeu'):spent?' · '+t('J')+spent.day:''}</b>
          <small>{spent?t('Bonus obtenu')+' · '+money(spent.cardGain??0):cards[id].text}</small></span>
          {spent || active || pick===id?<Check/>:<ChevronRight/>}
        </button>;
      })}
    </div>
    {pick && <div className="tactic-hint">{status[pick]}</div>}
    {used || !deck.some(c=>available(p,c))?<button className="secondary" onClick={()=>b.show(null)}>{t('Retour au marché')}</button>:
      <button className="primary" disabled={!pick || !ready} onClick={()=>pick && b.act({kind:'card',card:pick})}>
        {b.me.ready?t('Tour validé'):pick?t('Jouer {name} maintenant',{name:cards[pick].name}):t('Choisis une carte')}
      </button>}
  </>;
}

export function SecondStory({b}:Props){
  const {t,events}=useLocale();
  const event=b.market.event===undefined?undefined:events[b.market.event];
  if(!event)return null;
  return <button className="event-link" onClick={()=>b.inspect(event.asset)}>
    {event.up?<ArrowUpRight className="up"/>:<ArrowDownRight className="down"/>}
    <span><b>{t('Écho du marché')} · {companies[event.asset].ticker}</b><small>{event.headline}</small></span>
    <ChevronRight/>
  </button>
}

export function RivalReport({b,final=false}:Props & {final?:boolean}){
  const {t,cards,rivals,money,signed}=useLocale();
  if(!b.rival)return null;
  const {player,id}=b.rival,r=rivals[id];
  const gap=value(b.me,b.market)-b.other;
  const report=player.history?.at(-1);
  const focus=player.holdings.map((qty,i)=>({i,cost:qty*last(b.market.charts[i])})).sort((a,b)=>b.cost-a.cost)[0];
  return <div className="rival-report" style={{'--accent':r.color} as CSSProperties}>
    <div><Face id={id} size={42}/><span><b>{r.name} · {money(b.other)}</b>
      <small>{gap>0?t('{amount} d’avance',{amount:money(gap)}):gap<0?t('{amount} de retard',{amount:money(-gap)}):t('Égalité')}</small></span>
      <strong className={(report?.difference??0)>=0?'up':'down'}>{signed(report?.difference??0)}</strong></div>
    {final?<RaceChart me={b.me} rival={player}/>:<small>{focus.cost?t('Position principale')+' · '+companies[focus.i].ticker:t('Toutes ses actions ont été vendues.')}{report?.card?' · '+cards[report.card].name+' '+signed(report.cardGain??0):''}</small>}
  </div>;
}
function RaceChart({me,rival}:{me:Player;rival:Player}){
  const {t}=useLocale();
  const series=[me.values,rival.values],prices=series.flat();
  const opening=me.values[0]||START;
  const low=Math.min(...prices),high=Math.max(...prices,soloTarget(opening));
  const x=(i:number)=>8+304*i/DAYS,y=(n:number)=>68-(n-low)*60/(high-low||1);
  return <>
    <svg viewBox="0 0 320 80" role="img" aria-label={t('Évolution des deux portefeuilles sur cinq jours')}>
      <path d={'M8 '+y(opening)+'h304'} stroke="#42425d" strokeDasharray="4 4"/>
      {series.map((a,i)=><g key={i} style={{color:i?'var(--accent)':'var(--mint)'}}>
        <polyline points={a.map((v,j)=>x(j)+','+y(v)).join(' ')} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" pathLength={1} className="draw-line"/>
        {a.map((v,j)=><circle key={j} cx={x(j)} cy={y(v)} r="3" fill="currentColor"/>)}
      </g>)}
    </svg>
    <div className="chart-key"><b className="up">{t('Toi')}</b>{t('Jour 1 → Jour 5')}<b>Rival</b></div>
  </>
}
