import {randomBytes,randomUUID,scrypt as scryptCallback,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
import {mergeState,validateState,safeURL} from '../assets/core.mjs';
const scrypt=promisify(scryptCallback),hash=s=>createHash('sha256').update(s).digest('hex');
const sessionTTL=30*86400*1000;
const publicUser=u=>({id:u.id,username:u.username,displayName:u.displayName,bio:u.bio||''});
class ClientError extends Error{constructor(message,status=400){super(message);this.status=status}}
function text(value,max,required=false){if(typeof value!=='string'||value.length>max||(required&&!value.trim()))throw new ClientError('Some fields are missing or too long.');return value.trim()}
async function passwordHash(password,salt=randomBytes(16).toString('hex')){if(typeof password!=='string'||password.length<12||password.length>128)throw new ClientError('Use a password between 12 and 128 characters.');return {salt,digest:Buffer.from(await scrypt(password,salt,64)).toString('hex')}}
async function passwordMatches(password,user){const candidate=Buffer.from(await scrypt(typeof password==='string'?password:'',user.salt,64)),expected=Buffer.from(user.digest,'hex');return candidate.length===expected.length&&timingSafeEqual(candidate,expected)}
export function createHandler(getStore){return async function handler(request,context={}){
 const url=new URL(request.url),action=url.searchParams.get('action')||'me';
 const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
 const cookie=(token,maxAge)=>`edge_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
 try{
  if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed.'},405,{'Allow':'GET, POST'});
  if(request.method==='POST'&&request.headers.get('origin')!==url.origin)throw new ClientError('This request must come from NM Edge.',403);
  if(request.method==='POST'&&!request.headers.get('content-type')?.startsWith('application/json'))throw new ClientError('Expected a JSON request.',415);
  const store=getStore();
  let body={};if(request.method==='POST'){if(Number(request.headers.get('content-length'))>2000000)throw new ClientError('Request is too large.',413);const raw=await request.text();if(Buffer.byteLength(raw)>2000000)throw new ClientError('Request is too large.',413);try{body=JSON.parse(raw)}catch{throw new ClientError('Invalid JSON.')}if(!body||Array.isArray(body)||typeof body!=='object')throw new ClientError('Invalid request.');}
  const read=key=>store.get(key,{type:'json'});
  async function limit(key,max,window=600000){const bucket=Math.floor(Date.now()/window);for(let slot=0;slot<max;slot++){const result=await store.setJSON(`limits/${hash(key)}/${bucket}/${slot}`,{expiresAt:(bucket+1)*window},{onlyIfNew:true});if(result.modified)return}throw new ClientError('Too many requests. Please try again later.',429)}
  const token=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('edge_session='))?.slice(13);
  const session=token&&/^[a-f0-9]{64}$/.test(token)?await read('sessions/'+hash(token)):null;
  let user=session&&session.expiresAt>Date.now()?await read('users/'+session.username):null;
  if(user&&session.authVersion!==user.authVersion)user=null;
  const requireUser=()=>{if(!user)throw new ClientError('Sign in to use this feature.',401)};
  const requirePost=()=>{if(request.method!=='POST')throw new ClientError('Use POST for this action.',405)};
  async function startSession(u){const next=randomBytes(32).toString('hex');await store.setJSON('sessions/'+hash(next),{username:u.username,authVersion:u.authVersion,expiresAt:Date.now()+sessionTTL});return cookie(next,sessionTTL/1000)}
  if(action==='me')return json({user:user?publicUser(user):null});
  if(action==='register'||action==='login'){
   requirePost();const username=text(body.username,32,true).toLowerCase();if(!/^[a-z0-9_]{3,32}$/.test(username))throw new ClientError('Use 3–32 letters, numbers or underscores for your username.');
   await limit('auth-ip:'+(context.ip||'unknown'),20);await limit('auth-user:'+username,10);
   if(typeof body.password!=='string'||body.password.length>128)throw new ClientError('Invalid username or password.',401);
   let u=await read('users/'+username),recoveryCode;
   if(action==='register'){
    recoveryCode=randomBytes(24).toString('hex');const pw=await passwordHash(body.password),displayName=text(body.displayName||username,60,true);u={id:randomUUID(),username,displayName,bio:'',...pw,recoveryHash:hash(recoveryCode),authVersion:1,createdAt:Date.now()};
    const result=await store.setJSON('users/'+username,u,{onlyIfNew:true});if(!result.modified)throw new ClientError('This username is unavailable.',409);
    await store.setJSON('profiles/'+u.id,publicUser(u));
   }else{
    // Use the same expensive derivation for an unknown username to reduce timing leaks.
    if(!u){await scrypt(body.password,'unknown-account',64);throw new ClientError('Invalid username or password.',401)}
    if(!await passwordMatches(body.password,u))throw new ClientError('Invalid username or password.',401);
   }
   return json({user:publicUser(u),...(recoveryCode?{recoveryCode}:{})},200,{'Set-Cookie':await startSession(u)});
  }
  if(action==='recover'){
   requirePost();await limit('recover-ip:'+(context.ip||'unknown'),5);const username=text(body.username,32,true).toLowerCase();if(!/^[a-z0-9_]{3,32}$/.test(username))throw new ClientError('The recovery details are incorrect.',403);
   const entry=await store.getWithMetadata('users/'+username,{type:'json'}),code=text(body.recoveryCode,100,true);if(!entry||!entry.data.recoveryHash||hash(code)!==entry.data.recoveryHash)throw new ClientError('The recovery details are incorrect.',403);
   const recoveryCode=randomBytes(24).toString('hex'),next={...entry.data,...await passwordHash(body.password),recoveryHash:hash(recoveryCode),authVersion:entry.data.authVersion+1};const result=await store.setJSON('users/'+username,next,{onlyIfMatch:entry.etag});if(!result.modified)throw new ClientError('Your account changed. Try again.',409);
   return json({user:publicUser(next),recoveryCode},200,{'Set-Cookie':await startSession(next)});
  }
  if(action==='logout'){requirePost();if(token)await store.delete('sessions/'+hash(token));return json({ok:true},200,{'Set-Cookie':cookie('',0)})}
  if(action==='profile'&&request.method==='GET'){const id=text(url.searchParams.get('id')||'',60,true);if(!/^[a-f0-9-]{36}$/.test(id))throw new ClientError('Profile not found.',404);const profile=await read('profiles/'+id);if(!profile)throw new ClientError('Profile not found.',404);return json({profile})}
  if(action==='profile'){
   requirePost();requireUser();const entry=await store.getWithMetadata('users/'+user.username,{type:'json'});const next={...entry.data,displayName:text(body.displayName,60,true),bio:text(body.bio||'',500)};
   const result=await store.setJSON('users/'+user.username,next,{onlyIfMatch:entry.etag});if(!result.modified)throw new ClientError('Your profile changed in another session. Try again.',409);
   await store.setJSON('profiles/'+user.id,publicUser(next));return json({user:publicUser(next)});
  }
  if(action==='password'){
   requirePost();requireUser();await limit('password:'+user.id,5);const entry=await store.getWithMetadata('users/'+user.username,{type:'json'});if(!await passwordMatches(body.current,entry.data))throw new ClientError('The current password is incorrect.',403);
   const next={...entry.data,...await passwordHash(body.password),authVersion:entry.data.authVersion+1};const result=await store.setJSON('users/'+user.username,next,{onlyIfMatch:entry.etag});if(!result.modified)throw new ClientError('Your account changed. Sign in again and retry.',409);
   return json({ok:true},200,{'Set-Cookie':await startSession(next)});
  }
  if(action==='sync'){
   requirePost();requireUser();let incoming;try{incoming=validateState(body.state)}catch{throw new ClientError('Invalid learning data. Export and check your backup.');}
   const key='learning/'+user.id;
   for(let tries=0;tries<5;tries++){const old=await store.getWithMetadata(key,{type:'json'}),state=mergeState(old?.data,incoming);if(Buffer.byteLength(JSON.stringify(state))>1800000)throw new ClientError('Learning data is too large. Export a backup and reduce long personal notes.',413);const result=await store.setJSON(key,state,old?{onlyIfMatch:old.etag}:{onlyIfNew:true});if(result.modified)return json({state})}
   throw new ClientError('Another device is syncing. Please try again.',409);
  }
  if(action==='community'){
   const {blobs}=await store.list({prefix:'posts/'}),posts=(await Promise.all(blobs.slice(-200).map(b=>read(b.key)))).filter(p=>p&&!p.deleted).sort((a,b)=>b.updatedAt-a.updatedAt);return json({posts});
  }
  if(action==='post'){
   const id=text(url.searchParams.get('id')||'',80,true);if(!/^[0-9]{13}-[a-f0-9-]{36}$/.test(id))throw new ClientError('Idea not found.',404);const post=await read('posts/'+id);if(!post||post.deleted)throw new ClientError('Idea not found.',404);return json({post});
  }
  if(action==='publish'){
   requirePost();requireUser();await limit('publish:'+user.id,20,86400000);const d=body.draft;if(!d||typeof d!=='object')throw new ClientError('An idea is required.');const id=Date.now()+'-'+randomUUID(),post={id,authorId:user.id,authorName:user.displayName,title:text(d.title,160,true),text:text(d.text,12000,true),topic:text(d.topic||'Personal growth',60,true),sourceURL:safeURL(d.sourceURL),updatedAt:Date.now()};
   await store.setJSON('posts/'+id,post,{onlyIfNew:true});return json({post});
  }
  if(action==='unpublish'){
   requirePost();requireUser();const id=text(body.id,80,true);if(!/^[0-9]{13}-[a-f0-9-]{36}$/.test(id))throw new ClientError('Idea not found.',404);const p=await read('posts/'+id);if(!p||p.authorId!==user.id)throw new ClientError('You cannot unpublish this idea.',403);await store.delete('posts/'+id);return json({ok:true});
  }
  if(action==='report'){
   requirePost();requireUser();await limit('report:'+user.id,20,86400000);const id=text(body.id,80,true);if(!/^[0-9]{13}-[a-f0-9-]{36}$/.test(id)||!await read('posts/'+id))throw new ClientError('Idea not found.',404);await store.setJSON('reports/'+id+'/'+user.id,{post:id,reporter:user.id,reason:text(body.reason,200,true),createdAt:Date.now()});return json({ok:true});
  }
  throw new ClientError('Unknown action.',404);
 }catch(error){if(error instanceof ClientError)return json({error:error.message},error.status);console.error('Edge service failure',error.name);return json({error:'Account services are temporarily unavailable. Your device learning is safe. Please try again.'},503)}
}}
