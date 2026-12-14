import {shop,type Career,type Look,type Item} from './career.ts';

// The circuit has no wallet. Its only unlocks are won directly from rivals.
export const circuitWear=['nox','iris','kyo'] as const;
export type SoloWear='basic'|typeof circuitWear[number];
export type SceneLook={wear:SoloWear|Look['wear'];cat:Item;prop:Item};
export type Mode='solo'|'local'|'online'|'career';
const standard={wear:'basic',cat:'tuxedo',prop:'bare'} as const;
const uniform=(wear:SoloWear)=>({...standard,wear});
const outfits={basic:standard,nox:uniform('nox'),iris:uniform('iris'),kyo:uniform('kyo')};
export function soloLook(id:SoloWear|undefined,medals:readonly number[]){
  const earned=circuitWear.find((wear,index)=>id===wear&&medals.includes(index));
  return outfits[earned??'basic'];
}
export function modeLook(mode:Mode,c:Career,medals:readonly number[],wear?:SoloWear):SceneLook{
  if(mode==='solo')return soloLook(wear,medals);
  if(mode!=='career')return standard;
  const valid=(slot:keyof Look)=>c.owned.includes(c.look[slot])&&shop[c.look[slot]]?.slot===slot;
  if(valid('wear')&&valid('cat')&&valid('prop'))return c.look;
  return {wear:valid('wear')?c.look.wear:'basic',cat:valid('cat')?c.look.cat:'tuxedo',prop:valid('prop')?c.look.prop:'bare'};
}
export function previewLook(look:SceneLook,id:Item):SceneLook{
  const slot=shop[id].slot;
  return slot==='wear'||slot==='cat'||slot==='prop'?{...look,[slot]:id}:look;
}
