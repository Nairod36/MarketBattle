import type {CSSProperties} from 'react';
import type {Card} from './engine';

// A separate palette and silhouette for each opponent and each playable card.
const tiles={
  nox:[
    '.........c..c.......','.....ccchhhchcc.....','...cchhhhhhhhhcc....','..chhhhhhwwhhhhcc...',
    '.chhhcchhhhhhhscc...','.chccchhhccchhsccc..','cchccchcchccchsscc..','chcccchccchcccchcc..',
    'chccchcsschshcchhc..','cccchspwwshppschsc..','cccspwpppppppppscc..','ccsssssssssssssssc..',
    'ccswcwwwcswcwwccsc..','.csscccccssccccss...','.cspwpppppppppssc...','..cssspppspppssc....',
    '...ccsppppppsscc....','..chhccssssccchhc...','.chcchhcccccchcchc..','chccsschhhhsssscchc.',
  ],
  iris:[
    '......hh.....hh.....','...wwhhhhhhhhhhhw...','..whhhhhhhhhhhhhhw..','.whhccchhhhhccchhc..',
    '.whccccchhhccccchc..','.hccscchhhwccsschc..','..cchhhwwwhhhcchc...','..chhhwchhhhwhhcc...',
    '..chhwchhhhhcchcc...','.chhccshccchhsccc...','.chcspwssspccpscc...','.chspwpppppppppsc...',
    '..cssppccpppccpsc...','..cspwpscwpwscpsc...','..csspppppspppscc...','.chcsspppwwppsscc...',
    '.chhcssppppssccchc..','.chccchsssshhccchc..','..cwchhhsshwhhcwc...','..whhcchwhhccchhw...',
  ],
  kyo:[
    '..........w....w....','......w..whw..wh....','...w..hwwhhwwhhw..h.','...hw.whhhhhhhhw.hh.',
    '..whhwhhwchhhhhwhhh.','..hhhhhhccchhhhhhch.','..chhhchchhhcchhcc..','..cchccchhcccchccc..',
    '..cccchhccscchhcc...','..ccccscsppssccccc..','..csspspppppppssc...','.csscccssppsscccsc..',
    '.cspwscssppscswpsc..','.csspppcppppcppssc..','..cssppppsspppssc...','...ccssppwwppssc....',
    '...chccsppppscchc...','..cchhhcsssscchhc...','.chcchhhhhhhhhcchc..','chcccschwwwhcsccchc.',
  ],
  guard:[
    '.......ww.......','.....wwhhww.....','..wwwhhchhhwww..','.whhhcccccchhhw.',
    '.whccchhhccccch.','.whcchhhhcwccch.','.whchhhhwwwccch.','.whchhhwwhccccs.',
    '.shchwwwchccccs.','..hchhwchhcccs..','..shchhhcccccs..','...shchhccccs...',
    '....shchcccs....','.....shcccs.....','......shcs......','.......ss.......',
  ],
  boost:[
    '..........wwww..','.......wwwhhhw..','......wwhhhchh..','.....hhhhhcccs..',
    '....hhhwpphccs..','..hhhhwppphcss..','.hwccchpphccs...','hhcsscchhccss...',
    'scc..scchccs....','...whhscsccs....','..whhhhs.sc.....','.wwhhhc..ss.....',
    '.whhcc..........','.hcc............','.c..............','................',
  ],
  trio:[
    '.......ww.......','......whhw......','.....whhhch.....','....whhhhccc....',
    '....hcchcccs....','.....hcccss.....','......hcss......','...ww..ss..ww...',
    '..whhw....whhw..','.whhhch..whhhch.','whhhhcccwhhhhccc','hcchcccshcchcccs',
    '.hcccss..hcccss.','..hcss....hcss..','...ss......ss...','................',
  ],
};
const colors={
  nox:['#dcffff','#65eaff','#4573d9','#232346','#faaa7f'],
  iris:['#fff0fc','#ff85c0','#ad448f','#522749','#ffbd8c'],
  kyo:['#fffaad','#ffbd54','#ed573c','#462542','#be694d'],
  guard:['#ecffff','#6cedff','#458aea','#4940ae','#ffffff'],
  boost:['#fffaaf','#ffb534','#ff6436','#b8355e','#fff5bc'],
  trio:['#fff6ff','#f69bff','#ac68fc','#692cc5','#ffffff'],
};
export function Sprite({name,size=40}:{name:keyof typeof tiles;size?:number}){
  const grid=tiles[name],n=grid.length;
  return <svg width={size} height={size} viewBox={'0 0 '+n+' '+n} shapeRendering="crispEdges" className="emblem" aria-hidden="true">
    {colors[name].map((color,i)=>{
      const key='whcsp'[i];
      let d='';
      grid.forEach((row,y)=>{for(let x=0;x<n;x++)if(row[x]===key)d+='M'+x+' '+y+'h1v1h-1z'});
      return <path key={key} d={d} fill={color}/>;
    })}
  </svg>
}
export function Face({id,size=40}:{id:number;size?:number}){
  const name=(['nox','iris','kyo'] as const)[id];
  return <span className="rival-face" style={{'--accent':colors[name][1],width:size,height:size} as CSSProperties}>
    <Sprite name={name} size={size-3}/>
  </span>;
}
export function CardIcon({card,size=40}:{card:Card;size?:number}){
  return <span className={'card-icon '+card} style={{width:size,height:size}}><Sprite name={card} size={Math.round(size*.7)}/></span>;
}
