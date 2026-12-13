import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chooseLanguage,locales} from '../game/locale.ts';
import {english} from '../game/strings.ts';
import {companies,events,DAYS,deck} from '../game/engine.ts';
import {rivals} from '../game/circuit.ts';

const {fr,en}=locales;
test('Le choix explicite prime sur le navigateur et une valeur inconnue ne bloque pas le jeu',()=>{
  assert.equal(chooseLanguage('fr','en-AU'),'fr');
  assert.equal(chooseLanguage('en','fr-CA'),'en');
  for(const locale of ['EN','en-GB','en-US'])assert.equal(chooseLanguage(null,locale),'en');
  for(const locale of ['fr','es',''])assert.equal(chooseLanguage('invalid',locale),'fr');
});

test('Les prix, signes et pourcentages respectent la langue du joueur',()=>{
  assert.equal(fr.money(10000),'100,00 $');
  assert.equal(en.money(10000),'$100.00');
  assert.equal(en.money(11000,0),'$110');
  assert.equal(en.signed(-42),'−$0.42');
  assert.equal(en.signed(99),'+$0.99');
  assert.equal(fr.percent(1.25),'+1,25 %');
  assert.equal(en.percent(-1.25),'−1.25%');
  assert.equal(en.t('Jour {day} sur 5',{day:3}),'Day 3 of 5');
});

test('Les nouvelles, secteurs, quêtes, cartes et adversaires correspondent aux mêmes parties',()=>{
  for(const l of [en,fr]){
    assert.equal(l.goals.length,DAYS);
    assert.equal(l.events.length,events.length);
    for(const [i,c] of companies.entries()){
      assert.equal(l.companies[i].ticker,c.ticker);
      assert.ok(l.companies[i].sector);
      assert.equal(l.briefs[i].length,2);
      for(const flash of l.briefs[i])assert.equal(flash.split(c.name).length,2);
    }
    for(const [i,event] of l.events.entries()){
      assert.equal(event.asset,events[i].asset);
      assert.equal(event.up,events[i].up);
      assert.ok(event.headline.includes(companies[event.asset].name));
    }
    for(const id of deck)assert.ok(l.cards[id].name && l.cards[id].text);
    assert.deepEqual(l.rivals.map(r=>r.name),rivals.map(r=>r.name));
  }
  for(const [i,r] of rivals.entries())assert.notEqual(en.rivals[i].bio,r.bio);
  for(const id of deck)assert.notEqual(en.cards[id].text,fr.cards[id].text);
  for(const [i,e] of events.entries())assert.notEqual(en.events[i].headline,e.headline);
  assert.equal(en.cards.guard.name,'Shield');
  assert.equal(fr.cards.guard.name,'Bouclier');
});

test('Chaque traduction garde ses paramètres et les erreurs du moteur et du salon sont traduites',()=>{
  const slots=string=>(string.match(/\{\w+\}/g)??[]).sort();
  for(const [source,target] of Object.entries(english)){
    assert.ok(target.length);
    assert.deepEqual(slots(source),slots(target),source);
  }
  for(const file of ['engine.ts','rooms.ts','useBattle.ts']){
    const source=readFileSync(new URL('../game/'+file,import.meta.url),'utf8');
    for(const [,text] of source.matchAll(/(?:throw (?:new Game)?Error\(|error:|say\()'([^']+)'/g)){
      assert.ok(Object.hasOwn(english,text),text);
      assert.equal(fr.message(text),text);
      assert.equal(en.message(text),english[text]);
    }
  }
  assert.equal(en.message('Salon introuvable ou expiré.'),'Room not found or expired.');
  assert.equal(en.message(''),'');
  assert.equal(en.message('toString'),'Something went wrong. Please try again.');
});
