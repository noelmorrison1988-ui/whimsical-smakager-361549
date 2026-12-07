const BOOK='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false"><path d="M8 6h12l5 5v16H8zM12 6v21M20 6v6h5M15 16h7m-7 4h5"/><path class="catalog-glyph-accent" d="M10 9v15m5 0h6"/></svg>';
const PERSON='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false"><path d="M6 12V6h6m8 0h6v6m0 8v6h-6m-8 0H6v-6M4 16h3m18 0h3M16 4v3m0 18v3"/><path class="catalog-glyph-accent" d="M8 8h3M21 24h3"/></svg>';
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function initials(name){
 const words=name.match(/[\p{L}\p{N}]+/gu)||[];
 return (words.length>1?[words[0],words.at(-1)]:words).map(w=>[...w][0]).join('').toUpperCase()||'•';
}
export function glyphHTML(label,kind='book'){
 const name=String(label??'').normalize('NFC').trim();
 const variant=[...name.toLowerCase()].reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,0)%5;
 const book=kind==='book';
 return '<span class="catalog-glyph catalog-glyph--'+(book?'book':'person')+' catalog-glyph--v'+variant+'" aria-hidden="true">'+(book?BOOK:PERSON+'<b>'+esc(initials(name))+'</b>')+'</span>';
}
export function identities(label){
 return String(label??'').split(/\s+(?:with|and|&)\s+|\s+·\s+/iu).filter(Boolean);
}
export function identitiesHTML(label){
 return identities(label).map(name=>'<span class="catalog-identity">'+glyphHTML(name,'person')+'<span>'+esc(name)+'</span></span>').join('');
}
export function makeCatalogGlyph(label,kind){
 const t=document.createElement('template');t.innerHTML=glyphHTML(label,kind);return t.content.firstElementChild;
}
