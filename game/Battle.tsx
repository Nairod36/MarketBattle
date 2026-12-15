"use client";
import {useLocale,LanguageProvider,LanguageSwitch} from './Language';
import {CareerHome,CareerHUD} from './CareerUI';
import {useGuide} from './guide';
import {Journal} from './ExchangeUI';
import {useEffect,useRef,useState} from 'react';
import {CardButton,Race} from './CircuitUI';
import {Studio,Forecast,Receipt} from './Studio';
import {ChartCandlestick, Building2, Gamepad2, Swords, Settings, PieChart, Volume2, VolumeX,
  Star, Check, Zap, History, Maximize, Timer, Radio, CircleHelp, AlarmClock, ScrollText,
  Newspaper, ChevronRight, FastForward, HandCoins} from 'lucide-react';
import {Badge,Brand,Pixel,Graph} from './Art';
import {DAYS,companies,change,last,count,urgency,questProgress} from './engine';
import {useBattle,type BattleState as B} from './useBattle';
import {Interlude} from './Interlude';
import {Tutor} from './Tutor';
import {Panels} from './Panels';
import {timer} from './format';

function Header({b}:{b:B}){
  const {t,L}=useGuide();
  return <header><div className="bar">
    <Brand/>
    <nav className="modes" aria-label={t('Mode de jeu')}>
      <button aria-pressed={b.mode==='solo'} onClick={()=>b.mode==='solo'?b.show('league'):b.go('solo')}><Gamepad2/><span>{L('Partie rapide','Quick play')}</span></button>
      <button aria-pressed={b.inCareer} onClick={()=>b.go('career')}><Building2/>{L('Carrière','Career')}</button>
      <button aria-pressed={b.local||b.online} onClick={()=>{b.report('');b.show('duel')}}><Swords/>{t('Duel')}</button>
    </nav>
    <div className="options">
      <button className="profile" aria-label={t('Mon profil')} onClick={()=>b.show('profile')}>
        <span className="avatar"><Pixel name="avatar" size={38}/></span>{b.account.user&&<i className={'sync-led '+b.account.status}/>} 
        <span className="level">{t('Niv.')} {1+Math.floor(b.totalXP/200)}<span className="xpbar"><i style={{width:(b.totalXP%200)/2+'%'}}/></span></span>
      </button>
      <button className="icon desktop" aria-label={b.save.audio?t('Couper le son'):t('Activer le son')} onClick={b.toggleSound}>{b.save.audio?<Volume2/>:<VolumeX/>}</button>
      <button className="icon gear" aria-label={t('Paramètres')} onClick={()=>b.show('settings')}><Settings/></button>
    </div>
  </div></header>
}
function Desk({b}:{b:B}){
  const {t,briefs}=useLocale();
  const {market:m,day}=b, n=m.news;
  const [before,after]=briefs[n.asset][n.up?0:1].split(companies[n.asset].name);
  return <section className="desk panel" aria-label={t('Salle de marché')}>
    <div className={'scene day-'+day}>
      <Studio key={day+'-'+b.seat+'-'+b.mode} b={b}/>
      {urgency(m) && b.rushLeft>0 && !b.me.rush.includes(day) && <button className="panic" onClick={()=>b.show("quests")}><AlarmClock size={16}/>{t('Urgence')} · {companies[n.asset].ticker} · {timer(b.rushLeft)}</button>}
      <div className="scene-top">
        <button className="day" onClick={b.teach} aria-label={t('Jour {day} sur {days}. Règles du jeu',{day,days:DAYS})}>
          <Pixel name="sun" size={22}/>{t('Jour')} {day} <span>/ {DAYS}</span>
          <i>{Array.from({length:DAYS},(_,i)=><em key={i} className={i<day?'lit':''}/>)}</i>
        </button>
        <LanguageSwitch/>
        <button className="expand" aria-label={t('Agrandir la scène')} onClick={()=>b.show('scene')}><Maximize size={18}/></button>
      </div>
      {(b.local||b.online) && <button className="versus" onClick={()=>b.show('duel')}><Swords size={16}/>{t('Joueur')} {b.seat+1} {b.online && b.link?.view.otherReady && <span>{t('Rival prêt')}</span>}
        {b.online && <><Timer size={16}/>{timer(b.seconds)}</>}</button>}
    </div>
    <button className="dialogue" data-step="news" onClick={()=>b.show('news')} aria-label={t('Lire le flash info de Mia')}>
      <span className="portrait" aria-hidden="true"/>
      <span className="bubble" key={day+"-"+b.visit}>
        <span className="speaker">Mia <span><Radio size={16}/>{day===DAYS?t('Finale'):m.event!==undefined?t('2 infos'):t('Flash info')}</span><ChevronRight size={15}/></span>
        <span className="story">{before}<strong>{companies[n.asset].name}</strong>{after}</span>
      </span>
    </button>
    <Forecast b={b}/>
  </section>
}
function Console({b}:{b:B}){
  const {t,goals}=useLocale();
  const {market:m,me,day,online}=b;
  const rush=urgency(m)&&b.rushLeft>0&&!me.rush.includes(day);
  const done=me.quests.includes(day);
  const blocked=me.ready || b.busy || online && !b.seconds;
  return <>
    {b.trip?<CareerHUD b={b}/>:<Race b={b}/>}
    <div className="actions">
      <button className={'mission-bar mobile '+(rush?'rushing':done?'cleared':'')} onClick={()=>b.show('quests')}>
        {rush?<AlarmClock size={16}/>:done?<Check size={16}/>:<ScrollText size={16}/>}
        <b>{rush?t('Achète {ticker}',{ticker:companies[m.news.asset].ticker}):done?t('Quête accomplie !'):goals[day-1][1]}</b>
        <span>{rush?timer(b.rushLeft)+' · +30 XP':'+50 XP'}</span>
      </button>
      <CardButton b={b}/>
      <button data-step="closeDay" className="primary next" disabled={blocked} onClick={b.endDay}>{me.ready?<><Check/>{t('En attente')}</>:blocked?t('Patiente…'):online?t('Valider mon tour'):b.local?t('Fin du tour'):day===DAYS?t('Clôturer la partie'):t('Jour suivant')}{!blocked && <FastForward size={18} fill="currentColor"/>}</button>
      <button aria-label={t('Quêtes et urgences')} className={'quest-short mobile '+(rush?'hot':'')} onClick={()=>b.show('quests')}>
        <Pixel name="trophy" size={28}/>{!me.quests.includes(day)&&<i/>}
      </button>
    </div>
  </>
}
function Market({b}:{b:B}){
  const {t,money,percent,events}=useLocale();
  const [feed,read]=useState(false);
  const {tab,positions,market:m,me}=b;
  const held=me.holdings.filter(Boolean).length;
  const left=b.orders-count(me,m.day);
  const event=m.event===undefined?undefined:events[m.event];
  return <section className="panel market" aria-label={t('Marché et positions')}>
    <div className="tabs">
      <button data-step="market" aria-pressed={!tab&&!feed} onClick={()=>{read(false);positions(false)}}><ChartCandlestick/>{t('Marché')}</button>
      <button data-step="positions" aria-pressed={tab&&!feed} onClick={()=>{read(false);positions(true)}}><PieChart/>{t('Positions')} <span className="number">{held}</span></button>
      <button data-step="journal" className="news-tab" aria-pressed={feed} onClick={()=>{read(true);positions(false);b.desk.cue('notes')}}><Newspaper/>News</button>
      <button className="power-meter" aria-label={t('{n} ordres disponibles · Historique',{n:left})} onClick={()=>b.show("orders")}><Zap size={17} fill="currentColor"/>{left}/{b.orders}</button>
    </div>
    {feed?<Journal b={b}/>:<div className="rows">
      {companies.map((c,i)=>{
        const shares=me.holdings[i];
        if(tab && !shares)return null;
        const series=m.charts[i],price=last(series),delta=tab?(shares*price/me.costs[i]-1)*100:change(series);
        return <button className={'stock '+(i===m.news.asset && !tab?'featured':'')} key={i} onClick={()=>b.inspect(i)}>
          <Badge id={i}/>
          <span className="identity"><b>{c.name}</b><small>{tab?shares+' × '+money(price):c.ticker}
            {!tab && i===m.news.asset && <Radio size={15} aria-label={t('À la une')}/>}
            {!tab && i===event?.asset && <i className={event.up?"up":"down"}>{event.up?"↗":"↘"} {t('Écho')}</i>}
            {!tab && shares>0 && <em>×{shares}</em>}
          </small></span>
          <Graph key={m.day} series={series}/>
          <span className="quote"><b>{money(tab?shares*price:price)}</b><small className={delta<0?'down':'up'}>{percent(delta,1)}</small></span>
          <ChevronRight className="chev" size={18}/>
        </button>
      })}
      {tab && !held && <div className="empty"><HandCoins size={36}/><h3>{t('Aucune position')}</h3><p>{t('Choisis une entreprise sur le marché pour acheter ta première action.')}</p><button className="secondary" onClick={()=>positions(false)}>{t('Voir le marché')}</button></div>}
    </div>}
    {tab && !feed && <button className="activity" onClick={()=>b.show('orders')}><History size={17}/>{t('Historique des ordres')}</button>}
  </section>
}
export function Quest({b}:{b:B}){
  const {t,goals}=useLocale();
  const {me,day,market:m}=b;
  const {n,target}=questProgress(me,day);
  const [title,description]=goals[day-1];
  const rush=urgency(m), done=me.quests.includes(day), fast=me.rush.includes(day);
  return <button className={'panel quest '+(done?'done':'')} onClick={()=>b.show('quests')}>
    <span className="quest-title"><ScrollText size={21}/>{t('Quête du jour')}
      <span className="reward">{done?<Check size={16}/>:<Star size={15} fill="currentColor"/>}+50 XP</span>
    </span>
    <span className="goal">
      <span className="cup"><Pixel name="trophy" size={40}/></span>
      <span className="task"><b>{title}</b><small>{done?t('Quête accomplie !'):description}</small></span>
      <span className="progress">{n}/{target}</span>
    </span>
    {rush && <span className={'urgent '+(fast?'up':'')}><AlarmClock size={17}/>{fast?t('Urgence réussie !'):b.rushLeft?t('Achète {ticker}',{ticker:companies[m.news.asset].ticker}):t('Urgence terminée')}<b>{fast?'+30 XP':timer(b.rushLeft)}</b></span>}
  </button>
}
export default function Battle(){
  return <LanguageProvider><Game/></LanguageProvider>;
}
function Game() {
  const {t,money,message,lang}=useLocale();
  const b=useBattle();
  const playing=b.active;
  const tutorialClick=useRef<((event:MouseEvent)=>void)|null>(null);
  useEffect(()=>{
    document.documentElement.classList.toggle('still',!!b.save.motionOff);
  },[b.save.motionOff]);
  return <div onClick={event=>tutorialClick.current?.(event.nativeEvent)} className={b.inCareer?'in-career '+b.career.theme:'classic-game'}>
    {b.film?<Interlude key={b.film.kind} film={b.film} done={b.finishFilm}/>:<>
    <Header b={b}/>
    {!b.modal&&!b.lesson&&b.account.status==='conflict'&&<button className="sync-warning" onClick={()=>b.show('account')}>
      {lang==='en'?'Choose which save to keep':'Choisir la sauvegarde à garder'} <ChevronRight size={16}/>
    </button>}
    {b.account.status==='loading'&&b.modal!=='account'&&<div className="sync-loading" role="status">MarketBattle…</div>}
    {b.hub?<CareerHome b={b}/>:playing ? <main className="board">
      <Desk b={b}/>
      <Console b={b}/>
      <aside><Market b={b}/><Quest b={b}/></aside>
      <footer><button onClick={b.teach}><CircleHelp size={16}/>{t('Comment jouer ?')}</button>
        <span>{b.trip?money(b.trip.target):b.mode==='solo'?t('Objectif de partie')+' · '+money(b.targetCash,0):t('Pot du duel · 200 $')} <i/> {t('Argent fictif')}</span>
      </footer>
    </main>:<div className="backdrop"/>}
    <Panels b={b}/><Receipt b={b}/>
    {b.lesson&&<Tutor b={b} handler={tutorialClick}/>}
    {b.online && b.problem && !b.modal && <button className="connection" onClick={()=>b.show('duel')}>{message(b.problem)} · {t('Salon')}</button>}
    <div className={'toast '+(b.notice?'visible':'')} aria-live="polite">{message(b.notice)}</div>
    </>}
  </div>
}
