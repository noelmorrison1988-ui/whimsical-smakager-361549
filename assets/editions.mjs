// Add editions without altering IDs or clearing completed cards, saves, or quizzes.
export function buildEditions(catalog, lessons, editions) {
 const books = [...catalog], content = [...lessons];
 for (const edition of editions) {
   const i = books.findIndex(b => b.id === edition.id);
   const book = i < 0 ? {id:edition.id, title:edition.title, author:edition.author,
     category:'Founders & Creators', group:'founders', sourceURL:edition.sourceURL,
     lessonId:'book-'+edition.id, selectionReason:'Selected for the Founders & Creators collection'} : books[i];
   const scope = edition.scope || 'Selected themes with original Edge interpretations and practice exercises. Not quotations or a full-book summary.';
   const updated = {...book,people:edition.people,collection:'Founders & Creators',scope};
   if (i < 0) books.unshift(updated); else books[i] = updated;
   const j = content.findIndex(l => l.id === book.lessonId);
   const prev = content[j];
   const added = edition.cards.map(([title,text,action],k)=>({id:book.lessonId+'-deep-'+(k+1),title,text,action}));
   if(edition.quote){const q=edition.quote;added.push({id:book.lessonId+'-verified-quote',title:'In their own words',text:'“'+q.text+'”',action:q.action,quoteSource:q.attribution,quoteURL:q.sourceURL});}
   const ideas = [...(prev?.ideas || []),...added];
   const item = {...prev,id:book.lessonId,bookId:book.id,topic:'Book Ideas',title:book.title+': selected ideas',
     subtitle:edition.people.join(' · '),source:'Book ideas · '+book.title+' — '+book.author,sourceURL:book.sourceURL,
     symbol:prev?.symbol || '◈',style:prev?.style ?? 2,minutes:Math.max(3,Math.ceil(ideas.length*0.65)),
     summaryScope:scope,ideas,quiz:prev?.quiz || edition.quiz};
   if (j < 0) content.push(item); else content[j] = item;
 }
 return {books,lessons:content};
}
export function buildVideoGroups(books, people) {
 return [
  ...people.map(p=>({id:p.id,title:p.name,subtitle:p.description,clips:p.clips,kind:'people',
    query:p.name+' interview talk'})),
  ...books.map(b=>({id:b.id,title:b.title,subtitle:[b.author,...(b.people||[])].join(' · '),lessonId:b.lessonId,kind:'books',
    query:b.title+' '+b.author+' book author interview',clips:b.clips || []}))
 ];
}
