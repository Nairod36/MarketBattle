import {useLayoutEffect,useRef,useState,type RefObject} from 'react';
import {X} from 'lucide-react';
import {useGuide} from './guide';
import type {BattleState as B} from './useBattle';

export function Tutor({b,handler}:{b:B;handler:RefObject<((event:MouseEvent)=>void)|null>}){
  const {L,companies}=useGuide();
  const [index,next]=useState(0);
  const tip=useRef<HTMLDivElement>(null),ring=useRef<HTMLDivElement>(null);
  const stock=companies[b.market.news.asset].name;
  const steps=b.lesson==='estate'?[
    ['monitor',L('Touche ton écran pour suivre un autre titre.','Tap the monitor to track another stock.')],
    ['lift',L('Ouvre l’ascenseur pour voir les pièces à débloquer.','Open the elevator to see the rooms you can unlock.')],
    ['close',L('Chaque palier d’XP ouvre une pièce. Ferme l’ascenseur.','XP milestones unlock rooms. Close the elevator.')],
    ['shop',L('Entre dans la boutique de cette campagne.','Enter this campaign’s shop.')],
    ['props',L('Choisis Bureau pour personnaliser ta pièce.','Choose Desk to customise your room.')],
    ['preview',L('Essaie un objet en touchant sa vignette. C’est gratuit.','Tap a thumbnail to try an item for free.')],
    ['close',L('Ferme la boutique pour revenir sans acheter.','Close the shop to return without buying.')],
    ['contract',b.trip?L('Reprends ta partie à la dernière séance.','Resume from your last session.'):L('Compare les objectifs des contrats de cinq jours.','Compare goals for your five-day contracts.')],
  ]:[
    ['monitor',L('Touche le moniteur pour changer de titre.','Tap the monitor to switch stocks.')],
    ['news',L('Ouvre le flash de Mia. Une nouvelle influence le cours sans le garantir.','Open Mia’s report. News can move prices, but nothing is certain.')],
    ['quote',L('Consulte la fiche de ','Inspect ')+stock+'.'],
    ['side',L('Choisis Acheter ou Vendre pour simuler l’ordre.','Choose Buy or Sell to preview an order.')],
    ['place',L('Vérifie la quantité. Confirme pour jouer ou ferme sans passer d’ordre.','Check quantity. Confirm to trade or close to skip the order.')],
    ['positions',L('Ouvre Positions pour retrouver tes actions.','Open Holdings to see your shares.')],
    ['market',L('Reviens au marché pour comparer les cours.','Return to Market to compare prices.')],
    ['journal',L('Ouvre News pour comparer les annonces et la tendance de chaque titre.','Open News to compare headlines and trends for every stock.')],
    ['company',L('Suis l’entreprise à la une et découvre ce qui influence son cours.','Track the lead company and see what moves its price.')],
    ['close',L('Ferme la fiche pour revenir au journal.','Close the profile to return to the news.')],
    ['market',L('Reviens aux cotations.','Return to the quotes.')],
    ['cards',L('Découvre tes cartes. Une seule peut servir par jour.','Inspect your cards. You can play one per day.')],
    ['close',L('Ferme les cartes pour retourner à la séance.','Close the cards to return to trading.')],
    ['closeDay',b.online?L('Valide ton tour quand tu es prêt. Le chrono reste actif.','End your turn when ready. The clock keeps running.'):
      L('Quand tu es prêt, termine la journée pour découvrir le résultat.','When ready, end the day to see your results.')],
  ];
  const [target,text]=steps[index]??steps[0];
  const stop=b.setLesson;
  const [unavailable,setUnavailable]=useState(false);
  useLayoutEffect(()=>{
    const note=tip.current,frame=ring.current;
    const root=document.querySelector('[role=dialog]')??document;
    const find=(id:string)=>root.querySelector<HTMLElement>('[data-step="'+id+'"]');
    let el=find(target);
    const blocked=target==='place'&&!!el?.matches(':disabled');
    setUnavailable(blocked);
    if(blocked)el=find('close');
    if(target==='positions'&&b.modal==='trade'&&b.online&&b.busy)return;
    if(!el||!note||!frame){stop(null);return}
    const control=el;
    const previous=control.getAttribute('aria-describedby');
    control.setAttribute('aria-describedby','mia-hint');
    const wrap=control.closest('.sheet');
    const r=control.getBoundingClientRect(),bounds=wrap?.getBoundingClientRect();
    if(bounds?r.top<bounds.top+5||r.bottom>bounds.bottom-5:r.top<8||r.bottom>innerHeight-105)
      control.scrollIntoView({block:'center',behavior:'instant'});
    const focus=control.matches('button')?control:control.querySelector('button');
    focus?.focus({preventScroll:true});
    let frameId=0;
    function locate(){
      const r=control.getBoundingClientRect(),h=note!.offsetHeight,w=note!.offsetWidth;
      const x=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2));
      const above=r.top>h+24;
      const y=Math.max(8,Math.min(innerHeight-h-8,above?r.top-h-14:r.bottom+14));
      Object.assign(frame!.style,{left:r.left-3+'px',top:r.top-3+'px',width:r.width+6+'px',height:r.height+6+'px'});
      Object.assign(note!.style,{left:x+'px',top:y+'px'});
    }
    function follow(){cancelAnimationFrame(frameId);frameId=requestAnimationFrame(locate)}
    locate();
    const observer=new ResizeObserver(follow);observer.observe(note);observer.observe(control);
    window.addEventListener('resize',follow);
    document.addEventListener('scroll',follow,true);
    document.addEventListener('animationend',follow,true);
    const started=performance.now();
    let tracking=0;
    function trackOpening(now:number){
      locate();
      if(now-started<290)tracking=requestAnimationFrame(trackOpening);
    }
    if(wrap)tracking=requestAnimationFrame(trackOpening);
    function click(event:MouseEvent){
      const node=event.target as Element;
      if(note!.contains(node))return;
      if((target==='side'||target==='preview')&&!node.closest('button'))return;
      if(control.contains(node)||target==='place'&&node.closest('[data-step="close"]')){
        if(index+1<steps.length)next(index+1);else stop(null);
      }else if(!node.closest('.qty,.size-range,.choose,.lens,.shelves,.language-switch')&&node.closest('button'))stop(null);
    }
    function escape(e:KeyboardEvent){if(e.key==='Escape')stop(null)}
    // Handle the tap in React's bubble phase, in the same batch as the
    // control that opens the sheet. Native capture runs before that render.
    handler.current=click;
    document.addEventListener('keydown',escape,true);
    return ()=>{
      if(previous)control.setAttribute('aria-describedby',previous);else control.removeAttribute('aria-describedby');
      cancelAnimationFrame(tracking);cancelAnimationFrame(frameId);observer.disconnect();
      window.removeEventListener('resize',follow);
      document.removeEventListener('scroll',follow,true);
      document.removeEventListener('animationend',follow,true);
      handler.current=null;
      document.removeEventListener('keydown',escape,true);
    };
  },[index,target,b.modal,b.online,b.busy,stop,steps.length,handler]);
  return <>
    <div ref={ring} className="tour-target" aria-hidden="true"/>
    <div ref={tip} className="tour-note">
      <span className="portrait" aria-hidden="true"/>
      <div id="mia-hint" role="status" aria-live="polite" key={index}>
        <b>Mia · {index+1}/{steps.length}</b>
        <p>{unavailable?L('Cet ordre est indisponible. Ferme la fiche.','This order is unavailable. Close the ticket.'):text}</p>
      </div>
      <button aria-label={L('Quitter le tutoriel','Exit tutorial')} onClick={()=>stop(null)}><X size={19}/></button>
    </div>
  </>;
}
