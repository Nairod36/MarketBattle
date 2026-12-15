import {Company,Rules,Strategy,WireTip,difficultyName,planName} from './ExchangeUI';
import type {Difficulty} from './market';
import {useLocale,LanguageOptions,LanguageSwitch} from './Language';
import {useState,useEffect,useRef,type ReactNode} from 'react';
import {AlarmClock,Check,ChevronRight,CircleHelp,Minus,Plus,RotateCcw,Share2,Smartphone,Swords,Trophy,Volume2,VolumeX,X,Zap,Wifi,Vibrate,Clapperboard} from 'lucide-react';
import {Account,ProfileLink} from './Account';
import {Wardrobe} from './Shop';
import {movingAverage,pcTier} from './career';
import {careerPanels,CareerHand,CareerTrade,EffectLine,PowerDraft} from './CareerUI';
import {useGuide} from './guide';
import {CardHand,League,RivalReport,SecondStory} from './CircuitUI';
import {victory} from './circuit';
import {QuoteStrip} from './Monitor';
import {Studio,Recap,Bits,Counter} from './Studio';
import {Pixel,Badge,Graph} from './Art';
import {timer} from './format';
import type {BattleState as B} from './useBattle';
import {START,DAYS,companies,change,last,urgency,value,xp,count,payout,fee,buyingPower} from './engine';

function Sheet({children,title,close,wide}:{children:ReactNode;title:string;close?():void;wide?:boolean}){
  const {t}=useLocale();
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const old=document.activeElement as HTMLElement|null;
    const wrap=ref.current!;
    if(!wrap.contains(document.activeElement))wrap.focus({preventScroll:true});
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    function keys(e:KeyboardEvent){
      if(e.key==='Tab'){
        const controls=wrap.querySelectorAll<HTMLElement>('button:not([disabled]), input');
        const first=controls[0],end=controls[controls.length-1];
        if(e.shiftKey && (document.activeElement===first||document.activeElement===wrap)){e.preventDefault();end?.focus();}
        else if(!e.shiftKey && document.activeElement===end){e.preventDefault();first?.focus();}
      }
    }
    document.addEventListener('keydown',keys);
    return ()=>{document.body.style.overflow=prev;document.removeEventListener('keydown',keys);if(!document.getElementById('mia-hint'))old?.focus({preventScroll:true});};
  },[]);
  return <div className={'shade '+(!close?'locked':'')} onClick={e=>{if(e.target===e.currentTarget)close?.()}}
    onKeyDown={e=>{if(e.key==='Escape')close?.();}}>
    <div role="dialog" aria-modal={true} aria-label={title} tabIndex={-1} ref={ref} className={'sheet panel '+(wide?'wide':'')}>
      {close && <button aria-label={t('Fermer')} className="icon close" data-step="close" onClick={close}><X/></button>}
      {!wide && (close?<h2>{title}</h2>:<div className="locked-title"><h2>{title}</h2><LanguageSwitch/></div>)}
      {children}
    </div>
  </div>
}

function Trade({b}:{b:B}){
  const {t,money,percent,briefs,companies,events,L}=useGuide();
  const {id,me,market:m,day}=b;
  const [buy,side]=useState(!(b.tab && me.holdings[id]));
  const [qty,quantity]=useState(1);
  const c=companies[id],series=m.charts[id],price=last(series),delta=change(series),held=me.holdings[id];
  const average=b.trip&&pcTier(b.career)>=3?movingAverage(series):[];
  const limit=buy?buyingPower(m,me.cash,price):Math.min(held,10000),subtotal=price*qty,fees=fee(m,subtotal);
  const message=me.ready?t('Tour déjà validé'):count(me,day)>=b.orders?t('Plus d’ordres aujourd’hui'):!limit?buy?t('Solde insuffisant'):t('Aucune action à vendre'):'';
  const label=buy?t('Acheter'):t('Vendre');
  const event=m.event===undefined?undefined:events[m.event];
  const signal=m.news.asset===id?(m.news.up?1:-1):event?.asset===id?(event.up?1:-1):0;
  const exposure=held+(limit?(buy?qty:-qty):0);
  const risk=Math.round(exposure*price*.05),low=-risk,high=risk;
  return <>
    <div className="trade-title"><Badge id={id}/><div><h3>{c.name}</h3><small>{c.ticker} · {c.sector}</small></div><div><h3>{money(price)}</h3><b className={delta>=0?'up':'down'}>{percent(delta,1)}</b></div></div>
    <div className="plot"><Graph series={series} average={average} big/></div>
    {!!average.length&&<div className="ma-label">
      <span>{L('Moyenne des 5 derniers cours','5-period moving average')}</span>
      <b>{money(Math.round(last(average)))}</b>
    </div>}
    {!!signal && <div className="insight"><b className={signal>0?'up':'down'}>{signal>0?'↗':'↘'} {m.news.asset===id?'Mia':t('Écho')}</b>
      {m.news.asset===id?briefs[id][m.news.up?0:1]:event?.headline}</div>}
    <button className="wire-link" onClick={()=>b.dossier(id)}>News · {L('Suivre','Follow')} {c.name}<ChevronRight size={16}/></button>
    <div className="line"><span>{t('Liquidités')} <b>{money(me.cash)}</b></span><span>{t('En main')} <b>{held}</b></span></div>
    <div className="choose" data-step="side">
      <button aria-pressed={buy} onClick={()=>{side(true);quantity(1)}}>{t('Acheter')}</button>
      <button aria-pressed={!buy} className="sell" onClick={()=>{side(false);quantity(1)}}>{t('Vendre')}</button>
    </div>
    <div className="line qty">{t('Quantité')} <div>
      <button className="icon" aria-label={t('Retirer une action')} disabled={qty<=1} onClick={()=>quantity(qty-1)}><Minus/></button>
      <strong>{limit?qty:0}</strong>
      <button className="icon" aria-label={t('Ajouter une action')} disabled={qty>=limit} onClick={()=>quantity(qty+1)}><Plus/></button>
      <button className="max" disabled={!limit} onClick={()=>quantity(limit)}>Max</button>
    </div></div>
    {limit>1 && <input className="size-range" aria-label={t('Quantité d’actions')} type="range" min="1" max={limit} step="1" value={qty}
      onChange={e=>{quantity(+e.target.value);b.haptic(6)}}/>}
    {exposure>0 && <div className="risk-preview"><small>{t('Simulation à ±5 % sur {qty} {ticker}, hors frais et cartes',{qty:exposure,ticker:c.ticker})}</small>
      <div><b className="down">{money(low)}</b><span><i style={{width:50+'%'}}/></span><b className="up">+{money(high)}</b></div>
    </div>}
    <Strategy b={b}/>
    {b.trip&&<CareerTrade b={b} buy={buy} qty={qty}/>}
    {!!fees&&!!limit&&<div className="line">{L('Frais de courtage','Commission')} · {L('0,5 %','0.5%')}<b>{money(fees)}</b></div>}
    <div className="line">{t('Solde après l’ordre')} <b>{money(me.cash+(limit?(buy?-subtotal:subtotal)-fees:0))}</b></div>
    <button data-step="place" className={buy?'primary':'primary red'} disabled={b.busy || !!message || qty>limit || (b.online && !b.seconds)}
      onClick={()=>b.act({kind:'trade',order:{asset:id,qty,side:buy?'buy':'sell'}})}>
      {message || label+' · '+money(subtotal+(buy?fees:-fees))}
    </button>
  </>
}
function Duel({b}:{b:B}){
  const {t,message}=useLocale();
  const {L}=useGuide();
  const [difficulty,choose]=useState<Difficulty>(b.local||b.online?b.market.difficulty??'beginner':'beginner');
  const [code,enter]=useState('');
  const hasLocal=b.save.local && b.save.local.market.day<=DAYS;
  const standalone=typeof location!=='undefined' && location.protocol==='file:';
  const hasOnline=b.link && b.link.view.market.day<=DAYS;
  return <>
    <div className="callout"><Swords/><div><b>{t('100 $ chacun · 5 jours')}</b><p>{t('Le plus gros portefeuille rafle les 200 $ fictifs. À égalité, chacun garde 100 $.')}</p></div></div>
    {(!hasLocal||!hasOnline&&!standalone)&&<Rules value={difficulty} onChange={choose}/>}
    {hasOnline&&<small>{L('Salon','Room')} · {difficultyName(L,b.link?.view.market.difficulty)}</small>}
    {standalone?<p>{t('Pour jouer à distance, lance le serveur indiqué dans le guide. Sur cet appareil, passe le téléphone à chaque changement de tour.')}</p>:hasOnline ? <>
      <button className="secondary" onClick={()=>b.go('online')}><Wifi/>{b.online?t('Retour au salon'):t('Reprendre le duel')} · {b.link!.session.code}</button>
      {b.online && <button className="text warn" onClick={()=>b.show('leave')}>{t('Quitter le salon')}</button>}
    </>:<>
      <button className="primary" disabled={b.busy} onClick={()=>b.connect(undefined,difficulty)}><Wifi/>{t('Créer un salon')}</button>
      <small>{L('Avec un code, la difficulté choisie par l’hôte s’applique.','When joining by code, the host sets the difficulty.')}</small>
      <form className="join" onSubmit={e=>{e.preventDefault();void b.connect(code)}}>
        <input placeholder={t('Code du salon')} autoComplete="off" aria-label={t('Code du salon')} value={code} maxLength={6} onChange={e=>enter(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,''))}/>
        <button disabled={code.length!==6||b.busy} className="secondary">{t('Rejoindre')}</button>
      </form>
      <small>{t('Deux appareils · 90 s par jour · Même accès à l’application requis.')}</small>
    </>}
    {b.problem && <p role="alert" className="warn">{message(b.problem)}</p>}
    {!standalone && <div className="divider">{t('ou')}</div>}
    <button className="secondary" onClick={()=>hasLocal?b.go('local'):b.reset('local',0,difficulty)}><Smartphone/>{hasLocal?t('Reprendre sur cet écran')+' · '+difficultyName(L,b.save.local?.market.difficulty):t('À deux sur cet écran')}</button>
    {b.mode!=='solo' && <button className="text" onClick={()=>b.go('solo')}>{t('Retour à la partie rapide')}</button>}
  </>
}
function Result({b}:{b:B}){
  const {t,money,percent,rivals}=useLocale();
  const total=value(b.me,b.market);
  const solo=b.mode==='solo',draw=!solo&&total===b.other,win=solo?victory(b.save.solo):total>b.other;
  const rank=b.rival?.id;
  const next=win && rank!==undefined?rivals[rank+1]:undefined;
  const title=solo?(win?(rank===2?t('Champion du circuit !'):t('Victoire !')):total<b.targetCash?t('Objectif manqué'):total===b.other?t('Égalité !'):t('{name} gagne !',{name:rivals[rank!].name})):draw?t('Match nul !'):b.local?t('{name} gagne !',{name:t('Joueur {n}',{n:win?1:2})}):win?t('Victoire !'):t('Défaite');
  return <Sheet title={title}>
    <div className="result">
      <Pixel name={win||b.local?'trophy':'coin'} size={66}/>
      {(win||b.local)&&<Bits/>}
      <div className="big"><Counter from={b.openingCash} amount={total}/></div>
      <p>{b.local?t('Joueur {n}',{n:1}):t('Ton portefeuille')} · <b className={total>=b.openingCash?'up':'down'}>{percent((total-b.openingCash)*100/b.openingCash)}</b></p>
    </div>
    {solo?<div className="line">{t('Objectif de partie')}<b>{money(b.targetCash)}</b></div>:<>
      <div className="line">{b.local?t('Joueur {n}',{n:2}):t('Adversaire')}<b>{money(b.other)}</b></div>
      <p className="callout">{draw?t('Pot partagé. Chacun récupère 100 $.'):b.local?t('Le joueur {n} remporte les 200 $ du pot.',{n:win?1:2}):win?t('Tu rafles les 200 $ fictifs du pot !'):t('Ton adversaire rafle les 200 $ du pot.')}</p>
      {!b.local && <div className="line">{t('Ta part du pot')}<b>{money(payout(total,b.other))}</b></div>}
    </>}
    <RivalReport b={b} final/>
    <Recap p={b.me} market={b.market} compact/>
    <div className="line">{t('XP de la partie')}<b className="purple">+{b.local?b.game.players.reduce((n,p)=>n+xp(p),0):xp(b.me)} XP</b></div>
    {solo && b.rival && <button className="text" onClick={()=>b.show('league')}>{t('Partie rapide')} · {b.medals.length} / 3 {t('trophées')}</button>}
    <button className="primary" onClick={()=>next?b.reset('solo',rank!+1):b.online?b.show('duel'):b.reset(b.mode)}>
      {next?<><Trophy/>{t('Défier {name}',{name:next.name})}</>:<><RotateCcw/>{b.online?t('Nouveau duel'):t('Rejouer')}</>}
    </button>
    <button className="text" onClick={()=>solo?b.show('duel'):b.go('solo')}>{solo?t('Défier un ami'):t('Retour à la partie rapide')}</button>
  </Sheet>
}
function Lobby({b}:{b:B}){
  const {t,message,L}=useGuide();
  const code=b.link!.session.code;
  const [copied,copy]=useState(false);
  async function share(){
    try{
      if(navigator.share){await navigator.share({title:'MarketBattle',text:t('Rejoins mon duel avec le code {code}',{code}),url:location.origin});}
      else {await navigator.clipboard.writeText(code);copy(true);}
    }catch(e){if((e as Error).name!=='AbortError')b.say('Partage le code affiché avec ton ami.');}
  }
  return <Sheet title={t('Salon de duel')}>
    <p>{t('Transmets ce code au deuxième joueur. La première séance de 90 secondes commencera dès son arrivée.')}</p>
    <strong>{difficultyName(L,b.market.difficulty)}</strong>
    <div className="code">{code}</div>
    <button className="primary" onClick={share}>{copied?<Check/>:<Share2/>}{copied?t('Code copié'):t('Partager le code')}</button>
    <div className="line"><span className="pulse"/>{t('En attente de ton adversaire…')}</div>
    {b.problem && <p className="warn">{message(b.problem)}</p>}
    <button className="text" onClick={()=>b.show('leave')}>{t('Quitter le salon')}</button>
  </Sheet>
}
function Orders({b}:{b:B}){
  const {L}=useGuide(),opening=b.me.values[0];
  const {t,money,percent}=useLocale();
  return <>
    <div className="line">Performance<b className={value(b.me,b.market)>=opening?'up':'down'}>{percent((value(b.me,b.market)/opening-1)*100)}</b></div>
    <div className="line">{t('Capital initial')}<b>{money(opening)}</b></div>
    <div className="line">{t('Valeur des actions')}<b>{money(value(b.me,b.market)-b.me.cash)}</b></div>
    <div className="line">{t('Liquidités')}<b>{money(b.me.cash)}</b></div>
    <div className="line">{t('Capital total')}<b className="up">{money(value(b.me,b.market))}</b></div>
    {b.me.plan&&<button className="secondary" onClick={()=>b.inspect(b.me.plan!.asset)}>
      {planName(L,b.me.plan.kind)} · {b.me.plan.qty} {companies[b.me.plan.asset].ticker}<ChevronRight/></button>}
    {b.lastReport && <button className="secondary" onClick={()=>b.show("recap")}>{t('Voir la dernière clôture')}</button>}
    <div className="callout"><Zap/><p>{b.trip?b.orders+L(' ordres manuels aujourd’hui.',' manual orders today.'):t('Chaque jour, tu peux passer trois ordres. Un ordre peut contenir plusieurs actions d’une même entreprise.')}</p></div>
    <h3>{t('Historique')}</h3>
    {!b.me.trades.length && <p>{t('Aucun ordre passé pour l’instant.')}</p>}
    {b.me.trades.slice().reverse().map((o,i)=><div className="line" key={i}><small>{t('J')}{o.day}</small><span>{o.side==='buy'?t('Achat'):t('Vente')} · {o.qty} {companies[o.asset].ticker}</span><b>{money(o.price*o.qty)}{o.fee?' − '+money(o.fee):''}</b></div>)}
  </>
}
function Profile({b}:{b:B}){
  const {t,money}=useLocale();
  const s=b.save;
  return <>
    <div className="result"><span className="avatar"><Pixel name="avatar" size={56}/></span><h3>{t('Niveau')} {1+Math.floor(b.totalXP/200)}</h3><p>{b.totalXP%200} / 200 XP</p></div>
    <ProfileLink b={b}/>
    <div className="line">{t('Trophées du circuit')}<b>{b.medals.length} / 3</b></div>
    <div className="line">{t('Parties terminées')}<b>{s.played}</b></div>
    <div className="line">{t('Meilleur capital final')}<b>{s.best?money(s.best):'—'}</b></div>
    <div className="line">{t('Duels en ligne gagnés')}<b>{s.wins}</b></div>
    <div className="line">{t('Pots reçus en ligne')}<b>{money(s.earned)}</b></div>
    {!b.account.user&&<small>{t('Progression sur cet appareil. L’XP des parties en cours est créditée à la clôture.')}</small>}
  </>
}
function sheetTitles(t:ReturnType<typeof useLocale>['t']){return {company:t('Suivi de l’entreprise'),league:t('Partie rapide'),cards:t('Cartes tactiques'),recap:t('Dernière clôture'),trade:t('Passer un ordre'),profile:t('Mon profil'),quests:t('Quêtes et urgences'),duel:t('Duel'),news:t('Flash info de Mia'),settings:t('Paramètres'),skip:t('Passer sans ordre ?'),reset:t('Recommencer ?'),scene:t('Salle de marché'),orders:t('Mon portefeuille'),leave:t('Quitter le salon ?')};}
export function Panels({b}:{b:B}){
  const {t,briefs,goals,L,money}=useGuide();
  const {modal:key,show,day,market:m,me}=b;
  const close=()=>show(null);
  if(!key) {
    if(b.review && b.lastReport)return <Sheet title={t('Clôture du jour {day}',{day:b.lastReport.day})}>
      <RivalReport b={b}/>
      <Recap p={me} market={m}/>
      <EffectLine effect={b.trip?.effects.at(-1)}/>
      <div className="line">{t('XP de la séance')}<b className="purple">+{b.lastReport.earned} XP</b></div>
      {day===DAYS && <div className="tactic-hint">{t('Dernière séance · Consulte les suites des annonces dans News avant de jouer ta dernière carte.')}</div>}
      {urgency(m)&&<small>{t('Une urgence de 30 secondes démarre à l’ouverture.')}</small>}
      {b.trip?.offers.length?<PowerDraft b={b}/>:<button className="primary" onClick={()=>b.nextSession()}>{t('Ouvrir le jour {day}',{day})}</button>}
    </Sheet>
    if(b.handoff)return <Sheet title={t('Au joueur {n}',{n:b.seat+1})}>
      <div className="result"><Smartphone size={52} className="purple"/><h3>{t('Jour {day} sur 5',{day})}</h3></div>
      <p>{t('Passe l’appareil au joueur {n}. Les positions restent cachées pendant le changement de joueur.',{n:b.seat+1})}</p>
      <button className="primary" onClick={b.pass}>{t('Je suis le joueur {n}',{n:b.seat+1})}</button>
      <button className="text" onClick={()=>b.go('solo')}>{t('Retour à la partie rapide')}</button>
    </Sheet>
    if(b.finished)return <Result b={b}/>;
    if(b.waiting)return <Lobby b={b}/>;
    return null;
  }
  const extraTitles={computer:L('Mon ordinateur','My computer'),tower:L('Ascenseur','Elevator'),contracts:L('Choisis ton contrat','Choose a contract'),store:L('Boutique','Shop'),ledger:L('Bilan de carrière','Career history'),runInfo:L('Contrat en cours','Current contract'),settlement:L('Bilan du contrat','Contract results')};
  if(key==='account')return <Sheet title={L('Mon compte','My account')} close={b.account.status==='loading'?undefined:close}><Account b={b}/></Sheet>;
  if(key==='wardrobe'&&b.mode==='solo')return <Sheet title={L('Vestiaire rapide','Quick play wardrobe')} close={close}><Wardrobe b={b}/></Sheet>;
  if(b.inCareer&&Object.hasOwn(careerPanels,key)){
    const page=key as keyof typeof careerPanels,Body=careerPanels[page];
    return <Sheet key={key} title={extraTitles[page]} close={close}><Body b={b}/></Sheet>;
  }
  const news=m.news, company=companies[news.asset];
  return <Sheet key={key} title={sheetTitles(t)[key as keyof ReturnType<typeof sheetTitles>]} close={close} wide={key==='scene'}>
    {key==='scene' && <><div className={'scene panorama day-'+day}><Studio b={b} expanded/></div><QuoteStrip b={b} expanded/></>}
    {key==='recap' && <><RivalReport b={b}/><Recap p={me} market={m}/><EffectLine effect={b.trip?.effects.at(-1)}/></>}
    {key==='league' && <League b={b}/>}
    {key==='cards' && (b.trip?<CareerHand b={b}/>:<CardHand b={b}/>)}
    {key==='company' && <Company b={b}/>}
    {key==='trade' && <Trade b={b}/>}
    {key==='duel' && <Duel b={b}/>}
    {key==='orders' && <Orders b={b}/>}
    {key==='profile' && <Profile b={b}/>}
    {key==='news' && <>
      <div className="callout"><span className="portrait"/><p>{briefs[news.asset][news.up?0:1]}</p></div>
      <p>{t(news.up?'Cette nouvelle pourrait faire monter le cours de {name} à la clôture. Le marché peut encore te surprendre.':'Cette nouvelle pourrait faire baisser le cours de {name} à la clôture. Le marché peut encore te surprendre.',{name:company.name})}</p>
      <SecondStory b={b}/>
      <WireTip b={b}/>
      <button className="wire-link" onClick={()=>b.dossier(news.asset)}>News · {company.name}<ChevronRight size={15}/></button>
      <button data-step="quote" className="primary" onClick={()=>b.inspect(news.asset)}>{t('Voir {name}',{name:company.name})}</button>
      <button className="text" onClick={()=>{b.recall();close()}}><RotateCcw size={16}/>{t('Rejouer le flash')}</button>
    </>}
    {key==='quests' && <>
      <div className="line"><b>{t('Jour {day} sur 5',{day})}</b><span className="purple">+{xp(me)} {t('XP cette partie')}</span></div>
      {goals.map(([name,desc],i)=><div className={'line mission '+(day===i+1?'current':'')} key={name}><span>{t('J')}{i+1}</span><div><b>{name}</b><small>{desc}</small></div>
        {me.quests.includes(i+1)?<Check className="up"/>:i+1<day?'—':<small>50 XP</small>}</div>)}
      <div className="callout"><AlarmClock/><div><b>{t('Urgences · +30 XP')}</b>
        <p>{urgency(m)?me.rush.includes(day)?t('Défi réussi !'):b.rushLeft?t('Achète une action {ticker} dans les {seconds} s.',{ticker:company.ticker,seconds:b.rushLeft}):t('Temps écoulé.'):t('Aux jours 2 et 4, tu as 30 secondes pour acheter l’action annoncée par Mia.')}</p>
      </div></div>
      {urgency(m) && !me.rush.includes(day) && b.rushLeft>0 && <button data-step="quote" className="primary" onClick={()=>b.inspect(news.asset)}>{t('Voir {name}',{name:company.name})} · {timer(b.rushLeft)}</button>}
    </>}
    {key==='settings' && <>
      <ProfileLink b={b}/>
      <LanguageOptions/>
      <button className="line opt" onClick={b.toggleSound}>{b.save.audio?<Volume2/>:<VolumeX/>}{t('Effets sonores')}<b>{b.save.audio?t('Activés'):t('Désactivés')}</b></button>
      <button className="line opt" onClick={()=>b.patch({motionOff:!b.save.motionOff})}><Clapperboard/>Animations<b>{b.save.motionOff?t('Réduites'):t('Activées')}</b></button>
      {typeof navigator!=='undefined' && 'vibrate' in navigator && <button className="line opt" onClick={()=>b.patch({hapticsOff:!b.save.hapticsOff})}><Vibrate/>{t('Vibrations')}<b>{b.save.hapticsOff?t('Désactivées'):t('Activées')}</b></button>}
      <button className="line opt" onClick={b.teach}><CircleHelp/>{t('Comment jouer ?')}<ChevronRight/></button>
      <button className="line opt" onClick={()=>show('profile')}><Trophy/>{t('Mon profil')}<ChevronRight/></button>
      {b.inCareer?<button className="line opt" onClick={()=>b.go('career')}><Trophy/>{L('Revenir à la tour','Back to the tower')}</button>:<button className="line opt warn" onClick={()=>show(b.online?'leave':'reset')}><RotateCcw/>{b.online?t('Quitter le salon'):t('Recommencer la partie')}</button>}
      <small>{t('Pour installer le jeu, ouvre le menu de ton navigateur ou le menu de partage et choisis « Sur l’écran d’accueil ».')}</small>
    </>}
    {key==='skip' && <><p>{t('Tu n’as passé aucun ordre aujourd’hui. Tes positions resteront inchangées jusqu’à la clôture.')}</p>
      <button className="primary" disabled={b.busy} onClick={()=>b.act({kind:'end'})}>{t('Valider sans ordre')}</button>
      <button className="text" onClick={close}>{t('Retour au marché')}</button></>}
    {key==='reset' && <><p>{t('Tu perdras la progression et l’XP de cette partie. Les résultats déjà enregistrés seront conservés.')}</p>
      <button className="danger" onClick={()=>b.reset(b.mode)}>{t('Recommencer à {amount}',{amount:money(b.mode==='solo'?b.soloCapital:START,0)})}</button><button className="text" onClick={close}>{t('Annuler')}</button></>}
    {key==='leave' && <><p>{t('Tu perdras l’accès au salon. Il expirera automatiquement. Si la partie a débuté, le chronomètre continuera sans toi.')}</p>
      <button className="danger" onClick={b.unlink}>{t('Quitter le salon')}</button><button className="text" onClick={close}>{t('Annuler')}</button></>}
  </Sheet>
}
