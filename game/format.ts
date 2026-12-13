export function numberFormats(lang:'fr'|'en'){
  const english=lang==='en';
  function money(cents:number,decimals=2){
    const amount=(Math.abs(cents)/100).toFixed(decimals);
    const sign=cents<0?'−':'';
    return sign+(english?'$'+amount:amount.replace('.',',')+' $');
  }
  function percent(v:number,digits=2){
    const amount=Math.abs(v).toFixed(digits);
    return (v<0?'−':'+')+(english?amount+'%':amount.replace('.',',')+' %');
  }
  function signed(cents:number){return (cents>0?'+':'')+money(cents);}
  return {money,percent,signed};
}
export function timer(n:number){
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
