const account={username:'ADMIN'},orgList=JSON.parse(localStorage.orgList||'null')||[{name:'ASHA SWEET CENTER',id:'demo'}],company=orgList.find(c=>c.id===sessionStorage.activeOrg)||orgList[0]
;
(function storage(){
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
   const store=tx.objectStore('company'),read=store.get(company.id)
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
      store.put(state,company.id)
     }
     
      function seed(){ const first='Aarav Diya Arjun Ananya Vivek Meera Rohit Kavya Aditya Shreya Rahul Nisha Kiran Priya Suresh Anita Vikram Sneha Rohan Asha Ajay Riya Deepak Divya Aman Neha Varun Pooja Ravi Nandini Dev Anjali'.split(' ')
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

     if(!state){if(company.id==='demo')seed();else save({version:1,month:company.month,employees:[],months:{[company.month]:{rows:{}}},messages:[],holidays:[],hidden:[]},'Created browser company')}
     if(request)change(state,request)
    }catch(e){reject(e);tx.abort()}
   }
  })
 }
})();
'use strict'
const $=q=>document.querySelector(q), home=$('main'),menu=$('aside'),dlg=$('dialog'),out=$('output')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const money=n=>Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2}), icon=i=>`<img alt="" src="i${i}.png">`
const btn=(name,label=esc(name),cls='')=>`<button type="button" class="${cls}" data-go="${esc(name)}">${label}</button>`
const actions=(...list)=>`<div class="actions">${list.join('')}</div>`
const items=s=>s.split('|'), opts=(list,v)=>list.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')
let s,m,rows,month,fy,day,active,historyStack=[],screen='',timer,exportRows,exportKeys,filters={},chosen='00001'
const demo='2026-12-18',dt=d=>new Date(d+'T12:00:00'),short=d=>dt(d+'-01').toLocaleString('en-GB',{month:'short',year:'numeric'})
function notify(t){(dlg.open?dlg:document.body).append(out);out.textContent=t;out.hidden=false;clearTimeout(timer);timer=setTimeout(()=>out.hidden=true,3400)}
async function api(type,id,data){
 const x=await window.demoStore(type?{version:s.version,type,id,data}:null)
 s=x;month=s.month;m=s.months[month];day=month==='2026-12'?demo:month+'-01'
 fy=+month.slice(0,4)-(+month.slice(5)<4);active=(m.snapshot||s.employees).filter(e=>e.join.slice(0,7)<=month&&(!e.exit||e.exit.slice(0,7)>=month))
 rows=active.map(e=>compute(e,month,m));render()
}
const quick=['Report Writer','Salary Sheet','PF/ESI Reports','Bank Statement','Lock Month'],keys=['F3','F4','F6','F7','F8']
const groups=[items('Summary|Employee profile|Cost centre|Attrition|Classification info'),items('Send message|General mail|Chat'),items('Last backup|Licence Info|Connected users|Search')]
const menus={
 File:items('New Company|Company|New Month|Backup|Last backup|Exit'),'Initial Settings':items('Company|Menu settings|Lock Month|Holidays'),
 Master:items('Employee|HR Analytics|Employee updates|Employee 360°|Classification info|Cost centre|Salary structure'),
 Attendance:items('Attendance register|Leave Tracking|Leave Summary|Holidays|Overtime Report'),
 'Pre Salary Transactions':items('Monthly Salary Rate|Advance|Loan|Insurance|Bonus|Reimbursement|Arrears|Other earnings|Incentive|Gratuity|Settlement'),
 'Salary Transactions':items('Salary Editor|Process salary|Computation Details|TDS|Pay Slip|Bank Statement|Lock Month'),
 'Import / Export':items('Import employees|Export employees|Report Writer|Backup'),
 'TDS Details':items('TDS|analyze:IT Summary|analyze:TDS to Salary|analyze:e-TDS Deduction|analyze:e-TDS Return|STI comparison'),
 Report:items('Analyzers|Summary|Audit Trail|Classification changes|Report Writer|Salary Sheet|Salary Summary FY|PF/ESI Reports|PF ECR|TDS|Overtime Report|STI comparison'),
 Tools:items('Search|Event calendar|General mail|Chat|Connected users'),
 Utility:items('Menu settings|Short keys info|Audit Trail|Backup'),
 Registration:items('Licence Info|Product codes'),Help:items("Quick Start|What's New|Short keys info|Remote support"),'Contact Us':[],'Quick Start':[]}
const toolbar=items("New Month|Employee|Leave Tracking|Leave Summary|Salary Editor|Status Reports|Pay Slip|MIS Data|Backup|What's New|Exit")
const extra={'Leave Tracking':items('Daily leave|Monthly leave|Leave Summary|Leave encashment'),'Status Reports':items('Alerts & Notifications|Process salary|Audit Trail|Salary Sheet'),'MIS Data':items('Analyzers|Employee dashboard|Salary Summary FY|Report Writer'),Backup:items('Backup|Last backup')}
const events={dob:'Birthday',marriage:'Marriage anniversary',join:'Work anniversary',probation:'Probation',confirmation:'Confirmation',resignation:'Resignation',retirement:'Retirement',exit:'Leaving'}
function calendar(date){
 return s.employees.flatMap(e=>Object.entries(events).flatMap(([k,v])=>{
 let d=e[k];if(!d)return []
 if(k==='join'&&d.startsWith(month))v='Joining'
 else if(['dob','marriage','join'].includes(k)){if(d.slice(0,4)>=month.slice(0,4))return [];d=month.slice(0,4)+d.slice(4)}
 return d.startsWith(date)?[{...e,date:d,event:v}]:[]
 })).sort((a,b)=>a.date.localeCompare(b.date))
}
function render(){
 let today=calendar(day),b=today.filter(x=>x.event==='Birthday').length,w=today.filter(x=>x.event==='Work anniversary').length
 let alerts=[!m.attendance&&'Attendance pending',!m.payroll&&'Salary not processed',!m.allotted&&'Leave allotment pending',!m.tds&&'TDS not processed'].filter(Boolean)
 const symbols=[" <path d=\"M5 12h14\" /> <path d=\"M12 5v14\" /> "," <path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" /> "," <rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"m9 14 2 2 4-4\" /> "," <path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\" /> <path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\" /> "," <path d=\"M12 3v18\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M3 15h18\" /> "," <path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\" /> <path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\" /> <rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\" /> "," <rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" /> <line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" /> <path d=\"M6 14h2\" /> "," <path d=\"m9 18 6-6-6-6\" /> "," <path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" /> "," <path d=\"M5 12h14\" /> <path d=\"M12 5v14\" /> "," <path d=\"M12 2v10\" /> <path d=\"M18.4 6.6a9 9 0 1 1-12.77.04\" /> "," <rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" /> <line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" /> <path d=\"M6 14h2\" /> "," <circle cx=\"12\" cy=\"8\" r=\"5\" /> <path d=\"M20 21a8 8 0 0 0-16 0\" /> "," <path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M8 13h.01\" /> <path d=\"M12 13h.01\" /> <path d=\"M16 13h.01\" /> <path d=\"M8 17h.01\" /> <path d=\"M12 17h.01\" /> <path d=\"M16 17h.01\" /> "," <path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" /> "," <path d=\"m18 15-6-6-6 6\" /> "," <path d=\"m6 9 6 6 6-6\" /> "," <path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M7 11.207a.5.5 0 0 1 .146-.353l2-2a.5.5 0 0 1 .708 0l3.292 3.292a.5.5 0 0 0 .708 0l4.292-4.292a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z\" /> "," <circle cx=\"12\" cy=\"8\" r=\"5\" /> <path d=\"M20 21a8 8 0 0 0-16 0\" /> "," <path d=\"M12 12h.01\" /> <path d=\"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2\" /> <path d=\"M22 13a18.15 18.15 0 0 1-20 0\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" /> "," <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> "," <path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /> <circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" /> "," <path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /> <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" /> "," <path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /> <path d=\"M20.7 3.3 9.34 14.66\" /> "," <path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\" /> "," <path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" /> "," <circle cx=\"12\" cy=\"16\" r=\"1\" /> <rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\" /> <path d=\"M7 10V7a5 5 0 0 1 10 0v3\" /> "," <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> "," <path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" /> "," <path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\" /> <path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\" /> <rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\" /> "," <rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" /> <line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" /> <path d=\"M6 14h2\" /> "," <path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\" /> <path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\" /> <rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\" /> "," <path d=\"M10 18v-7\" /> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /> <path d=\"M14 18v-7\" /> <path d=\"M18 18v-7\" /> <path d=\"M3 22h18\" /> <path d=\"M6 18v-7\" /> "," <circle cx=\"12\" cy=\"16\" r=\"1\" /> <rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\" /> <path d=\"M7 10V7a5 5 0 0 1 10 0v3\" /> "," <rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" /> "," <path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" /> "," <circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" /> "," <path d=\"M20 6 9 17l-5-5\" /> "," <circle cx=\"12\" cy=\"12\" r=\"10\" /> "," <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" /> "," <path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" /> "," <circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" /> <path d=\"M2 12h20\" /> "]
 const svg=(i,c='currentColor')=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${symbols[i]}</svg>`
 const colors=['#009a82','#6645d1','#009780','#058dc3','#00926c','#7340c5','#008864','#0084ad','#2358b7','#079778','#cc173d']
 const card=(i,go,body)=>`<div class="card" tabindex="0" role="button" data-go="${go}"><div class="tile">${svg(11+i)}</div>${body}</div>`
 const fold=k=>btn('fold:'+k,svg(localStorage[k]==='yes'?16:15),'fold')
 const user=esc(account.username.toUpperCase()),org=esc(company.name)
 const hour=new Date().getHours()
 const memberCount=s.connected||1
 const titles={'Send message':'Saral message','Licence Info':'Licence info','Connected users':'Connected users ('+memberCount+')'}
 const link=(x,i)=>s.hidden.includes(x)?'':btn(x,svg(i,['#0089af','#6040c5','#007da0','#0093ad','#ce8421','#909090','#0088a9','#008ba6','#1554c1','#0089ae','#0087ac','#007ca7'][i-17])+(titles[x]||x))
 const cal=dt(day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
 home.innerHTML=`<div class="title"><img src="mark.png" alt=""><span>Relyon Softech Ltd : Saral PayPack v21.00 [Premium] · ${org}</span><div class="push"></div>${btn('Minimise','−')}${btn('Fullscreen',svg(34))}${btn('Exit',svg(35))}</div>
 <nav>${Object.keys(menus).map(x=>btn(menus[x].length?'menu:'+x:x,x)).join('')}</nav>
 <div class="bar">${toolbar.map((x,i)=>btn(extra[x]&&x!=='Backup'?'menu:'+x:x,svg(i,colors[i])+x+(extra[x]&&x!=='Backup'?svg(16):''))+(x==='Backup'?btn('ESS',svg(26,'#008575')+'ESS'):'')).join('')}</div>
 <div class="desk">
 <div class="intro"><img class="logo" src="brand.png" alt="Saral PayPack Prime"><div class="push"><h1>${svg(36,'#e59800')}Good ${hour<12?'morning':hour<17?'afternoon':'evening'}, ${user}</h1>
 <div class="meta">${btn('Chat',svg(24)+'<b>Chat</b> <span>◆ No one online</span>')}<time>${cal}</time> · RELYON SOFTECH LIMITED · ${btn('Company',org)}</div></div></div>
 <div class="cards">
 ${card(0,'New Month',`Pay month &nbsp;·&nbsp; FY ${fy}-${(fy+1)%100}<strong>${short(month)}</strong><small>${svg(m.attendance?37:38)} Attendance &nbsp;&nbsp; ${svg(m.payroll?37:38)} Payroll ${m.locked?svg(33):''}</small>`)}
 ${card(1,'Employee',`Employees<strong>${rows.length}</strong><small>${active.filter(e=>e.join.startsWith(month)).length} joined &nbsp;·&nbsp; ${active.filter(e=>e.exit?.startsWith(month)).length} left in ${short(month).split(' ')[0]}</small>`)}
 ${card(2,'Event calendar',`Events today<strong>${b} Birthday${b===1?'':'s'}</strong><small>${w} work ${w===1?'anniversary':'anniversaries'} ${btn('Event calendar','Event calendar '+svg(7),'link')}</small>`)}
 ${card(3,'Alerts & Notifications',`<h3>Alerts & Notifications <span>${alerts.length}</span></h3><div class="alerts">${btn('Chat',svg(24)+'Chat - no new messages')}${alerts.map(a=>btn('Alerts & Notifications',svg(a.startsWith('Leave')?13:39,'#b67800')+a)).join('')}</div>`)}
 </div>
 <div class="panels"><section class="panel"><div class="heading"><h2>Explore</h2><div class="push"></div>${fold('explore')}</div>
 <div class="columns" ${localStorage.explore==='yes'?'hidden':''}>${groups.map((g,i)=>`<div><h3>${['Employees','Messages','System'][i]}</h3>${g.map((x,j)=>link(x,[17,22,25][i]+j)).join('')}</div>`).join('')}</div></section>
 <section class="panel"><div class="heading"><h2>Quick access</h2><div class="push"></div>${btn('Short keys info',undefined,'link')}${btn('Menu settings',undefined,'link')}${fold('quick')}</div>
 <div class="quick" ${localStorage.quick==='yes'?'hidden':''}>${[0,3].map(start=>'<div>'+quick.slice(start,start+3).map((x,j)=>s.hidden.includes(x)?'':btn(x,svg(29+start+j,'#007aa3')+x+'<kbd>'+keys[start+j]+'</kbd>')).join('')+'</div>').join('')}</div></section></div>
 <footer>${['Video tutorials','Contact us',"What's new",'Remote support'].map(x=>btn(x)).join('')}<a class="hrm" href="https://saral.pro/hr-software/">${svg(20)}<b>Saral HRM</b> <i>· &nbsp;AI-powered HR solutions</i></a><div class="push">Developed by Relyon Softech Ltd., Bangalore</div>${btn('Licence Info',svg(40)+'Demo licence · 9 Jan 2027','licence')}</footer></div>
 <div class="status">${btn('Company',svg(32)+'<b>'+org+'</b>')}${btn('New Month',short(month).replace(' ','/'))}${btn('Quick Info','Quick Info','info')}${btn('Connected users','MU (Client)-'+user)}${btn('Audit Trail',svg(41)+'Server Name : '+'Browser demo'+' ('+org+')') }</div>`
}


const labels={earnedPF:'Earned PF earnings',theoryPF:'Theoretical PF earnings',id:'Ref. No.',name:'Employee',dept:'Department',basic:'Basic',rate:'Monthly rate',dob:'Birth date',join:'Joining',exit:'Leaving',employeePF:'PF enabled',higher:'Higher pension',esi:'ESI',office:'PF office',cutoff:'PF cutoff',previous:'Previous employer salary',pt:'Professional tax',ot:'Overtime ₹',otesi:'OTESI',leave:'Paid leave',unpaid:'Unpaid days',leaveDate:'Leave starts',group:'Group insurance',other:'Other earnings',settlement:'Full & final',exgratia:'Ex-gratia',pension:'Additional pension',net:'Net pay',paid:'Pay days',hra:'HRA',uan:'UAN',pf:'PF',tds:'TDS',sss:'SSS'}
const label=k=>labels[k]||k[0].toUpperCase()+k.slice(1)
const payFields='rate ot bonus exgratia other incentive arrears reimbursement gratuity settlement encashment loan advance insurance group sss pt tds units earnedPF theoryPF remarks'.split(' ')
const empFields='name dept role basic join dob email bank uan office cutoff previous employeePF higher esi marriage probation confirmation resignation retirement exit'.split(' ')
const attendance=['leaveDate','leave','unpaid']
const defaults=['id','name','dept','basic','gross','deductions','net']
const reports={'PF/ESI Reports':'uan office basic pf pension esi otesi','PF ECR':'uan office basic pf pension','Bank Statement':'bank net','Overtime Report':'ot otesi','STI comparison':'previous gross','Leave Summary':'leaveDate leave unpaid paid','Attendance register':'days leave unpaid paid','Daily leave':'leaveDate leave unpaid','Monthly leave':'leave unpaid paid','TDS':'gross previous pt tds','Salary Editor':'rate paid gross deductions net','Employee':'dept role join basic','Salary structure':'dept rate basic hra allowance','Attrition':'dept join exit','Classification info':'dept role join','Cost centre':'dept gross net','Monthly Salary Rate':'rate basic','Leave encashment':'leave encashment','Bonus':'bonus exgratia','Other earnings':'other'}
for(let k of payFields)reports[label(k)]??=k
const modules={'Employee Master':'count','Classification changes':'changes','Assign heads to salary structure':'allowance','Leave Tracking – Daily':'leave','Leave Tracking – Monthly':'leave','Leave Summary – Overview':'paid','Leave Summary – Analyzer':'unpaid','Leave Encashment':'encashment','Advanced Leave Reports':'leave','Monthly Salary Rate':'rate','Salary Editor':'net','Arrear Summary':'arrears','Report Writer':'gross','PF ECR':'pf','e-TDS Return':'tds','Bonus / Ex-gratia':'benefits','Gratuity':'gratuity','Additional earnings':'other','Full and final settlement':'settlement','Advance':'advance','Loan':'loan','Insurance':'insurance','Group insurance':'group','Periodic incentive':'incentive','SSS':'sss','Employee Summary':'count','Reimbursement':'reimbursement','IT Summary':'tds','TDS to Salary':'tds','e-TDS Deduction':'tds','Unit Rate (SecuFam)':'units','Salary Dashboard (SecuFam)':'net'}
for(let n of ['Advance','Loan','Insurance','Group insurance','Periodic incentive','SSS'])modules['SI Report – '+n]=modules[n]
const sum=(a,k)=>a.reduce((t,e)=>t+(Number(e[k])||0),0)
const metrics=obj=>'<div class="metrics">'+Object.entries(obj).map(([k,v])=>`<div>${esc(k)}<strong>${esc(v)}</strong></div>`).join('')+'</div>'
function table(a,ks,go){
 exportRows=a;exportKeys=ks
 return `<div class="scroll"><table><thead><tr>${ks.map(k=>'<th>'+esc(label(k))+'</th>').join('')}</tr></thead><tbody>${a.map(e=>`<tr ${go?'tabindex="0" data-go="'+esc(go+e.id)+'"':''}>${ks.map(k=>'<td>'+esc(typeof e[k]==='number'?money(e[k]):e[k]??(payFields.includes(k)||attendance.slice(1).includes(k)?0:'—'))+'</td>').join('')}</tr>`).join('')}</tbody></table>${a.length?'':'<p> &nbsp; No matching records</p>'}</div>`
}
const exportsBar=()=>actions(btn('CSV','Export CSV'),btn('Excel'),btn('Print','Print / PDF'))
function download(filename,data,type='application/json'){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type}));link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
function show(title,html){
 menu.hidden=true
 dlg.innerHTML=`<header>${historyStack.length?btn('back','‹'):''}<h2>${esc(title)}</h2><div class="push"></div><small style="color:white">${short(month)} · Browser demo</small>${btn('close','×')}</header><article>${html}</article>`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function field(k,e){
 let type=['join','dob','leaveDate',...Object.keys(events)].includes(k)?'date':['name','role','bank','dept','uan','remarks'].includes(k)?'text':k==='email'?'email':['employeePF','higher','esi'].includes(k)?'checkbox':'number'
 return `<label>${label(k)}${k==='office'?'<select name="office">'+opts(['BG/YNK','GN/CNT'],e.office)+'</select>':`<input name="${k}" type="${type}" ${['name','dept','join','basic'].includes(k)?'required':''} ${type==='number'?'min="0" step="0.01"':''} ${type==='checkbox'?(e[k]?'checked':''):'value="'+esc(e[k])+'"'}>`}</label>`
}
const form=(id,fields,e,title='Save')=>`<form id="${id}"><div class="grid">${fields.map(k=>field(k,e)).join('')}</div><div class="actions"><button class="primary">${title}</button></div></form>`
function picker(e){return `<select id="pick" aria-label="Select employee">${rows.map(a=>`<option value="${a.id}" ${a.id===e?.id?'selected':''}>${a.id} · ${esc(a.name)}</option>`).join('')}</select>`}
const dates=()=>Object.keys(s.months).sort()

function report(n){
 let staff=n==='Employee'||n==='Attrition'||n==='Export employees'
 let a=staff?s.employees:rows,ks=n==='Export employees'?['id',...empFields]:reports[n]?['id','name',...reports[n].split(' ')]:defaults
 if(n==='Attrition')a=a.filter(e=>e.exit)
 if(n==='Daily leave')a=a.filter(e=>e.leave||e.unpaid)
 if(n==='Report Writer')ks=JSON.parse(localStorage.fields||'null')||defaults
 let go=staff?'profile:':/leave|attendance/i.test(n)?'att:':'salary:'
 let analyzer=Object.keys(modules).find(x=>x.toLowerCase()===n.toLowerCase()||modules[x]===ks.at(-1))||(staff?'Employee Master':/leave|attendance/i.test(n)?'Advanced Leave Reports':'Salary Editor')
 show(n,actions(staff?btn('edit:','+ Add employee','primary'):btn('Process salary'),btn('analyze:'+analyzer,'Analyzer'),...(staff?[btn('Employee dashboard'),btn('Employee updates'),btn('Import employees')]:[btn('Pay Slip'),btn('Lock Month')]),btn('CSV','Export CSV'),btn('Excel'),btn('Print','Print / PDF'))+
 (n==='Report Writer'?`<details class="noprint"><summary>Choose columns</summary><div class="grid">${[...new Set([...defaults,...empFields,...attendance,...payFields,'hra','allowance','pf','pension','otesi','paid'])].map(k=>`<span><input type="checkbox" data-field="${k}" ${ks.includes(k)?'checked':''}>${label(k)}</span>`).join('')}</div></details>`:'')+
 (n==='PF ECR'?'<p>BG/YNK · Yelahanka &nbsp; GN/CNT · Gurgaon Central</p>':'')+
 `<div class="actions"><input id="query" placeholder="Search employee or ID" value="${esc(filters.q)}"><select id="dept">${opts(['All departments',...new Set(a.map(x=>x.dept))],filters.dept)}</select><small id="count"></small></div><div id="result"></div>`)
 function update(){
 filters.q=$('#query').value;filters.dept=$('#dept').value
 let data=a.filter(e=>(filters.dept==='All departments'||e.dept===filters.dept)&&(e.id+' '+e.name).toLowerCase().includes(filters.q.toLowerCase()))
 $('#count').textContent=data.length+' records · select a row to open'
 $('#result').innerHTML=table(data,ks,go)
 }
 $('#query').oninput=$('#dept').onchange=update
 dlg.querySelectorAll('[data-field]').forEach(el=>el.onchange=()=>{ks=[...dlg.querySelectorAll('[data-field]:checked')].map(x=>x.dataset.field);if(!ks.length){el.checked=true;ks=[el.dataset.field]}localStorage.fields=JSON.stringify(ks);update()})
 update()
}
function analyze(n){
 let key=modules[n]||'count'
 show('Analyzer',`<div class="actions"><select id="mod">${opts(Object.keys(modules),n)}</select><label>Pivot by <select id="pivot">${opts(['Department','PF office','Role','Employee'])}</select></label><label>Compare <select id="compare">${opts(['None',...dates().filter(x=>x!==month)])}</select></label>${btn('CSV','Export CSV'),btn('Excel')}${btn('Print')}</div><div id="analysis"></div>`)
 function update(){
 let group=['dept','office','role','name'][$('#pivot').selectedIndex],prev=$('#compare').value,pm=s.months[prev]
 let map=new Map()
 const add=(a,k)=>a.forEach(e=>{
 let g=e[group]||'Unassigned',r=map.get(g)||{group:g,employees:0,current:0,comparison:0}
 if(k==='current')r.employees++
 r[k]+=key==='count'?1:key==='changes'?Math.max(0,e.history.length-1):key==='benefits'?(e.bonus||0)+(e.exgratia||0):Number(e[key])||0
 map.set(g,r)})
 add(rows,'current')
 if(pm)add((pm.snapshot||s.employees).filter(e=>e.join.slice(0,7)<=prev&&(!e.exit||e.exit.slice(0,7)>=prev)).map(e=>compute(e,prev,pm)),'comparison')
 let a=[...map.values()].sort((a,b)=>b.current-a.current),total=sum(a,'current')
 $('#analysis').innerHTML=metrics({Employees:rows.length,[label(key)]:money(total),Average:money(total/(rows.length||1)),...(pm?{Difference:money(total-sum(a,'comparison'))}:{})})+
 '<p>Choose a bar to see employees · '+esc(label(key))+'</p><div class="chart">'+a.slice(0,12).map((r,i)=>btn('drill:'+i,`<span>${esc(r.group)}</span><i style="width:${Math.max(1,100*r.current/(a[0].current||1))}%"></i>${money(r.current)}`)).join('')+'</div><div id="pivotTable">'+table(a,['group','employees','current',...(pm?['comparison']:[])])+'</div>'
 dlg.querySelectorAll('.chart button').forEach((el,i)=>el.onclick=ev=>{ev.stopPropagation();$('#pivotTable').innerHTML='<h3>'+esc(a[i].group)+'</h3>'+table(rows.filter(e=>(e[group]||'Unassigned')===a[i].group),['id','name',...({count:['dept'],changes:['dept','role'],benefits:['bonus','exgratia']}[key]||[key])],'profile:')})
 }
 $('#mod').onchange=()=>openPage('analyze:'+$('#mod').value,true)
 $('#pivot').onchange=$('#compare').onchange=update;update()
}


const languages={
English:'Pay slip|Employee|Pay month|Basic salary|House rent allowance|Other allowances|Additional earnings|Gross salary|Deductions|Reimbursement|Net pay|Days paid',
Hindi:'वेतन पर्ची|कर्मचारी|वेतन माह|मूल वेतन|मकान किराया भत्ता|अन्य भत्ते|अतिरिक्त आय|सकल वेतन|कटौतियाँ|प्रतिपूर्ति|शुद्ध वेतन|भुगतान दिवस',
Kannada:'ವೇತನ ಚೀಟಿ|ಉದ್ಯೋಗಿ|ವೇತನ ತಿಂಗಳು|ಮೂಲ ವೇತನ|ಮನೆ ಬಾಡಿಗೆ ಭತ್ಯೆ|ಇತರ ಭತ್ಯೆಗಳು|ಹೆಚ್ಚುವರಿ ಆದಾಯ|ಒಟ್ಟು ವೇತನ|ಕಡಿತಗಳು|ಮರುಪಾವತಿ|ನಿವ್ವಳ ವೇತನ|ಪಾವತಿ ದಿನಗಳು',
Telugu:'వేతన పత్రం|ఉద్యోగి|వేతన నెల|మూల వేతనం|ఇంటి అద్దె భత్యం|ఇతర భత్యాలు|అదనపు ఆదాయం|స్థూల వేతనం|కోతలు|తిరిగి చెల్లింపు|నికర వేతనం|చెల్లింపు రోజులు',
Tamil:'சம்பளச் சீட்டு|ஊழியர்|சம்பள மாதம்|அடிப்படை சம்பளம்|வீட்டு வாடகைப் படி|இதர படிகள்|கூடுதல் வருமானம்|மொத்த சம்பளம்|பிடித்தங்கள்|திருப்பிச் செலுத்தல்|நிகர சம்பளம்|சம்பள நாட்கள்',
Gujarati:'પગાર પત્રક|કર્મચારી|પગાર મહિનો|મૂળ પગાર|ઘરભાડું ભથ્થું|અન્ય ભથ્થાં|વધારાની આવક|કુલ પગાર|કપાત|ભરપાઈ|ચોખ્ખો પગાર|ચૂકવણીના દિવસો',
Punjabi:'ਤਨਖਾਹ ਪਰਚੀ|ਕਰਮਚਾਰੀ|ਤਨਖਾਹ ਮਹੀਨਾ|ਮੁੱਢਲੀ ਤਨਖਾਹ|ਮਕਾਨ ਕਿਰਾਇਆ ਭੱਤਾ|ਹੋਰ ਭੱਤੇ|ਵਾਧੂ ਆਮਦਨ|ਕੁੱਲ ਤਨਖਾਹ|ਕਟੌਤੀਆਂ|ਭਰਪਾਈ|ਸ਼ੁੱਧ ਤਨਖਾਹ|ਭੁਗਤਾਨ ਦੇ ਦਿਨ',
Malayalam:'ശമ്പള സ്ലിപ്പ്|ജീവനക്കാരൻ|ശമ്പള മാസം|അടിസ്ഥാന ശമ്പളം|വീട്ടുവാടക അലവൻസ്|മറ്റ് അലവൻസുകൾ|അധിക വരുമാനം|മൊത്തം ശമ്പളം|കിഴിവുകൾ|തിരിച്ചടവ്|അറ്റ ശമ്പളം|ശമ്പള ദിവസങ്ങൾ',
Odia:'ଦରମା ପତ୍ର|କର୍ମଚାରୀ|ଦରମା ମାସ|ମୂଳ ଦରମା|ଘରଭଡ଼ା ଭତ୍ତା|ଅନ୍ୟାନ୍ୟ ଭତ୍ତା|ଅତିରିକ୍ତ ଆୟ|ମୋଟ ଦରମା|କଟୋତି|ପ୍ରତିପୂରଣ|ନିଟ୍ ଦରମା|ଦେୟ ଦିନ',
Bengali:'বেতন স্লিপ|কর্মচারী|বেতনের মাস|মূল বেতন|বাড়ি ভাড়া ভাতা|অন্যান্য ভাতা|অতিরিক্ত আয়|মোট বেতন|কর্তন|প্রতিপূরণ|নিট বেতন|বেতনের দিন'}
// Phonetic input for user-editable captions. Indic consonants share block offsets.
const scripts={Hindi:0x900,Bengali:0x980,Punjabi:0xa00,Gujarati:0xa80,Odia:0xb00,Tamil:0xb80,Telugu:0xc00,Kannada:0xc80,Malayalam:0xd00}
function phonetic(text,lang){
 const base=scripts[lang]
 if(!base)return text
 const vowels={aa:[6,62],ee:[8,64],ii:[8,64],oo:[10,66],uu:[10,66],ai:[16,72],au:[20,76],a:[5,0],i:[7,63],u:[9,65],e:[15,71],o:[19,75]}
 const consonants={kh:22,gh:24,ch:26,jh:29,Th:32,Dh:34,th:37,dh:39,ph:43,bh:45,sh:54,Sh:55,k:21,g:23,j:28,T:31,D:33,N:35,t:36,d:38,n:40,p:42,b:44,m:46,y:47,r:48,l:50,v:53,w:53,s:56,h:57,L:51}
 const special={Tamil:{22:21,23:21,24:21,29:28,32:31,33:31,34:31,37:36,38:36,39:36,43:42,44:42,45:42},Bengali:{53:44,51:50},Punjabi:{55:54}}
 const char=k=>String.fromCodePoint(base+(special[lang]?.[k]||k))
 let str='',pending=false
 for(let i=0;i<text.length;){
 let token=text.slice(i,i+2)
 if(!(token in vowels||token in consonants))token=text[i]
 i+=token.length
 if(token in vowels){let v=vowels[token][pending?1:0];if(v)str+=char(v);pending=false}
 else if(token in consonants){if(pending)str+=char(77);str+=char(consonants[token]);pending=true}
 else{str+=token==='M'?char(2):token;pending=false}
 }
 return str
}

function slip(e){
 show('Pay Slip',actions(picker(e),`<select id="lang">${opts(Object.keys(languages),localStorage.lang)}</select><select id="second">${opts(['None',...Object.keys(languages)],localStorage.second)}</select>`,btn('fill','Auto Fill'),btn('Print','Print / PDF'))+'<p class="noprint">Select a caption to edit, or use phonetic input below.</p><div class="actions"><select id="script"></select><input id="roman" placeholder="Type e.g. namaste"><input id="native" aria-label="Regional text"><button type="button" id="insert">Replace selected caption</button></div><div class="slip"></div>')
 let selected
 $('.slip').onclick=ev=>{if(ev.target.isContentEditable)selected=ev.target}
 const convert=()=>$('#native').value=phonetic($('#roman').value,$('#script').value)
 $('#roman').oninput=$('#script').onchange=convert
 $('#insert').onclick=()=>{if(!selected?.isConnected)return notify('Select a payslip caption first');if($('#native').value)selected.textContent=$('#native').value}
 function fill(){
 $('#script').innerHTML=opts(Object.keys(scripts),$('#lang').value==='English'?$('#second').value:$('#lang').value)
 convert()
 let a=localStorage.lang=$('#lang').value,b=localStorage.second=$('#second').value
 let caps=items(languages[a]).map((c,i)=>`<span contenteditable="true">${c}${languages[b]&&a!==b?' / '+items(languages[b])[i]:''}</span>`)
 $('.slip').innerHTML=`<h2>${esc(company.name)} · ${caps[0]}</h2><p>${caps[1]} &nbsp; ${esc(e.name)} · ${e.id} &nbsp; | &nbsp; ${caps[2]} &nbsp; ${short(month)}</p><p>${caps[11]} &nbsp; ${e.paid} / ${e.days}</p><table>${['basic','hra','allowance','extra','gross','deductions','reimbursement','net'].map((k,i)=>`<tr><td>${caps[i+3]}${k==='deductions'?' (PF '+e.pf+', ESI '+e.esi+', TDS '+(e.tds||0)+')':''}</td><td>₹ ${money(e[k])}</td></tr>`).join('')}</table><p>${esc(e.remarks)}</p><small>Sample payroll · ${m.locked?'Locked':'Draft'}</small>`
 }
 $('#lang').onchange=$('#second').onchange=fill
 $('[data-go="fill"]').onclick=ev=>{ev.stopPropagation();fill()};fill()
}
function openPage(route,replace=false){
 if(route.toLowerCase()==="what's new"){
  window.open('release-notes-v21.pdf','_blank','noopener,noreferrer')
  return
 }
 let [n,id]=route.split(':')
 if(dlg.open&&!replace)historyStack.push(screen)
 if(!dlg.open)historyStack=[]
 if(!replace&&route!==screen)filters={}
 screen=route
 let e=rows.find(r=>r.id===(id||chosen))||rows[0],emp=s.employees.find(r=>r.id===(id||chosen))||active[0]
 if(id&&/^\d+$/.test(id))chosen=id
 const recent=JSON.parse(localStorage.recent||'["Salary Editor","Pay Slip","Leave Summary"]')
 if(!id&&!['Quick Start','Exit','Minimise','back','Search'].includes(n))localStorage.recent=JSON.stringify([...new Set([n,...recent])].slice(0,5))
 if(['salary','att','Computation Details','Pay Slip'].includes(n)&&(!e||id&&e.id!==id))return show(n,'Employee unavailable in this month.'+actions(btn('New Month')))
 switch(n){
 case 'edit':return show(id?'Edit employee':'Add employee',form('employee',empFields,id?emp:{join:month+'-01',employeePF:true,cutoff:15000}))
 case 'Employee 360°':case 'Employee profile':case 'profile':
 if(!emp)return report('Employee')
 return show('Employee 360° · '+emp.name,actions(btn('edit:'+emp.id,'Edit employee','primary'),btn('salary:'+emp.id,'Salary Editor'),btn('att:'+emp.id,'Leave Tracking'),btn('Employee'),btn('Print'))+
 metrics({Department:emp.dept,'Monthly basic':'₹ '+money(emp.basic),Joined:emp.join,'PF office':emp.office})+
 `<p>${esc(emp.role)} · ${esc(emp.email)} · UAN ${esc(emp.uan||'—')} · Bank ${esc(emp.bank)}</p><p>PF ${emp.employeePF?'enabled':'disabled'} · ESI ${emp.esi?'enabled':'disabled'} · Higher pension ${emp.higher?'enabled':'disabled'}</p><h3>Classification history</h3>`+table(emp.history.length?emp.history:[emp],['dept','role','basic','stamp'])+
 '<h3>Salary, leave and reimbursements</h3>'+table(dates().filter(d=>d>=emp.join.slice(0,7)&&(!emp.exit||d<=emp.exit.slice(0,7))).map(d=>({month:d,...compute(s.months[d].snapshot?.find(x=>x.id===emp.id)||emp,d,s.months[d])})),['month','leave','unpaid','gross','pf','esi','tds','reimbursement','net']))
 case 'att':case 'salary':case 'Computation Details':{
 chosen=e.id
 let att=n==='att'
 return show(att?'Leave & attendance':'Computation Details',actions(picker(e),btn('profile:'+e.id,'Employee 360°'),btn('Pay Slip'),btn('analyze:'+(att?'Leave Tracking – Daily':'Salary Editor'),'Analyzer'))+
 metrics({'Pay days':e.paid,'Gross ₹':money(e.gross),'Deductions ₹':money(e.deductions),'Net ₹':money(e.net)})+
 `<p class="note">Basic ₹${money(e.basic)} · HRA ₹${money(e.hra)} · Allowance ₹${money(e.allowance)} · PF ₹${money(e.pf)} · ESI ₹${money(e.esi)} · Additional pension ₹${money(e.pension)}</p>`+
 (m.locked||att&&m.attLocked?'<p>Locked for editing</p>'+actions(btn('Lock Month')):form('row',att?attendance:payFields,{...m.rows[e.id],rate:e.rate},'Save and recalculate')))
 }
 case 'Pay Slip':chosen=e.id;return slip(e)
 case 'Lock Month':case 'New Month':case 'Process salary':case 'Alerts & Notifications':
 return show(n,`<form id="period" class="actions"><input type="month" required name="month" min="2000-01" max="2099-12" value="${month}"><button class="primary">Open / create month</button></form>`+
 metrics({'Active employees':rows.length,'Net pay ₹':money(sum(rows,'net')),Attendance:m.attLocked?'Locked':'Open',Payroll:m.locked?'Locked':'Open'})+
 actions(btn('toggle:locked',m.locked?'Unlock month':'Lock month','primary'),btn('toggle:attLocked',m.attLocked?'Unlock attendance':'Lock attendance'),btn('Salary Sheet'),btn('Chat'))+
 '<h3>Processing checklist</h3><p>Review amounts before marking a step complete. TDS is entered manually in Salary Editor.</p>'+
 ['attendance','allotted','payroll','tds'].map((k,i)=>actions(btn(['Attendance register','Leave Summary','Salary Editor','TDS'][i]),btn('toggle:'+k,(m[k]?'✓ Completed · Reopen ':'Mark complete · ')+['attendance','leave allotment','salary calculation','TDS review'][i]))).join(''))
 case 'Event calendar':case 'Employee updates':{
 const all=calendar(month)
 show(n,actions(`<select id="event">${opts(['All events','Today',...Object.values(events),'Joining'],n==='Event calendar'?'Today':'All events')}</select>`,btn('Holidays'),btn('Daily leave'),btn('CSV','Export CSV'),btn('Excel'))+'<p>Select a row to compose a wish.</p><div id="events"></div>')
 const update=()=>{let v=$('#event').value;$('#events').innerHTML=table(all.filter(r=>v==='All events'||(v==='Today'?r.date===day:r.event===v)),['date','event','id','name','dept'],'wish:')}
 $('#event').onchange=update;return update()
 }
 case 'Holidays':return show(n,`<form id="holiday" class="actions"><input type="date" name="day" required value="${day}"><button>Add / remove holiday</button></form>`+table(s.holidays.sort().map(date=>({date})),['date']))
 case 'Classification changes':return show(n,exportsBar()+table(s.employees.flatMap(e=>e.history.map(h=>({...h,name:e.name}))),['month','name','dept','role','basic','stamp']))
 case 'Summary':case 'HR Analytics':case 'Employee dashboard':return analyze('Employee Master')
 case 'Analyzers':case 'analyze':return analyze(id||'Salary Editor')
 case 'Salary Summary FY':return show(n,exportsBar()+table(dates().filter(d=>d>=fy+'-04'&&d<=(fy+1)+'-03').map(d=>{
 let a=(s.months[d].snapshot||s.employees).filter(e=>e.join.slice(0,7)<=d&&(!e.exit||e.exit.slice(0,7)>=d)).map(e=>compute(e,d,s.months[d]))
 return {month:d,count:a.length,gross:sum(a,'gross'),deductions:sum(a,'deductions'),net:sum(a,'net')}
 }),['month','count','gross','deductions','net']))
 case 'Audit Trail':return show(n,exportsBar()+table(s.audit,['stamp','action']))
 case 'wish':case 'General mail':case 'Chat':case 'Send message':{
 let mail=n==='wish'||n==='General mail'
 return show(mail?'General mail':n,`<p class="note">Local mailbox · ADMIN only. ${mail?'Open a draft in your email app for external delivery.':'Attachments are saved locally (up to 1 MB).'}</p><form id="message"><div class="actions"><input name="to" required value="${id?esc(emp.email):mail?'':'ADMIN'}" placeholder="Recipient">${mail?'':'<input type="file" name="upload">'}</div><textarea rows="3" required maxlength="4000" name="body" placeholder="Write a message">${id?'Best wishes, '+esc(emp.name)+'!':''}</textarea><div class="actions"><button class="primary">${mail?'Save draft':'Send locally'}</button>${mail?btn('mailto','Open email app'):''}</div></form>`+
 s.messages.filter(x=>x.channel===(mail?'General mail':n)).map((x,i)=>`<p class="note"><small>To ${esc(x.to)} · ${esc(x.time)}</small><br>${esc(x.body)} ${x.file?btn('download:'+s.messages.indexOf(x),esc(x.filename),'link'):''}</p>`).join(''))
 }

 case 'Menu settings':return show(n,'<p>Select shortcuts to display on the home screen.</p><form id="settings"><div class="grid">'+[...quick,...groups.flat()].map(x=>`<span><label><input type="checkbox" name="${x}" ${s.hidden.includes(x)?'':'checked'}> ${x}</label></span>`).join('')+'</div><div class="actions"><button>Save settings</button></div></form>')
 case 'Quick Info':return show('Quick Info',metrics({'Employees':rows.length,'Joined':active.filter(e=>e.join.startsWith(month)).length,'On leave':rows.filter(e=>e.leave||e.unpaid).length,'Net pay ₹':money(sum(rows,'net'))})+actions(btn('Employee updates'),btn('Leave Summary'),btn('Event calendar'),btn('Salary Sheet'),btn('Audit Trail')))
 case 'Short keys info':return show(n,actions(...quick.map((x,i)=>btn(x,keys[i]+' · '+x)))+'<p>Ctrl + K &nbsp; Search &nbsp; · &nbsp; Esc &nbsp; Close window</p>')
 case 'Quick Start':return show(n,'<h3>Continue where you left off</h3>'+actions(...recent.map(x=>btn(x)))+'<h3>Run your first sample payroll</h3><p>Choose a month, review employee rates, record attendance and adjust earnings and deductions. Review the salary sheet before locking the month.</p>'+actions(...['New Month','Employee','Attendance register','Salary Editor','Salary Sheet','Lock Month','Pay Slip'].map(x=>btn(x)))+'<p>Select Video tutorials in the footer to open the YouTube playlist.</p>')
 case 'Search':{
 let names=[...new Set([...Object.values(menus).flat(),...groups.flat(),...toolbar])]
 show(n,'<input id="search" autofocus placeholder="Menu or employee"><div id="matches"></div>')
 function search(){let q=$('#search').value.toLowerCase();$('#matches').innerHTML=actions(...names.filter(x=>x.toLowerCase().includes(q)).map(x=>btn(x)))+table(s.employees.filter(x=>(x.name+x.id).toLowerCase().includes(q)).slice(0,30),['id','name','dept'],'profile:')}
 $('#search').oninput=search;return search()
 }
 case 'Import employees':return show(n,'<p>Append employees from a JSON array. Each entry needs name, dept, basic and join (YYYY-MM-DD). Review a backup first.</p><form id="import" class="actions"><input type="file" name="file" accept=".json" required><button>Import JSON</button></form>'+actions(btn('Backup'),btn('template','Sample JSON')))
 case 'Company':return show('Company · Browser demo',actions(...orgList.map(c=>btn('switch:'+c.id,esc(c.name))),btn('New Company','+ New Company','primary'))+'<p>Saved only in this browser. Use fictional data.</p>')
 case 'New Company':return show('New Company · Browser demo','<form id="newLocal" class="actions"><input name="name" required minlength="2" maxlength="65" placeholder="Company name"><input name="month" type="month" required value="'+month+'"><button>Create company</button></form><p>Saved only in this browser.</p>')
 case 'Licence Info':case 'Connected users':case 'Remote support':return show(n,'<h3>' +esc(company.name)+'</h3><p>Premium v21.00 · FY '+fy+' · '+(fy===2027?'8530':fy===2026?'8310':'Demo')+'</p><p>ADMIN · 1 local session · IndexedDB</p><p class="note">Demonstration company. Licence details are illustrative. Vendor registration, remote support and live chat services are disconnected.</p>'+actions(btn('Product codes'),btn('Chat'),btn('General mail')))
 case 'Product codes':return show(n,table(items('Premium|Professional|Standard|Special (CA)|Corporate|SecuFam Premium|SecuFam Standard|SecuFam Corporate|Saral e-PFESI|Saral ESS').map((name,i)=>({category:name,'FY 2026–27':[8310,8320,8330,8370,8390,8400,8420,8450,8490,8520][i]+'','FY 2027–28':[8530,8540,8550,8560,8570,8580,8590,8600,8650,8660][i]+''})),['category','FY 2026–27','FY 2027–28']))

 case 'Last backup':return show(n,'<p>Last backup requested · '+esc(s.backup||'Never')+'</p>'+actions(btn('Backup','Download JSON backup')))
 case 'Exit':case 'Minimise':return show(company.name,'<p>Local changes are saved. Close this browser tab to leave the workspace.</p>'+actions(btn('close','Resume')))
 case 'Leave Tracking':return report('Attendance register')
 default:return report(n)
 }
}
async function act(el){
 let route=el.dataset.go,[n,id]=route.split(':')
 menu.hidden=true
 switch(n){
 case 'switch':sessionStorage.activeOrg=id;return location.reload()
 case 'Exit':sessionStorage.removeItem('payDemo');return location.reload()
 case 'Contact Us':case 'Contact us':return location.assign('https://relyonsoft.com/contact/')
 case 'Video tutorials':return location.assign('https://www.youtube.com/playlist?list=PLcgc8ZE0g6ObVXyqNwCX9G9a9EeIdBL9R')
 case 'ESS':return location.assign('https://www.relyonite.com/')
 case 'menu':{
 let r=el.getBoundingClientRect()
 menu.innerHTML=(menus[id]||extra[id]).map(x=>btn(x,x.replace('analyze:',''))).join('');menu.hidden=false
 menu.style.maxHeight=Math.max(92,innerHeight-r.bottom-8)+'px';menu.style.top=Math.max(0,Math.min(r.bottom,innerHeight-menu.offsetHeight-4))+'px';menu.style.left=Math.max(0,Math.min(innerWidth-menu.offsetWidth-8,r.left))+'px';break}
 case 'fold':localStorage[id]=localStorage[id]==='yes'?'no':'yes';render();break
 case 'Fullscreen':return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 case 'close':return dlg.close()
 case 'back':return openPage(historyStack.pop(),true)
 case 'Print':return window.print()
 case 'Excel':return download('PayPack-'+month+'.xlsx',excel(exportRows,exportKeys));case 'CSV':{
 let cell=v=>{let x=String(v??'');return '"'+(/^\s*[=+@-]/.test(x)?"'":'')+x.replaceAll('"','""')+'"'}
 return download('PayPack-'+month+'.csv','\ufeff'+[exportKeys.map(label),...exportRows.map(e=>exportKeys.map(k=>e[k]))].map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv;charset=utf-8')}
 case 'toggle':await api(id);return openPage(screen,true)
 case 'Backup':await api('backup');download(company.name+'-'+month+'.json',JSON.stringify(s));return openPage('Last backup',true)
 case 'template':return download('sample.json',JSON.stringify([{name:'Sample Employee',dept:'HR',basic:30000,join:month+'-01',employeePF:true}]))
 case 'mailto':{let f=$('#message');location.href='mailto:'+encodeURIComponent(f.to.value)+'?body='+encodeURIComponent(f.body.value);break}
 case 'download':{let a=s.messages[id];download(a.filename,await (await fetch(a.file)).blob(),'application/octet-stream');break}
 default:openPage(route)
 }
}
async function submit(f){
 let fd=new FormData(f),obj=Object.fromEntries(fd),[n,id]=screen.split(':')
 for(let checkbox of f.querySelectorAll('[type=checkbox]'))obj[checkbox.name]=checkbox.checked
 let next=screen
 switch(f.id){
 case 'newLocal':{let id=crypto.randomUUID();orgList.push({id,name:obj.name.trim(),month:obj.month});localStorage.orgList=JSON.stringify(orgList);sessionStorage.activeOrg=id;return location.reload()}
 case 'employee':await api('employee',id,obj);next='profile:'+(id||s.employees.at(-1).id);break
 case 'period':await api('month',null,obj.month);break
 case 'holiday':await api('holiday',null,obj.day);break
 case 'settings':await api('settings',null,[...quick,...groups.flat()].filter(k=>!obj[k]));break
 case 'row':await api('row',chosen,obj);break
 case 'import':await api('import',null,JSON.parse(await obj.file.text()));next='Employee';break
 case 'message':{
 let data={to:obj.to,body:obj.body,channel:n==='wish'?'General mail':n}
 if(obj.upload?.size){if(obj.upload.size>1000000)throw Error('Maximum size is 1 MB')
 data.filename=obj.upload.name;data.file=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(obj.upload)})}
 await api('message',null,data);next=data.channel;break}
 }
 openPage(next,true);notify('Saved locally')
}
document.addEventListener('click',ev=>{let el=ev.target.closest('[data-go]');if(el)act(el).catch(e=>notify(e.message));else menu.hidden=true})
document.addEventListener('submit',ev=>{ev.preventDefault();submit(ev.target).catch(e=>notify(e.message))})
document.addEventListener('change',ev=>{if(ev.target.id==='pick'){chosen=ev.target.value;openPage(screen.split(':')[0]+':'+chosen,true)}})
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape')menu.hidden=true
 if(ev.key==='Enter'&&ev.target.matches('tr[data-go],div[data-go]'))ev.target.click()
 if(!s)return
 if(keys.includes(ev.key)||ev.ctrlKey&&ev.key==='k'){ev.preventDefault();openPage(quick[keys.indexOf(ev.key)]||'Search')}
})
function login(register=false){
 const preview=true
 const paths=[" <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> <line x1=\"19\" x2=\"19\" y1=\"8\" y2=\"14\" /> <line x1=\"22\" x2=\"16\" y1=\"11\" y2=\"11\" /> "," <path d=\"m10 17 5-5-5-5\" /> <path d=\"M15 12H3\" /> <path d=\"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4\" /> "," <circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" /> "," <path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M8 13h.01\" /> <path d=\"M12 13h.01\" /> <path d=\"M16 13h.01\" /> <path d=\"M8 17h.01\" /> <path d=\"M12 17h.01\" /> <path d=\"M16 17h.01\" /> "," <rect width=\"20\" height=\"8\" x=\"2\" y=\"2\" rx=\"2\" ry=\"2\" /> <rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\" ry=\"2\" /> <line x1=\"6\" x2=\"6.01\" y1=\"6\" y2=\"6\" /> <line x1=\"6\" x2=\"6.01\" y1=\"18\" y2=\"18\" /> "," <path d=\"M13 16H8\" /> <path d=\"M14 8H8\" /> <path d=\"M16 12H8\" /> <path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\" /> "," <circle cx=\"12\" cy=\"8\" r=\"5\" /> <path d=\"M20 21a8 8 0 0 0-16 0\" /> "," <path d=\"M2 22h20\" /> <path d=\"M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.4 2.4 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z\" /> "," <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" /> "," <path d=\"M16 7h6v6\" /> <path d=\"m22 7-8.5 8.5-5-5L2 17\" /> "," <path d=\"M10 12h4\" /> <path d=\"M10 8h4\" /> <path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /> <path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /> <path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" /> "," <path d=\"m16 17 5-5-5-5\" /> <path d=\"M21 12H9\" /> <path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" /> "," <circle cx=\"12\" cy=\"8\" r=\"5\" /> <path d=\"M20 21a8 8 0 0 0-16 0\" /> "," <circle cx=\"12\" cy=\"16\" r=\"1\" /> <rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\" /> <path d=\"M7 10V7a5 5 0 0 1 10 0v3\" /> "," <path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49\" /> <path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\" /> <path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\" /> <path d=\"m2 2 20 20\" /> "," <path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" /> "]
 const glyph=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${paths[i]}</svg>`
 const features=['Hiring','Onboarding','Time &<br> Attendance','Leave<br> Management','Payroll','TDS<br> Management','Employee Self<br> Service','Travel &<br> Expense','Asset','PMS','Group of<br> Companies','Offboarding']
 const text=preview?'Browser demo · Use the prefilled sample account':register?'Choose a username and a password of at least 12 characters':'Sign in to continue to your workspace'
 home.className='signin'
 home.innerHTML=`<section class="welcome-art" aria-label="Saral Paypack Prime">
 <img class="teampic" src="team.webp" alt="Payroll team reviewing employee records">
 <h2>Saral Paypack Prime</h2><p>A complete payroll solution</p>
 <ul>${features.map((name,i)=>`<li><span>${glyph(i)}</span>${name}</li>`).join('')}</ul></section>
 <section class="signpanel"><img class="saral" src="saral.png" alt="Saral">
 <div class="signbody"><div class="miniBrand">Saral Paypack Prime<small>A complete payroll solution</small></div>
 <h2>${register?'Create your account':'Welcome back'}</h2><p>${text}</p>
 <form id="auth">
 <label for="uname">Username</label>
 <div class="entry">${glyph(12)}<input id="uname" name="name" required pattern="[a-zA-Z0-9_.\\-]{3,40}" title="3–40 letters, numbers, dots, hyphens or underscores" placeholder="Enter your username" ${preview?'readonly value="ADMIN" autocomplete="off"':'autocomplete="username"'}></div>
 <label for="secret">Password</label>
 <div class="entry">${glyph(13)}<input type="password" id="secret" name="password" required minlength="12" maxlength="128" placeholder="Enter your password" ${preview?'readonly value="Paypack demo" autocomplete="off"':'autocomplete="'+(register?'new':'current')+'-password"'}><button type="button" id="reveal" aria-label="Show password">${glyph(14)}</button></div>
 <div class="support">${preview?'':`<button id="alternate" type="button">${register?'Back to login':'Create account'}</button>`}${register?'':'<button id="forgot" type="button">Forgot password?</button>'}</div>
 <p id="hint" role="status" hidden></p>
 <button class="primary" type="submit">${register?'Create account':'Login'}</button></form>
 <div class="ver">v21.00</div>
 <div class="appbox"><a href="https://onelink.to/pywr7a" target="_blank" rel="noopener noreferrer"><img src="ess-qr.png" class="qr" alt="QR code for the ESS mobile app"><span><b>Get the ESS mobile app</b><small>Scan to download on Android or iOS</small><img src="stores.png" alt="Google Play and App Store"></span></a></div>
 </div></section>`
 const hint=msg=>{ $('#hint').hidden=false;$('#hint').textContent=msg }
 $('#reveal').onclick=()=>{
 const input=$('#secret'),show=input.type==='password'
 input.type=show?'text':'password'
 $('#reveal').innerHTML=glyph(show?15:14)
 $('#reveal').setAttribute('aria-label',show?'Hide password':'Show password')
 }
 if($('#forgot'))$('#forgot').onclick=()=>hint(preview?'The demo account is already filled in. Select Login to explore.':'Check your browser’s saved passwords. Password reset is unavailable for this prototype.')
 if($('#alternate'))$('#alternate').onclick=()=>login(!register)
 $('#auth').onsubmit=async ev=>{
 ev.preventDefault();ev.stopPropagation()
 const form=ev.target,submit=form.querySelector('[type=submit]')
 submit.disabled=true
 try{sessionStorage.payDemo='yes';home.className='';await api()}
 catch(e){hint(e.message);submit.disabled=false}
 }
}


if(sessionStorage.payDemo==='yes')api().catch(e=>notify(e.message));else login()






window.addEventListener('resize',()=>{menu.hidden=true})
