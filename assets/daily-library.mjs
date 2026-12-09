import {bookSearchText} from './books.mjs';
// The feed adapter validates input. Existing books always win identity and title collisions.
export function buildDailyBooks(existing, dailyLessons) {
 const ids=new Set(existing.map(b=>b.id)), titles=new Set(existing.map(b=>bookSearchText(b.title+' '+b.author)));
 const fresh=[];
 for(const lesson of dailyLessons){
  const b=lesson?.book;
  if(!b||b.lessonId!==lesson.id)continue;
  const key=bookSearchText(b.title+' '+b.author);
  if(ids.has(b.id)||titles.has(key))continue;
  ids.add(b.id);titles.add(key);
  fresh.push({...b,publishedOn:lesson.publishedOn,seed:false,selectionReason:'Daily library addition',
   scope:'Original Edge notes on selected themes, based on the linked publisher or author source. Not a full synopsis.'});
 }
 return [...fresh,...existing];
}

