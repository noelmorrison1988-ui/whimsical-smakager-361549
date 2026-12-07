// Editorial scenarios are original Edge exercises; existing source cards remain unchanged.
function rotate(options,seed){
 const n=seed%options.length;
 return {options:options.slice(n).concat(options.slice(0,n)),answer:(options.length-n)%options.length};
}
function exercise(id,row){
 const [s,best,trap,why,evidence]=row;
 const seed=[...id].reduce((n,c)=>n+c.charCodeAt(0),0);
 return {
  ideas:[
   {id:id+'-studio-choice',title:'Scenario: What would you do?',recallPrompt:s,text:s,action:best+' '+why},
   {id:id+'-studio-evidence',title:'Check that it worked',recallPrompt:s+' What would tell you your intervention worked?',text:why,action:evidence}
  ],
  quiz:[
   {question:s+' What is the strongest next move?',...rotate([best,trap,'Record the problem but leave the current process unchanged.'],seed),explanation:why},
   {question:s+' After trying the change, which check would be most useful?',...rotate([evidence,'Count how many people attended the planning meeting.','Use the original plan as proof that the change worked.'],seed+1),explanation:evidence+' Measure the result itself rather than effort or intent.'}
  ]
 };
}
export function buildStudio(lessons,books,people,data){
 const catalog=new Map(books.map(b=>[b.lessonId,b.id]));
 const expanded=lessons.map(l=>{
  const row=data.books[catalog.get(l.id)];
  if(!row)return l;
  const add=exercise(l.id,row);
  return {...l,ideas:[...l.ideas,...add.ideas],quiz:[...l.quiz,...add.quiz],minutes:l.minutes+2};
 });
 for(const p of people){
  if(!data.people[p.id]||!p.clips?.[0])continue;
  const id='person-'+p.id, clip=p.clips[0],{ideas,quiz}=exercise(id,data.people[p.id]);
  const url='https://www.youtube.com/watch?v='+clip.id;
  expanded.push({id,topic:'Founders & Creators',title:p.name+' · Practice profile',subtitle:p.description,style:2,symbol:'◎',source:'Editorial practice · Related video: '+clip.title+' — '+clip.channel,sourceURL:url,
   summaryScope:'Original Edge applications inspired by this profile. The linked video is further viewing, not a source of quotations for these exercises.',
   minutes:3,ideas:[...ideas,{id:id+'-studio-compare',title:'Watch with a question',recallPrompt:'What would distinguish an interesting opinion from something you can use?',text:'When you watch this profile’s companion video, separate the speaker’s actual claim from the example they use to support it. Do not treat success in one context as proof that the same choice works elsewhere.',action:'Write one transferable idea, one context where it may fail, and one small test.'}],quiz});
 }
 return expanded;
}
