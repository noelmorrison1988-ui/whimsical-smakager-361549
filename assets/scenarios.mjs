import {scenarios} from './scenario-data.mjs';
export const scenarioById = id => scenarios.find(item => item.id === id);
export function choicesFor(scenario, path) {
  if (!Array.isArray(path) || path.length > 1) return [];
  const branch = scenario.plays[path[0]];
  return path.length ? branch?.[4].map(o=>o[0]) || [] : scenario.plays.map(o=>o[0]);
}
export function chooseScenario(scenario, path, next) {
  return Number.isInteger(next) && next >= 0 && next < choicesFor(scenario,path).length ? [...path,next] : path;
}
export function scenarioRecap(scenario, path) {
  if (!Array.isArray(path) || path.length !== 2 || !path.every(Number.isInteger)) return null;
  const branch=scenario.plays[path[0]], outcome=branch?.[4]?.[path[1]];
  if (!outcome) return null;
  return {first:branch[0], lens:branch[1], interim:branch[2], second:outcome[0], consequence:outcome[1]};
}
export function decisionLenses(history,library=scenarios) {
 return library.filter(s=>s.track==='decisions').map(s=>scenarioRecap(s,history?.[s.id])).filter(Boolean).map(r=>r.lens);
}

