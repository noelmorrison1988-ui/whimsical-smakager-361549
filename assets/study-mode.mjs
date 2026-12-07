export function openStudyDeck({lesson,initial={},markMastery=()=>{}}={}) {
 const cards=(lesson?.ideas||[]).filter(card=>card?.id);
 if(!cards.length)return;
 const prev=document.activeElement;
 const old=document.getElementById('edge-study-mode');if(old?.open)return;old?.remove();
 const status=id=>{const r=initial?.[id];return typeof r==='string'?r:r?.value};
 const known=new Set(cards.filter(c=>status(c.id)==='known').map(c=>c.id));
 function node(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
 const dialog=node('dialog','','edge-study');dialog.id='edge-study-mode';dialog.setAttribute('aria-labelledby','edge-study-title');
 const header=node('header','','edge-study-head'),title=node('h2',lesson.title||'Study deck');title.id='edge-study-title';
 const section=node('section','','edge-study-content');section.setAttribute('aria-label','Current study card');
 const summary=node('div','','edge-study-progress');summary.setAttribute('role','status');
 const meter=node('progress','','edge-study-meter');meter.max=cards.length;meter.setAttribute('aria-label','Cards rated I knew it');
 const controls=node('div','','edge-study-controls');
 function button(text,click,cls){const el=node('button',text,cls);el.type='button';el.addEventListener('click',click);return el}
 header.append(node('p','EDGE // ACTIVE RECALL','edge-study-kicker'),title,button('Close',()=>dialog.close(),'edge-study-close'));
 dialog.append(header,summary,meter,section,controls);document.body.append(dialog);
 let queue=cards.filter(c=>!known.has(c.id)).sort((a,b)=>Number(status(b.id)==='again')-Number(status(a.id)==='again'));
 let at=0,again=[],revealed=false;
 function restart(next){queue=next;at=0;again=[];revealed=false;render(true)}
 function rate(value){const card=queue[at];if(!card||!revealed)return;
   if(value==='known')known.add(card.id);else{known.delete(card.id);again.push(card)}
   markMastery(card.id,value);at++;revealed=false;render(true);
 }
 function render(focus){
   const card=queue[at];summary.textContent=known.size+' / '+cards.length+' rated “I knew it”'+(card?' · Card '+(at+1)+' of '+queue.length:'');meter.value=known.size;
   section.replaceChildren();controls.replaceChildren();
   if(!card){section.append(node('h3',again.length?'Round complete':'Deck complete'),node('p',again.length?again.length+' to retry. Take another pass when you’re ready.':'You’ve marked every card as known. You can practise the full deck again any time.'));
     if(again.length)controls.append(button('Retry '+again.length,()=>restart(again.slice()),'edge-study-primary'));
     controls.append(button('Practise all '+cards.length,()=>restart(cards.slice()),again.length?'':'edge-study-primary'),button('Done',()=>dialog.close()));
   }else{
     section.append(node('p',revealed?'ANSWER / APPLICATION':'PROMPT / RECALL','edge-study-kicker'),node('h3',card.title||'Recall this idea'));
     if(!revealed){
       section.append(node('p',card.recallPrompt||'Explain the idea in your own words before looking.'));
       controls.append(button('Reveal answer',()=>{revealed=true;render(true)},'edge-study-primary'));
     }else{
       section.append(node('p',card.text||card.answer||''));
       if(card.action)section.append(node('p',card.action,'edge-study-application'));
       if(card.quoteSource)section.append(node('small',card.quoteSource));
       controls.append(button('Try again',()=>rate('again')),button('I knew it',()=>rate('known'),'edge-study-primary'));
     }
   }
   if(focus)controls.querySelector('button')?.focus();
 }
 dialog.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!queue[at])return;
   if(!revealed&&e.key.toLowerCase()==='r'){e.preventDefault();revealed=true;render(true)}
   else if(revealed&&['1','2'].includes(e.key)){e.preventDefault();rate(e.key==='1'?'again':'known')}
 });
 dialog.addEventListener('close',()=>{dialog.remove();if(prev?.isConnected)prev.focus()},{once:true});
 dialog.showModal();render(true);
 return ()=>dialog.open&&dialog.close();
}
