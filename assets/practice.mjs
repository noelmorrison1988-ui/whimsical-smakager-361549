export const readingStatuses = Object.freeze({
  untracked: 'Not tracked', next: 'Want to read', reading: 'Currently reading', finished: 'Finished'
});
export const challenges = Object.freeze([
  {lesson:'interview-evidence', title:'Tell one story with evidence', prompt:'Pick a real achievement. In 60 seconds, explain the problem, what you personally did, and how you knew it worked. Use a measure you can defend.'},
  {lesson:'salary-case', title:'Make the pay case in two sentences', prompt:'Write your request and one business outcome that supports it. Practise saying both, then pause instead of justifying the request again.'},
  {lesson:'work-feedback', title:'Turn a complaint into useful feedback', prompt:'Replace a judgement with one behaviour you observed, its impact, and a specific request. Read it back as if it were addressed to you.'},
  {lesson:'focus', title:'Finish one thing before opening another', prompt:'Name the smallest useful output you could finish in ten minutes. Silence notifications, do it, and note what changed.'},
  {lesson:'sales-discovery', title:'Ask before you pitch', prompt:'Practise one question about how a prospect solves the problem today, and one about what a better result would be worth to them.'},
  {lesson:'repair', title:'Practise a clean apology', prompt:'Name a behaviour you own, the likely impact, and what you’ll do differently. Leave out the word “but”.'},
  {lesson:'salary-package', title:'Compare two offers honestly', prompt:'Write three non-salary factors that would affect your decision. Decide which is non-negotiable before comparing the headline numbers.'}
]);
export const careerSprint = {
  id:'career-sprint', name:'Interview to offer',
  description:'Build an evidence bank, test the role fit, rehearse your pay case and assess the whole offer.',
  symbol:'◎', lessons:['interview-evidence','interview-fit','salary-case','salary-package']
};
export function forDay(day) {
  const index = Math.floor(Date.parse(day+'T00:00:00Z') / 86400000);
  if (!Number.isFinite(index)) throw new Error('Choose a valid challenge date.');
  return challenges[((index % challenges.length)+challenges.length)%challenges.length];
}
export function readingStatus(records, id) {
  const value = records?.[id]?.value;
  return Object.hasOwn(readingStatuses,value) ? value : 'untracked';
}
export function pathProgress(path, lessons, state) {
  const byId = new Map(lessons.map(lesson=>[lesson.id,lesson]));
  const steps = path.lessons.map(id=>byId.get(id)).filter(Boolean).map(lesson=>{
    const read = lesson.ideas.filter(idea=>state.reads?.[idea.id]&&!state.reads[idea.id].deleted).length;
    const quizPassed = Object.values(state.attempts||{}).some(a=>a.lesson===lesson.id&&!a.deleted&&a.percent>=67);
    return {lesson,read,quizPassed,complete:read===lesson.ideas.length&&quizPassed};
  });
  return {steps,completed:steps.filter(step=>step.complete).length,next:steps.find(step=>!step.complete)};
}
