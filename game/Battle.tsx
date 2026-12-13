"use client";
import {useEffect} from 'react';
import {CardButton,Race} from './CircuitUI';
import {Studio,Forecast,Receipt} from './Studio';
import {ChartCandlestick, Gamepad2, Swords, Settings, PieChart, Volume2, VolumeX,
  Star, Check, Zap, History, Maximize, Timer, Radio, CircleHelp, AlarmClock, ScrollText,
  ChevronRight, FastForward, HandCoins} from 'lucide-react';
import {Badge,Brand,Pixel,Graph} from './Art';
import {DAYS,ORDERS,TARGET,briefs,companies,change,last,count,urgency,goals,questProgress,events} from './engine';
import {useBattle,type BattleState as B} from './useBattle';
import {Panels} from './Panels';
import {money,percent,timer} from './format';

function Header({b}:{b:B}){
  return <header><div className="bar">
    <Brand/>
    <nav className="modes" aria-label="Mode de jeu">
      <button aria-pressed={b.mode==='solo'} onClick={()=>b.mode==='solo'?b.show('league'):b.go('solo')}><Gamepad2/>Solo</button>
      <button aria-pressed={b.mode!=='solo'} onClick={()=>{b.report('');b.show('duel')}}><Swords/>Duel</button>
    </nav>
    <div className="options">
      <button className="profile" aria-label="Mon profil" onClick={()=>b.show('profile')}>
        <span className="avatar"><Pixel name="avatar" size={38}/></span>
        <span className="level">Niv. {1+Math.floor(b.totalXP/200)}<span className="xpbar"><i style={{width:(b.totalXP%200)/2+'%'}}/></span></span>
      </button>
      <button className="icon desktop" aria-label={b.save.audio?'Couper le son':'Activer le son'} onClick={b.toggleSound}>{b.save.audio?<Volume2/>:<VolumeX/>}</button>
      <button className="icon gear" aria-label="Paramètres" onClick={()=>b.show('settings')}><Settings/></button>
    </div>
  </div></header>
}
function Desk({b}:{b:B}){
  const {market:m,day}=b, n=m.news;
  const [before,after]=briefs[n.asset][n.up?0:1].split(companies[n.asset].name);
  return <section className="desk panel" aria-label="Salle de marché">
    <div className={'scene day-'+day}>
      <Studio key={day+'-'+b.seat+'-'+b.mode} b={b}/>
      {urgency(m) && b.rushLeft>0 && !b.me.rush.includes(day) && <button className="panic" onClick={()=>b.show("quests")}><AlarmClock size={16}/>Urgence · {companies[n.asset].ticker} · {timer(b.rushLeft)}</button>}
      <div className="scene-top">
        <button className="day" onClick={()=>b.show('rules')} aria-label={'Jour '+day+' sur '+DAYS+'. Règles du jeu'}>
          <Pixel name="sun" size={22}/>Jour {day} <span>/ {DAYS}</span>
          <i>{Array.from({length:DAYS},(_,i)=><em key={i} className={i<day?'lit':''}/>)}</i>
        </button>
        <button className="expand" aria-label="Agrandir la scène" onClick={()=>b.show('scene')}><Maximize size={18}/></button>
      </div>
      {b.mode!=='solo' && <button className="versus" onClick={()=>b.show('duel')}><Swords size={16}/>Joueur {b.seat+1} {b.online && b.link?.view.otherReady && <span>Rival prêt</span>}
        {b.online && <><Timer size={16}/>{timer(b.seconds)}</>}</button>}
    </div>
    <button className="dialogue" onClick={()=>b.show('news')} aria-label="Lire le flash info de Mia">
      <span className="portrait" aria-hidden="true"/>
      <span className="bubble" key={day+"-"+b.visit}>
        <span className="speaker">Mia <span><Radio size={16}/>{day===DAYS?'Finale':m.event!==undefined?'2 infos':'Flash info'}</span><ChevronRight size={15}/></span>
        <span className="story">{before}<strong>{companies[n.asset].name}</strong>{after}</span>
      </span>
    </button>
    <Forecast b={b}/>
  </section>
}
function Console({b}:{b:B}){
  const {market:m,me,day,online}=b;
  const rush=urgency(m)&&b.rushLeft>0&&!me.rush.includes(day);
  const done=me.quests.includes(day);
  const blocked=me.ready || b.busy || online && !b.seconds;
  return <>
    <Race b={b}/>
    <div className="actions">
      <button className={'mission-bar mobile '+(rush?'rushing':done?'cleared':'')} onClick={()=>b.show('quests')}>
        {rush?<AlarmClock size={16}/>:done?<Check size={16}/>:<ScrollText size={16}/>}
        <b>{rush?'Achète '+companies[m.news.asset].ticker:done?'Quête accomplie !':goals[day-1][1]}</b>
        <span>{rush?timer(b.rushLeft)+' · +30 XP':'+50 XP'}</span>
      </button>
      <CardButton b={b}/>
      <button className="primary next" disabled={blocked} onClick={b.endDay}>{me.ready?<><Check/>En attente</>:blocked?'Patiente…':online?'Valider mon tour':b.local?'Fin du tour':day===DAYS?'Clôturer la partie':'Jour suivant'}{!blocked && <FastForward size={18} fill="currentColor"/>}</button>
      <button aria-label="Quêtes et urgences" className={'quest-short mobile '+(rush?'hot':'')} onClick={()=>b.show('quests')}>
        <Pixel name="trophy" size={28}/>{!me.quests.includes(day)&&<i/>}
      </button>
    </div>
  </>
}
function Market({b}:{b:B}){
  const {tab,positions,market:m,me}=b;
  const held=me.holdings.filter(Boolean).length;
  const left=ORDERS-count(me,m.day);
  const event=m.event===undefined?undefined:events[m.event];
  return <section className="panel market" aria-label="Marché et positions">
    <div className="tabs">
      <button aria-pressed={!tab} onClick={()=>positions(false)}><ChartCandlestick/>Marché</button>
      <button aria-pressed={tab} onClick={()=>positions(true)}><PieChart/>Positions <span className="number">{held}</span></button>
      <button className="power-meter" aria-label={left+" ordres disponibles · Historique"} onClick={()=>b.show("orders")}><Zap size={17} fill="currentColor"/>{left}/{ORDERS}</button>
    </div>
    <div className="rows">
      {companies.map((c,i)=>{
        const shares=me.holdings[i];
        if(tab && !shares)return null;
        const series=m.charts[i],price=last(series),delta=tab?(shares*price/me.costs[i]-1)*100:change(series);
        return <button className={'stock '+(i===m.news.asset && !tab?'featured':'')} key={i} onClick={()=>b.inspect(i)}>
          <Badge id={i}/>
          <span className="identity"><b>{c.name}</b><small>{tab?shares+' × '+money(price):c.ticker}
            {!tab && i===m.news.asset && <Radio size={15} aria-label="À la une"/>}
            {!tab && i===event?.asset && <i className={event.up?"up":"down"}>{event.up?"↗":"↘"} Écho</i>}
            {!tab && shares>0 && <em>×{shares}</em>}
          </small></span>
          <Graph key={m.day} series={series}/>
          <span className="quote"><b>{money(tab?shares*price:price)}</b><small className={delta<0?'down':'up'}>{percent(delta,1)}</small></span>
          <ChevronRight className="chev" size={18}/>
        </button>
      })}
      {tab && !held && <div className="empty"><HandCoins size={36}/><h3>Aucune position</h3><p>Choisis une entreprise sur le marché pour acheter ta première action.</p><button className="secondary" onClick={()=>positions(false)}>Voir le marché</button></div>}
    </div>
    {tab && <button className="activity" onClick={()=>b.show('orders')}><History size={17}/>Historique des ordres</button>}
  </section>
}
export function Quest({b}:{b:B}){
  const {me,day,market:m}=b;
  const {n,target}=questProgress(me,day);
  const [title,description]=goals[day-1];
  const rush=urgency(m), done=me.quests.includes(day), fast=me.rush.includes(day);
  return <button className={'panel quest '+(done?'done':'')} onClick={()=>b.show('quests')}>
    <span className="quest-title"><ScrollText size={21}/>Quête du jour
      <span className="reward">{done?<Check size={16}/>:<Star size={15} fill="currentColor"/>}+50 XP</span>
    </span>
    <span className="goal">
      <span className="cup"><Pixel name="trophy" size={40}/></span>
      <span className="task"><b>{title}</b><small>{done?'Quête accomplie !':description}</small></span>
      <span className="progress">{n}/{target}</span>
    </span>
    {rush && <span className={'urgent '+(fast?'up':'')}><AlarmClock size={17}/>{fast?'Urgence réussie !':b.rushLeft?'Achète '+companies[m.news.asset].ticker:'Urgence terminée'}<b>{fast?'+30 XP':timer(b.rushLeft)}</b></span>}
  </button>
}
export default function Battle() {
  const b=useBattle();
  const playing=b.active;
  useEffect(()=>{
    document.documentElement.classList.toggle('still',!!b.save.motionOff);
  },[b.save.motionOff]);
  return <>
    <Header b={b}/>
    {playing ? <main className="board">
      <Desk b={b}/>
      <Console b={b}/>
      <aside><Market b={b}/><Quest b={b}/></aside>
      <footer><button onClick={()=>b.show('rules')}><CircleHelp size={16}/>Comment jouer ?</button>
        <span>{b.mode==='solo'?'Objectif solo · '+money(TARGET,0):'Pot du duel · 200 $'} <i/> Argent fictif</span>
      </footer>
    </main>:<div className="backdrop"/>}
    <Panels b={b}/><Receipt b={b}/>
    {b.online && b.problem && !b.modal && <button className="connection" onClick={()=>b.show('duel')}>{b.problem} · Salon</button>}
    <div className={'toast '+(b.notice?'visible':'')} aria-live="polite">{b.notice}</div>
  </>
}
