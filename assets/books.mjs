// Search book metadata consistently across punctuation, accents and word order.
export function bookSearchText(value=''){
 return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/(\d)([a-z])/g,'$1 $2').replace(/([a-z])(\d)/g,'$1 $2').replace(/[^a-z0-9]+/g,' ').trim();
}
export function filterBooks(books,{category='All',query=''}={}){
 const terms=bookSearchText(query).split(' ').filter(Boolean);
 return books.filter(book=>(category==='All'||book.category===category||book.collection===category)&&terms.every(term=>bookSearchText([book.title,book.author,book.category,...(book.people||[])].join(' ')).includes(term)));
}
