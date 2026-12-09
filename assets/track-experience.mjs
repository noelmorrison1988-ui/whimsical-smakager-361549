
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,id='',css='secondary')=>`<button type="button" class="${css}" data-action="${action}" data-id="${safe(id)}">${safe(label)}</button>`;
export const eras=[
 {id:'track-timbuktu',date:'15th–16th centuries',title:'Timbuktu’s age of scholarship',caption:'A West African crossroads where trade carried ideas as well as goods.'},
 {id:'track-election',date:'27 April 1994',title:'South Africa’s democratic election',caption:'A milestone in the country’s transition to constitutional democracy.'}
];
export const habits=[
 {id:'sleep',title:'Keep a steady wake time',description:'Pick a wake time that fits your day. Check in after you follow it.',step:'Choose tomorrow’s wake time tonight, then check in after getting up.'},
 {id:'move',title:'Make time for a short walk',description:'Start with a comfortable walk at a time you can repeat.',step:'Link your walk to an existing cue, such as lunch or finishing work.'}
];
export function cleanHabits(data){
 const active=Array.isArray(data?.active)?habits.map(h=>h.id).filter(id=>data.active.includes(id)):[];
 const checks=Object.fromEntries(habits.map(({id})=>[id,Array.isArray(data?.checks?.[id])?[...new Set(data.checks[id].filter(x=>typeof x==='string' && /^\d{4}-\d{2}-\d{2}$/.test(x)))].sort().slice(-400):[]]));
 return {active,checks};
}
export function changeHabit(data,id,action,date){
 const {active,checks}=cleanHabits(data);
 if(!habits.some(h=>h.id===id))return {active,checks};
 if(action==='habit-add'&&!active.includes(id))active.push(id);
 if(action==='habit-remove')return {active:active.filter(h=>h!==id),checks};
 if(action==='habit-check'&&active.includes(id)&&/^\d{4}-\d{2}-\d{2}$/.test(date))checks[id]=checks[id].includes(date)?checks[id].filter(day=>day!==date):[...checks[id],date];
 return {active,checks};
}
export function renderHistory(lessons=[]){const moments=[eras[0],...lessons.filter(l=>l.historicalDate).sort((a,b)=>a.historicalDate.localeCompare(b.historicalDate)).slice(-20).map(l=>({id:l.id,date:l.historicalDate,title:l.title,caption:l.subtitle})),eras[1]].sort((a,b)=>{const x=a===eras[0]?'1500':a===eras[1]?'1994-04-27':a.date,y=b===eras[0]?'1500':b===eras[1]?'1994-04-27':b.date;return x.localeCompare(y)});return `<section class="lx-special"><div class="lx-overline">HISTORY / TIMELINE</div><h2>Walk through the eras</h2><p>Open a date to explore a short story and its source. Recent additions appear here; the full archive is below.</p><ol class="lx-timeline">${moments.map(t=>`<li><button type="button" class="lx-moment" data-action="launch-focus" data-id="${t.id}"><span>${safe(t.date)}</span><b>${safe(t.title)}</b><small>${safe(t.caption)}</small></button></li>`).join('')}</ol></section>`;}
export function renderHabits(data,today){
 const {active,checks}=cleanHabits(data);
 const days=Array.from({length:7},(_,n)=>{const day=new Date(today+'T12:00:00Z');day.setUTCDate(day.getUTCDate()-6+n);return day.toISOString().slice(0,10)});
 return `<section class="lx-special lx-health"><div class="lx-overline">HEALTH / PRIVATE CHECK-IN</div><h2>Build your momentum</h2><p>Start with one small habit. Add another when it feels sustainable.</p><div class="lx-habits">${habits.map(h=>{const enabled=active.includes(h.id),done=checks[h.id].includes(today);return `<article><h3>${h.title}</h3><p>${h.description}</p>${!enabled?button('habit-add','Start this habit',h.id):`<p><b>Today:</b> ${h.step}</p><ol class="lx-week" aria-label="Last seven check-ins">${days.map(d=>`<li aria-label="${d} ${checks[h.id].includes(d)?'complete':'not complete'}" class="${checks[h.id].includes(d)?'done':''}">${d.slice(-2)}</li>`).join('')}</ol><p class="lx-overline">${days.filter(d=>checks[h.id].includes(d)).length}/7 days checked in</p>${button('habit-check',done?'Undo today’s check-in':'Check in today',h.id,'primary')} ${button('habit-remove','Pause habit',h.id,'text-button')}`}</article>`}).join('')}</div><p class="source-note">General education, not personalised medical advice. Habit check-ins stay in this browser.</p></section>`;
}
export function renderTrackNav(tracks,current){
 return `<nav class="lx-switch" aria-label="Learning tracks">${tracks.map(t=>`<button type="button" data-track="${t.id}" data-color="${t.color}" aria-pressed="${t.id===current.id}"><span aria-hidden="true">${t.icon}</span><b>${safe({daily:'Daily',business:'Business',history:'History',decisions:'Decisions',health:'Health'}[t.id])}</b></button>`).join('')}</nav>`;
}
export function renderFocus({lesson,position,total,previous,next,saved,read,source}){
 const idea=lesson.ideas[position],era=eras.find(t=>t.id===lesson.id),story=lesson.track==='history';
 return `<section class="lx-focus" role="region" aria-label="${story?'History story':'Swipe reader'}" data-focus-gesture>
 <div class="lx-focus-top">${button('focus-exit','‹ Track','','text-button')}<span aria-live="polite">${position+1} / ${total}</span>${button('library','Saved ideas','','text-button')}</div>
 <progress max="${total}" value="${position+1}" aria-label="Reading progress"></progress>
 <article class="lx-slide" data-kind="${story?'history':'daily'}" aria-labelledby="lx-title">
 <div class="lx-slide-art"><span aria-hidden="true">${story?'◴':'✦'}</span><small>${safe(era?.date || lesson.historicalDate || (story?'History file':'Daily Edge'))}</small></div>
 <div class="lx-slide-copy"><p class="lx-overline">${safe(lesson.title)} · ${story?'CHAPTER':'IDEA'} ${position+1}</p><h1 id="lx-title" tabindex="-1">${safe(idea.title)}</h1><p>${safe(idea.text)}</p><details><summary>${story?'Think about it':'Try this today'}</summary><p>${safe(idea.action)}</p></details>
 <div class="lx-card-actions">${button('save',saved?'★ Saved':'☆ Save',idea.id)}${button('listen','◖ Listen',idea.id)}${button('read',read?'✓ Read':'Mark read',idea.id)}${button('lesson','Full lesson',lesson.id,'text-button')}</div>
 ${source?`<a class="source-note" href="${safe(source)}" target="_blank" rel="noopener noreferrer">Read the source</a>`:''}</div></article>
 <div class="lx-focus-controls">${previous?button('focus-prev','← Previous'):''}${next?button('focus-next','Next →','','primary'):button('quiz','Check understanding',lesson.id,'primary')}</div>
 <p class="source-note">Swipe or use the arrow keys. You can also tap Previous or Next.</p>
 </section>`;
}
