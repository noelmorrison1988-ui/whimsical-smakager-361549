// Text and layout stay on the device. No private reflections enter image exports.
export function wrapText(ctx,text,maxWidth){
 const lines=[];
 for(const paragraph of String(text).split('\n')){let line='';for(const word of paragraph.split(/\s+/).filter(Boolean)){
  if(ctx.measureText(word).width>maxWidth){if(line){lines.push(line);line=''}let fragment='';for(const char of word){if(ctx.measureText(fragment+char).width>maxWidth&&fragment){lines.push(fragment);fragment=''}fragment+=char}line=fragment;continue}
  if(line&&ctx.measureText(line+' '+word).width>maxWidth){lines.push(line);line=word}else line+=(line?' ':'')+word;
 }if(line)lines.push(line);else if(!paragraph)lines.push('');}return lines;
}
export function fitText(ctx,text,width,height,{max=48,min=26,weight=400}={}){
 for(let size=max;size>=min;size--){ctx.font=`${weight} ${size}px Arial, sans-serif`;const lines=wrapText(ctx,text,width);if(lines.length*size*1.38<=height)return {size,lines,lineHeight:size*1.38};}
 throw new Error('This card has too much text. Shorten the excerpt before sharing.');
}
export async function createShareCard({title,text,topic,source,format='portrait',theme='olive'}){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=format==='square'?1080:1350;const c=canvas.getContext('2d'),h=canvas.height;
 const bg=theme==='plum'?'#241a25':'#101b16',ink='#f5f2e9',accent=theme==='plum'?'#e6b9d3':'#cfdbad';
 c.fillStyle=bg;c.fillRect(0,0,1080,h);
 const grad=c.createRadialGradient(940,170,0,940,170,500);grad.addColorStop(0,theme==='plum'?'#61405a':'#354a32');grad.addColorStop(1,bg);c.fillStyle=grad;c.fillRect(0,0,1080,520);
 // The orbital emblem matches Edge's daily-advantage artwork.
 c.save();c.translate(899,163);c.strokeStyle=accent;c.globalAlpha=.65;c.lineWidth=3;
 c.beginPath();c.ellipse(0,0,95,37,-.65,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(0,0,95,37,.65,0,Math.PI*2);c.stroke();c.beginPath();c.arc(0,0,20,0,Math.PI*2);c.fillStyle=accent;c.fill();c.restore();
 c.fillStyle=ink;c.font='bold 62px Georgia, serif';c.fillText('EDGE',76,121);c.fillStyle=accent;c.font='28px Arial, sans-serif';c.fillText('by NM',275,119);
 c.font='bold 22px Arial, sans-serif';c.fillText('YOUR DAILY ADVANTAGE',78,166);
 c.fillStyle=accent;c.font='bold 22px Arial, sans-serif';c.fillText(String(topic||'AN IDEA WORTH SHARING').toUpperCase().slice(0,50),78,264);
 const heading=fitText(c,title,924,180,{max:58,min:32,weight:700});c.fillStyle=ink;heading.lines.forEach((line,i)=>c.fillText(line,78,330+i*heading.lineHeight));
 const start=350+heading.lines.length*heading.lineHeight;
 const body=fitText(c,text,924,h-start-205,{max:46,min:28});c.fillStyle=ink;c.font=`${body.size}px Arial, sans-serif`;body.lines.forEach((line,i)=>c.fillText(line,78,start+i*body.lineHeight));
 c.strokeStyle=accent;c.globalAlpha=.35;c.beginPath();c.moveTo(78,h-143);c.lineTo(1002,h-143);c.stroke();c.globalAlpha=1;
 c.fillStyle=accent;c.font='22px Arial, sans-serif';const credit=wrapText(c,String(source||'NM Original'),924);if(credit.length>2)throw new Error('Shorten the source credit.');credit.forEach((line,i)=>c.fillText(line,78,h-108+i*28));c.fillStyle=ink;c.font='bold 23px Arial, sans-serif';c.fillText('Learn something worth using.',78,h-35);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Image export is unavailable on this device.');return blob;
}
