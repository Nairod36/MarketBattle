import {useState,type CSSProperties} from 'react';
import {Flower2,ArrowRight,ArrowUpDown,Building2,Check,ChevronRight,Coins,Crown,Flame,
  Hourglass,KeyRound,Layers,Lock,Maximize,Medal,Monitor,NotebookPen,Orbit,
  Shirt,ShoppingBag,Sparkles,TrendingUp,Wallet,Star,Cat,Shield,Target,Coffee,Bot,Landmark,ChartNoAxesCombined} from 'lucide-react';
import {areas,themes,extras,odds,bonusHand,canUse,contracts,floors,milestones,objective,condition,reserve,rent,shop,towerPrice,triggerPrice,
  type Extra,type Item,type Contract,type Power,type Effect} from './career';
import {CardIcon} from './Sprites';
import {companies,value,deck,available,type Card} from './engine';
import {Studio,Bits} from './Studio';
import {LanguageSwitch} from './Language';
import {FloorArt} from './TowerScene';
import {useGuide} from './guide';
import type {BattleState as B} from './useBattle';

type Props={b:B};
const powerIcon={signal:Target,speed:Flame,maker:ArrowUpDown,dividend:Coins,cushion:Shield,extra:Layers};
export function Crest(){
  return <svg viewBox="0 0 80 44" width="49" height="29" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M2 42H78M6 38H74M8 38a32 32 0 0 1 64 0M29 38a11 11 0 0 1 22 0"/>
    {Array.from({length:9},(_,i)=><path key={i} transform={'rotate('+(i-4)*20+' 40 38)'} d="M40 27V6"/>)}
  </svg>;
}
function BadgeItem({id}:{id:Item}){
  const s=shop[id];
  const Icon=s.slot==='cat'?Cat:s.slot==='wear'?Shirt:id==='coffee'?Coffee:id==='droid'?Bot:id==='globe'?Orbit:
    id==='coupon'?Shield:id==='rally'?TrendingUp:id==='conviction'?Target:id==='grant'?Coins:id==='autopilot'?ArrowUpDown:Monitor;
  return <span className="token-icon" style={{'--ink':s.color} as CSSProperties}><Icon size={26}/></span>;
}
function Stats({b}:Props){
  const {money,L}=useGuide(b.career.theme),c=b.career;
  return <div className="estate-stats">
    <span><Wallet size={19}/>{L('Capital','Capital')} <b>{money(c.trip?value(c.trip.players[0],c.trip.market):c.bank)}</b></span>
    <span><Star size={18} fill="currentColor"/>{L('Points','Points')} <b>{c.points}</b></span>
  </div>;
}
export function Campaigns({b}:Props){
  const {L,meta}=useGuide();
  return <nav className="theme-choice" aria-label={L('Campagnes','Campaigns')}>
    {themes.map(theme=>{
      const c=b.save.campaigns[theme],Icon=theme==='london'?Landmark:theme==='cyber'?Orbit:Flower2;
      return <button key={theme} aria-pressed={b.career.theme===theme} onClick={()=>b.selectCareer(theme)}>
        <Icon size={17}/><span>{meta[theme].city}<small>{c.owner?'★ ':''}{c.trip?L('Jour ','Day ')+c.trip.market.day:c.rep+' XP'}</small></span>
      </button>;
    })}
  </nav>;
}
export function CareerHome({b}:Props){
  const {L,tower,places,features,money,t,campaign}=useGuide(b.career.theme),c=b.career,r=c.trip,n=c.floor,next=milestones[b.level];
  const min=milestones[b.level-1],goal=next??(towerPrice+reserve);
  const progress=next?((c.rep-min)/(goal-min)):c.owner?1:Math.min(1,c.bank/goal);
  return <main className="estate">
    <Campaigns b={b}/>
    <section className="property panel">
      <button className="estate-title" onClick={()=>b.show('tower')}><Crest/><span><small>{tower}</small>
        <strong>{places[n-1]}</strong></span><span className="floor-sign">{c.owner?<Crown size={20}/>:<ArrowUpDown size={17}/>}{floors[n-1]||L('RDC','G')}</span></button>
      <div className="scene home-scene" key={c.theme+n}>
        <Studio b={b}/>
        <div className="scene-top"><LanguageSwitch/><button className="expand" aria-label={t('Agrandir la scène')} onClick={()=>b.show('scene')}><Maximize size={17}/></button></div>
      </div>

      <Stats b={b}/>
      <button className="level-track" onClick={()=>b.show('tower')}>
        <span className="rank-medal">{c.owner?<Crown/>:b.level}</span>
        <span><span><b>{c.owner?L('Propriétaire','Owner'):next?places[b.level]:L('Acheter la tour','Buy the tower')}</b>
          <small>{c.owner?c.rep+' XP':next?c.rep+' / '+next+' XP':money(c.bank,0)+' / '+money(goal,0)}</small></span>
          <i><em style={{width:100*progress+'%'}}/></i>
          <small>{next?features[b.level]:c.owner?L('Loyers par contrat actif','Rent per traded contract')+' · '+money(rent):L('Prix de vente','Sale price')+' · '+money(towerPrice)}</small>
        </span><ChevronRight size={17}/>
      </button>
    </section>
    <section className="estate-menu">
      <div className="estate-nav">
        <button onClick={()=>b.show('tower')}><Building2/>{L('Ascenseur','Elevator')}</button>
        <button onClick={()=>b.show('store')}><ShoppingBag/>{L('Boutique','Shop')}</button>
        <button onClick={()=>b.show('ledger')}><ChartNoAxesCombined/>{L('Bilan','History')}</button>
      </div>
      <div className="brief panel">
        <div className="brief-top"><span className="portrait"/><span><strong>Mia</strong><small>{L('Contrat','Contract')} #{c.played+1}</small></span>
          {c.streak>0&&<b><Flame size={17}/>{c.streak}</b>}</div>
        <p><b className="campaign-color">{campaign.style} · </b>{campaign.passive}</p>
        <small>{r?L('Ta séance est sauvegardée. Tu peux reprendre où tu en étais.','Your contract is saved. Pick up where you left off.'):
          c.owner?L('Toute la tour est à toi. Un seul ordre suffit pour toucher tes loyers à la clôture du contrat.','You own the whole tower. Place a trade to collect rent at the end of the contract.'):
          !c.played?L('Pars de 40 $, monte six paliers et achète le bâtiment. Chaque campagne a sa propre sauvegarde.','Start with $40, climb six ranks and buy the building. Each campaign saves separately.'):
          L('Les gains et pertes suivent ta campagne.','Profits and losses stay in this campaign.')}</small>
        <button className="primary" onClick={()=>r?b.resume():b.show('contracts')}>
          {r?L('Reprendre · Jour ','Resume · Day ')+r.market.day:L('Choisir un contrat','Choose a contract')}<ArrowRight size={21}/>
        </button>
        {b.level===6&&!c.owner&&!r&&<button className="text up" onClick={()=>b.show('tower')}><KeyRound/>{L('Acheter la tour','Buy the tower')}</button>}
      </div>
      <button className="estate-tip" onClick={()=>b.show('rules')}><NotebookPen size={16}/>{L('Guide de carrière','Career guide')}</button>
    </section>
  </main>;
}
export function CareerHUD({b}:Props){
  const {L,money,jobs,t,campaign}=useGuide(b.career.theme),r=b.trip!,total=value(b.me,b.market),met=total>=r.target&&condition(r);
  return <div className="wallet race career-score">
    <div className="scoreboard">
      <button className="my-score" onClick={()=>b.show('orders')}><Wallet/><span><small>{t('Capital total')}</small><strong>{money(total)}</strong></span></button>
      <button className="score-gap" onClick={()=>b.show('runInfo')}><Building2 size={21}/><small>#{b.career.played+1}</small></button>
      <button className="foe-score" onClick={()=>b.show('runInfo')}><span><small>{met?'✓ ':''}{jobs[r.contract]}</small><strong>{money(r.target)}</strong></span><Target/></button>
    </div>
    <div className="tug"><i style={{width:Math.min(100,100*total/r.target)+'%'}}/></div>
    <div className="match-info">
      <button onClick={()=>b.show('orders')}><Coins size={16}/>{t('Dispo')} <b>{money(b.me.cash)}</b></button>
      <button onClick={()=>b.show('runInfo')}><Sparkles size={16}/>{!r.skillDay?campaign.skill:L('Talents','Talents')}{r.auto?' · AUTO':''} · {r.picks.length} <ChevronRight size={14}/></button>
    </div>
  </div>;
}
function Contracts({b}:Props){
  const {L,money,jobs,constraints,campaign}=useGuide(b.career.theme),c=b.career;
  const [id,pick]=useState<Contract>('calm');
  return <>
    <p>{L('Ton capital de départ est celui du dernier contrat, moins tes achats. Au jour 5, tu gardes la valeur finale, même en cas de perte.','Start with your previous balance minus purchases. After day 5, the closing value carries over, including losses.')}</p>
    <div className="select-list">{(Object.keys(contracts) as Contract[]).map(key=>{
      const fee=contracts[key].fee+Math.min(c.streak,5)*100;
      const Icon=key==='calm'?Target:key==='dash'?Hourglass:Layers;
      return <button key={key} aria-pressed={id===key} onClick={()=>pick(key)}><Icon/>
        <span><b>{jobs[key]} · {money(objective(c,key))}</b><small>{constraints[key]}</small>
          <small className="gold">+{money(fee,0)} · +{contracts[key].bonus} XP</small></span>{key===id?<Check/>:<ChevronRight/>}</button>;
    })}</div>
    <small>{campaign.skill} · {campaign.effect}</small>
    <small>{L('Deux tirages de talents, aux jours 2 et 4. Les cartes sont renouvelées à chaque contrat.','Draft talents on days 2 and 4. Cards refresh at the start of each contract.')}</small>
    <button className="primary" onClick={()=>b.begin(id)}>{L('Signer','Sign contract')} · {money(c.bank)}<ArrowRight/></button>
  </>;
}
export function PowerDraft({b}:Props){
  const {L,perks}=useGuide(b.career.theme),r=b.trip!;
  const [chosen,pick]=useState<Power>();
  return <>
    <h3 className="gold">{L('Choisis ton talent','Pick a talent')}</h3>
    <small>{L('Effet actif dès l’ouverture et jusqu’à la fin du contrat.','Active from the next opening until this contract ends.')}</small>
    <div className="select-list">{r.offers.map(id=>{
      const Icon=powerIcon[id];
      return <button key={id} aria-pressed={id===chosen} onClick={()=>pick(id)}><Icon/><span><b>{perks[id][0]}</b>
        <small>{perks[id][1]}</small></span>{id===chosen?<Check/>:<ChevronRight/>}</button>;
    })}</div>
    <button className="primary" disabled={!chosen} onClick={()=>b.nextSession(chosen)}>{L('Ouvrir le jour ','Start day ')+b.day}<ArrowRight/></button>
  </>;
}
export function EffectLine({effect}:{effect?:Effect}){
  const {money,names,L}=useGuide();
  if(!effect||!effect.extra&&!effect.perks&&!effect.auto&&!effect.special&&!effect.skill)return null;
  return <div className="bonus-log">
    {(!!effect.special||effect.skill)&&<span>{L('Campagne','Campaign')} <b>+{money(effect.special)}</b></span>}
    {effect.extra&&<span>{names[effect.extra]} <b>+{money(effect.cardGain)}</b></span>}
    {!!effect.perks&&<span>{L('Talents et bonus','Talents and boosts')} <b>+{money(effect.perks)}</b></span>}
    {effect.auto&&<span>AUTO · {effect.auto.qty} {companies[effect.auto.asset].ticker} <b>{effect.filled?L('Exécuté','Filled'):L('Expiré','Expired')}</b></span>}
  </div>;
}
export function ActiveContract({b}:Props){
  const {jobs,L,money,perks,constraints,names,details,campaign}=useGuide(b.career.theme),r=b.trip!;
  const extra=b.career.owned.filter(id=>shop[id].slot==='boost');
  return <>
    <div className="callout"><Target/><div><b>{jobs[r.contract]} · {money(r.target)}</b>
      <p>{constraints[r.contract]} {r.contract==='blend'&&Math.min(3,r.progress)+' / 3'} {r.contract!=='calm'&&condition(r)&&'✓'}</p></div></div>
    <div className="skill-block"><b>{campaign.skill} · {L('1 fois par contrat','Once per contract')}</b>
      <p>{campaign.effect}</p>
      <button className="secondary" disabled={!!r.skillDay} onClick={b.skill}><Sparkles size={18}/>{r.skillDay?L('Utilisé au jour ','Used on day ')+r.skillDay:L('Activer maintenant','Activate now')}</button>
      <small>{campaign.passive}</small>
    </div>
    {r.auto&&<button className="secondary" onClick={()=>b.inspect(r.auto!.asset)}>AUTO · {companies[r.auto.asset].ticker} · {money(triggerPrice(r.market,r.auto))}<ChevronRight/></button>}
    <h3>{L('Talents du contrat','Contract talents')}</h3>
    {!r.picks.length&&<small>{L('Premier tirage après la première clôture.','First draft after the first close.')}</small>}
    {r.picks.map(id=><div className="callout" key={id}><Sparkles/><div><b>{perks[id][0]}</b><p>{perks[id][1]}</p></div></div>)}
    {extra.map(id=><div key={id}><b>{names[id]}</b><p>{details[id]}</p></div>)}
    <button className="primary" onClick={()=>b.show(null)}>{L('Retour au marché','Back to market')}</button>
    <button className="text" onClick={()=>b.go('career')}><Building2 size={18}/>{L('Revenir à la tour','Return to the tower')}</button>
  </>;
}
function Store({b}:Props){
  const {L,money,names,details}=useGuide(b.career.theme),c=b.career;
  const sections=[L('Style','Style'),L('Bureau','Desk'),L('Cartes','Cards'),L('Bonus','Boosts')];
  const [tab,set]=useState(0),[pick,select]=useState<Item>();
  const [bought,confirm]=useState<Item>();
  const id=pick??(['ember','coffee','coupon','grant'] as Item[])[tab];
  const s=shop[id],owned=c.owned.includes(id),selected=Object.values(c.look).includes(id);
  const price=(key:Item)=>[shop[key].cash?money(shop[key].cash,0):'',shop[key].points?shop[key].points+' pts':''].filter(Boolean).join(' + ');
  const available=canUse(c,id);
  const label=selected?L('Équipé','Equipped'):owned?(available?L('Équiper','Equip'):L('Acquis','Owned')):
    b.level<s.level?L('Rang ','Rank ')+s.level:c.trip?L('Entre deux contrats','Between contracts'):
    c.points<s.points?L('Points insuffisants','Not enough points'):c.bank-s.cash<reserve?L('Réserve minimale de 20 $','Keep a $20 reserve'):
    L('Acheter · ','Buy · ')+price(id);
  return <>
    <Stats b={b}/>
    <nav className="store-tabs">{sections.map((label,i)=><button key={i} aria-pressed={tab===i} onClick={()=>{set(i);select(undefined);confirm(undefined)}}>{label}</button>)}</nav>
    <div className="shelves">{(Object.keys(shop) as Item[]).filter(key=>[['wear','cat'],['prop'],['card'],['boost']][tab].includes(shop[key].slot)).map(key=>
      <button key={key} aria-pressed={key===id} onClick={()=>{select(key);confirm(undefined)}}>
        <BadgeItem id={key}/><strong>{names[key]}</strong>
        <small>{Object.values(c.look).includes(key)?<Check size={16}/>:c.owned.includes(key)?L('Acquis','Owned'):shop[key].level>b.level?<><Lock size={12}/>{L('Rang ','Rank ')}{shop[key].level}</>:price(key)}</small>
      </button>)}</div>
    <div className="item-detail">
      <b>{names[id]} {bought===id&&<span className="up">✓ {L('Enregistré','Saved')}</span>}</b>
      <small>{details[id]??(s.slot==='wear'?L('Sweat et fauteuil assortis.','Matching hoodie and chair.'):
        s.slot==='cat'?L('Pelage de ton compagnon.','Your cat’s coat.'):L('Décoration du bureau.','Desk decoration.'))}
        {s.slot==='card'&&L(' Une fois par contrat.',' Once per contract.')}
      </small>
    </div>
    <button className="primary" disabled={selected||!available} onClick={()=>{b.purchase(id);confirm(id)}}>{label}</button>
    <small>{L('Apparences dans tous les modes. Cartes et bonus réservés à la carrière. Les achats utilisent uniquement tes gains fictifs.','Looks apply in all modes. Cards and boosts are career only. Purchases use play money and earned points.')}</small>
  </>;
}

function Tower({b}:Props){
  const {L,places,features,money,tower}=useGuide(b.career.theme),c=b.career;
  const [sign,ask]=useState(false);
  const ready=!c.trip&&b.level===6&&c.bank>=towerPrice+reserve;
  return <>

    <div className={'deed '+(c.owner?'owned':'')}>
      {c.owner?<><Bits/><Crown size={34}/></>:<Crest/>}
      <small>{c.owner?L('Titre de propriété','Title deed'):L('Objectif de carrière','Career goal')}</small>
      <h3>{tower}</h3>
      <p>{c.owner?L('Tu possèdes les 25 étages. Loyers par contrat avec au moins un ordre.','You own all 25 floors. Rent per contract with at least one trade.')+' +'+money(rent):
        L('Atteins le rang 6 et achète la tour pour 180 $. Garde 20 $ pour ton prochain contrat.','Reach rank 6 and buy the tower for $180. Keep $20 for your next contract.')}</p>
      {!c.owner&&<><span>{L('Rang ','Rank ')}{b.level}/6 · {money(c.bank)} / {money(towerPrice+reserve,0)}</span>
        {b.level===6&&<button className="primary" disabled={!ready} onClick={()=>sign?b.own():ask(true)}>{c.trip?L('Termine ton contrat','Finish your contract'):sign?L('Signer pour 180 $','Sign for $180'):L('Acheter la tour','Buy the tower')}</button>}</>}
    </div>
    <div className="lift">{milestones.map((xp,i)=>{
      const locked=i>=b.level;
      return <button key={i} disabled={locked} aria-pressed={i===c.floor-1} onClick={()=>b.travel(i+1)}>
        <span className="floor-thumb"><FloorArt level={i+1} theme={b.career.theme}/><b>{floors[i]||L('RDC','G')}</b></span>
        <span><b>{places[i]} · {areas[i]} m²</b><small>{features[i]}</small>
        {locked&&<small className="gold">{xp} XP</small>}</span>
        {locked?<Lock/>:c.floor===i+1?<Check/>:<ChevronRight/>}
      </button>;
    }).reverse()}</div>
    <small>{L('Revisite les étages débloqués avec ton matériel actuel. Les étages sont accessibles à partir des seuils d’XP de carrière.','Revisit unlocked floors with your current gear. Floors open as you gain career XP.')}</small>
  </>;
}
function Ledger({b}:Props){
  const {L,money,signed,jobs}=useGuide(b.career.theme),c=b.career;
  const history=[...c.log].reverse(),values=[history[0]?.opening??c.bank,...history.map(r=>r.bank)];
  if(values.at(-1)!==c.bank)values.push(c.bank);
  const lo=Math.min(...values),range=Math.max(...values)-lo;
  const points=values.map((v,i)=>(10+300*i/Math.max(1,values.length-1))+','+(range?84-72*(v-lo)/range:46)).join(' ');
  return <>
    <Stats b={b}/>
    <div className="ledger">
      <div className="line">{L('Capital après contrat','Balance after each contract')}<b>{money(c.bank)}</b></div>
      <svg viewBox="0 0 320 94" aria-hidden="true"><path d="M0 12H320M0 48H320M0 84H320" stroke="#ffffff22"/>
        <polyline points={points} fill="none" stroke="#55e3be" strokeWidth="3" strokeLinejoin="round" className="draw-line" pathLength="1"/>
        {points.split(' ').map((pt,i)=><circle key={i} cx={pt.split(',')[0]} cy={pt.split(',')[1]} r="3" fill="#ffd58c"/>)}
      </svg>
      <div className="line"><small>{L('Record','Best')} · {money(c.peak)}</small><small>{c.rep} XP · {c.won}/{c.played} {L('réussis','won')}</small></div>
    </div>
    <h3>{L('Derniers contrats','Recent contracts')}</h3>
    {!c.log.length&&<p>{L('Ton premier bilan apparaîtra après cinq jours de marché.','Complete five days of trading to see your first report.')}</p>}
    {c.log.map(line=><div key={line.id} className="line"><span>#{line.id} {jobs[line.contract]}{line.win&&<Medal size={16} className="gold"/>}</span>
      <div><b>{money(line.bank)}</b><small className={line.bank<line.opening?'down':'up'}> {signed(line.bank-line.opening)}</small></div></div>)}
    <small>{L('Le bilan conserve les 30 derniers contrats sur cet appareil. Les achats réduisent le capital disponible.','The last 30 contracts are stored on this device. Purchases reduce your available balance.')}</small>
  </>;
}
function Settlement({b}:Props){
  const {money,L,places,features,jobs,signed} =useGuide(b.career.theme),line=b.career.log[0];
  if(!line)return null;
  const rescue=line.bank-line.closing-line.fee-line.rent;
  return <>
    <div className="deed">{line.win&&<Bits/>}<small>{jobs[line.contract]} · #{line.id}</small>
      <h3>{line.win?L('Contrat réussi','Contract complete'):L('Objectif manqué','Target missed')}</h3>
      <strong>{money(line.bank)}</strong><span>{signed(line.bank-line.opening)} · +{line.xp} XP · +{line.points} pts</span>
    </div>
    {line.level>line.before&&<button className="move-in" onClick={()=>b.show('tower')}><span className="floor-thumb"><FloorArt level={line.level} theme={b.career.theme}/></span>
      <span><small>{L('Nouvel étage','New floor')}</small><b>{places[line.level-1]}</b><small>{features[line.level-1]}</small></span><KeyRound/></button>}
    <div className="line">{L('Clôture / Cible','Close / Target')}<b>{money(line.closing)} / {money(line.target)}</b></div>
    <EffectLine effect={line.effect}/>
    <div className="line">{L('Prime de contrat','Contract reward')}<b>+{money(line.fee)}</b></div>
    {!!line.rent&&<div className="line">{L('Loyers','Rent')}<b>+{money(line.rent)}</b></div>}
    {rescue>0&&<div className="line">{L('Aide de reprise','Recovery grant')}<b>+{money(rescue)}</b></div>}
    <button className="primary" onClick={()=>b.show(null)}>{L('Retour à la tour','Back to the tower')}<ArrowRight/></button>
    <button className="text" onClick={()=>b.show('store')}><ShoppingBag size={19}/>{L('Boutique','Shop')}</button>
  </>;
}
export function CareerGuide({b}:Props){
  const {L,campaign}=useGuide(b.career.theme);
  return <>
    <h3>{campaign.tower} · {campaign.style}</h3><p>{campaign.passive} {campaign.skill} · {campaign.effect}</p>
    <p>{L('Chaque campagne a son capital, ses achats et ses étages. Signe des contrats de cinq jours. Atteins la cible et remplis la condition du contrat pour gagner la prime. Une série ajoute 1 $ par victoire précédente, jusqu’à 5 $.','Each campaign has its own balance, purchases and floors. Sign five-day contracts. Reach your target and meet the contract condition to earn the reward. Win streaks add $1 per prior win, up to $5.')}</p>
    <p>{L('Touche une entreprise pour acheter ou vendre. Lis les nouvelles de Mia et prédis la hausse ou la baisse. Le moniteur change de titre au toucher. Touche le personnage pour changer de tenue.','Tap a company to trade. Read Mia’s news and predict up or down. Tap the monitor to cycle stocks or the trader to change outfits.')}</p>
    <p>{L('Au jour 2 puis au jour 4, choisis un talent aléatoire pour le reste du contrat. Les talents disparaissent à la fin, tes achats restent. Les cartes sont utilisables une fois par contrat, une seule par jour.','On days 2 and 4, draft a talent for the rest of the contract. Talents expire, purchases stay. Play each card once per contract, one per day.')}</p>
    <p>{L('Quêtes, urgences et bons pronostics rapportent de l’XP. Un contrat avec au moins un ordre rapporte aussi 30 XP. Tu reçois un point par tranche de 25 XP du contrat et deux points en cas de réussite. Dépenser des points ne retire pas d’XP.','Quests, rushes and correct predictions earn XP. Place a trade to earn another 30 XP at settlement. Each 25 XP per contract earns a point, plus two for success. Spending points never reduces XP.')}</p>
    <p>{L('Après le jour 5, tes actions sont converties en argent fictif. Les pertes te suivent, avec un minimum de 20 $ garanti. À 3 300 XP, tu peux acheter la tour pour 180 $ et toucher 6 $ par contrat avec ordre.','After day 5, holdings convert to play money. Losses carry over with a $20 minimum. At 3,300 XP you can buy the tower for $180 and collect $6 per contract with a trade.')}</p>
  </>;
}
export const careerPanels={contracts:Contracts,store:Store,tower:Tower,ledger:Ledger,settlement:Settlement,runInfo:ActiveContract};


export function CareerTrade({b,buy,qty}:{b:B;buy:boolean;qty:number}){
  const {money,L}=useGuide();
  const [step,pick]=useState(-3);
  const r=b.trip!,m=r.market,id=b.id,p=b.me;
  const order={asset:id,qty,side:buy?'buy' as const:'sell' as const,percent:buy?-Math.abs(step):step};
  const price=triggerPrice(m,order);
  const allowed=buy?p.cash>=qty*price:p.holdings[id]>=qty;
  return <>
    {b.level>=3&&<div className="line"><span><TrendingUp size={18}/>{L('Probabilité de hausse','Chance of a rise')}</span><b>{odds(m,id)} %</b></div>}
    {b.level>=2&&m.day<5&&<details className="conditional" open={r.auto?.asset===id}>
      <summary>{L('Ordre automatique','Conditional order')} {r.auto?'· '+companies[r.auto.asset].ticker:''}</summary>
      <p>{L('Un ordre en plus à la clôture, si le seuil est franchi et le solde ou les titres suffisent. Expire ce soir.','One extra order at the close if the threshold is met and cash or shares are available. Expires today.')}</p>
      <div>{(buy?[-9,-6,-3]:[-9,-6,-3,3,6,9]).map(n=><button key={n} aria-pressed={order.percent===n} onClick={()=>pick(n)}>{n>0?'+':''}{n}%</button>)}</div>
      <button className="secondary" disabled={!allowed} onClick={()=>b.automate(order)}>{r.auto?L('Remplacer','Replace'):L('Programmer','Schedule')} · {qty} {companies[id].ticker} {order.percent<0?'≤':'≥'} {money(price)}</button>
      {r.auto&&<button className="text warn" onClick={()=>b.automate()}>{L('Annuler l’ordre automatique','Cancel conditional order')}</button>}
    </details>}
  </>;
}
export function CareerHand({b}:Props){
  const {L,names,details,cards,t}=useGuide();
  const r=b.trip!,p=b.me,availableExtras=bonusHand(b.career);
  const extra=extras.filter(id=>b.career.owned.includes(id));
  const [chosen,pick]=useState<Card|Extra>();
  const active=r.card??p.card;
  const all=[...deck,...extra];
  const free=(id:Card|Extra)=>isExtra(id)?availableExtras.includes(id):available(p,id);
  const label=(id:Card|Extra)=>isExtra(id)?names[id]:cards[id].name;
  return <>
    <small>{L('Une carte par jour, chacune une fois par contrat.','One card per day, each once per contract.')}</small>
    <div className="select-list">{all.map(id=>
      <button key={id} aria-pressed={id===(active??chosen)} disabled={active?active!==id:!free(id)} onClick={()=>pick(id)}>
        {isExtra(id)?<BadgeItem id={id}/>:<CardIcon card={id} size={42}/>}
        <span><b>{label(id)}{active===id?' · '+t('En jeu'):!free(id)?' · ✓':''}</b>
        <small>{isExtra(id)?details[id]:cards[id].text}</small></span>
        {id===(active??chosen)?<Check/>:<ChevronRight/>}
      </button>)}</div>
    {!extra.length&&<small>{L('Débloque plus de cartes à la boutique de la tour.','Unlock more cards in the tower shop.')}</small>}
    {active||!all.some(free)?<button className="secondary" onClick={()=>b.show(null)}>{t('Retour au marché')}</button>:
      <button className="primary" disabled={!chosen} onClick={()=>{
        if(chosen)isExtra(chosen)?b.useCard(chosen):void b.act({kind:'card',card:chosen});
      }}>{chosen?t('Jouer {name} maintenant',{name:label(chosen)}):t('Choisis une carte')}</button>}
  </>;
}
function isExtra(id:Extra|Card):id is Extra{return (extras as readonly string[]).includes(id);}
