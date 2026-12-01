import {mkdir,cp,rm} from 'node:fs/promises';
await rm('public',{recursive:true,force:true});await mkdir('public/vendor',{recursive:true});
for(const file of ['index.html','learn.html','manifest.webmanifest','sw.js','assets'])await cp(file,'public/'+file,{recursive:true});
for(const file of ['tesseract.min.js','worker.min.js'])await cp('node_modules/tesseract.js/dist/'+file,'public/vendor/'+file);


await cp('node_modules/tesseract.js-core','public/vendor/tesseract-core',{recursive:true});
await cp('node_modules/tesseract.js/LICENSE.md','public/vendor/TESSERACT-LICENSE.txt');

console.log('Built NM Edge static app, original video player and book scanner.');
