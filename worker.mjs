import {pbkdf2,timingSafeEqual,randomBytes,createHash} from 'node:crypto'
import {Buffer} from 'node:buffer'
import {change,seed} from './model.mjs'
const token=()=>randomBytes(32).toString('hex')
const digest=x=>createHash('sha256').update(x).digest('hex')
const derive=(password,salt)=>new Promise((resolve,reject)=>pbkdf2(password,salt,600000,32,'sha256',(err,key)=>err?reject(err):resolve(key.toString('hex'))))
function requireThat(ok,status,message){if(!ok)throw Object.assign(new Error(message),{status})}
const pack=async state=>new Response(new Blob([JSON.stringify(state)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
const unpack=async data=>new Response(new Blob([new Uint8Array(data)]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
const emptyCompany=month=>({version:1,month,employees:[],months:{[month]:{rows:{}}},messages:[],holidays:[],hidden:[]})
export default {async fetch(req,env){
 const url=new URL(req.url)
 const json=(value,status=200,cookie)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(cookie?{'Set-Cookie':cookie}:{})}})
 try{
 if(url.pathname!=='/api'){
 const asset=await env.ASSETS.fetch(req)
 const res=new Response(asset.body,asset)
 res.headers.set('Content-Security-Policy',"default-src 'self'; connect-src 'self' data:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'")
 res.headers.set('X-Content-Type-Options','nosniff')
 return res
 }
 requireThat(req.method==='POST'&&req.headers.get('Origin')===url.origin&&req.headers.get('Content-Type')==='application/json',403,'Invalid request')
 requireThat(Number(req.headers.get('content-length'))<=1600000,413,'Request too large')
 const text=await req.text()
 requireThat(text.length<=1600000,413,'Request too large')
 const body=JSON.parse(text),{op,cid}=body,now=Date.now()
 const db=(sql,...v)=>env.DB.prepare(sql).bind(...v)
 const sid=digest(req.headers.get('Cookie')?.match(/(?:^|; )pay_session=([a-f0-9]{64})/)?.[1]||'')
 const cookie=t=>'pay_session='+t+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(t?28800:0)+(url.protocol==='https:'?'; Secure':'')
 if(op==='logout'){await db('DELETE FROM sessions WHERE token=?',sid).run();return json({},200,cookie(''))}
 if(op==='register'||op==='login'){
 const name=String(body.name||'').trim().toLowerCase(),pass=body.password
 requireThat(/^[a-z0-9_.-]{3,40}$/.test(name)&&typeof pass==='string'&&pass!=='',400,'Use a 3–40 character username and a non-empty password.')
 const bucket=digest((req.headers.get('CF-Connecting-IP')||'local')+':'+Math.floor(now/600000))
 const limit=await db('INSERT INTO throttle VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET attempts=attempts+1 RETURNING attempts',bucket,now+600000).first()
 requireThat(limit.attempts<=24,429,'Too many attempts. Try again in ten minutes.')
 let account=await db('SELECT * FROM accounts WHERE username=?',name).first()
 const salt=account?.salt||token(),hash=await derive(pass,salt)
 const t=token()
 if(op==='register'){
 const id=crypto.randomUUID(),companyId=crypto.randomUUID()
 const state=emptyCompany(new Date(now+19800000).toISOString().slice(0,7)) // Indian pay month
 state.audit=[{stamp:new Date(now).toISOString(),action:name+' created company'}]
 const [added]=await env.DB.batch([
 db('INSERT OR IGNORE INTO accounts VALUES(?,?,?,?)',id,name,salt,hash),
 db('INSERT INTO companies SELECT ?,id,?,1,? FROM accounts WHERE id=? AND username=?',companyId,'My Company',await pack(state),id,name),
 db('INSERT INTO sessions SELECT ?,id,? FROM accounts WHERE id=? AND username=?',digest(t),now+28800000,id,name),
 db('DELETE FROM sessions WHERE expires<? OR (token=? AND EXISTS(SELECT 1 FROM accounts WHERE id=?))',now,sid,id),
 db('DELETE FROM throttle WHERE until_time<?',now)
 ])
 requireThat(added.meta.changes,409,'Choose another username.')
 return json({companyId},200,cookie(t))
 }
 requireThat(account&&timingSafeEqual(Buffer.from(hash),Buffer.from(account.verifier)),401,'Incorrect username or password.')
 await env.DB.batch([db('DELETE FROM sessions WHERE expires<? OR token=?',now,sid),db('DELETE FROM throttle WHERE until_time<?',now),db('INSERT INTO sessions VALUES(?,?,?)',digest(t),account.id,now+28800000)])
 return json({},200,cookie(t))
 }
 const user=await db('SELECT a.id,a.username FROM accounts a JOIN sessions s ON s.uid=a.id WHERE s.token=? AND s.expires>?',sid,now).first()
 requireThat(user,401,'Please sign in again.')
 const uid=user.id
 const access='(owner=? OR EXISTS(SELECT 1 FROM grants g WHERE g.cid=companies.id AND g.uid=?))'
 if(op==='list'){
 const {results}=await db('SELECT id,name,owner=? AS admin FROM companies WHERE '+access+' ORDER BY name',uid,uid,uid).all()
 return json({username:user.username,companies:results})
 }
 if(op==='create'){
 const name=String(body.name||'').trim(),month=body.month
 requireThat(name.length>=2&&name.length<=65&&/^20\d\d-(0[1-9]|1[0-2])$/.test(month),400,'Enter a company name and a starting month.')
 const state=body.sample===true?seed():emptyCompany(month)
 state.audit=[{stamp:new Date().toISOString(),action:user.username+' created company'}]
 const id=crypto.randomUUID()
 await db('INSERT INTO companies VALUES(?,?,?,1,?)',id,uid,name,await pack(state)).run()
 return json({id})
 }
 requireThat(typeof cid==='string',400,'Select a company.')
 const row=await db('SELECT * FROM companies WHERE id=? AND '+access,cid,uid,uid).first()
 requireThat(row,403,'Company access denied.')
 if(['members','grant','revoke'].includes(op)){
 requireThat(row.owner===uid,403,'Company owner required.')
 if(op!=='members'){
 const member=await db('SELECT id FROM accounts WHERE username=?',String(body.name).trim().toLowerCase()).first()
 requireThat(member&&member.id!==uid,400,'Enter a different registered username.')
 await db(op==='grant'?'INSERT OR IGNORE INTO grants VALUES(?,?)':'DELETE FROM grants WHERE cid=? AND uid=?',cid,member.id).run()
 }
 return json((await db('SELECT username FROM accounts a JOIN grants g ON g.uid=a.id WHERE g.cid=?',cid).all()).results)
 }
 const state=await unpack(row.data)
 if(op==='save'){
 try{change(state,body.command,(s,action)=>s.audit.unshift({stamp:new Date().toISOString(),action:user.username+' · '+action}))}
 catch(e){return json({error:e.message},400)}
 const blob=await pack(state)
 requireThat(blob.byteLength<1800000,413,'Company storage limit reached. Export a backup.')
 const result=await db('UPDATE companies SET revision=?,data=? WHERE id=? AND revision=? AND '+access,state.version,blob,cid,row.revision,uid,uid).run()
 requireThat(result.meta.changes,409,'Company changed. Reload to get the latest version.')
 }else requireThat(op==='load',400,'Unknown operation.')
 const online=await db('SELECT COUNT(DISTINCT uid) AS total FROM sessions WHERE expires>? AND (uid=? OR uid IN (SELECT uid FROM grants WHERE cid=?))',now,row.owner,cid).first()
 return json({...state,connected:online.total})
 }catch(e){if(!e.status)console.error(e.name,e.message?.slice(0,100));return json({error:e.status?e.message:'Could not complete this request.'},e.status||500)}
}}

