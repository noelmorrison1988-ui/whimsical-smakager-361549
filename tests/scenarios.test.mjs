import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scenarios} from '../assets/scenario-data.mjs';
import {choicesFor,chooseScenario,scenarioRecap,decisionLenses} from '../assets/scenarios.mjs';
test('all scenarios branch into distinct follow-up questions and six reachable outcomes',()=>{
 assert.equal(scenarios.length,4);
 for(const scenario of scenarios){
  assert.equal(choicesFor(scenario,[]).length,3);
  assert.equal(new Set(scenario.plays.map(p=>p[3])).size,3);
  const outcomes=new Set();
  for(let i=0;i<3;i++){
   const path=chooseScenario(scenario,[],i);
   assert.equal(choicesFor(scenario,path).length,2);
   assert.equal(scenarioRecap(scenario,path),null);
   for(let j=0;j<2;j++){
    const done=chooseScenario(scenario,path,j);
    assert.equal(choicesFor(scenario,done).length,0);
    outcomes.add(scenarioRecap(scenario,done).consequence);
   }
  }
  assert.equal(outcomes.size,6);
  if(scenario.track==='business'){assert.ok(scenario.result);assert.match(scenario.source,/^https:\/\//);}
 }
});
test('rejects invalid choices and reports only completed dilemma lenses',()=>{
 const s=scenarios[0], path=[];
 assert.equal(chooseScenario(s,path,-1),path);
 assert.equal(chooseScenario(s,path,99),path);
 assert.equal(scenarioRecap(s,[0,5]),null);
 assert.equal(scenarioRecap(s,[0]),null);
 assert.deepEqual(decisionLenses({'new-coke':[0,0],'buy-or-test':[1,0],'project-deadline':[2]}),['REVERSIBILITY']);
});

