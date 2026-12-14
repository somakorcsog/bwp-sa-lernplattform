import assert from "node:assert/strict";
import {kontrolle,faelle} from "../js/data/kontrolle.js";
import {frageById,probeSA} from "../js/data/quiz.js";
import {rechenTypen,planung,pruefeFeld,leseZahl} from "../js/rechnen.js";
import {wissenstext} from "../worker/src/wissen.js";

assert.equal(kontrolle.length,23);
assert.equal(faelle.length,8);
for(const [thema,frage] of kontrolle) assert.ok(wissenstext(thema).includes(frage),frage);
for(const gruppe of Object.values(probeSA)){
  const fragen=gruppe.fragen.map(id=>frageById[id]);
  const aufgaben=gruppe.rechnen.map(a=>rechenTypen.find(t=>t.id===a.typ).gen(a.seed,a.stufe));
  assert.equal(new Set([...fragen,...aufgaben].map(a=>a.thema)).size,8);
  assert.equal(fragen.reduce((s,f)=>s+f.punkte,0)+aufgaben.reduce((s,a)=>s+a.felder.length,0),60);
}
for(const [i,stufe] of ["leicht","mittel","schwer"].entries()){
  for(let seed=1;seed<=500;seed++){
    const {felder,angabe}=planung(seed,stufe);
    assert.equal(felder.length,i+1);
    const [,jahr,preis,n,rate]=angabe.match(/Halbjahr (\d+) für <b>([^<]+)<\/b>. Nutzungsdauer (\d+) Jahre, Inflation (\d+)/);
    let summe=leseZahl(preis);
    for(let j=0;j<Number(n);j++) summe+=summe*Number(rate)/100;
    assert.ok(pruefeFeld(felder[0],summe.toFixed(2).replace(".",",")),angabe);
    assert.ok(!pruefeFeld(felder[0],(summe+0.01).toFixed(2)));
    if(i) assert.equal(felder[1].richtig,Number(jahr)+Number(n));
    if(i===2) assert.equal(felder[2].richtig,leseZahl(preis)/n);
  }
}
console.log("Kontrollfragen, beide Gruppen und 1500 Einzelaufgaben geprüft.");