// Find public, embeddable results through Edge's existing server-side API.
const validID=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{11}$/.test(id);
const cache=new Map(), TTL=30*60*1000;

export function companionQuery(group){
 const value=String(group?.query||group?.title||'').replace(/\s+/g,' ').trim();
 if(value.length<=160)return value;
 const descriptor=group.kind==='people'?' interview talk':' book author interview';
 return String(group.title||value).slice(0,160-descriptor.length).trimEnd()+descriptor;
}
export function companionPlaylist(searchItems,detailItems,group){
 const featured=new Set((group.clips||[]).map(clip=>clip.id));
 const detail=new Map(detailItems.map(v=>[v.id,v]));
 const seen=new Set();
 return searchItems.flatMap(item=>{
  const id=item.id?.videoId;
  if(!validID(id)||featured.has(id)||seen.has(id))return [];
  seen.add(id);
  const v=detail.get(id);
  if(!v?.status?.embeddable||v.status.privacyStatus!=='public'||v.snippet?.liveBroadcastContent==='upcoming'||v.snippet?.liveBroadcastContent==='live'||!v.snippet?.title)return [];
  return [{id,title:v.snippet.title,channel:v.snippet.channelTitle||'YouTube',category:'Companion · '+group.title}];
 });
}
export async function findCompanionVideos(group,{signal,request=fetch,origin=location.origin}={}){
 const q=companionQuery(group);
 if(!q)return [];
 const key=JSON.stringify([origin,q,group.title,(group.clips||[]).map(c=>c.id)]);
 const saved=cache.get(key);
 if(saved&&Date.now()-saved.at<TTL)return saved.items;
 async function fetchItems(params){
  const url=new URL('/.netlify/functions/youtube',origin);
  Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
  const response=await request(url,{signal,headers:{Accept:'application/json'}});
  if(!response.ok)throw new Error(response.status===403||response.status===429?'Video search is temporarily unavailable. Try again later or choose a featured clip.':'Couldn’t load more videos. Go back to Companions and try again.');
  const data=await response.json();
  return Array.isArray(data.items)?data.items:[];
 }
 const found=await fetchItems({endpoint:'search',scope:'companion',q});
 const featured=new Set((group.clips||[]).map(c=>c.id));
 const ids=[...new Set(found.map(x=>x.id?.videoId).filter(id=>validID(id)&&!featured.has(id)))].slice(0,18);
 if(!ids.length)return [];
 const details=await fetchItems({endpoint:'videos',id:ids.join(',')});
 const items=companionPlaylist(found,details,group);
 if(items.length){if(cache.size>=40)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),items})}
 return items;
}
