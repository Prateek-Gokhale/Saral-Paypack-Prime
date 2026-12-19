// Run with npm run test:accounts against the local development server only.
const test=require('node:test')
const assert=require('node:assert/strict')
const origin='http://127.0.0.1:4274'
function client(){
 let cookie=''
 return async (op,data={},status=200)=>{
  const response=await fetch(origin+'/api',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({op,...data})})
  assert.equal(response.status,status,op)
  cookie=response.headers.get('set-cookie')?.split(';')[0]??cookie
  return response.json()
 }
}
test('Company isolation, membership, conflicts, revocation and re-login',async()=>{
 const owner=client(),member=client(),name='test_'+crypto.randomUUID().slice(0,10)
 const login={name,password:crypto.randomUUID()}
 await owner('list',{},401)
 const {companyId}=await owner('register',login)
 const first=await owner('list')
 assert.equal(first.companies.length,1)
 assert.equal(first.companies[0].id,companyId)
 assert.equal(first.companies[0].name,'My Company')
 assert.deepEqual((await owner('load',{cid:companyId})).employees,[])
 await member('load',{cid:companyId},401)
 await member('register',login,409)
 await member('list',{},401)
 await member('register',{name:name+'b',password:crypto.randomUUID()})
 await member('load',{cid:companyId},403)
 const {id:cid}=await owner('create',{name:'Integration Test',month:'2026-12'})
 const {id:other}=await owner('create',{name:'Separate Company',month:'2027-01'})
 await member('load',{cid},403)
 await owner('grant',{cid,name:name+'b'})
 await member('load',{cid:other},403)
 await member('grant',{cid,name},403)
 const command={type:'employee',version:1,data:{name:'Test Person',dept:'Demo',basic:21000,join:'2026-12-01'}}
 await member('save',{cid,command})
 await owner('save',{cid,command},400)
 assert.equal((await owner('load',{cid})).employees.length,1)
 await owner('revoke',{cid,name:name+'b'})
 await member('save',{cid,command:{...command,version:2}},403)
 await owner('logout')
 await owner('load',{cid},401)
 await owner('login',login)
 assert.equal((await owner('load',{cid})).employees[0].name,'Test Person')
 assert.equal((await owner('load',{cid:other})).employees.length,0)
 await owner('logout')
 await member('logout')
})


test('Registration and login accept short and long passwords and require a value',async()=>{
 const call=client()
 for(const password of ['x','a'.repeat(256)]){
  const name='test_'+crypto.randomUUID().slice(0,10)
  await call('register',{name,password:''},400)
  await call('register',{name,password})
  await call('logout')
  await call('login',{name,password:''},400)
  await call('login',{name,password:password+'x'},401)
  await call('login',{name,password})
  await call('logout')
 }
})
