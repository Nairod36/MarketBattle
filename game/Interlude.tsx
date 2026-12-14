import {useEffect,useRef,type CSSProperties} from 'react';
import {FastForward,Moon,ArrowUp,ArrowDown} from 'lucide-react';
import {useGuide} from './guide';
import {floors,type Theme} from './career';
import {lighting} from './materials';
import {FloorArt} from './TowerScene';
import {night,type Night} from './night';
import {nightMs,ease} from './bedtime';

type Lift={kind:'lift';theme:Theme;from:number;to:number};
export type Film=Night|Lift;
function Cabin({film}:{film:Lift}){
  const {from,to,theme}=film;
  const {metal,wood,glaze,hide,key,line}=lighting(theme,to);
  const cyber=theme==='cyber',edge=cyber?key:metal[1];
  const {L}=useGuide(theme);
  return <>
    <FloorArt theme={theme} level={from}/>
    <div className="arrival"><FloorArt theme={theme} level={to}/></div>
    <svg className="cabin" viewBox="0 0 960 540" aria-hidden="true">
      <defs>
        <linearGradient id="panel" x2="1" y2="0">
          {[line,wood[0],hide,glaze,hide,wood[0]].map((color,i)=>
            <stop key={i} offset={i/5} stopColor={color}/>)}
        </linearGradient>
        <linearGradient id="rail">
          {[metal[0],metal[1],metal[2],metal[1],metal[0]].map((color,i)=>
            <stop key={i} offset={i/4} stopColor={color}/>)}
        </linearGradient>
        <g id="cabin-wing">
          <path d="M0 0H481V540H0Z" fill="url(#panel)" stroke={line} strokeWidth="8"/>
          <path d="M262 0L436 0L99 540H0V391Z M455 0H477L141 540H120Z" fill="#fff" opacity=".04"/>
          <path d="M70 8H402L440 46V478L405 514H70L36 479V44Z" stroke={edge} strokeWidth="4" fill="none"/>
          <path d="M92 24H393L426 57V469L396 497H88L53 463V63Z" stroke={metal[0]} strokeWidth="3" fill="none"/>
          <path d="M470 0V540M16 0V540" stroke="url(#rail)" strokeWidth="13"/>
          <path d="M474 0V540" stroke={edge} strokeWidth="4"/>
          <path d="M479 128L354 270L479 412M479 168L389 270L479 372" fill={line} stroke={edge} strokeWidth="5"/>
          <path d="M476 195L410 270L476 345" stroke={metal[1]} strokeWidth="3" fill="none"/>
          {theme==='sakura'?<g transform="translate(232 270)">
            {Array.from({length:5},(_,i)=><path key={i} d="M0 -10Q-46 -37 -15 -80L0 -65L15 -80Q46 -37 0 -10Z" transform={'rotate('+72*i+')'} fill={glaze} stroke={metal[1]} strokeWidth="3"/>)}
            <circle r="9" fill={metal[2]}/>
          </g>:cyber?<g stroke={key} fill="none" strokeWidth="6">
            <path d="M284 104V206L215 270L284 333V436M188 130V201L115 270L188 338V410"/>
            <path d="M132 177V67M132 363V477M330 52V154M330 387V482" opacity=".5"/>
          </g>:<g stroke={metal[1]} strokeWidth="4" fill="none">
            <path d="M238 60L307 260L238 471L168 260ZM238 60V471M203 161L272 363M272 161L203 363"/>
            <path d="M181 260Q238 191 295 260Q238 329 181 260Z" fill={hide}/>
            <path d="M217 260L238 239L260 260L238 281Z" fill="url(#rail)"/>
          </g>}
          {[82,452].map(y=><path key={y} d={'M78 '+y+'H168M300 '+y+'H400'} stroke={metal[1]} strokeWidth="4"/>)}
        </g>
      </defs>
      <g className="left-door"><use href="#cabin-wing"/></g>
      <g className="right-door"><use href="#cabin-wing" transform="translate(960 0) scale(-1 1)"/></g>
      <path d="M0 0H38V540H0ZM922 0H960V540H922Z" fill="url(#panel)"/>
      <path d="M30 0V540M930 0V540" stroke={edge} strokeWidth="6"/>
      <path d="M0 525H960V540H0Z" fill={metal[0]}/>
      <path d="M0 529H960" stroke={metal[2]} strokeWidth="3"/>
    </svg>
    <span className="indicator" aria-hidden="true">{to>from?<ArrowUp/>:<ArrowDown/>}
      <b>{floors[from-1]||L('RDC','G')}</b>
    </span>
  </>;
}

export function Interlude({film,done}:{film:Film;done:()=>void}){
  const {L,tower,places}=useGuide(film.theme);
  const wrap=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const duration=film.kind==='lift'?2050:nightMs;
  const ground=L('RDC','G');
  const title=film.kind==='lift'?places[film.to-1]:L('Fin du jour ','Day ')+film.day+L('',' close');
  const label=film.kind==='lift'?tower+' · '+(floors[film.from-1]||ground)+' → '+(floors[film.to-1]||ground):L('Marché fermé','Market closed');
  useEffect(()=>{
    const scene=wrap.current!,context=canvas.current?.getContext('2d');
    const counter=scene.querySelector('.indicator b');
    const image=new Image();
    if(film.kind==='night')image.src='./trader.webp';
    const start=performance.now();
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    let handle=0,previous=0,stopped=false;
    function frame(now:number){
      if(stopped)return;
      const t=Math.min(1,(now-start)/duration);
      if(t>=1||reduce.matches){done();return}
      if(now-previous>=1000/60-1){
        previous=now;
        scene.style.opacity=String(ease(t,0,.056)*(1-ease(t,.946,1)));
        if(film.kind==='night'){
          if(context&&image.naturalWidth)night(context,image,t,film);
        }else{
          const travel=ease(t,.23,.71);
          scene.style.setProperty('--open',100*(1-ease(t,.025,.26)+ease(t,.712,.96))+'%');
          scene.style.setProperty('--arrive',t>.5?'1':'0');
          const h=floors[film.from-1]+travel*(floors[film.to-1]-floors[film.from-1]);
          if(counter)counter.textContent=String(Math.round(h)||ground);
        }
      }
      handle=requestAnimationFrame(frame);
    }
    function escape(e:KeyboardEvent){if(e.key==='Escape')done()}
    document.addEventListener('keydown',escape);
    handle=requestAnimationFrame(frame);
    return ()=>{stopped=true;cancelAnimationFrame(handle);document.removeEventListener('keydown',escape)};
  },[film,done,ground,duration]);
  return <div className="cinema" data-film={film.kind} role="dialog" aria-label={title} aria-modal="true"
    style={{'--duration':duration+'ms'} as CSSProperties}>
    <div className="cinema-body" ref={wrap}>
      <div className="film-caption">
        {film.kind==='night'&&<Moon size={17}/>} {label}
      </div>
      <h2>{title}</h2>
      <div className="film-world">
        {film.kind==='night'?<>
          {film.theme?<FloorArt theme={film.theme} level={film.level}/>:<img alt="" src="./room.webp"/>}
          <canvas width="960" height="540" ref={canvas} aria-hidden="true"/>
        </>:<Cabin film={film}/>}
        <div className="film-progress"/>
      </div>
    </div>
    <button className="skip-film" autoFocus onClick={done}>{L('Passer','Skip')}<FastForward size={17}/></button>
  </div>;
}
