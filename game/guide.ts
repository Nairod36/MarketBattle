import {useLocale} from './Language';
import type {Contract,Item,Power,Theme} from './career';

export function useGuide(theme:Theme='london'){
  const locale=useLocale();
  const L=(fr:string,en:string)=>locale.lang==='en'?en:fr;
  const meta={
    london:{city:L('Londres 90','London ’90'),tower:L('Tour Horizon','Horizon Tower'),
      job:L('Fonds prudent','Safety fund'),goal:L('Termine trois jours avec des actions et 25 % du capital précédent en liquide.','End three days holding stocks and 25% of your previous balance in cash.'),
      style:L('Gestion du risque','Risk management'),
      passive:L('Garde 25 % de liquidités pour couvrir la moitié des pertes du jour, jusqu’à 2 $.','Keep 25% in cash to cover half the day’s losses, up to $2.'),
      skill:L('Garantie','Underwrite'),effect:L('Couvre jusqu’à 5 $ de pertes aujourd’hui, même sans réserve. Remplace ta protection habituelle.','Cover up to $5 of losses today even without reserves. Replaces your usual cover.')},
    cyber:{city:'Cyberpunk',tower:L('Tour Néon','Neon Spire'),
      job:L('Flux express','Fast feed'),goal:L('Réussis trois pronostics dans le contrat.','Make three correct predictions during the contract.'),
      style:L('Vitesse et pronostics','Speed and predictions'),
      passive:L('+1,50 $ si tu passes un ordre sur le titre bien prédit. +2 $ par urgence réussie.','Earn $1.50 for trading a stock you predicted correctly and $2 per rush completed.'),
      skill:'Overclock',effect:L('Débloque trois ordres supplémentaires aujourd’hui.','Unlock three additional orders today.')},
    sakura:{city:'Sakura',tower:L('Résidence Sakura','Sakura Heights'),
      job:L('Racines','Deep roots'),goal:L('Garde le même titre pendant trois clôtures consécutives.','Hold the same stock for three consecutive closes.'),
      style:L('Patience et dividendes','Patience and dividends'),
      passive:L('+0,75 $ par titre dès sa deuxième clôture consécutive en portefeuille, deux titres maximum.','Earn $0.75 per stock from the second consecutive close you hold it, up to two stocks.'),
      skill:L('Floraison','Blossom'),effect:L('+1,50 $ par jour de détention de ta plus ancienne position encore ouverte ce soir, jusqu’à 6 $.','Earn $1.50 per day held for your oldest position still open tonight, up to $6.')},
  };
  const campaign=meta[theme];
  const places=theme==='sakura'?[L('Loge aux lanternes','Lantern lodge'),L('Chambre tatami','Tatami room'),L('Studio des cerisiers','Cherry studio'),L('Bureau de Kyoto','Kyoto office'),L('Jardin suspendu','Sky garden'),L('Pavillon Fuji','Fuji pavilion')]:
    theme==='cyber'?[L('Capsule du bas','Lower capsule'),L('Chambre néon','Neon room'),L('Studio violet','Violet studio'),L('Loft du rail','Rail loft'),L('Salon holographique','Holo suite'),L('Dôme astral','Astral dome')]:[ 
    L('Loge du gardien','Caretaker’s lodge'),L('Chambre sur cour','Courtyard room'),
    L('Studio des toits','Rooftop studio'),L('Bureau panoramique','Panorama office'),
    L('Salon privé','Executive suite'),L('Penthouse','Penthouse'),
  ];
  const features=[
    L('PC de récup’ · 3 ordres','Salvaged PC · 3 orders'),
    L('Ordre automatique · PC 2','Conditional order · PC 2'),
    L('Pression à l’ouverture · PC 3','Opening pressure · PC 3'),
    L('Achat sur repli · Stop de vente · PC 4','Buy the dip · Stop loss · PC 4'),
    L('Prise de gains · 4ᵉ ordre · PC 5','Take profit · Fourth order · PC 5'),
    L('Vente à découvert · Achat de la tour · PC 6','Short sale · Buy the tower · PC 6'),
  ];
  const jobs:Record<Contract,string>={
    calm:L('Premier cap','Steady climb'),blend:campaign.job,dash:L('Contre la montre','Beat the clock'),
  };
  const constraints:Record<Contract,string>={
    calm:L('Atteins la cible en cinq jours.','Reach your target in five days.'),
    blend:campaign.goal,
    dash:L('Réussis aussi une urgence au jour 2 ou 4.','Also complete a rush on day 2 or 4.'),
  };
  const perks:Record<Power,[string,string]>={
    dividend:[L('Dividende','Dividends'),L('+0,40 $ par titre différent à chaque clôture, jusqu’à 3 titres.','Earn $0.40 per different stock at each close, up to 3 stocks.')],
    cushion:[L('Amortisseur','Shock absorber'),L('Récupère la moitié des pertes du jour, jusqu’à 3 $.','Recover half of each day’s loss, up to $3.')],
    signal:[L('Sixième sens','Sixth sense'),L('+1,50 $ par pronostic juste.','Earn $1.50 per correct prediction.')],
    speed:[L('Sprint','Sprint'),L('+3 $ pour chaque urgence réussie.','Earn $3 per successful rush.')],
    maker:[L('Rotation','Rotation'),L('+1,25 $ les jours où tu vends manuellement.','Earn $1.25 on days you sell manually.')],
    extra:[L('Raccourci','Shortcut'),L('Un ordre manuel de plus par jour.','One more manual order per day.')],
  };
  const names:Record<Item,string>={
    basic:L('Minuit','Midnight'),ember:L('Braise','Ember'),lagoon:L('Lagon','Lagoon'),sakura:'Sakura',solar:L('Or solaire','Solar gold'),
    alpine:L('Alpin','Alpine'),comet:L('Comète','Comet'),calico:L('Écaille','Calico'),mist:L('Brume','Mist'),
    bonsai:L('Bonsaï','Bonsai'),hourglass:L('Sablier','Hourglass'),
    ticket:L('Bon d’ordre','Order pass'),policy:L('Assurance','Insurance'),wire:L('Dépêche','News tip'),
    tuxedo:L('Smoking','Tuxedo'),ginger:L('Caramel','Ginger'),cloud:L('Nuage','Cloud'),
    bare:L('Bureau nu','Clear desk'),coffee:L('Café chaud','Hot coffee'),droid:L('Mini robot','Mini bot'),globe:L('Saturne','Saturn'),
    grant:L('Mécénat','Patronage'),autopilot:L('Précision','Precision'),
    coupon:L('Réserve','Reserve'),rally:L('Rallye','Rally'),conviction:'Conviction',
  };
  const details:Partial<Record<Item,string>>={
    ticket:L('Ajoute un ordre manuel pour cette séance.','Adds one manual order for this session.'),
    policy:L('Couvre la perte nette du jour, dans la limite de 5 % du capital initial du contrat.','Covers today’s net loss up to 5% of the contract’s opening capital.'),
    wire:L('Lis le prochain flash de Mia un jour en avance. Utilisable jusqu’au jour 4.','Read Mia’s next headline a day early. Available through day 4.'),
    bonsai:L('Pin en cascade dans une coupe émaillée. Le feuillage suit la brise.','A windswept pine in a glazed pot. Its leaves sway in the breeze.'),
    hourglass:L('Monture en laiton et sable doré. Il se retourne tout seul.','Brass frame and golden sand. Turns itself over.'),
    coupon:L('Garde 25 % du capital de la veille en liquide pour gagner 2,50 $.','Keep 25% of yesterday’s value in cash to earn $2.50.'),
    rally:L('+1,80 $ par titre en portefeuille qui monte, jusqu’à trois.','Earn $1.80 per rising stock you hold, up to three.'),
    conviction:L('+5 $ si ton pronostic est juste et que tu détiens le titre.','Earn $5 if your prediction is right and you hold the stock.'),
    grant:L('+0,50 $ par quête accomplie. Bonus permanent.','Earn $0.50 per completed quest. Permanent bonus.'),
    autopilot:L('+2 $ par ordre automatique exécuté. Bonus permanent.','Earn $2 per filled conditional order. Permanent bonus.'),
  };
  const tower=campaign.tower;
  return {...locale,L,tower,meta,campaign,places,features,jobs,constraints,perks,names,details};
}
