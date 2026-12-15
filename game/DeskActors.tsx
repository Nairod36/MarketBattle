import {panelMatrix} from './furniture';
import {pcTier} from './career';
import {useLocale} from './Language';
import {useEffect,useRef,useState} from 'react';
import {Heart} from 'lucide-react';
import type {BattleState} from './useBattle';
import {DeskLife,pose,catPose,type Activity} from './ambience';
import {drawDesk,W,H} from './paintDesk';

const SCALE=2;
const STEP=1000/24;

// This ref-backed layer never re-renders the market with each animation frame.
// Changing cameras hands off the same simulation instead of starting a new loop.
export function DeskActors({b,expanded}:{b:BattleState;expanded:boolean}){
  const {t,lang}=useLocale();
  const {look}=b;
  const [sx,,,sy,x,y]=panelMatrix(pcTier(b.career));
  const hit=b.inCareer?{
    left:(x+460*sx)*100/W+'%',top:(y+395*sy)*100/H+'%',
    width:532*sx*100/W+'%',height:246*sy*100/H+'%',
  }:undefined;
  const theme=b.inCareer?b.career.theme:undefined,floor=b.inCareer?b.career.floor:1;
  const canvas=useRef<HTMLCanvasElement>(null);
  const keys=useRef<HTMLButtonElement>(null),book=useRef<HTMLButtonElement>(null);
  const mouse=useRef<HTMLButtonElement>(null),cat=useRef<HTMLButtonElement>(null);
  const [pet,pat]=useState(0);
  const [pettable,allowPet]=useState(false);
  const [failure,failed]=useState(false);
  const {desk}=b;
  const active=expanded || !b.modal;
  const quiet=!!b.save.motionOff;
  useEffect(()=>{
    const screen=canvas.current;
    const context=screen?.getContext('2d');
    if(!screen||!context){failed(true);return;}
    const sheet=new Image();
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const still=new DeskLife(()=>0);
    still.tick(.37);
    let previous=0,handle=0,ready=false,visible=true,disposed=false;
    let lastPettable:boolean|undefined;
    function draw(at:number){
      handle=0;
      const reduce=quiet||preference.matches;
      const life=reduce?still:desk;
      if(!reduce && previous)life.tick(Math.min((at-previous)/1000,.15));
      previous=at;
      const q=catPose(life);
      const trader=pose(life);
      if(theme){
        trader.cursorX=x+sx*trader.cursorX;
        trader.cursorY=y+sy*trader.cursorY;
      }
      drawDesk(context!,sheet,trader,q,look,theme,floor);
      if(q.pettable!==lastPettable){
        lastPettable=q.pettable;
        allowPet(q.pettable);
      }
    }
    function frame(at:number){
      if(!previous||at-previous>=STEP-1)draw(at);
      handle=requestAnimationFrame(frame);
    }
    function resume(){
      cancelAnimationFrame(handle);
      previous=0;
      if(disposed || !ready)return;
      if(!active || document.hidden || !visible || quiet || preference.matches)draw(0);
      else handle=requestAnimationFrame(frame);
    }
    // Use the same center-crop transform as object-fit:cover for the tap zones.
    function align(){
      const width=screen!.clientWidth,height=screen!.clientHeight;
      const scale=Math.max(width/W,height/H);
      for(const [el,x,y,size] of [
        [keys.current,697,760,250],[mouse.current,918,775,115],
        [book.current,1072,783,150],[cat.current,1222,755,145],
      ] as const){
        if(!el)continue;
        el.style.left=(width/2+(x-W/2)*scale)+'px';
        el.style.top=(height/2+(y-H/2)*scale)+'px';
        // At 320 px the gaps between the mouse, book and cat shrink to
        // ~22 px. Keep each centre accessible without stacking the buttons.
        el.style.width=Math.max(el===keys.current?34:Math.min(34,150*scale),size*scale)+'px';
        el.style.height=Math.max(40,120*scale)+'px';
      }
    }
    const resize=new ResizeObserver(align);
    resize.observe(screen);align();
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();});
    observer.observe(screen);
    document.addEventListener('visibilitychange',resume);
    preference.addEventListener('change',resume);
    sheet.onload=()=>{ready=true;resume();};
    sheet.onerror=()=>{if(!disposed)failed(true);};
    sheet.src='./trader.webp';
    return ()=>{
      disposed=true;
      cancelAnimationFrame(handle);
      resize.disconnect();observer.disconnect();
      document.removeEventListener('visibilitychange',resume);
      preference.removeEventListener('change',resume);
      sheet.onload=null;sheet.onerror=null;
    };
  },[active,desk,quiet,look,theme,floor,x,y,sx,sy]);
  function cue(action:Activity){
    if(!quiet && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      desk.cue(action);
      b.haptic(7);
    }
  }
  return <>
    <canvas className="actors" data-wear={look.wear} data-cat={look.cat} data-prop={look.prop} ref={canvas} width={W/SCALE} height={Math.round(H/SCALE)} aria-hidden="true"/>
    {!failure && <>
      <button className="monitor-hit" style={hit} data-step="monitor" aria-label={lang==='en'?'Show the next stock on the monitor':'Afficher le titre suivant à l’écran'} onClick={b.scan}/>
      {(b.inCareer||b.mode==='solo')&&<button className="wardrobe-hit" aria-label={lang==='en'?'Customize the trader':'Personnaliser le personnage'} onClick={()=>b.show(b.inCareer?'store':'wardrobe')}/>}
      <button className="desk-hit" ref={keys} aria-label={t('Taper au clavier')} onClick={()=>cue('type')}/>
      <button className="desk-hit" ref={mouse} aria-label={t('Utiliser la souris')} onClick={()=>cue('mouse')}/>
      <button className="desk-hit" ref={book} aria-label={t('Consulter le carnet')} onClick={()=>cue('notes')}/>
      <button className="desk-hit pet" ref={cat} aria-label={t('Caresser le chat')} disabled={!pettable} onClick={()=>{
        desk.pet();pat(n=>n+1);b.haptic(12);b.sound([784,1046,1318]);
      }}>{pet>0 && <span key={pet}><Heart fill="currentColor" size={20}/></span>}</button>
    </>}
  </>;
}
