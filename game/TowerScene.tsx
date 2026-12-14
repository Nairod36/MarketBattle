import {useId} from 'react';
import type {BattleState as B} from './useBattle';
import type {Item,Theme} from './career';
import {companies,change,last} from './engine';
import {useLocale} from './Language';

export function FloorArt({level,theme}:{level:number;theme:Theme}){
  // Each atlas contains three floors. Crop within each panel, including at tall aspect ratios.
  const row=(level-1)%3, src=theme==='sakura'?(level<=3?'./sakura.webp':'./fuji.webp'):theme==='cyber'?(level<=3?'./neon.webp':'./skyline.webp'):(level<=3?'./homes.webp':'./heights.webp');
  return <svg className="floor-art" viewBox={'0 '+(row*557+13)+' 941 530'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <image href={src} x="0" y="0" width="941" height="1671" preserveAspectRatio="none"/>
  </svg>;
}

export function Workstation({b}:{b:B}){
  const cyber=b.career.theme==='cyber',pink=b.career.theme==='sakura',room=b.career.floor,level=b.level,old=level===1,pro=level>=4,top=level>=5;
  const id='desk'+useId().replace(/:/g,'');
  const accent=pink?'#ffb8ca':cyber?(top?'#ff9ddf':'#68ffe9'):b.career.owner?'#ffe095':top?'#62ede8':pro?'#dc9fff':'#ffd789';
  const keys=old?'#92877b':level<3?'#c6bba5':accent;
  return <>
    <FloorArt level={room} theme={b.career.theme}/>
    <svg className="city" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".25" y2="1"><stop stopColor={pink?'#98432c':cyber?'#1a174a':old?'#653c37':top?'#213346':'#78503e'}/><stop offset=".6" stopColor={pink?'#eb9e64':cyber?'#642e75':old?'#97604a':top?'#356067':'#aa7855'}/><stop offset="1" stopColor={pink?'#532639':cyber?'#311951':old?'#442b2a':top?'#101124':'#412834'}/></linearGradient>
      </defs>
      {room===1&&!pink&&<g transform="translate(705 192)">{Array.from({length:18},(_,i)=>
        <path className="drizzle" key={i} stroke="#acd5ff" strokeWidth="3" d={'M'+(i*15)+' 0l-5 27'} style={{animationDelay:-i*.129+'s'}}/>)}</g>}
      {room===1&&!cyber&&!pink&&<path className="light-flicker" fill="#ffbd544d" d="M335 185h72v204h-72z"/>}
      {pink&&Array.from({length:14},(_,i)=><g transform={'translate('+(250+i*79)+' 0)'} key={i}><path className="petal" d="M0 0q-13 -6 -10 -20l8 4 4 -7Q12 -14 0 0" fill={i%3?'#ffb0cc':'#fff2ec'} style={{animationDelay:-i*1.45+'s',animationDuration:5+i%3+'s'}}/></g>)}
      {cyber&&room>=3&&<g className="air-traffic">
        <path d="M-43 0l18 -12h23l11 7h31v8h-70Z" fill="#221a45" stroke="#ff8cb8" strokeWidth="3"/>
        <path stroke="#74fcff" strokeWidth="4" d="M-26 5h12m22 0h16M-40 0h-65"/>
      </g>}
      {room>=4&&Array.from({length:12},(_,i)=><rect className="window-light" key={i} x={440+i*67} y={room===6?265+i%3*46:417+i%4*22} width="6" height="6" fill="#fff9b1" style={{animationDelay:-i*.37+'s'}}/>)}
      {Array.from({length:10},(_,i)=><rect key={i} className="dust" width="5" height="5" fill="#ffe79a" x={160+i*134} y={335+i%4*81} style={{animationDelay:-i*.93+'s'}}/>)}
      <path d="M0 698L1260 682L1456 792L1350 873L0 858Z" fill={'url(#'+id+')'} stroke="#241720" strokeWidth="10"/>
      <path d="M0 839L1346 855L1456 792V842L1349 905L0 884Z" fill="#321f2b" stroke="#1c1220" strokeWidth="9"/>
      <path d="M0 844L1345 861L1454 798" stroke={pro||cyber?accent:'#bf7955'} strokeWidth="6" fill="none"/>
      <path d="M1134 894l188 3v45h-188Z" fill="#2c1a26"/>
      {!top&&Array.from({length:18},(_,i)=><rect key={i} x={190+(i*277)%950} y={689+i*8} width={60+i*9} height={i%2?2:4} fill="#4a233752"/>)}
      <ellipse cx="707" cy="712" rx="245" ry="26" fill="#1a0d2488"/>
      <path d="M666 620h90l12 75 87 19-3 12H555v-17l102-17Z" fill={old?'#907b72':'#211f33'} stroke="#170f23" strokeWidth="10"/>
      {old&&<path d="M987 413l88 41-20 201-96 24z" fill="#69575b" stroke="#251a2a" strokeWidth="9"/>}
      <path d="M434 378L1020 357Q1032 357 1030 375L1003 656Q1002 670 989 670L418 667Z" fill={cyber?'#292146':old?'#b7a385':level===2?'#5e5360':'#1b1728'} stroke="#160f21" strokeWidth="10"/>
      <path fill="#13182d" stroke={old?'#776461':pro?accent:'#383049'} strokeWidth="8" d="M459 403L1002 386L980 635L443 634Z"/>
      <g fill={old?'#60514e':accent}><path d="M850 646h42v10h-42zM899 646h32v10h-32z"/><circle cx="960" cy="651" r="6" className="window-light"/></g>
      {old&&<path d="M807 351l48-5-9 61-49 1zM471 487l-18 42 13 9-11 35" fill="#f4d79d" opacity=".7"/>}
      {level>=3&&<>
        <path d="M1102 622h27v80h49v14h-122v-15h46z" fill="#161126"/>
        <path d="M1041 439L1223 413L1201 651L1021 646Z" fill="#162539" stroke="#100f23" strokeWidth="14"/>
        {b.market.charts.map((chart,i)=><g key={i} transform={'translate('+(1050-i*3)+' '+(478+i*34)+') skewY(-5)'}>
          <rect width="140" height="22" fill="#29354b"/>
          <rect className="meter-live" width={40+Math.min(95,Math.abs(change(chart))*6)} height="22" fill={change(chart)<0?'#ff7696':accent} style={{animationDelay:-i*.26+'s'}}/>
        </g>)}
      </>}
      {top&&<g className="floater"><path d="M1067 294l268 -25 -11 114 -266 26Z" fill="#0d222bda" stroke={accent} strokeWidth="5"/>
        <polyline stroke={accent} strokeWidth="7" fill="none" points={b.me.values.map((v,i)=>[1092+i*40,350-Math.max(-32,Math.min(32,(v/b.me.values[0]-1)*180))].join(',')).join(' ')+' 1314,304'}/>
      </g>}
      <g transform="translate(514 727) skewX(-32) rotate(1)">
        <rect x="-6" y="7" width="374" height="77" rx="9" fill="#141024"/>
        <rect x="-6" width="374" height="74" rx="8" fill={cyber?'#191732':old?'#a68c78':'#352c45'} stroke="#191428" strokeWidth="7"/>
        {Array.from({length:4},(_,row)=><g key={row} transform={'translate(2 '+(row*17+2)+')'}>
          {Array.from({length:16},(_,col)=>row===3&&col>3&&col<11?null:<g key={col}>
            <rect x={col*22} y="4" width={row===3&&col===3?173:19} height="13" fill="#221d34"/>
            <rect x={col*22} width={row===3&&col===3?173:19} height="12" fill={col===15?accent:keys} rx="2"/>
          </g>)}
        </g>)}
      </g>
    </svg>
  </>;
}

export function OnScreen({b}:{b:B}){
  const {money,lang}=useLocale();
  const i=b.focus??b.market.news.asset,ticker=companies[i].ticker,signal=b.signal;
  const down=signal&&['sell','loss','down'].includes(signal.kind);
  const text=signal?{
    buy:(lang==='en'?'BUY':'ACHAT')+' ×'+signal.qty,
    sell:(lang==='en'?'SELL':'VENTE')+' ×'+signal.qty,
    up:'▲',down:'▼',notes:'✓',shop:'★',win:'▲',loss:'▼',scan:money(last(b.market.charts[i]))
  }[signal.kind]:money(last(b.market.charts[i]));
  return <g transform="translate(470 578)">
    <path d="M-16 -3h528l-5 57H-22z" fill="#0b132a"/>
    <text key={signal?.stamp} className="terminal-text" x="37" y="41" fontFamily="monospace" fontWeight="bold" fontSize="43" fill={down?'#ff91ad':'#6fefcf'}>{ticker} {text}</text>
    <rect className="window-light" x="460" y="10" width="13" height="32" fill="#f2e4b3"/>
  </g>;
}

export function Ornament({item}:{item:Item}){
  if(item==='bare')return null;
  return <svg className="city" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g transform="translate(1306 711)">
      <ellipse rx="61" ry="12" fill="#180e2388"/>
      {item==='coffee'?<>
        <path d="M22 -60q56 0 10 38" stroke="#fad5ab" fill="none" strokeWidth="12"/>
        <path d="M-42 -78h83l-8 76h-68Z" stroke="#301529" strokeWidth="6" fill="#ed8254"/>
        <ellipse cy="-77" rx="41" ry="12" fill="#482128" stroke="#ffe0bc" strokeWidth="7"/>
        <path className="steam" d="M-10 -99q-20 -22 0 -47t0 -46M11 -99q-12 -20 0 -36" fill="none" stroke="#fff" strokeWidth="7"/>
      </>:item==='droid'?<g className="floater" stroke="#14172b" strokeWidth="6">
        <path d="M0 -80v-60" stroke="#95e6ff"/><circle cy="-142" r="11" fill="#ff7e90"/>
        <rect x="-55" y="-119" width="110" height="90" rx="34" fill="#a8e9fa"/>
        <rect x="-44" y="-100" width="88" height="48" rx="20" fill="#1d253a"/>
        {[-20,20].map(x=><rect className="window-light" key={x} x={x-5} y="-87" width="10" height="20" fill="#66ffdc" stroke="none"/>)}
      </g>:<>
        <path d="M-43 0h86l-16 -29h-54Z" fill="#d09962"/>
        <g className="floater" fill="#9a78ff" stroke="#f6b5ff" strokeWidth="5"><circle cy="-91" r="42"/><ellipse rx="69" ry="12" cy="-91" transform="rotate(-20 0 -91)" fill="none"/></g>
      </>}
    </g>
  </svg>;
}
