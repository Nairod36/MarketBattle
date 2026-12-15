import type {Difficulty} from './market';
import {closeSolo,soloGame,soloTarget,unlocked,victory} from './circuit';
import {newCampaigns,activate,rank,visitFloor,buyTower,upgradeComputer,launch,openDay,careerMove,orderLimit,playBonus,acquire,setTrigger,useSupply,type Supply,
  type Theme,type Career,type Contract,type Item,type Extra,type Trigger,type Power} from './career';
import {modeLook,soloLook,type Mode,type SoloWear} from './outfit';
import type {Film} from './Interlude';
import {DeskLife} from './ambience';
import {useCallback,useEffect,useRef,useState} from 'react';
import {start,apply,closeDay,DAYS,ROUND,START,ORDERS,count,value,xp,urgency,type Order,type Card,type Game,type Action} from './engine';
import type {Message,Session,Snapshot} from './rooms';

export type {Mode} from './outfit';
import type {Save,Progress} from './progress';
import {useCloud} from './useCloud';
function restore(stored:Save){
  return {...stored,current:stored.current??'london',campaigns:{...newCampaigns(),...stored.campaigns}};
}
function fresh():Save {
  return {campaigns:newCampaigns(),current:'london',solo:soloGame(),local:null,seat:0,cover:false,lifetime:0,played:0,best:0,wins:0,earned:0,audio:false,scored:[]};
}
type Reward={stamp:number;xp:number} & ({card:Card;day:number}|{card?:never;order:Order});
type Link={session:Session;view:Snapshot};
export type Modal='company'|'account'|'wardrobe'|'tower'|'contracts'|'computer'|'store'|'ledger'|'runInfo'|'settlement'|'league'|'cards'|'trade'|'profile'|'quests'|'duel'|'news'|'settings'|'skip'|'reset'|'scene'|'orders'|'leave'|'recap'|null;
const key='marketbattle-v1';
const roundTime=(ms:number)=>Math.max(0,Math.ceil(ms/1000));
function get<T>(type:'sessionStorage'|'localStorage',key:string):T|null{
  try{return JSON.parse(window[type].getItem(key)||'null');}catch{return null;}
}
function set(type:'sessionStorage'|'localStorage',key:string,data:unknown) {
  try{window[type].setItem(key,JSON.stringify(data));}catch{/* Private browsing can disable storage. */}
}
let ctx:AudioContext|undefined;
function chime(notes:number[]) {
  try{
    ctx??=new AudioContext();
    void ctx.resume();
    const audio=ctx;
    notes.forEach((n,i)=>{
      const os=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.09;
      os.type='triangle'; os.frequency.value=n; gain.gain.setValueAtTime(.055,t);
      gain.gain.exponentialRampToValueAtTime(.001,t+.18);
      os.connect(gain);gain.connect(audio.destination);os.start(t);os.stop(t+.18);
    });
  }catch{/* Sound is optional. */}
}
async function call(body:Message):Promise<{token?:string;view:Snapshot}>{
  const res=await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8500)});
  if(!res.headers.get('content-type')?.includes('application/json')) throw Error('Serveur de duel indisponible.');
  const data=await res.json() as {error?:string;token?:string;view:Snapshot};
  if(!res.ok)throw Error(data.error);
  return data;
}
export function useBattle(){
  const [desks]=useState(()=>({solo:new DeskLife(),local:new DeskLife(),online:new DeskLife(),london:new DeskLife(),sakura:new DeskLife(),cyber:new DeskLife()}));
  const [opening]=useState(()=>start());
  const [save,update]=useState<Save>(fresh);
  const [mode,switchMode]=useState<Mode>('solo');
  const desk=desks[mode==='career'?save.current:mode];
  const [link,setLink]=useState<Link|null>(null);
  const [modal,setModal]=useState<Modal>(null);
  const [lesson,setLesson]=useState<'market'|'estate'|null>(null);
  const [home,setHome]=useState(false);
  const [focus,pin]=useState<number|null>(null);
  const [signal,signalDesk]=useState<{kind:'buy'|'sell'|'up'|'down'|'notes'|'win'|'loss'|'scan'|'shop';stamp:number;qty?:number}|null>(null);
  function react(kind:NonNullable<typeof signal>['kind'],qty?:number){
    desk.cue(kind==='buy'||kind==='sell'?'type':kind==='notes'?'notes':kind==='win'?'cheer':kind==='loss'?'slump':kind==='shop'?'listen':'mouse');
    signalDesk({kind,stamp:Date.now(),qty});
  }
  function show(m:Modal){
    if(m==='wardrobe'&&mode!=='solo')return;
    if(mode!=='career'&&m&&['store','computer','tower','contracts','runInfo','settlement','ledger'].includes(m))return;
    if(m==='news')desk.cue('listen');
    if(m==='orders'||m==='quests'||m==='runInfo')desk.cue('notes');
    setModal(m);
  }
  const [notice,say]=useState('');
  const [reward,celebrate]=useState<Reward|null>(null);
  const [visit,callMia]=useState(0);
  const [problem,report]=useState('');
  const [busy,lock]=useState(false);
  const [clock,tick]=useState(0);
  const [loaded,load]=useState(false);
  const [id,select]=useState(0);
  const [tab,positions]=useState(false);
  const remote=useRef<Link|null>(null),offset=useRef(0);
  const online=mode==='online' && !!link, local=mode==='local' && !!save.local;
  const career=save.campaigns[save.current], inCareer=mode==='career', trip=inCareer?career.trip:null;
  const hub=inCareer && (home||!trip);
  const level=inCareer?rank(career.rep):1;
  function teach(){
    if(!active&&!hub)return;
    show(null);positions(false);setLesson(hub?'estate':'market');
  }
  const orders=inCareer?orderLimit(career):ORDERS;
  const game=inCareer?(trip??opening):local?save.local!:save.solo;
  const market=online?link.view.market:trip?{...trip.market,rank:level}:game.market;
  const seat=online?link.view.seat:local?save.seat:0;
  const me=online?link.view.self:game.players[seat];
  const day=market.day, finished=!hub && day>DAYS;
  const rival=mode==='solo'?save.solo.rival:undefined;
  const medals=save.medals??[];
  const look=modeLook(mode,career,medals,save.soloWear);
  const other=online?link.view.opponent:local?game.players[1-seat].values.at(-1)!:rival?.player.values.at(-1)??0;
  const handoff=local && save.cover && !finished, waiting=online && link.view.waiting;
  const review=!hub && (!!trip?.review || (mode==='solo' && save.review && !finished && !!me.history?.length));
  const lastReport=me.history?.at(-1);
  const active=!hub && !handoff && !waiting && !review && !finished;
  useEffect(()=>setLesson(null),[mode,career.theme,day,seat,hub,finished,waiting]);
  // Commit the move before playing its transition. Skipping a film, suspending
  // the app or reloading can never apply the move a second time.
  const [films,play]=useState<Film[]>([]);
  const finishFilm=useCallback(()=>play(queue=>queue.slice(1)),[]);
  function transition(night:boolean,to=career.floor){
    if(save.motionOff||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const queue:Film[]=[];
    if(night)queue.push({kind:'night',day,wear:look.wear,theme:inCareer?career.theme:undefined,level:inCareer?career.floor:1});
    if(inCareer&&to!==career.floor)queue.push({kind:'lift',theme:career.theme,from:career.floor,to});
    if(queue.length)play(queue);
  }
  const now=clock+(online?offset.current:0);
  const rushLeft=market.deadline ? roundTime(market.deadline-ROUND+30000-now) : 0;
  const seconds=online && !waiting ? roundTime(market.deadline-now) : 0;
  const patch=(part:Partial<Save>&{career?:Career})=>update(prev=>{
    const {career,...fields}=part;
    return {...prev,...fields,...(career?{campaigns:{...prev.campaigns,[career.theme]:career}}:{})};
  });
  function selectCareer(theme:Theme){
    if(!inCareer)return;
    patch({current:theme});setHome(true);pin(null);signalDesk(null);haptic(9);sound([392,523]);
  }
  function skill(){
    const next=activate(career);
    if(!trip||next===career)return;
    patch({career:next});show(null);haptic();sound([440,659,880]);react('notes');
  }
  const sessionKey=(id?:string)=>id?key+'-user-'+id:key;
  const scope=useRef<string|undefined>(undefined);
  function openProfile(data:Progress|null,id?:string){
    const guest=get<Save>('localStorage',key);
    update(data?data.save:guest?.solo?.market?restore(guest):fresh());
    scope.current=id;
    const restored=get<Link>('sessionStorage',sessionKey(id));
    const available=restored?.session&&restored.view?restored:null;
    remote.current=available;setLink(available);
    const onlineHere=available&&get<Mode>('sessionStorage',sessionKey(id)+'-mode')==='online';
    go(onlineHere?'online':data?.mode??'solo');
  }
  const account=useCloud(save,mode,loaded,openProfile);
  // A completed game retains its original stake. A replay takes the signed-in
  // account's current Solo stake. Neither value is used to create a duel.
  const soloCapital=account.user?.soloCapital??START;
  const openingCash=mode==='solo'?me.values[0]||START:START;
  const targetCash=soloTarget(openingCash);
  const go=(m:Mode)=>{
    play([]);setLesson(null);
    setHome(m==='career');pin(null);signalDesk(null);switchMode(m);show(null);positions(false);say('');report('');celebrate(null);
  };
  useEffect(()=>{
    const stored=get<Save>('localStorage',key);
    if(stored?.solo?.market) update(restore(stored));
    const active=get<Link>('sessionStorage',key);
    if(active?.view && active?.session){remote.current=active;setLink(active);}
    const last=get<Mode>('sessionStorage',key+'-mode');
    if(last==='online' && active || last==='local' && stored?.local || last==='career') switchMode(last);
    tick(Date.now());load(true);
    if(location.protocol!=='file:' && 'serviceWorker' in navigator && 'isSecureContext' in window && window.isSecureContext && process.env.NODE_ENV==="production")
      navigator.serviceWorker.register('/sw.js').catch(()=>{});
  },[]);
  useEffect(()=>{if(loaded&&!account.user)set('localStorage',key,save);},[loaded,save,account.user]);
  useEffect(()=>{if(loaded)set('sessionStorage',sessionKey(account.user?.id)+'-mode',mode);},[mode,loaded,account.user?.id]);
  useEffect(()=>{
    if(!notice)return;
    const timer=setTimeout(()=>say(''),3000);
    return ()=>clearTimeout(timer);
  },[notice]);
  useEffect(()=>{
    if(!market.deadline || finished)return;
    tick(Date.now());
    const interval=setInterval(()=>tick(Date.now()),500);
    return ()=>clearInterval(interval);
  },[market.deadline,finished]);
  const sync=useCallback((session:Session,view:Snapshot)=>{
    if(scope.current!==account.user?.id)return;
    const prev=remote.current;
    if(prev && (prev.session.token!==session.token || prev.view.version>view.version)) return;
    offset.current=view.clock-Date.now();
    tick(Date.now());
    const next={session,view};
    remote.current=next;setLink(next);set('sessionStorage',sessionKey(account.user?.id),next);
    report('');
    if(prev && prev.view.market.day!==view.market.day){
      show(null);positions(false);
    }
    if(prev?.view.waiting && !view.waiting) say('Adversaire connecté. À toi de jouer !');
  },[account.user?.id]);
  useEffect(()=>{
    if(!online || finished)return;
    let stopped=false,timer:ReturnType<typeof setTimeout>;
    const poll=async()=>{
      try{
        if(!document.hidden) {
          const {view}=await call({op:'read',...link.session});
          if(!stopped)sync(link.session,view);
        }
      }catch(e){
        if(!stopped)report(e instanceof Error && e.message.includes('expiré') ? e.message : 'Connexion interrompue. Nouvelle tentative en cours…');
      }
      if(!stopped)timer=setTimeout(poll,1800);
    };
    void poll();
    return ()=>{stopped=true;clearTimeout(timer);};
  },[online,finished,link?.session.token,sync]);

  useEffect(()=>{
    if(!online || !finished || !link)return;
    const code=link.view.code;
    update(prev=>{
      if(prev.scored.includes(code))return prev;
      const score=value(me,market);
      return {...prev,scored:[...prev.scored.slice(-49),code],lifetime:prev.lifetime+xp(me),played:prev.played+1,
        wins:prev.wins+Number(score>other),best:Math.max(prev.best,score),
        earned:prev.earned+(score>other?2*START:score===other?START:0)};
    });
  },[online,finished,link,market,me,other]);

  useEffect(()=>{
    if(!reward)return;
    const t=setTimeout(()=>celebrate(null),2200);
    return ()=>clearTimeout(t);
  },[reward]);
  useEffect(()=>{
    if(loaded && (active||hub))window.scrollTo(0,0);
  },[day,seat,mode,loaded,active,hub]);
  useEffect(()=>{pin(null);signalDesk(null);},[day,seat,mode]);
  useEffect(()=>{
    if(!signal)return;
    const timeout=setTimeout(()=>signalDesk(null),2600);
    return ()=>clearTimeout(timeout);
  },[signal]);
  function haptic(pattern:number|number[]=18) {
    if(!save.hapticsOff && navigator.vibrate) navigator.vibrate(pattern);
  }
  function resume(){
    setHome(false);show(null);positions(false);signalDesk(null);pin(null);haptic(8);
  }
  function begin(id:Contract){
    if(!inCareer||career.trip)return;
    patch({career:launch(career,id)});resume();desk.cue('type');sound([330,494,659]);
  }
  function travel(level:number){
    if(!inCareer)return;
    const next=visitFloor(career,level);
    transition(false,next.floor);patch({career:next});show(null);haptic();sound([523,659]);
  }
  function own(){
    if(!inCareer)return;
    const next=buyTower(career);
    if(next===career)return;
    transition(false,next.floor);show(null);
    patch({career:next});haptic([30,50,30]);sound([392,523,659,784,1046]);desk.cue('cheer');
  }
  function dressSolo(id:SoloWear){
    if(mode!=='solo'||soloLook(id,medals).wear!==id)return;
    patch({soloWear:id});haptic(9);sound([523,784]);
  }
  function upgrade(tier:number){
    if(!inCareer)return;
    const next=upgradeComputer(career,tier);
    if(next===career)return;
    patch({career:next});haptic([20,32,18]);sound([392,523,659,784]);desk.cue('type');
  }
  function purchase(id:Item){
    if(!inCareer)return;
    const next=acquire(career,id);
    if(next===career)return;
    patch({career:next});haptic([12,26,12]);sound([523,784]);react('shop');
  }
  function consume(id:Supply){
    if(!trip)return;
    const next=useSupply(career,id);
    if(next===career)return;
    patch({career:next});react('notes');haptic();sound([330,494,660]);
  }
  function automate(order?:Trigger){
    if(!trip)return;
    const next=setTrigger(career,order);
    if(next===career)return;
    patch({career:next});show(null);react('notes');haptic();sound();
  }
  function useCard(id:Extra){
    if(!trip)return;
    const next=playBonus(career,id);
    if(next===career)return;
    patch({career:next});show(null);react('notes');haptic();sound([392,587,784]);
  }
  function nextSession(choice?:Power){
    if(trip){
      const next=openDay(career,choice);
      if(next===career)return;
      patch({career:next});tick(Date.now());haptic();sound([440,660]);
      react((lastReport?.difference??0)<0?'loss':'win');
      return;
    }
    react((lastReport?.difference??0)<0?'loss':'win');
    const next=structuredClone(save.solo);
    if(urgency(next.market))next.market.deadline=Date.now()+ROUND;
    tick(Date.now());patch({review:false,solo:next});
    haptic();sound([440,660]);
  }
  const sound=(notes=[440,660])=>{if(save.audio)chime(notes);};
  function reset(m:Mode,id=save.solo.rival?.id??0,difficulty:Difficulty=(m==='solo'?save.solo:save.local)?.market.difficulty??'beginner') {
    if(m==='solo'){
      if(!unlocked(id,medals))return;
      patch({solo:soloGame(id,(save.solo.market.cycle??0)+1,difficulty,soloCapital),review:false});
    }
    else if(m==='local')patch({local:start(true,false,0,difficulty,(save.local?.market.cycle??-1)+1),cover:true,seat:0});
    go(m);sound();
  }
  function unlink(){
    remote.current=null;setLink(null);set('sessionStorage',sessionKey(account.user?.id),null);go('solo');
  }
  async function connect(code?:string,difficulty:Difficulty='beginner') {
    lock(true);report('');
    try{
      const {view,token}=await call(code===undefined?{op:'create',difficulty}:{op:'join',code});
      remote.current=null;
      sync({code:view.code,token:token!},view);go('online');sound();
    }catch(e){report(e instanceof Error && e.name==='Error'?e.message:'Connexion impossible. Essaie le duel sur cet écran.');}
    finally{lock(false);}
  }
  function pass(){
    if(save.local){
      const next=structuredClone(save.local);
      if(urgency(next.market)) next.market.deadline=Date.now()+ROUND;
      tick(Date.now());patch({cover:false,local:next});
    }
  }
  function scan(){
    const asset=((focus??market.news.asset)+1)%market.charts.length;
    pin(asset);react('scan');haptic(9);
  }
  function dossier(i:number){
    pin(i);desk.cue('notes');haptic(8);select(i);show('company');
  }
  function inspect(i:number) {pin(i);desk.cue('mouse');haptic(8);celebrate(null);select(i);show('trade');}
  async function act(action:Action){
    if(hub || review || finished || busy || me.ready || handoff || waiting) return;
    const end=action.kind==='end';
    celebrate(null);
    let player;
    try{
      if(online){
        lock(true);
        const {view}=await call({op:'move',...link.session,day,index:me.trades.length,action});
        sync(link.session,view);
        player=view.self;
      } else if(trip){
        const result=careerMove(career,action);
        if(result===career)return;
        if(end)transition(true,result.floor);
        player=result.trip?.players[0]??me;
        if(!result.trip){
          const line=result.log[0];
          patch({career:result,played:save.played+1,lifetime:save.lifetime+line.xp,best:Math.max(save.best,line.closing)});
          show('settlement');setHome(true);positions(false);pin(null);say('');
          desk.cue(line.win?'cheer':'slump');
          sound(line.win?[392,523,659,1046]:[440,370,294]);haptic([22,45,25]);return;
        }
        patch({career:result});tick(Date.now());
      } else {
        const next=structuredClone(game);
        player=next.players[seat];
        apply(player,next.market,action);
        if(end && next.players.every(p=>p.ready)){
          if(local)closeDay(next);
          else closeSolo(next);
          transition(true);
        }
        const changes:Partial<Save>=local?{local:next,seat:1-seat,cover:end}:{solo:next};
        if(!end && local) changes.seat=seat;
        if(end && !local){
          changes.review=next.market.day<=DAYS;
          // The optional timed quest starts when the player leaves the recap.
          next.market.deadline=0;
        }
        if(next.market.day>DAYS) {
          const scores=next.players.map(p=>value(p,next.market));
          if(!local && rival && victory(next) && !medals.includes(rival.id)){
            changes.medals=[...medals,rival.id];
          }
          changes.seat=0;
          changes.cover=false;
          changes.played=save.played+1;
          changes.best=Math.max(...scores,save.best);
          changes.lifetime=save.lifetime+next.players.reduce((n,p)=>n+xp(p),0);
        }
        tick(Date.now());patch(changes);
      }
      show(null);
      if(action.kind==='end') {
        const profit=player.history?.at(-1)?.difference??0;
        sound(profit<0?[440,370,294]:[392,523,659]);haptic([22,45,25]);positions(false);say('');
      } else if(action.kind==='card'){
        react('notes');
        sound([392,587,784,1175]);haptic([18,36,30]);
        say('');
        celebrate({stamp:Date.now(),card:action.card,xp:0,day});
      } else if(action.kind==='guess'){
        pin(market.news.asset);react(action.direction);haptic();sound([494,740]);
        say('Pronostic validé · Résultat à la clôture');
      }
      else if(action.kind==='plan'){
        react('notes');haptic();sound([392,587,784]);say(action.plan?'Stratégie programmée.':'Stratégie annulée.');
      }else{
        const {order:o}=action;
        pin(o.asset);react(o.side,o.qty);
        const extra=xp(player)-xp(me);
        sound(extra?[523,659,784,1046]:[587,880]);
        haptic(extra?[20,55,28]:16);
        say('');
        celebrate({stamp:Date.now(),xp:extra,order:o});
      }
    } catch(e) {say(e instanceof Error && e.name==='Error'?e.message:'Connexion perdue. Vérifie tes positions.');}
    finally{lock(false);}
  }
  const endDay=()=>count(me,day)===0 && !trip?.auto && !me.plan?show('skip'):act({kind:'end'});
  const totalXP=save.lifetime+(finished||hub?0:xp(me));
  return {dossier,consume,openingCash,targetCash,soloCapital,film:films[0] as Film|undefined,finishFilm,account,lesson,setLesson,teach,desk,look,dressSolo,career,selectCareer,skill,inCareer,hub,trip,level,orders,begin,resume,travel,own,upgrade,purchase,automate,useCard,focus,signal,scan,rival,medals,active,review,nextSession,lastReport,visit,recall:()=>callMia(n=>n+1),reward,sound,haptic,
    save,patch,mode,go,link,modal,show,notice,say,problem,report,busy,online,local,game,market,seat,me,day,finished,other,
    handoff,waiting,rushLeft,seconds,totalXP,loaded,id,tab,positions,inspect,pass,reset,connect,unlink,act,endDay,
    toggleSound:()=>{if(!save.audio)chime([440,660]);patch({audio:!save.audio});}};
}
export type BattleState=ReturnType<typeof useBattle>;
