export function money(v:number,decimals=2){
  return (v/100).toFixed(decimals).replace('.',',')+' $';
}
export function percent(v:number,digits=2){
  return (v<0?'−':'+')+Math.abs(v).toFixed(digits).replace('.',',')+' %';
}
export function timer(n:number){
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
