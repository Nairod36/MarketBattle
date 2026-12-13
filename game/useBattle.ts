import {closeSolo,soloGame,unlocked,victory,type Solo} from './circuit';
import {DeskLife} from './ambience';
import {useCallback,useEffect,useRef,useState} from 'react';
import {start,apply,closeDay,DAYS,ROUND,START,count,value,xp,urgency,companies,cards,type Card,type Game,type Action} from './engine';
import type {Message,Session,Snapshot} from './rooms';

export type Mode='solo'|'local'|'online';
type Save={
  solo: Solo; medals?:number[]; local: Game|null; seat:number; cover:boolean;
  lifetime:number; played:number; best:number; wins:number; earned:number;
  audio:boolean; scored:string[]; review?:boolean; motionOff?:boolean; hapticsOff?:boolean;
};
function fresh():Save {
  return {solo:soloGame(0,true),local:null,seat:0,cover:false,lifetime:0,played:0,best:0,wins:0,earned:0,audio:false,scored:[]};
}
type Link={session:Session;view:Snapshot};
export type Modal='league'|'cards'|'rules'|'trade'|'profile'|'quests'|'duel'|'news'|'settings'|'skip'|'reset'|'scene'|'orders'|'leave'|'recap'|null;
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
  const [desk]=useState(()=>new DeskLife());
  const [save,update]=useState<Save>(fresh);
  const [mode,switchMode]=useState<Mode>('solo');
  const [link,setLink]=useState<Link|null>(null);
  const [modal,show]=useState<Modal>(null);
  const [notice,say]=useState('');
  const [reward,celebrate]=useState<{stamp:number;card?:Card;xp:number;title:string;label:string}|null>(null);
  const [visit,callMia]=useState(0);
  const [problem,report]=useState('');
  const [busy,lock]=useState(false);
  const [clock,tick]=useState(0);
  const [loaded,load]=useState(false);
  const [id,select]=useState(0);
  const [tab,positions]=useState(false);
  const remote=useRef<Link|null>(null),offset=useRef(0);
  const online=mode==='online' && !!link, local=mode==='local' && !!save.local;
  const game=local?save.local!:save.solo;
  const market=online?link.view.market:game.market;
  const seat=online?link.view.seat:local?save.seat:0;
  const me=online?link.view.self:game.players[seat];
  const day=market.day, finished=day>DAYS;
  const rival=mode==='solo'?save.solo.rival:undefined;
  const medals=save.medals??[];
  const other=online?link.view.opponent:local?game.players[1-seat].values.at(-1)!:rival?.player.values.at(-1)??0;
  const handoff=local && save.cover && !finished, waiting=online && link.view.waiting;
  const review=mode==='solo' && save.review && !finished && !!me.history?.length;
  const lastReport=me.history?.at(-1);
  const active=!handoff && !waiting && !review && !finished;
  const now=clock+(online?offset.current:0);
  const rushLeft=market.deadline ? roundTime(market.deadline-ROUND+30000-now) : 0;
  const seconds=online && !waiting ? roundTime(market.deadline-now) : 0;
  const patch=(part:Partial<Save>)=>update(prev=>({...prev,...part}));
  const go=(m:Mode)=>{
    switchMode(m);show(null);positions(false);say('');report('');celebrate(null);
  };
  useEffect(()=>{
    const stored=get<Save>('localStorage',key);
    if(stored?.solo?.market) update(stored);
    const active=get<Link>('sessionStorage',key);
    if(active?.view && active?.session){remote.current=active;setLink(active);}
    const last=get<Mode>('sessionStorage',key+'-mode');
    if(last==='online' && active || last==='local' && stored?.local) switchMode(last);
    tick(Date.now());load(true);
    if(location.protocol!=='file:' && 'serviceWorker' in navigator && 'isSecureContext' in window && window.isSecureContext && process.env.NODE_ENV==="production")
      navigator.serviceWorker.register('/sw.js').catch(()=>{});
  },[]);
  useEffect(()=>{if(loaded)set('localStorage',key,save);},[loaded,save]);
  useEffect(()=>{if(loaded)set('sessionStorage',key+'-mode',mode);},[mode,loaded]);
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
    const prev=remote.current;
    if(prev && (prev.session.token!==session.token || prev.view.version>view.version)) return;
    offset.current=view.clock-Date.now();
    tick(Date.now());
    const next={session,view};
    remote.current=next;setLink(next);set('sessionStorage',key,next);
    report('');
    if(prev && prev.view.market.day!==view.market.day){
      show(null);positions(false);
    }
    if(prev?.view.waiting && !view.waiting) say('Adversaire connecté. À toi de jouer !');
  },[]);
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
    if(loaded && active)window.scrollTo(0,0);
  },[day,seat,mode,loaded,active]);
  function haptic(pattern:number|number[]=18) {
    if(!save.hapticsOff && navigator.vibrate) navigator.vibrate(pattern);
  }
  function nextSession(){
    const next=structuredClone(save.solo);
    if(urgency(next.market))next.market.deadline=Date.now()+ROUND;
    tick(Date.now());patch({review:false,solo:next});
    haptic();sound([440,660]);
  }
  const sound=(notes=[440,660])=>{if(save.audio)chime(notes);};
  function reset(m:Mode,id=save.solo.rival?.id??0) {
    if(m==='solo'){
      if(!unlocked(id,medals))return;
      patch({solo:soloGame(id),review:false});
    }
    else if(m==='local')patch({local:start(true),cover:true,seat:0});
    go(m);sound();
  }
  function unlink(){
    remote.current=null;setLink(null);set('sessionStorage',key,null);go('solo');
  }
  async function connect(code?:string) {
    lock(true);report('');
    try{
      const {view,token}=await call(code===undefined?{op:'create'}:{op:'join',code});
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
  function inspect(i:number) {haptic(8);celebrate(null);select(i);show('trade');}
  async function act(action:Action){
    if(finished || busy || me.ready || handoff || waiting) return;
    const end=action.kind==='end';
    celebrate(null);
    let player;
    try{
      if(online){
        lock(true);
        const {view}=await call({op:'move',...link.session,day,index:me.trades.length,action});
        sync(link.session,view);
        player=view.self;
      } else {
        const next=structuredClone(game);
        player=next.players[seat];
        apply(player,next.market,action);
        if(end && next.players.every(p=>p.ready)){
          if(local)closeDay(next);
          else closeSolo(next);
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
        desk.cue('notes');
        sound([392,587,784,1175]);haptic([18,36,30]);
        say('');
        celebrate({stamp:Date.now(),card:action.card,title:cards[action.card].name+' activé',xp:0,label:'Effet à la clôture du jour '+day});
      } else if(action.kind==='guess'){
        desk.cue('mouse');haptic();sound([494,740]);
        say('Pronostic validé · Résultat à la clôture');
      }
      else{
        desk.cue('type');
        const {order:o}=action;
        const extra=xp(player)-xp(me);
        sound(extra?[523,659,784,1046]:[587,880]);
        haptic(extra?[20,55,28]:16);
        say('');
        const title=extra>=50?'Quête accomplie !':extra?'Urgence réussie !':o.side==='buy'?'Achat confirmé':'Vente confirmée';
        celebrate({stamp:Date.now(),title,xp:extra,label:(o.side==='buy'?'Achat':'Vente')+' · '+o.qty+' '+companies[o.asset].ticker});
      }
    } catch(e) {say(e instanceof Error && e.name==='Error'?e.message:'Connexion perdue. Vérifie tes positions.');}
    finally{lock(false);}
  }
  const endDay=()=>count(me,day)===0?show('skip'):act({kind:'end'});
  const totalXP=save.lifetime+(finished?0:xp(me));
  return {desk,rival,medals,active,review,nextSession,lastReport,visit,recall:()=>callMia(n=>n+1),reward,sound,haptic,
    save,patch,mode,go,link,modal,show,notice,say,problem,report,busy,online,local,game,market,seat,me,day,finished,other,
    handoff,waiting,rushLeft,seconds,totalXP,loaded,id,tab,positions,inspect,pass,reset,connect,unlink,act,endDay,
    toggleSound:()=>{if(!save.audio)chime([440,660]);patch({audio:!save.audio});}};
}
export type BattleState=ReturnType<typeof useBattle>;
