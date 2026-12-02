import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {MongoClient,GridFSBucket} from 'mongodb';
import {handle} from './compiled/api.mjs';

const uri=process.env.MONGODB_URI;
if(!uri)throw new Error('MONGODB_URI is required. Add your MongoDB Atlas connection string in Render Environment.');
const client=new MongoClient(uri,{serverSelectionTimeoutMS:15000});
await client.connect();
const db=client.db(process.env.MONGODB_DB||'ecocircle');
await db.command({ping:1});
const users=db.collection('users'),passwords=db.collection('passwords'),sessions=db.collection('sessions');
await Promise.all([
 users.createIndex({email:1},{unique:true}),users.createIndex({id:1},{unique:true}),
 passwords.createIndex({user:1},{unique:true}),sessions.createIndex({token:1},{unique:true}),sessions.createIndex({expiresAt:1},{expireAfterSeconds:0}),
 db.collection('items').createIndex({id:1},{unique:true}),db.collection('items').createIndex({kind:1,createdAt:-1}),
 db.collection('likes').createIndex({post:1,user:1},{unique:true}),db.collection('carts').createIndex({user:1,product:1},{unique:true}),
 db.collection('challenges').createIndex({user:1,challenge:1},{unique:true})
]);
const bucket=new GridFSBucket(db,{bucketName:'uploads'});
const env={DB:db,BUCKET:{
 put:async(k,v,meta)=>new Promise((resolve,reject)=>{const stream=bucket.openUploadStreamWithId(k,k,{metadata:{contentType:meta?.httpMetadata?.contentType||'application/octet-stream',owner:meta?.customMetadata?.owner||null}});stream.on('error',reject);stream.on('finish',resolve);stream.end(Buffer.from(v));}),
 get:async k=>{const f=await db.collection('uploads.files').findOne({_id:k});if(!f)return null;const chunks=[];await new Promise((resolve,reject)=>{const s=bucket.openDownloadStream(k);s.on('data',c=>chunks.push(c));s.on('error',reject);s.on('end',resolve)});return {body:Buffer.concat(chunks),httpMetadata:{contentType:f.metadata?.contentType||'image/png'},customMetadata:{owner:f.metadata?.owner||null}}}
}};
const hash=p=>{const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex')};
const check=(p,h)=>{try{const [salt,key]=h.split(':');return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(p,salt,64))}catch{return false}};
const digest=t=>createHash('sha256').update(t).digest('hex');
async function createUser(name,email,password,role){const id=randomBytes(16).toString('hex'),createdAt=new Date().toISOString();await users.insertOne({id,email,name,role,data:{},suspended:false,createdAt});try{await passwords.insertOne({user:id,hash:hash(password)})}catch(e){await users.deleteOne({id});throw e}return id}
if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){if(process.env.ADMIN_PASSWORD.length<12)throw Error('ADMIN_PASSWORD must contain at least 12 characters');const email=process.env.ADMIN_EMAIL.trim().toLowerCase();if(!await users.findOne({email}))await createUser('EcoCircle Admin',email,process.env.ADMIN_PASSWORD,'admin')}
const rates=new Map(),port=Number(process.env.PORT||5001),production=process.env.NODE_ENV==='production';
const server=http.createServer(async(req,res)=>{try{
 const origin=process.env.APP_URL||`http://${req.headers.host}`,url=new URL(req.url,origin),headers=new Headers();for(const [k,v]of Object.entries(req.headers))if(v&&!k.startsWith('oai-'))headers.set(k,Array.isArray(v)?v.join(','):v);
 const requestOrigin=headers.get('origin');
 if(!['GET','HEAD'].includes(req.method)&&requestOrigin&&requestOrigin!==new URL(origin).origin){res.writeHead(403,{'content-type':'application/json'});return res.end(JSON.stringify({message:'Invalid origin. Set APP_URL to the exact deployed EcoCircle URL in Render.'}))}
 let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>6*1024*1024){res.writeHead(413);return res.end('Request too large')}chunks.push(c)}const body=Buffer.concat(chunks);
 const cookie=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('eco_session='))?.slice(12)||'';
 const session=cookie?await sessions.findOne({token:digest(cookie),expiresAt:{$gt:new Date()}}):null;if(session)headers.set('oai-authenticated-user-id',session.user);
 const send=(status,data,extra={})=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...extra});res.end(JSON.stringify(data))};
 if(url.pathname==='/api/auth/logout'&&req.method==='POST'){if(cookie)await sessions.deleteOne({token:digest(cookie)});return send(200,{success:true},{'Set-Cookie':'eco_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'})}
 if(['/api/auth/login','/api/auth/register'].includes(url.pathname)&&req.method==='POST'){
  const key=req.socket.remoteAddress,r=rates.get(key)||{n:0,until:Date.now()+60000};if(Date.now()>r.until){r.n=0;r.until=Date.now()+60000}if(++r.n>20)return send(429,{message:'Too many attempts. Wait one minute.'});rates.set(key,r);
  let b;try{b=JSON.parse(body)}catch{return send(400,{message:'Invalid request'})}const email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<8||password.length>128)return send(400,{message:'Enter a valid email and a password of 8–128 characters.'});
  let u=await users.findOne({email});
  if(url.pathname.endsWith('register')){if(u)return send(409,{message:'Email already registered'});if(!String(b.name||'').trim())return send(400,{message:'Name is required'});const role=['user','recycler','worker','organization'].includes(b.accountType)?b.accountType:'user';const id=await createUser(String(b.name).trim().slice(0,100),email,password,role);u=await users.findOne({id})}else{const p=u&&await passwords.findOne({user:u.id});if(!p||!check(password,p.hash))return send(401,{message:'Invalid email or password'})}
  if(u.suspended)return send(403,{message:'Account suspended'});const token=randomBytes(32).toString('hex');await sessions.insertOne({token:digest(token),user:u.id,expiresAt:new Date(Date.now()+7*86400000)});return send(200,{user:{id:u.id,_id:u.id,name:u.name,email:u.email,accountType:u.role}},{'Set-Cookie':`eco_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${production?'; Secure':''}`});
 }
 if(url.pathname.startsWith('/api/')){const response=await handle(new Request(url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:body}),env);res.writeHead(response.status,Object.fromEntries(response.headers));return res.end(Buffer.from(await response.arrayBuffer()))}
 const relative=decodeURIComponent(url.pathname).replace(/^\/+/,''),file=path.resolve('dist',relative||'index.html');if(!file.startsWith(path.resolve('dist')+path.sep)&&file!==path.resolve('dist/index.html'))return send(403,{message:'Not allowed'});let data,actual=file;try{data=await fs.readFile(file)}catch{actual='dist/index.html';data=await fs.readFile(actual)}const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};res.writeHead(200,{'Content-Type':types[path.extname(actual)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(data);
 }catch(e){console.error(e);res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({message:'Server error. Please try again.'}))}});
server.listen(port,'0.0.0.0',()=>console.log(`EcoCircle MongoDB: http://localhost:${port}`));
setInterval(()=>rates.clear(),3600000).unref();
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,async()=>{await client.close();process.exit(0)});
