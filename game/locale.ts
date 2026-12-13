import {briefs,cards,companies,events,goals} from './engine.ts';
import {rivals} from './circuit.ts';
import {numberFormats} from './format.ts';
import {english} from './strings.ts';

export type Language='fr'|'en';
export const languageKey='marketbattle-language';
export function chooseLanguage(saved:unknown,browser:string):Language {
  if(saved==='en'||saved==='fr')return saved;
  return /^en(-|$)/i.test(browser)?'en':'fr';
}

// Map by ticker, not by position in a particular day's market.
// Each flash mentions the company once so the desk can highlight its name.
const stocks:Record<string,{sector:string;flash:[string,string];echo:[string,string]}>={
  NOVA:{
    sector:'Technology',
    flash:['NovaTech unveils its AI chip. Preorders are through the roof!', 'Chip delays cost NovaTech key customers.'],
    echo:['City schools order NovaTech computers.', 'A NovaTech rival slashes prices.'],
  },
  VOLT:{
    sector:'Energy',
    flash:['Volt Energy wins a deal to supply batteries to the city.', 'Batteries overheating! Volt Energy slows production.'],
    echo:['Electric buses switch to Volt Energy batteries.', 'Lithium costs climb for Volt Energy.'],
  },
  PIXL:{
    sector:'Gaming',
    flash:['PixelPlay sells a million copies overnight!', 'PixelPlay goes offline! Players want refunds.'],
    echo:['A global tournament puts PixelPlay in the spotlight.', 'PixelPlay postpones its season finale.'],
  },
  AQUA:{
    sector:'Water',
    flash:['AquaCorp wins water contracts in three more cities!', 'AquaCorp faces a huge bill to replace its water network.'],
    echo:['A heatwave sends demand soaring at AquaCorp.', 'Floods shut down an AquaCorp plant.'],
  },
  LEAF:{
    sector:'Agriculture',
    flash:['Record harvest at GreenLeaf. Orders are pouring in!', 'Drought threatens the GreenLeaf harvest.'],
    echo:['City schools choose GreenLeaf for their cafeterias.', 'Hail damages GreenLeaf greenhouses.'],
  },
};
const englishCards:typeof cards={
  guard:{name:'Shield',text:'Recover up to $5 if your portfolio loses value today.'},
  boost:{name:'Turbo',text:'Predict correctly to double today’s profit, up to $5 extra.'},
  trio:{name:'Trio',text:'Earn $4 if you hold at least three different stocks and two of them go up.'},
};
const englishGoals:typeof goals=[
  ['First trade','Buy your first share.'],
  ['Diversify','Hold two different stocks.'],
  ['Take profits','Sell a share for a profit.'],
  ['Double play','Place two orders today.'],
  ['Home stretch','Sell at least one share.'],
];
const profiles:Record<string,Pick<typeof rivals[number],'style'|'arena'|'bio'>>={
  Nox:{style:'The cautious one',arena:'Neon Pier',bio:'He keeps half his money in cash. Pull ahead when prices rise.'},
  Iris:{style:'The strategist',arena:'Mirage Tower',bio:'She follows both stories and spreads her bets. Watch the stocks Mia doesn’t cover.'},
  Kyo:{style:'The daredevil',arena:'Solar Summit',bio:'He goes all in on the strongest signal and plays his cards early. One bad day can sink him.'},
};

type Key=keyof typeof english;
type Slots<S extends string>=S extends `${string}{${infer K}}${infer Rest}` ? K|Slots<Rest> : never;
type Values<K extends Key>=[Slots<K>] extends [never]?[]:[Record<Slots<K>,string|number>];

function makeLocale(lang:Language){
  const en=lang==='en';
  function t<K extends Key>(key:K,...args:Values<K>):string {
    const text=en?english[key]:key;
    const values:Record<string,string|number>|undefined=args[0];
    return values?text.replace(/\{(\w+)\}/g,(_,name)=>String(values[name])):text;
  }
  // The API and saved sessions are language-neutral. Resolve legacy French
  // server messages and short notifications only when they are displayed.
  function message(raw:string){
    if(!raw || !en)return raw;
    return Object.hasOwn(english,raw)?english[raw as Key]:'Something went wrong. Please try again.';
  }
  const data=en?{
    companies:companies.map(c=>({...c,sector:stocks[c.ticker].sector})),
    briefs:companies.map(c=>stocks[c.ticker].flash),
    events:events.map(e=>({...e,headline:stocks[companies[e.asset].ticker].echo[e.up?0:1]})),
    rivals:rivals.map(r=>({...r,...profiles[r.name]})),
    cards:englishCards,goals:englishGoals,
  }:{companies,briefs,events,rivals,cards,goals};
  return {lang,t,message,...numberFormats(lang),...data};
}
export const locales={fr:makeLocale('fr'),en:makeLocale('en')};
