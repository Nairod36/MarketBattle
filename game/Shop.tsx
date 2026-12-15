import {useLayoutEffect,useRef,useState} from 'react';
import {Check,ChevronRight,Lock,Monitor,Maximize2,Minimize2,Star,Wallet} from 'lucide-react';
import type {BattleState as B} from './useBattle';
import {value} from './engine';
import {rivals} from './circuit';
import {canUse,pcTier,reserve,shop,type Item,type Supply,type Theme} from './career';
import {circuitWear,previewLook,type SceneLook,type SoloWear} from './outfit';
import {DeskLife,pose,catPose} from './ambience';
import {drawDesk,W,H} from './paintDesk';
import {ornament} from './ornaments';
import {furniture} from './furniture';
import {collectible} from './collectibles';
import {Backdrop} from './TowerScene';
import {Equipment} from './Studio';
import {useGuide} from './guide';

type Props={b:B};
type Slot=typeof shop[Item]['slot'];
const sections:Slot[][]=[['wear','cat'],['prop'],['card'],['boost'],['supply']];
let drawing:HTMLImageElement|undefined;
function sprite(){
  if(!drawing){
    drawing=new Image();
    drawing.src='./trader.webp';
  }
  return drawing;
}

export function Print({id}:{id:Item}){
  const ref=useRef<HTMLCanvasElement>(null);
  useLayoutEffect(()=>{
    const c=ref.current?.getContext('2d');
    if(!c)return;
    c.clearRect(0,0,120,152);
    collectible(c,id);
  },[id]);
  return <canvas className="print" ref={ref} width="120" height="152" aria-hidden="true"/>;
}

// One static thumbnail per shelf location. Use the actual actor or object,
// with a tight crop and no unrelated objects in front of it.
function Sample({b,look,slot}:{b:B;look:SceneLook;slot:Slot}){
  const ref=useRef<HTMLCanvasElement>(null);
  const theme=b.inCareer?b.career.theme:undefined;
  const floor=b.inCareer?b.career.floor:1;
  const {wear,cat,prop}=look;
  useLayoutEffect(()=>{
    const c=ref.current?.getContext('2d');
    if(!c)return;
    c.clearRect(0,0,180,128);
    if(slot==='prop'&&theme){
      c.save();
      if(prop==='bare'){
        c.scale(.3,.3);c.translate(-961,-520);
        furniture(c,theme,floor,b.level,pcTier(b.career));
      }else{
        const scale=prop==='coffee'?.72:.57;
        c.translate(90,119);c.scale(scale,scale);c.translate(-1351,-752);
        ornament(c,prop,theme,floor,1);
      }
      c.restore();return;
    }
    let disposed=false;
    const sheet=sprite();
    function draw(){
      if(disposed||!c)return;
      const frame=document.createElement('canvas');
      frame.width=W/2;frame.height=Math.round(H/2);
      const ctx=frame.getContext('2d');
      if(!ctx)return;
      const life=new DeskLife(()=>.4);life.tick(.26);
      drawDesk(ctx,sheet,pose(life),catPose(life),{wear,cat,prop:'bare'},theme,floor);
      if(slot==='cat')c.drawImage(frame,582,340,74,73,24,2,130,124);
      else c.drawImage(frame,0,205,322,230,0,0,180,128);
    }
    if(sheet.complete&&sheet.naturalWidth)draw();
    else sheet.addEventListener('load',draw,{once:true});
    return ()=>{disposed=true;sheet.removeEventListener('load',draw)};
  },[wear,cat,prop,slot,theme,floor,b.level,b.career.pc]);
  return <canvas ref={ref} width="180" height="128" aria-hidden="true"/>;
}

// The inspection camera owns a clock. It cannot consume a turn, move the real
// character, change a selection or let the cat leave while its coat is on show.
function Model({look,theme,floor,quiet}:{look:SceneLook;theme?:Theme;floor:number;quiet:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const {wear,cat,prop}=look;
  useLayoutEffect(()=>{
    const c=ref.current?.getContext('2d');
    if(!c)return;
    const sheet=sprite(),life=new DeskLife(()=>.3);
    life.tick(.37);
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    let last=0,frame=0;
    function draw(time:number){
      if(!c||!sheet.naturalWidth)return;
      if(!last||time-last>=65){
        if(last)life.tick(Math.min(.1,(time-last)/1000));
        last=time;life.catTime=0;
        drawDesk(c,sheet,pose(life),catPose(life),{wear,cat,prop},theme,floor);
      }
      if(!quiet&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(draw);
    }
    function start(){cancelAnimationFrame(frame);last=0;draw(performance.now());}
    if(sheet.complete)start();
    else sheet.addEventListener('load',start);
    document.addEventListener('visibilitychange',start);
    reduce.addEventListener('change',start);
    return ()=>{
      cancelAnimationFrame(frame);
      sheet.removeEventListener('load',start);
      document.removeEventListener('visibilitychange',start);
      reduce.removeEventListener('change',start);
    };
  },[wear,cat,prop,theme,floor,quiet]);
  return <canvas className="actors" data-wear={wear} data-cat={cat} data-prop={prop}
    width={W/2} height={Math.round(H/2)} ref={ref}/>;
}

function Fitting({b,look,slot,name}:{b:B;look:SceneLook;slot:Slot;name:string}){
  const {L}=useGuide();
  const [wide,setWide]=useState(false);
  return <div className="fitting">
    <div role="img" aria-label={L('Aperçu de ','Preview of ')+name}
      className={'fitting-world '+(wide?'full':'detail-'+slot)+(b.inCareer?'':' circuit')}>
      {b.inCareer?<Backdrop b={b}/>:<img className="room" alt="" src="./room.webp"/>}
      <div className={b.inCareer?'work-plane':'solo-plane'}>
        <Equipment b={b}/>
        <Model look={look} theme={b.inCareer?b.career.theme:undefined} floor={b.inCareer?b.career.floor:1} quiet={!!b.save.motionOff}/>
      </div>
    </div>
    <button className="lens" onClick={()=>setWide(!wide)}>
      {wide?<Maximize2 size={15}/>:<Minimize2 size={15}/>}
      {wide?L('Détail','Detail'):L('Vue entière','Full view')}
    </button>
  </div>;
}

export function Wardrobe({b}:Props){
  const {L}=useGuide();
  const [id,pick]=useState<SoloWear>(b.save.soloWear&&b.look.wear===b.save.soloWear?b.save.soloWear:'basic');
  const choices:SoloWear[]=['basic',...circuitWear];
  const name=(i:number)=>i===0?L('Minuit','Midnight'):rivals[i-1].name;
  const owned=(i:number)=>i===0||b.medals.includes(i-1);
  const index=choices.indexOf(id),equipped=id===b.look.wear;
  return <>
    <Fitting b={b} slot="wear" name={name(index)} look={{...b.look,wear:id}}/>
    <div className="shelves">{choices.map((wear,i)=>
      <button key={wear} aria-pressed={id===wear} onClick={()=>pick(wear)}>
        <Sample b={b} look={{...b.look,wear}} slot="wear"/>
        <strong>{name(i)}</strong>
        <small>{!owned(i)?<Lock size={14}/>:wear===b.look.wear?<Check size={16}/>:L('Acquis','Owned')}</small>
      </button>)}</div>
    <small>{L('Chaque trophée en partie rapide débloque une tenue du circuit.','Each quick play trophy unlocks a circuit outfit.')}</small>
    <button className="primary" disabled={equipped||!owned(index)} onClick={()=>b.dressSolo(id)}>
      {!owned(index)?L('Bats ','Beat ')+name(index):equipped?L('Équipé','Equipped'):L('Équiper','Equip')}
    </button>
  </>;
}

export function Store({b}:Props){
  const {L,money,names,details,campaign}=useGuide(b.career.theme),c=b.career;
  const labels=[L('Style','Style'),L('Bureau','Desk'),L('Cartes','Cards'),L('Bonus','Boosts'),L('Stock','Supplies')];
  const [tab,set]=useState(0),[id,pick]=useState<Item>('ember');
  const [bought,confirm]=useState<Item>();
  const s=shop[id],owned=c.owned.includes(id),selected=Object.values(b.look).includes(id);
  const units=(key:Item)=>c.stock?.[key as Supply]??0;
  const consumable=s.slot==='supply';
  const price=(key:Item)=>[shop[key].cash?money(shop[key].cash,0):'',shop[key].points?shop[key].points+' pts':''].filter(Boolean).join(' + ');
  const available=canUse(c,id);
  const label=consumable&&units(id)>=9?L('Stock plein','Stock full'):selected?L('Équipé','Equipped'):owned?(available?L('Équiper','Equip'):L('Acquis','Owned')):
    b.level<s.level?L('Rang ','Rank ')+s.level:c.trip?L('Entre deux contrats','Between contracts'):
    c.points<s.points?L('Points insuffisants','Not enough points'):c.bank-s.cash<reserve?L('Réserve minimale de 20 $','Keep a $20 reserve'):
    L('Acheter · ','Buy · ')+price(id);
  const choose=(key:Item)=>{pick(key);confirm(undefined)};
  const print=s.slot==='card'||s.slot==='boost'||consumable;
  const note=details[id]??(s.slot==='wear'?L('Sweat et fauteuil assortis.','Matching hoodie and chair.'):
    s.slot==='cat'?L('Pelage et collier de ton chat.','Your cat’s coat and collar.'):
    id==='bare'?L('Retire la décoration du bureau.','Remove the desk ornament.'):
    id==='coffee'?L('Tasse émaillée et café fumant.','Glazed cup with steaming coffee.'):
    id==='droid'?L('Robot en lévitation sur sa base.','Hovering robot with a charging base.'):
    L('Planète aux anneaux dorés sur son socle.','A brass stand and a planet with golden rings.'));
  return <>
    <div className="shop-account">
      <strong>{campaign.city}</strong>
      <span><Wallet size={15}/>{money(c.trip?value(c.trip.players[0],c.trip.market):c.bank)}</span><span><Star size={15}/>{c.points}</span>
    </div>
    <nav className="store-tabs">{labels.map((label,i)=><button key={i} data-step={i===1?'props':undefined} aria-pressed={tab===i} onClick={()=>{
      set(i);choose((['ember','coffee','coupon','grant','ticket'] as const)[i]);
    }}>{label}</button>)}</nav>
    {print?<div className="card-stage">
      <Print id={id}/>
      <div><strong>{names[id]}</strong><small>{consumable?L('Consommable · Stock ','Single use · In stock ')+units(id)+' / 9':s.slot==='card'?L('Une fois par contrat','Once per contract'):L('Bonus permanent','Permanent boost')}</small></div>
    </div>:<Fitting b={b} slot={s.slot} look={previewLook(b.look,id)} name={names[id]}/>}
    <div className="shelves" data-step="preview">{(Object.keys(shop) as Item[]).filter(key=>sections[tab].includes(shop[key].slot)).map(key=>
      <button key={key} data-item={key} aria-pressed={key===id} onClick={()=>choose(key)}>
        {print?<Print id={key}/>:<Sample b={b} look={previewLook(b.look,key)} slot={shop[key].slot}/>}
        <strong>{names[key]}{consumable?' ×'+units(key):''}</strong>
        <small>{Object.values(b.look).includes(key)?<><Check size={13}/>{L('Équipé','Equipped')}</>:c.owned.includes(key)?L('Acquis','Owned'):
          shop[key].level>b.level?<><Lock size={12}/>{L('Rang ','Rank ')}{shop[key].level}</>:price(key)}</small>
      </button>)}</div>
    <div className="item-detail" role="status">
      <strong>{names[id]}{!owned&&' · '+price(id)} {bought===id&&<span className="up">✓ {L('Enregistré','Saved')}</span>}</strong>
      <small>{note}</small>{consumable&&<small>{L('Pendant le contrat, ouvre Cartes pour en utiliser un par jour.','Open Cards during a contract to use one per day.')}</small>}
    </div>
    <button className="primary" disabled={selected||!available} onClick={()=>{b.purchase(id);confirm(id)}}>{label}</button>
    {tab===1&&<button className="shop-pc" onClick={()=>b.show('computer')}>
      <Monitor size={20}/>{L('Améliorer mon PC','Upgrade my PC')}<span>{pcTier(c)}/6</span><ChevronRight size={16}/>
    </button>}
    <small className="shop-scope">{L('Achats et équipement réservés à cette campagne.','Purchases and gear stay in this campaign.')}</small>
  </>;
}
