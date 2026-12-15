import {DeskLife,pose} from './ambience';
import {peripherals,W,H} from './paintDesk';
import {useLayoutEffect,useRef,useState} from 'react';
import {ArrowUp,Check,ChevronRight,Lock,Star,Wallet} from 'lucide-react';
import {canUpgrade,computers,pcTier,reserve} from './career';
import {useGuide} from './guide';
import {Equipment} from './Studio';
import {Backdrop} from './TowerScene';
import type {BattleState} from './useBattle';

export function Computer({b}:{b:BattleState}){
  const c=b.career,installed=pcTier(c);
  const {L,campaign,money}=useGuide(c.theme);
  const models=[
    [L('PC de récup’','Salvaged PC'),
      L('Écran cathodique et clavier usé. Touche l’écran du bureau pour changer de titre.','CRT and worn keys. Tap the desk monitor to cycle through stocks.')],
    [L('Écran plat','Flat panel'),
      L('Règle aussi tes ordres automatiques à 1 % ou 2 % de variation.','Set conditional orders at smaller moves of 1% or 2%.')],
    [L('Station compacte','Compact workstation'),
      L('Suis la moyenne des cinq derniers cours sur ton écran et dans la fiche d’ordre.','Track the five-price moving average on the monitor and in the trade panel.')],
    [L('Station de calcul','Compute workstation'),
      L('Choisis parmi quatre talents au lieu de trois aux jours 2 et 4.','Choose from four talents instead of three on days 2 and 4.')],
    [L('Station panoramique','Widescreen workstation'),
      L('Passe un ordre manuel supplémentaire chaque jour.','Place one extra manual order every day.')],
    [L('Station sur mesure','Custom workstation'),
      L('Active « '+campaign.skill+' » deux fois par contrat, sur deux jours différents.',
        'Use '+campaign.skill+' twice per contract on separate days.')],
  ];
  const tools=useRef<HTMLCanvasElement>(null);
  useLayoutEffect(()=>{
    const ctx=tools.current?.getContext('2d');
    if(!ctx)return;
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.save();ctx.scale(ctx.canvas.width/W,ctx.canvas.height/H);
    peripherals(ctx,pose(new DeskLife(()=>0)),c.theme,c.floor);
    ctx.restore();
  },[c.theme,c.floor]);
  const [tier,choose]=useState(installed);
  const [name,bonus]=models[tier-1],item=computers[tier-1];
  const current=tier===installed,owned=tier<=installed,max=installed===computers.length;
  const price=money(item.cash,0)+(item.points?' + '+item.points+' pts':'');
  const hint=b.level<tier?L('Atteins le rang ','Reach rank ')+tier:
    tier>installed+1?L('Installe d’abord le PC '+(installed+1),'Install PC '+(installed+1)+' first'):
    c.trip?L('Termine ton contrat en cours','Finish your current contract'):
    c.points<item.points?L('Points manquants','Points needed')+' · '+(item.points-c.points):
    c.bank-item.cash<reserve?L('Garde 20 $ en réserve','Keep $20 in reserve'):null;
  return <>
    <div className="shop-account">
      <strong>{campaign.city}</strong>
      <span><Wallet size={15}/>{money(c.bank)}</span><span><Star size={15}/>{c.points}</span>
    </div>
    <div className="fitting pc-view" role="img" aria-label={L('Aperçu de ','Preview of ')+name}>
      <div className="fitting-world">
        <Backdrop b={b}/>
        <div className="work-plane">
          <Equipment b={b} tier={tier}/>
          <canvas className="city pc-tools" width={W/2} height={Math.round(H/2)} ref={tools} aria-hidden="true"/>
        </div>
      </div>
      <span>{current?<><Check size={14}/>{L('Installé','Installed')}</>:L('Aperçu','Preview')}</span>
    </div>
    <nav className="pc-models" aria-label={L('Modèles de PC','Computer models')}>
      {computers.map((_,i)=>{
        const n=i+1;
        return <button key={n} data-tier={n} aria-pressed={tier===n}
          aria-label={'PC '+n+' · '+models[i][0]} onClick={()=>choose(n)}>
          {n}{n<=installed?<Check/>:n>b.level||n>installed+1?<Lock/>:<ArrowUp/>}
        </button>;
      })}
    </nav>
    <div className="pc-info" aria-live="polite">
      <h3>{name}</h3>
      <p>{bonus}</p>
      <small>{owned?(current?L('PC installé','Installed PC'):L('Bonus conservé','Bonus retained')):
        L('Rang ','Rank ')+tier+' · '+price}</small>
    </div>
    {owned?<button className="primary" onClick={()=>current&&max?b.show(null):choose(current?installed+1:installed)}>
      {current?max?L('Retour au bureau','Back to desk'):L('Voir le PC ','View PC ')+(installed+1):
        L('Voir mon PC','View my PC')}<ChevronRight size={19}/>
    </button>:<button className="primary" disabled={!canUpgrade(c,tier)} onClick={()=>b.upgrade(tier)}>
      {hint?<><Lock size={16}/>{hint}</>:L('Installer · ','Install · ')+price}
    </button>}
    <small className="shop-scope">{L('Les bonus se cumulent et restent dans cette campagne.','Upgrades stack and stay in this campaign.')}</small>
  </>;
}
