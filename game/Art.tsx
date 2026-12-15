import {companies} from "./engine";

export function Brand() {
  return <div className="brand" aria-label="MarketBattle">
    <svg viewBox="0 0 40 36" fill="currentColor" aria-hidden="true">
      <path d="M1 33V20h7v13zm11 0V12h7v21zm11 0V4h7v29z"/>
      <path d="M1 29h7v4H1zm11-5h7v9h-7zm11-5h7v14h-7z" fill="#16b997"/>
      <path d="M35 0v3h-3v3h3v3h3V6h3V3h-3V0z" fill="#fafaff"/>
    </svg><span>Market<b>Battle</b></span>
  </div>;
}
const drawings = {
  chip: [
    '....c.c.c.c.....','....c.c.c.c.....','..ppppppppppp...','..pwwwwwwwwwps..',
    'ccpwpppppppwpscc','..pwpgggggpwps..','ccpwpgwwwgpwpscc','..pwpgwwwgpwps..',
    'ccpwpgwwwgpwpscc','..pwpgggggpwps..','ccpwpppppppwpscc','..pwwwwwwwwwps..',
    '..ppppppppppps..','...sssssssssss..','....c.c.c.c.....','....c.c.c.c.....'],
  bolt: [
    '........wwwwww..','.......wcccccs..','.......wccccs...','......wccccs....',
    '.....wccccs.....','.....wcccs......','....wccccwwwww..','...wcccccccccs..',
    '...wccccccccs...','...sssscccss....','......wccs......','.....wccs.......',
    '.....wcs........','....wcs.........','....cs..........','...s............'],
  pad: [
    '......ww........','.......ww.......','........w.......','...cccccwcccc...',
    '..cwwwwwwwwwwc..','.cwcccccccccccw.','.wcgggccccwwccc.','.wcgggcccwccwcc.',
    'cgggggggccwwcccs','cggggggccccccgcs','cccgggcccccccgcs','cccgggcccccccccs',
    'cccccssssssccccs','cccss......ssccs','sss..........sss','................'],
  drop: [
    '.......w........','.......wc.......','......wwcc......','.....wwcccc.....',
    '.....wccccc.....','....wccccccc....','...wccccccccs...','..wccccccccccs..',
    '..wcwwcccccccs..','..wcwccccccccs..','..wcwcccccccps..','..wccwwccccpps..',
    '...cccccccpps...','....cccpppps....','.....ssssss.....','................'],
  leaf: [
    '................','............www.','........wwwwwcs.','.....wwwccccccs.',
    '....wwccccccgcs.','...wwccccccgpcs.','..wwccccccgppcs.','..wccccccgppps..',
    '..wcccccgpppps..','..wccccgpppps...','...cccgpppps....','...ccgpppss.....',
    '....gssss.......','...g............','..g.............','................'],
  trophy: [
    '...wwwwwwwwww...','...wccccccccs...','.ccwcwccccccscc.','.c.wcwccccccs.s.',
    '.c.wcwccccccs.s.','.cswccccccccsss.','..sswccccccss...','....swccccss....',
    '.....ssssss.....','.......cs.......','.......cs.......','......wccs......',
    '.....wccccs.....','....pppppppp....','....pwwwwwsp....','...gggggggggg...'],
  coin: [
    '.....wwwwww.....','...wwwcccccss...','..wwccwwwwccss..','.wwccwccccwccss.',
    '.wccwccwwccscps.','wwcwcccwccccscps','wccwcwwwwwccscps','wccwcwccccccscps',
    'wccwcwwwwwccscps','wccwcccccwccscps','wccwcwwwwwccscps','.wccwccwcccssps.',
    '.wwccsccccsspps.','..wwccsssscpps..','...wwcccccpps...','.....ssssss.....'],
  avatar: [
    '....gg..g.......','...gppggpg.gg...','..gpppppppgpg...', '.gppwwppppppgg..',
    '.gpwpppppppppg..','gpppppgppgppwpg.','ggppgggpgsgpggg.','wgggssspsssgggw.',
    'wcggsgssssgsgcw.','wccgsghssshsgcw.','wccgshhsshhsgcw.','.gggssssssssggg.',
    '...ggrrrsrsggg..','..gppggrrggpppg.','.gpppwphhpwppppg','ggppppwppwpppppg'],
  sun: [
    '.......cc.......','.......cc.......','..cc........cc..','..cc........cc..',
    '......wwww......','.....wwcccs.....','....wwcccccs....','cc..wccccccs..cc',
    'cc..wccccccs..cc','....wccccccs....','.....sccccs.....','......ssss......',
    '..cc........cc..','..cc........cc..','.......cc.......','.......cc.......'],
};
type SpriteName = keyof typeof drawings;
const icons:SpriteName[]=['chip','bolt','pad','drop','leaf'];
const palettes:Record<SpriteName,string[]> = {
  chip:['#b7a3ff','#fff4ff','#9065fa','#613ec1','#3c276d'],
  bolt:['#ffcf41','#fff6ad','#ff972a','#f08022','#e07525'],
  pad:['#ff87d3','#ffe2f6','#ed5fac','#d54191','#8c347d'],
  drop:['#4ccaff','#e5fcff','#299cff','#2474db','#203d8f'],
  leaf:['#6aec75','#d4ffaa','#25c974','#12a165','#175850'],
  trophy:['#ffc039','#fff7a0','#9c5290','#ef8129','#5a366e'],
  coin:['#ffce30','#fffca3','#f99820','#d2740c','#592a38'],
  avatar:['#61ead6','#8579ce','#423b70','#ffc097','#181633'],
  sun:['#ffcc47','#fff4a0','#f99922','#ffa62f','#fb862a']
};
export function Pixel({name,size=32}:{name:SpriteName;size?:number}) {
  const palette=[...palettes[name],'#e88978','#fff'];
  return <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges" className="sprite">
    {Array.from('cwpsgrh').map((key,i)=>{
      let d='';
      drawings[name].forEach((line,y)=>Array.from(line).forEach((v,x)=>{if(v===key)d+='M'+x+' '+y+'h1v1h-1z';}));
      return d ? <path key={key} fill={palette[i]} d={d}/> : null;
    })}
  </svg>
}
export function Badge({id}:{id:number}) {
  const color=companies[id].color;
  return <span className="badge" style={{background:color+'1e',borderColor:color+'45'}}><Pixel name={icons[id]}/></span>
}
export function Graph({series,big=false,average=[]}:{series:number[];big?:boolean;average?:number[]}) {
  const high=Math.max(...series),low=Math.min(...series),width=big?316:104,height=big?104:40;
  const points=series.map((v,i)=>[i*width/(series.length-1),height-4-(height-8)*(v-low)/(high-low||1)]);
  const id='fill'+series[0]+(big?'big':'small');
  const up=series[series.length-1]>=series[series.length-2];
  const line='M'+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L');
  return <svg className={'spark '+(up?'up':'down')} viewBox={'0 0 '+width+' '+height} aria-hidden="true" preserveAspectRatio="none">
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor="currentColor" stopOpacity=".28"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
    <path d={line+'V'+height+'H0Z'} fill={'url(#'+id+')'}/>
    <path className="draw-line" pathLength={1} d={line} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={big?2.5:2} vectorEffect="non-scaling-stroke"/>
    {average.length>1&&<polyline className="ma-curve" fill="none" stroke="#ffe1a1" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
      points={average.map((v,i)=>[points[series.length-average.length+i][0],height-4-(height-8)*(v-low)/(high-low||1)].join(',')).join(' ')}/>}
    <circle className="trade-dot" cx={width} cy={points.at(-1)![1]} r={big?4:2.6} fill="currentColor"/>
  </svg>
}
