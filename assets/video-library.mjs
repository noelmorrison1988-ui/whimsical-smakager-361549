import {loadDailyLessons} from './daily-feed.mjs';
import {buildDailyBooks} from './daily-library.mjs';
import {findCompanionVideos} from './companion-search.mjs';
import {makeCatalogGlyph,identities} from './catalog-glyphs.mjs';
import {beginTerminalLoading} from './terminal-load.mjs';
import {buildEditions,buildVideoGroups} from './editions.mjs';
const $=id=>document.getElementById(id);
const library=$('video-library'),filter=$('video-library-search'),results=$('video-library-results');
let groups=[],kind='people',loading,visible=30;
const key=v=>String(v).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function make(tag,text){
 const node=document.createElement(tag);if(text)node.textContent=text;return node;
}
function link(label,url){
 const a=make('a',label);a.href=url;a.className='smallbtn';return a;
}
function render(){
 const terms=key(filter.value).split(' ').filter(Boolean);
 const match=groups.filter(x=>x.kind===kind&&terms.every(t=>key(x.title+' '+x.subtitle+' '+x.query).includes(t)));
 results.replaceChildren();
 if(!match.length){results.append(make('p','No matches. Try another title or name.'));return}
 for(const g of match.slice(0,visible)){
   const card=make('article');card.className='video-companion';card.id='companion-'+g.id;
   const heading=make('h3');heading.className='catalog-title-line';heading.append(makeCatalogGlyph(g.title,g.kind==='books'?'book':'person'),make('span',g.title));
   const description=make('p');
   if(g.kind==='books')for(const name of identities(g.subtitle)){
    const person=make('span');person.className='catalog-identity';person.append(makeCatalogGlyph(name,'person'),make('span',name));description.append(person)
   }else description.textContent=g.subtitle;
   card.append(heading,description);
   for(const clip of g.clips){
     if(!/^[\w-]{11}$/.test(clip.id))continue;
     const row=make('div');row.className='companion-links';
     const watch=make('button',clip.title+' · Watch in Edge');watch.className='smallbtn';watch.type='button';
     watch.addEventListener('click',()=>window.edgePlayCompanion(clip,g.title));
     row.append(watch);card.append(row);
   }
   const row=make('div');row.className='companion-links';
   const search=make('button',g.kind==='books'?'Find more':'Find more interviews');
   search.className='smallbtn';search.type='button';
   search.addEventListener('click',()=>window.edgeFindCompanion(g,findCompanionVideos));
   row.append(search);
   if(g.lessonId)row.append(link('Read the Edge cards','/learn.html#lesson/'+encodeURIComponent(g.lessonId)));
   if(g.kind==='people')row.append(link('Practice profile','/learn.html#lesson/person-'+encodeURIComponent(g.id)));
   card.append(row);results.append(card);
 }
 if(match.length>visible){const more=make('button','Show more companions');more.className='smallbtn';more.type='button';more.addEventListener('click',()=>{visible+=30;render();const next=results.querySelectorAll('.video-companion')[visible-30];next?.querySelector('button')?.focus({preventScroll:true});});results.append(more);}
}
async function load(){
 const get=async p=>{const r=await fetch('/assets/'+p);if(!r.ok)throw new Error('Library could not load');return r.json()};
 const [books,people,editions,daily]=await Promise.all([get('books.json'),get('people-videos.json'),get('founder-books.json'),loadDailyLessons().catch(()=>[])]);
 const enhanced=buildEditions(books,[],editions).books.map(book=>({...book,clips:editions.find(e=>e.id===book.id)?.clips||[]}));
 groups=buildVideoGroups(buildDailyBooks(enhanced,daily),people);
}
async function open(bookId=''){
 window.edgeShowCompanions();
 kind=bookId?'books':'people';visible=30;
 document.querySelectorAll('[data-companion-kind]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.companionKind===kind)));
 filter.value='';
 const finish=groups.length?()=>{}:beginTerminalLoading('Opening video companions');
 try{
   loading ||= load();await loading;
   if(bookId){
    const book=groups.find(g=>g.id===bookId&&g.kind==='books');
    if(book)filter.value=book.title;
 }
   render();if(!bookId)library.querySelector('h2').focus();
 }catch{loading=null;results.replaceChildren(make('p','Couldn’t load the companion library. Go back and try again.'))}finally{finish()}
}
filter.addEventListener('input',()=>{visible=30;render()});
document.querySelectorAll('[data-companion-kind]').forEach(button=>button.addEventListener('click',()=>{
 kind=button.dataset.companionKind;visible=30;filter.value='';
 document.querySelectorAll('[data-companion-kind]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
 if(groups.length)render();
}));
document.querySelectorAll('[data-open-video-library]').forEach(b=>b.addEventListener('click',()=>{if(location.hash==='#video-library')open();else location.hash='video-library'}));
function fromLocation(){
 if(location.hash==='#video-library')open();
 else if(location.hash.startsWith('#book-video/'))try{open(decodeURIComponent(location.hash.slice(12)))}catch{open()}
}
window.addEventListener('hashchange',fromLocation);
fromLocation();
