const http=require('node:http'),fs=require('node:fs'),{DatabaseSync}=require('node:sqlite')
process.chdir(__dirname)
const db=new DatabaseSync(process.env.PAYPACK_DB||'payroll.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY,data TEXT); CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,stamp TEXT,action TEXT)')
const get=()=>JSON.parse(db.prepare('SELECT data FROM state WHERE id=1').get().data)
function save(s,action){
 db.exec('BEGIN IMMEDIATE')
 try{
 db.prepare('INSERT OR REPLACE INTO state VALUES(1,?)').run(JSON.stringify(s))
 db.prepare('INSERT INTO audit(stamp,action) VALUES(?,?)').run(new Date().toISOString(),action)
 db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
}
if(!db.prepare('SELECT id FROM state').get()){
 const first='Aarav Diya Arjun Ananya Vivek Meera Rohit Kavya Aditya Shreya Rahul Nisha Kiran Priya Suresh Anita Vikram Sneha Rohan Asha Ajay Riya Deepak Divya Aman Neha Varun Pooja Ravi Nandini Dev Anjali'.split(' ')
 const last='Sharma Rao Nair Iyer Verma Singh Patel Kumar Das Reddy Shah Gupta Joshi Mehta Bhat Kapur Shetty Roy Jain Mishra Naidu Yadav Thomas Menon Ali Bose'.split(' ')
 const date=(year,n)=>year+'-'+String(n%12+1).padStart(2,'0')+'-'+String(Math.floor(n/12)%28+1).padStart(2,'0')
 const employees=Array.from({length:788},(_,i)=>({id:String(i+1).padStart(5,'0'),name:first[i%32]+' '+last[Math.floor(i/32)],dept:['Operations','Sales','Finance','HR','Technology','Production','Retail'][i%7],basic:12000+i*137%48000,employeePF:true,higher:false,dob:i?date(1980+i%22,i%204):'1994-12-18',join:i===1?'2019-12-18':date(2012+i%14,(i*23)%204),email:'staff'+i+'@example.invalid',bank:'DEMO'+String(i+1).padStart(6,'0'),uan:'',office:'BG/YNK',history:[]}))
 for(let i=2;i<62;i++){employees[i].dob=date(1990,324+i%16);employees[i].join=date(2020,324+i%16)}
 save({version:1,month:'2026-12',employees,months:{'2026-12':{attendance:true,payroll:true,rows:{'00001':{leave:1,reimbursement:800},'00002':{ot:1200,bonus:2500}}}},messages:[],holidays:['2026-12-25'],hidden:[]},'Created demonstration company')
}
const num=['basic','leave','unpaid','ot','bonus','other','loan','advance','insurance','group','sss','incentive','arrears','reimbursement','gratuity','settlement','encashment','tds','pt','rate','cutoff','previous','exgratia','units','earnedPF','theoryPF']
function check(ok){if(!ok)throw Error('Invalid entry. Check values and dates.')}
function clean(data,fields){
 let out={}
 for(let k of fields)if(Object.hasOwn(data,k)){
 let v=data[k]
 if(num.includes(k)){v=Number(v);check(Number.isFinite(v)&&v>=0&&v<=1e9)}
 else if(['higher','employeePF','esi'].includes(k))v=!!v
 else {check(typeof v==='string'&&v.length<=200);v=v.trim()
 if(['dob','join','exit','marriage','probation','confirmation','resignation','retirement','leaveDate'].includes(k)&&v)check(/^\d{4}-\d\d-\d\d$/.test(v)&&new Date(v).toISOString().startsWith(v))}
 out[k]=v
 }
 return out
}
function change(s,{type,id,data,version},batch=false){
 if(version!==s.version)throw Error('Data changed in another tab. Reload before saving.')
 let m=s.months[s.month]??={rows:{}},e=s.employees.find(a=>a.id===id)
 let action=type+' '+s.month+' '+(id||'')
 switch(type){
 case 'month':check(/^20\d\d-(0[1-9]|1[012])$/.test(data));s.month=data;s.months[data]??={rows:{}};action='Selected '+data;break
 case 'attendance':case 'payroll':case 'tds':case 'allotted':
 if(m.locked||m.attLocked&&type==='attendance')throw Error('Period is locked')
 m[type]=!m[type];if(type==='attendance')m.payroll=false;action+=' '+m[type];break
 case 'attLocked':case 'locked':
 if(type==='attLocked'&&m.locked)throw Error('Unlock month first')
 m[type]=!m[type];if(type==='locked')m.snapshot=m.locked?s.employees:undefined;action+=' '+m[type];break
 case 'import':
 check(Array.isArray(data)&&data.length>0&&data.length<=2000)
 for(let item of data)change(s,{type:'employee',data:item,version:s.version},true)
 action+=' '+data.length+' employees';break
 case 'employee':{
 if(m.locked)throw Error('Unlock month first')
 let a=clean(data,['name','dept','basic','dob','join','exit','marriage','probation','confirmation','resignation','retirement','email','bank','uan','office','higher','employeePF','esi','previous','cutoff','role'])
 check(a.name&&a.dept&&a.basic>=0&&a.join&&(!a.exit||a.exit>=a.join))
 if(!e){e={id:String(s.employees.length+1).padStart(5,'0'),history:[]};s.employees.push(e)}
 e.history.push({month:s.month,dept:a.dept,basic:a.basic,role:a.role,stamp:new Date().toISOString()})
 Object.assign(e,a);m.payroll=false;action+=' '+e.name;break}
 case 'row':{
 check(e);if(m.locked)throw Error('Month is locked')
 let a=clean(data,[...num.filter(k=>!['basic','previous','cutoff'].includes(k)),'leaveDate','remarks'])
 if(m.attLocked&&['unpaid','leave','leaveDate'].some(k=>k in a))throw Error('Attendance locked')
 let r={...m.rows[id],...a}
 check((r.leave||0)+(r.unpaid||0)<=new Date(...s.month.split('-'),0).getDate()&&(!r.leaveDate||r.leaveDate.startsWith(s.month)))
 m.rows[id]=r;m.payroll=false;if('leave'in a||'unpaid'in a)m.attendance=false;break}
 case 'message':check(data.body?.trim()&&data.body.length<=4000&&typeof data.to==='string'&&data.to.length<250&&['Chat','General mail','Send message'].includes(data.channel));if(data.file)check(/^data:[^,]*;base64,[a-zA-Z0-9+/=]+$/.test(data.file)&&data.file.length<1400000&&typeof data.filename==='string')
 s.messages.unshift({...data,time:new Date().toISOString()});break
 case 'settings':check(Array.isArray(data)&&data.every(x=>typeof x==='string'));s.hidden=data;break
 case 'holiday':check(/^\d{4}-\d\d-\d\d$/.test(data));s.holidays=s.holidays.includes(data)?s.holidays.filter(x=>x!==data):s.holidays.concat(data);break
 case 'backup':s.backup=new Date().toISOString();break
 default:check(false)
 }
 if(batch)return;s.version++;save(s,action)
}
const port=Number(process.env.PORT||4271)
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self' data:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'")
 try{
 if(req.headers.host!=='127.0.0.1:'+port&&req.headers.host!=='localhost:'+port)throw Error('Invalid host')
 if(req.url==='/api'){
 res.setHeader('Content-Type','application/json')
 let body=''
 if(req.method==='POST'){
 check(req.headers.origin==='http://'+req.headers.host&&req.headers['content-type']==='application/json')
 req.setEncoding('utf8');for await(let chunk of req){body+=chunk;check(body.length<1500000)}
 }
 let s=get();if(body)change(s,JSON.parse(body))
 return res.end(JSON.stringify({...s,audit:db.prepare('SELECT * FROM audit ORDER BY id DESC').all()}))
 }
 let file=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^(index.html|app.js|style.css|excel.js|pay.js|i\d+.png)$/.test(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',png:'image/png'})[file.split('.').pop()])
 res.end(fs.readFileSync('public/'+file))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
}).listen(port,'127.0.0.1',()=>console.log('PayPack at http://127.0.0.1:'+port))

