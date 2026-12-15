import test from 'node:test';
import assert from 'node:assert/strict';
import {modeLook,previewLook,soloLook,circuitWear} from '../game/outfit.ts';
import {acquire,canUse,newCareer,newCampaigns,shop,themes} from '../game/career.ts';

const plain={wear:'basic',cat:'tuxedo',prop:'bare'};
test('Aucune pièce de la boutique ne devient un équipement solo ou duel, même après rechargement',()=>{
  for(const theme of themes){
    let c={...newCareer(theme),rep:4000,points:250,bank:40000};
    for(const id of Object.keys(shop)){
      c=acquire(c,id);
      const save=JSON.parse(JSON.stringify(c));
      if(shop[id].slot==='supply'){
        assert.equal(save.stock[id],1);
        assert.ok(!save.owned.includes(id));
      }else assert.ok(save.owned.includes(id));
      assert.deepEqual(modeLook('career',save,[]),c.look);
      for(const mode of ['solo','local','online']){
        assert.deepEqual(modeLook(mode,save,[0,1,2],id),plain);
      }
    }
  }
});

test('Aperçus, annulation, achat du café et changement de campagne',()=>{
  const all=newCampaigns();
  const before=structuredClone(all);
  for(const [id,item] of Object.entries(shop)){
    const look=previewLook(all.london.look,id);
    if(item.slot in plain)assert.deepEqual(look,{...plain,[item.slot]:id});
    else assert.deepEqual(look,plain);
  }
  assert.deepEqual(all,before);
  assert.equal(canUse(all.london,'droid'),false);
  const preview=previewLook(all.london.look,'coffee');
  all.london=acquire(all.london,'coffee');
  assert.deepEqual(modeLook('career',all.london,[]),preview);
  assert.equal(all.london.bank,3800);
  assert.deepEqual(all.sakura,before.sakura);assert.deepEqual(all.cyber,before.cyber);
  assert.deepEqual(modeLook('solo',all.london,[]),plain);
  assert.deepEqual(modeLook('career',{...all.london,owned:before.london.owned},[]),plain);
  assert.deepEqual(modeLook('career',acquire(all.london,'bare'),[]),plain);
});

test('Le vestiaire du circuit exige le trophée correspondant et ne modifie pas la carrière',()=>{
  const career=acquire(acquire(newCareer(),'ember'),'coffee');
  for(const [index,id] of circuitWear.entries()){
    assert.deepEqual(soloLook(id,[]),plain);
    assert.deepEqual(soloLook(id,[(index+1)%3]),plain);
    assert.deepEqual(modeLook('solo',career,[index],id),{...plain,wear:id});
    assert.deepEqual(modeLook('career',career,[index],id),{wear:'ember',cat:'tuxedo',prop:'coffee'});
    assert.deepEqual(modeLook('local',career,[index],id),plain);
    assert.deepEqual(modeLook('online',career,[index],id),plain);
  }
});
