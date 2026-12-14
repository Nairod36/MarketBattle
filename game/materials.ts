import type {Theme} from './career.ts';

// Drawing units are the original plate's pixels. All surfaces and all shop
// close-ups use these same pigments, outlines and light directions.
export type Ctx=CanvasRenderingContext2D;
export type Ink=string|CanvasGradient;
export function brush(c:Ctx){
  c.lineCap='round';c.lineJoin='round';
  function path(d:string,fill:Ink,edge?:Ink,width=5){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
  }
  function line(d:string,edge:Ink,width=4){path(d,'',edge,width)}
  function box(x:number,y:number,w:number,h:number,fill:Ink){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
  }
  function oval(x:number,y:number,w:number,h:number,fill:Ink,edge?:Ink,width=4){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);
    c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function ramp(x1:number,y1:number,x2:number,y2:number,...colors:string[]){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((p,i)=>g.addColorStop(i/(colors.length-1),p));
    return g;
  }
  return {c,path,line,box,oval,ramp};
}
export type Brush=ReturnType<typeof brush>;
const pigments={
  london:{line:'#190f1b',wood:['#39212a','#744639','#ad7150','#eab575'],metal:['#533035','#c1894d','#fff3ba'],hide:'#163433',glaze:'#246052',key:'#8ef2cf',rim:'#ffb55b',bounce:'#ff973014'},
  sakura:{line:'#271320',wood:['#512126','#9d452b','#d07446','#ffbe76'],metal:['#843631','#dd8157','#fff1c2'],hide:'#59202e',glaze:'#a32942',key:'#ffd0c0',rim:'#ffc094',bounce:'#ff83531a'},
  cyber:{line:'#100c23',wood:['#151329','#292342','#463464','#8669a9'],metal:['#342964','#947acd','#e5deff'],hide:'#14223c',glaze:'#403397',key:'#67fff3',rim:'#ff68c4',bounce:'#bc52ff13'}
};
export function lighting(theme:Theme,floor:number){
  const p=pigments[theme];
  if(floor===6)return {...p,bounce:'#5d7eff18',rim:theme==='cyber'?'#8af5ff':'#ffd089'};
  if(floor>=3)return {...p,bounce:theme==='cyber'?'#fc5bc415':'#ff945e13'};
  return p;
}
export type Light=ReturnType<typeof lighting>;

// Five hand-cut petals, also used as the lacquer and embroidery motif.
export function blossom(p:Brush,x:number,y:number,r:number,fill:string,core:string){
  const {c,path,oval}=p;
  c.save();c.translate(x,y);c.scale(r/20,r/20);
  for(let k=0;k<5;k++){
    path('M0 -2Q-12 -12 -4 -20L0 -17L4 -20Q12 -13 0 -2',fill);
    c.rotate(2*Math.PI/5);
  }
  oval(0,0,4,4,core);c.restore();
}
