import {trackContent} from './track-content.mjs';

export const tracks = [
  {id:'daily', code:'01', icon:'✦', title:'Daily Edge', topic:'Daily Learning', color:'amber', description:'Short ideas you can use today. Read, recall, repeat.'},
  {id:'business', code:'02', icon:'▥', title:'Business Case Room', topic:'Business Cases', color:'gold', description:'Make the call in a business scenario, then unpack the trade-offs.'},
  {id:'history', code:'03', icon:'⌛', title:'History Files', topic:'History', color:'copper', description:'Connect events, timelines and evidence, starting with African history.'},
  {id:'decisions', code:'04', icon:'◇', title:'Decision Lab', topic:'Decision Making', color:'mint', description:'Try decisions in realistic dilemmas before using them in real life.'},
  {id:'health', code:'05', icon:'✚', title:'Health & Longevity', topic:'Health & Longevity', color:'blue', description:'Evidence-based lessons on habits, with links to public-health guidance.'}
];

export const trackLessons = trackContent.map(([track,id,title,subtitle,sourceURL,ideas,quiz]) => {
  const info = tracks.find(entry => entry.id === track);
  const key = 'track-' + id;
  return {
    id:key, track, style:Number(info.code), topic:info.topic, symbol:info.icon, minutes:4, title, subtitle,
    source:sourceURL ? (track === 'health' ? 'Original Edge lesson · CDC guidance' : 'Original Edge lesson · historical source') : 'Original Edge lesson',
    sourceURL:sourceURL || '',
    summaryScope:track === 'health' ? 'General education, not personalised medical advice.' : undefined,
    ideas:ideas.map(([title,text,action], index)=>({id:key+'-'+(index+1),title,text,action})),
    quiz:quiz.map(([question,options,answer,explanation])=>({question,options,answer,explanation}))
  };
});

export function trackProgress(track, state, library=trackLessons) {
  const items = library.filter(lesson => lesson.track === track);
  return {items, read:items.filter(l=>l.ideas.every(i=>state.reads?.[i.id] && !state.reads[i.id].deleted)).length};
}

