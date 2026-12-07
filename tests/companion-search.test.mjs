import test from 'node:test';
import assert from 'node:assert/strict';
import {companionQuery,companionPlaylist,findCompanionVideos} from '../assets/companion-search.mjs';
import server from '../netlify/functions/youtube.js';
const group={kind:'people',title:'Jack Dorsey',query:'Jack Dorsey interview talk',clips:[{id:'BcgDvEdGEXg'}]};
const make=(id,opts={})=>({id,status:{embeddable:true,privacyStatus:'public',...opts},snippet:{title:'Clip '+id,channelTitle:'Example'}});
const ids=['BcgDvEdGEXg','abcdefghijk','0123456789a','xyzaBCDE123'];
const search=ids.concat(ids[1],'broken').map(videoId=>({id:{videoId}}));
test('targeted discovery keeps order, filters ineligible clips and does not repeat featured videos',()=>{
 const actual=companionPlaylist(search,[make(ids[2],{embeddable:false}),make(ids[0]),make(ids[3]),make(ids[1])],group);
 assert.deepEqual(actual.map(v=>v.id),[ids[1],ids[3]]);
 assert.ok(actual.every(v=>v.category==='Companion · Jack Dorsey'));
 assert.ok(companionQuery({title:'z'.repeat(200),kind:'books'}).length<=160);
});
test('queries and clip details stay on the Edge origin and nonempty results are cached',async()=>{
 const calls=[];
 const request=async url=>{calls.push(url);return {ok:true,json:async()=>({items:url.searchParams.get('endpoint')==='search'?search:[make(ids[1])]})}};
 const option={origin:'https://edge.invalid',request};
 await findCompanionVideos(group,option);await findCompanionVideos(group,option);
 assert.equal(calls.length,2);
 assert.ok(calls.every(u=>u.origin===option.origin&&u.pathname==='/.netlify/functions/youtube'));
 assert.equal(calls[0].searchParams.get('scope'),'companion');
 assert.ok(!calls[1].searchParams.get('id').includes(ids[0]));
});
test('backend allows full-length companions without changing regular and news feeds',async()=>{
 const before=process.env.YOUTUBE_API_KEY, existing=globalThis.fetch, calls=[];
 process.env.YOUTUBE_API_KEY='fixture';globalThis.fetch=async u=>{calls.push(u);return {status:200,text:async()=>'{ "items":[] }'}};
 try{
  const get=async args=>server.handler({httpMethod:'GET',queryStringParameters:{endpoint:'search',q:'Jack Dorsey',...args}});
  await get({scope:'companion'});await get({});await get({news:'1',scope:'companion'});
  assert.equal(calls[0].searchParams.has('videoDuration'),false);
  assert.equal(calls[0].searchParams.get('videoEmbeddable'),'true');
  assert.equal(calls[0].searchParams.get('videoSyndicated'),'true');
  assert.equal(calls[1].searchParams.get('videoDuration'),'short');
  assert.equal(calls[2].searchParams.get('order'),'date');
  assert.equal(calls[2].searchParams.get('videoDuration'),'short');
 }finally{globalThis.fetch=existing;if(before===undefined)delete process.env.YOUTUBE_API_KEY;else process.env.YOUTUBE_API_KEY=before}
});
