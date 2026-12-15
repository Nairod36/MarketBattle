import {useEffect,useRef,useState} from 'react';
import type {Mode} from './outfit';
import {validProgress,type Progress,type Save} from './progress';

type Profile={soloCapital?:number;name:string;id:string;version:number;updated:number;progress:Progress};
type Pending={version:number;progress:Progress};
type Status='guest'|'loading'|'saved'|'writing'|'offline'|'expired'|'conflict';
const marker='mb-account';
const pending=(id:string)=>marker+'-pending-'+id;
const read=(key:string)=>{try{return localStorage.getItem(key)}catch{return null}};
function write(key:string,value?:string){
  try{if(value)localStorage.setItem(key,value);else localStorage.removeItem(key)}catch{/* A private tab can lack storage. */}
}
const stringify=JSON.stringify;
async function request(fields:object){
  const body=stringify(fields);
  const res=await fetch('/api/account',{method:'POST',cache:'no-store',credentials:'same-origin',
    headers:{'Content-Type':'application/json','X-MarketBattle':'1'},body,signal:AbortSignal.timeout(8000),keepalive:body.length<48000});
  const data=await res.json();
  if(!res.ok)throw Object.assign(new Error(data.error||'network'),{latest:data.latest});
  return data;
}
function check(user:Profile){
  if(!validProgress(user.progress))throw new Error('invalid');
  return user;
}

export function useCloud(save:Save,mode:Mode,loaded:boolean,open:(p:Progress|null,id?:string)=>void){
  const [user,setUser]=useState<Profile|null>(null);
  const [status,statusTo]=useState<Status>('guest');
  const [error,fail]=useState('');
  const [conflict,compare]=useState<Profile|null>(null);
  const current=useRef<Profile|null>(null),outbox=useRef<Pending|null>(null),sending=useRef(false);
  const blocked=useRef(false);
  const enabled=typeof location!=='undefined'&&(location.protocol==='https:'||
    (location.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)));
  const progress:Progress={save,mode:mode==='online'?'solo':mode};
  // Write in order, coalescing intermediate renders. Never turn an old
  // revision into a blind overwrite, including after a dropped response.
  async function flush(){
    const who=current.current;
    if(!who||!outbox.current||sending.current||blocked.current)return;
    sending.current=true;statusTo('writing');
    try{
      while(outbox.current&&current.current?.id===who.id){
        const message:Pending=outbox.current;
        const data=await request({op:'save',id:who.id,...message});
        if(current.current?.id!==who.id)return;
        const synced={...who,version:data.version,updated:data.updated,progress:message.progress};
        current.current=synced;setUser(synced);
        if(outbox.current===message){
          outbox.current=null;
          if(read(pending(who.id))===stringify(message))write(pending(who.id));
        }else{
          outbox.current.version=data.version;write(pending(who.id),stringify(outbox.current));
        }
      }
      statusTo('saved');
    }catch(e){
      const issue=e as Error&{latest?:Profile};
      if(issue.latest&&validProgress(issue.latest.progress)){blocked.current=true;compare(issue.latest);statusTo('conflict');}
      else statusTo(issue.message==='expired'?'expired':'offline');
    }finally{sending.current=false}
  }
  function install(who:Profile){
    current.current=who;setUser(who);write(marker,who.id);
    let draft:Pending|null=null;
    try{draft=JSON.parse(read(pending(who.id))||'null')}catch{/* Ignore incomplete cache */}
    if(draft&&validProgress(draft.progress)&&stringify(draft.progress)!==stringify(who.progress)){
      outbox.current=draft;
      blocked.current=draft.version!==who.version;
      open(draft.progress,who.id);
      if(blocked.current){compare(who);statusTo('conflict');}
      else void flush();
    }else{
      write(pending(who.id));outbox.current=null;blocked.current=false;
      open(who.progress,who.id);statusTo('saved');
    }
  }
  useEffect(()=>{
    const id=enabled&&read(marker);
    if(!id||!loaded)return;
    let disposed=false;
    statusTo('loading');
    request({op:'session',id}).then(check).then(who=>{if(!disposed)install(who)}).catch(e=>{
      if(disposed)return;
      if(e.message==='expired'&&read(marker)===id)write(marker);
      statusTo('guest');fail(e.message==='expired'?'expired':'network');
    });
    return ()=>{disposed=true};
  },[loaded,enabled]);
  useEffect(()=>{
    const who=current.current;
    if(!who||!loaded)return;
    if(!outbox.current&&stringify(progress)===stringify(who.progress))return;
    outbox.current={version:who.version,progress};
    write(pending(who.id),stringify(outbox.current));
    if(status!=='expired')void flush();
  },[save,mode,loaded]);
  useEffect(()=>{
    if(status!=='offline')return;
    const retry=()=>void flush(),id=setTimeout(retry,10000);
    window.addEventListener('online',retry);
    return ()=>{clearTimeout(id);window.removeEventListener('online',retry)};
  },[status]);
  async function connect(op:'register'|'login',name:string,password:string){
    if(status==='loading'||!enabled||sending.current)return;
    fail('');statusTo('loading');
    try{
      const who=check(await request({op,name,password,progress:op==='register'?progress:undefined}));
      install(who);
    }catch(e){statusTo(user?'expired':'guest');fail((e as Error).message)}
  }
  async function logout(){
    if(!user||sending.current||blocked.current||outbox.current&&status!=='expired')return;
    if(status==='expired'){
      // Keep the unsent draft under its owner until they sign in again.
      if(read(marker)===user.id)write(marker);
      current.current=null;outbox.current=null;setUser(null);open(null);statusTo('guest');fail('');return;
    }
    statusTo('loading');fail('');
    try{await request({op:'logout',id:user.id})}catch(e){
      if((e as Error).message!=='expired'){statusTo('saved');fail('network');return}
    }
    if(read(marker)===user.id)write(marker);
    current.current=null;setUser(null);open(null);statusTo('guest');
  }
  function resolve(keepLocal:boolean){
    if(!conflict||!user||conflict.id!==user.id)return;
    compare(null);blocked.current=false;current.current=conflict;setUser(conflict);
    if(keepLocal){
      outbox.current={version:conflict.version,progress};
      write(pending(user.id),stringify(outbox.current));void flush();
    }else{
      outbox.current=null;write(pending(user.id));open(conflict.progress,conflict.id);statusTo('saved');
    }
  }
  return {enabled,user,status,connect,logout,resolve,conflict,error,retry:flush,clearError:()=>fail('')};
}
