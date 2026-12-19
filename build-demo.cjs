const fs=require('node:fs'),path=require('node:path')
const dest=path.resolve(__dirname,'../work/site')
fs.mkdirSync(dest,{recursive:true})
fs.cpSync(path.join(__dirname,'public'),dest,{recursive:true})
const source=fs.readFileSync(path.join(__dirname,'server.cjs'),'utf8')
const rules=source.slice(source.indexOf(' const first='),source.indexOf('const port='))
if(!rules.includes('function change('))throw Error('Cannot extract demo rules')
function storage(){
 const open=indexedDB.open('saral-paypack-prime-demo',1)
 open.onupgradeneeded=()=>open.result.createObjectStore('company')
 const ready=new Promise((resolve,reject)=>{
  open.onsuccess=()=>resolve(open.result)
  open.onerror=()=>reject(open.error)
 })
 window.demoStore=async request=>{
  const database=await ready
  return new Promise((resolve,reject)=>{
   const tx=database.transaction('company','readwrite')
   const store=tx.objectStore('company'),read=store.get('demo')
   let state
   tx.oncomplete=()=>resolve(state)
   tx.onabort=()=>reject(tx.error||Error('Unable to save demo'))
   read.onsuccess=()=>{
    try{
     state=read.result
     function save(value,action){
      state=value
      state.audit??=[]
      state.audit.unshift({stamp:new Date().toISOString(),action})
      store.put(state,'demo')
     }
     
      // shared payroll model
     if(!state)seed()
     if(request)change(state,request)
    }catch(e){reject(e);tx.abort()}
   }
  })
 }
}
const file=path.join(dest,'app.js')
let js=fs.readFileSync(file,'utf8')
const start=js.indexOf(' const r=await fetch(\'/api\''),end=js.indexOf(' s=x;month=')
if(start<0||end<start)throw Error('Missing local API')
js=js.slice(0,start)+' const x=await window.demoStore(type?{version:s.version,type,id,data}:null)\n'+js.slice(end)
js=js.replaceAll('Local demo','Browser demo').replaceAll('SQLite','IndexedDB').replace('Server Name : SPS1 (IndexedDB / ASHA SWEETS)','Demo only · Use fictional data · Saved in this browser')
fs.writeFileSync(file,'('+storage.toString().replace('// shared payroll model',()=>'function seed(){'+rules)+')();\n'+js)
fs.writeFileSync(path.join(dest,'.nojekyll'),'')


