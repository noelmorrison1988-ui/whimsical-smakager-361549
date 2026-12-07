import {beginTerminalLoading} from './terminal-load.mjs';
const $=id=>document.getElementById(id), slot=$('command-deck');
const learn=document.body.classList.contains('reactor-learning');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
function instrument(value,max){
 const filled=max?Math.min(100,Math.round(value/max*100)):0;
 const dial=slot?.querySelector('.cd-dial');
 if(dial)dial.style.setProperty('--filled',filled+'%');
 slot?.querySelector('.cd-value')?.replaceChildren(String(value).padStart(2,'0'));
}
function update(){
 const p=$('daily-progress');
 if(learn){
  const home=!location.hash||location.hash==='#home';
  if(slot)slot.hidden=!home||!document.querySelector('#view .hero');
  const n=Number(p?.value)||0,max=Number(p?.max)||1;
  instrument(n,max);
  slot?.querySelector('.cd-reading')?.replaceChildren(n+' / '+max+' IDEAS');
  const books=document.querySelector('.book-banner b')?.textContent.match(/(\d+)-book/);
  if(books)slot?.querySelector('.cd-books')?.replaceChildren(books[1]);
 }else{
  const x=read('edge_nm_saved_v3',[]),n=Array.isArray(x)?x.length:0;
  instrument(n,0);
  slot?.querySelector('.cd-reading')?.replaceChildren(n===1?'1 SAVED CLIP':n+' SAVED CLIPS');
 }
}
if(slot){
 slot.innerHTML=`<div class="cd-rail"><span>EDGE SYSTEMS <b>//</b> COMMAND CONSOLE</span><span>${learn?'01 / LEARNING':'02 / VIDEO'}</span></div>
 <div class="cd-grid">
 <section class="cd-box cd-routes"><h2><span>01</span> Navigation</h2><div class="cd-buttons">${learn?
 '<a href="/learn.html#books">Book shelf</a><a href="/learn.html#paths">Learning paths</a><a href="/learn.html#practice">Daily challenge</a>':
 '<button type="button" id="cd-watch">Watch all videos</button><a href="/index.html#video-library">Founders & book videos</a><a href="/index.html#saved">Saved clips</a>'}</div></section>
 <section class="cd-core" aria-label="${learn?'Daily goal and reading progress':'Video bookmarks'}">
 <div class="cd-cross" aria-hidden="true"></div><div class="cd-dial"><div class="cd-dial-ticks" aria-hidden="true"></div><div class="cd-center"><span class="cd-value">00</span><span class="cd-reading">${learn?'IDEAS TODAY':'SAVED CLIPS'}</span></div></div>
 <div class="cd-core-caption"><span>${learn?'Daily goal':'Video library'}</span><span>EDGE / NM</span></div></section>
 <section class="cd-box cd-metrics"><h2><span>02</span> ${learn?'Library':'Player'}</h2>
 ${learn?'<div class="cd-metric"><b class="cd-books" aria-label="Books in the library">–</b><span>BOOKS INDEXED</span></div><a class="cd-transmit" href="/index.html#video-library">Video companions <span aria-hidden="true">↗</span></a>':
 '<p>Discover new videos or return to your saved clips.</p><a class="cd-transmit" href="/learn.html#books">Open book shelf <span aria-hidden="true">↗</span></a>'}</section>
 </div><div class="cd-foot" aria-hidden="true"><span>NM / CONSOLE</span><i></i><span>PERSONAL LEARNING SYSTEM</span></div>`;
 slot.querySelector('#cd-watch')?.addEventListener('click',()=>window.go?.('All Topics'));
 slot.querySelector('a[href="/index.html#saved"]')?.addEventListener('click',e=>{if(typeof window.showSaved==='function'){e.preventDefault();window.showSaved()}});
 update();
}
const view=$('view');
if(learn&&view){
 window.addEventListener('hashchange',update);window.addEventListener('popstate',update);
 new MutationObserver(update).observe(view,{childList:true});
 const p=$('daily-progress');if(p)new MutationObserver(update).observe(p,{attributes:true});
}else{
 const feed=$('feed'), loading=$('loading');
 if(feed&&loading){
  let done=null, watchdog=null, expired=false;
  const refresh=()=>{
   const message=loading.textContent.trim();
   const busy=feed.classList.contains('active')&&/^(Finding videos|Building your learning path|Loading YouTube player|Starting video)/.test(message);
   if(busy&&!done&&!expired){
    done=beginTerminalLoading(message.replace(/[.…]+$/u,''));
    watchdog=setTimeout(()=>{expired=true;done?.();done=null},20000);
   }
   if(!busy){clearTimeout(watchdog);if(done){done();done=null}expired=false}
   if(!feed.classList.contains('active'))update();
  };
  new MutationObserver(refresh).observe(feed,{attributes:true,attributeFilter:['class']});
  new MutationObserver(refresh).observe(loading,{childList:true,characterData:true,subtree:true});
  refresh();
 }
}
