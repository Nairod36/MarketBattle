import {useState} from 'react';
import {Cloud,CloudCheck,CloudOff,ChevronRight,LogOut} from 'lucide-react';
import type {BattleState as B} from './useBattle';
import {useGuide} from './guide';

type Props={b:B};
function useStatus(b:B){
  const {L}=useGuide();
  const {status,user,enabled}=b.account;
  const labels={
    saved:L('Progression sauvegardée','Progress saved'),guest:enabled?L('Connexion ou inscription','Sign in or register'):L('Sur cet appareil','On this device'),
    writing:L('Sauvegarde…','Saving…'),offline:L('Synchronisation en attente','Sync pending'),expired:L('Reconnecte-toi','Sign in again'),
    loading:L('Connexion…','Connecting…'),conflict:L('Deux sauvegardes à comparer','Compare two saves'),
  };
  const Icon=status==='saved'?CloudCheck:['offline','expired','conflict'].includes(status)?CloudOff:Cloud;
  return {L,Icon,label:labels[status],title:user?.name??L('Invité','Guest')};
}
export function ProfileLink({b}:Props){
  const {Icon,label,title}=useStatus(b);
  return <button className="cloud-link" onClick={()=>{if(b.account.status!=='guest')b.account.clearError();b.show('account')}}>
    <Icon size={23}/><span><b>{title}</b><small>{label}</small></span><ChevronRight size={18}/>
  </button>;
}
export function Account({b}:Props){
  const a=b.account,{L,title,label,Icon}=useStatus(b);
  const [register,toggle]=useState(false);
  const [name,setName]=useState(a.user?.name??'');
  const [confirmed,choose]=useState<boolean>();
  const errors:Record<string,string>={
    taken:L('Ce pseudo est déjà pris.','That username is taken.'),
    credentials:L('Pseudo ou mot de passe incorrect.','Invalid username or password.'),
    expired:L('Session expirée. Reconnecte-toi pour synchroniser.','Session expired. Sign in again to sync.'),
    limit:L('Trop de tentatives. Réessaie dans une minute.','Too many attempts. Try again in a minute.'),
    invalid:L('Sauvegarde incompatible. Ta partie reste sur cet appareil.','Incompatible save. Your game remains on this device.'),
    format:L('Vérifie ton pseudo et ton mot de passe.','Check your username and password.'),
  };
  if(!a.enabled)return <p>{L('Pour utiliser un compte, ouvre la version HTTPS du jeu. Cette partie reste sur cet appareil.','Open the HTTPS version to use an account. This game stays on this device.')}</p>;
  const when=(ms:number)=>new Date(ms).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
  const waiting=a.status==='loading';
  return <>
    {a.error&&<small role="alert" className="down">{errors[a.error]??L('Connexion impossible. Réessaie dans un instant.','Could not connect. Try again shortly.')}</small>}
    {!a.user||a.status==='expired'?<>
      {!a.user&&<div className="choose">
        <button aria-pressed={!register} disabled={waiting} onClick={()=>{toggle(false);a.clearError()}}>{L('Connexion','Sign in')}</button>
        <button aria-pressed={register} disabled={waiting} onClick={()=>{toggle(true);a.clearError()}}>{L('Créer un compte','Register')}</button>
      </div>}
      <form className="sign-in" onSubmit={e=>{
        e.preventDefault();
        const data=new FormData(e.currentTarget);
        void a.connect(register?'register':'login',name,String(data.get('password')));
      }}>
        <label>{L('Pseudo','Username')}
          <input name="username" value={name} onChange={e=>setName(e.target.value)} autoCapitalize="none" autoComplete="username" readOnly={!!a.user} spellCheck={false} minLength={3} maxLength={24} required pattern="[a-zA-Z0-9_\-]{3,24}"/>
        </label>
        {register&&<small>{L('3 à 24 caractères, lettres A-Z, chiffres, tirets et _','3 to 24 characters, A-Z, digits, hyphens and _')}</small>}
        <label>{L('Mot de passe','Password')}
          <input key={String(register)} name="password" type="password" minLength={12} maxLength={128} autoComplete={register?'new-password':'current-password'} required/>
        </label>
        <small>{register?L('12 caractères minimum. Garde ton mot de passe, il n’y a pas de récupération par e-mail.','At least 12 characters. Keep your password safe. There is no email recovery.'):null}</small>
        <p>{register?L('Ta progression actuelle sera copiée dans ton compte.','Your current progress will be copied to your account.'):
          L('Reprends la partie du compte. La sauvegarde invitée reste séparée sur cet appareil.','Resume your account game. Your guest save stays separate on this device.')}</p>
        <button className="primary" disabled={waiting}>{waiting?label:register?L('Créer et sauvegarder','Create and save'):L('Se connecter','Sign in')}</button>
      </form>
      {a.user&&<button className="text" disabled={waiting} onClick={()=>void a.logout()}>{L('Retour en invité · garder la partie en attente','Return to guest and keep pending save')}</button>}
      {!a.user&&<button className="text" disabled={waiting} onClick={()=>b.show(null)}>{L('Continuer en invité','Continue as guest')}</button>}
    </>:<>
      <div className="cloud-link"><Icon/><span><b>{title}</b><small role="status">{label}</small></span></div>
      {a.conflict?<>
        <p>{L('Une autre session a avancé. Choisis la partie à conserver.','Another session made progress. Choose the save to keep.')}</p>
        {[false,true].map(local=>{
          const game=local?b.save:a.conflict!.progress.save;
          return <button key={String(local)} className="cloud-choice" aria-pressed={confirmed===local} onClick={()=>choose(local)}>
            <b>{local?L('Cet appareil','This device'):L('Compte','Account')+' · '+when(a.conflict!.updated)}</b>
            <small>{game.lifetime} XP · {L('Rapide','Quick')} {L('J','D')}{Math.min(5,game.solo.market.day)} · {game.campaigns[game.current].rep} XP {game.current} · PC {game.campaigns[game.current].pc??1} · {game.campaigns[game.current].owned.length} {L('objets','items')}</small>
          </button>
        })}
        <button className="primary" disabled={confirmed===undefined} onClick={()=>{a.resolve(confirmed!);choose(undefined)}}>
          {confirmed===undefined?L('Choisis une partie','Choose a save'):confirmed?L('Remplacer la partie du compte','Replace account save'):L('Remplacer la partie locale','Replace device save')}
        </button>
      </>:<>
        <small>{L('Dernière sauvegarde','Last save')} · {when(a.user.updated)}</small>
        <p>{L('Tes parties rapides et tes trois campagnes se synchronisent séparément dans ce compte.','Your quick games and three campaigns keep separate inventories in this account.')}</p>
        {a.status==='offline'&&<button className="primary" onClick={()=>void a.retry()}>{L('Réessayer','Retry')}</button>}
        <button className="secondary" disabled={a.status!=='saved'} onClick={()=>void a.logout()}><LogOut size={18}/>{L('Se déconnecter','Sign out')}</button>
      </>}
    </>}
  </>;
}
