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

     if(!state)seed()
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
const quick=['Report Writer','Salary Sheet','PF/ESI Reports','Bank Statement','Lock Month'],keys=['F2','F4','F6','F7','F8']
const groups=[items('Summary|Employee profile|Cost centre|Attrition|Classification info'),items('Send message|General mail|Chat'),items('Last backup|Licence Info|Connected users|Search')]
const menus={
 File:items('Company|New Month|Backup|Last backup|Exit'),'Data Setting':items('Company|Menu settings|Lock Month|Holidays'),HRM:items('HR Analytics|Employee updates|Event calendar|Chat'),
 Master:items('Employee|Employee 360°|Classification info|Cost centre|Salary structure'),
 Attendance:items('Attendance register|Leave Tracking|Leave Summary|Holidays|Overtime Report'),
 'Pre Salary Transactions':items('Monthly Salary Rate|Advance|Loan|Insurance|Bonus|Reimbursement|Arrears|Other earnings|Incentive|Gratuity|Settlement'),
 'Salary Transactions':items('Salary Editor|Process salary|Computation Details|TDS|Pay Slip|Bank Statement|Lock Month'),
 'Import / Export':items('Import employees|Export employees|Report Writer|Backup'),
 'Data Details':items('Employee updates|Summary|Audit Trail|Classification changes'),
 Report:items('Analyzers|Report Writer|Salary Sheet|Salary Summary FY|PF/ESI Reports|PF ECR|TDS|Overtime Report|STI comparison'),
 Tools:items('Search|Event calendar|General mail|Chat|Connected users'),
 Utility:items('Menu settings|Short keys info|Audit Trail|Backup'),
 Registration:items('Licence Info|Product codes'),Help:items("Quick Start|What's New|Short keys info"),'Contact Us':items('Contact us|Remote support'),'Quick Start':[]}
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
 const card=(n,color,tint,go,body)=>`<div role="button" tabindex="0" class="card" style="--c:${color};--t:${tint}" data-go="${go}"><svg class="swoop" viewBox="0 0 340 140" preserveAspectRatio="none"><path fill="${color}" opacity=".085" d="M0 42Q82 190 340 100V140H0Z"/><path fill="${color}" opacity=".22" d="M180 140C260 140 300 110 340 102V140Z"/></svg>${icon(14+n)}<section>${body}</section>${btn(go,'❯','arrow')}</div>`
 const fold=key=>btn('fold:'+key,localStorage[key]==='yes'?'⌄':'⌃','fold')
 const list=(a,i)=>a.map((x,j)=>s.hidden.includes(x)?'':btn(x,icon(i+j)+x)).join('')
 home.innerHTML=`<div class="title">${icon(1)}<span>Relyon Softech Ltd - Saral PayPack v21.00 [Premium] - C:\\RajsoftSoft\\SaralPayPack\\Data\\ASHA_SWEETS.RPP</span><div class="push"></div>${btn('Minimise','−')}${btn('Fullscreen','⧉')}${btn('Exit','×')}</div>
 <nav>${Object.keys(menus).map(x=>btn(menus[x].length?'menu:'+x:x,x)).join('')}</nav>
 <div class="bar">${toolbar.map((x,i)=>btn(extra[x]?'menu:'+x:x,icon(i+2)+x+(extra[x]?' ﹀':'')).replace(' ﹀',' ﹀')).join('')}</div>
 <div class="desk"><svg class="wave" viewBox="0 0 1672 735" preserveAspectRatio="none"><defs><linearGradient id="blue" x2=".8" y2=".4"><stop stop-color="#a9dbff" stop-opacity=".1"/><stop offset="1" stop-color="#68b6ff" stop-opacity=".54"/></linearGradient></defs>
 <path fill="url(#blue)" d="M0 133Q238 158 546 0H882Q438 249 0 133M0 611C790 840 951 602 1672 502V735H0Z"/>
 <path fill="url(#blue)" d="M0 130Q232 209 689 0H660Q421 252 0 130M0 608C310 664 590 890 1672 626V735H0M960 735C1370 701 1450 605 1672 562V640Q1570 671 1470 735Z"/></svg>
 <div class="intro"><img class="logo" src="i0.png" alt="Saral PayPack Prime"><div class="push"><h1>${icon(13)}Good afternoon, ADMIN</h1><div class="meta">${btn('Chat','<b>☵ Chat</b> • No one online')}${dt(day).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}<span>REYAN SOFTECH LIMITED</span><span>ASHA_SWEETS</span></div></div></div>
 <div class="cards">
 ${card(0,'#0063ff','#bad8ff','New Month',`Pay month &nbsp; : FY ${fy}-${(fy+1)%100}<strong>${short(month)}</strong><small><b class="tick">${m.attendance?'✓':'○'}</b> Attendance &nbsp; <b class="tick">${m.payroll?'✓':'○'}</b> Payroll ${m.locked?'🔒':''}</small>`)}
 ${card(1,'#03b850','#c3f9e9','Employee',`Employees<strong>${rows.length}</strong><small>Joined ${active.filter(e=>e.join.startsWith(month)).length||''} &nbsp;·&nbsp; ${active.filter(e=>e.exit?.startsWith(month)).length} left in ${short(month).split(' ')[0]}</small>`)}
 ${card(2,'#6322e9','#e2dbff','Event calendar',`Events today<strong>${b} Birthday${b===1?'':'s'}</strong><small>${w} work anniversary  ${btn('Event calendar','Event calendar ›','link')}</small>`)}
 ${card(3,'#ff7600','#ffdcbc','Alerts & Notifications',`<h3>Alerts & Notifications &nbsp;<span class="badge">${alerts.length}</span></h3>${['Chat - no new messages',...alerts].slice(0,3).map(a=>btn(a.startsWith('Chat')?'Chat':'Alerts & Notifications','<b>▢</b>'+a,'alert')).join('')}`)}
 </div><div class="panels"><div class="panel"><div class="heading">${icon(18)}<h2>Explore</h2>${fold('explore')}</div>
 <div class="columns" ${localStorage.explore==='yes'?'hidden':''}>${groups.map((g,i)=>`<div><h3>${icon(20+i*6)}${['Employees','Messages','System'][i]}</h3>${list(g,21+i*6)}</div>`).join('')}</div></div>
 <div class="panel"><div class="heading">${icon(19)}<h2>Quick access</h2><div class="push"></div>${btn('Short keys info',undefined,'link')}${btn('Menu settings',undefined,'link')}${fold('quick')}</div>
 <div class="quick" ${localStorage.quick==='yes'?'hidden':''}>${[0,3].map(start=>'<div>'+quick.slice(start,start+3).map((x,j)=>s.hidden.includes(x)?'':btn(x,icon(38+start+j)+x+'<kbd>'+keys[start+j]+'</kbd>')).join('')+'</div>').join('')}</div></div></div>
 <footer>${['Video tutorials','Contact us',"What's new",'Remote support'].map((x,i)=>i?'<span>'+btn(x)+'</span>':btn(x)).join('')}<span>${btn('HR Analytics','<b>★ Saral HRM</b>')}</span>${btn('HR Analytics','AI-powered HR solutions')}<div class="push">Developed by Relyon Softech Ltd., Bangalore</div><span>${btn('Licence Info','🛡 Licence Expiry: 18 Dec 2027')}</span><span>9.3.0.7667</span></footer></div>
 <div class="status">${btn('Company','◩ &nbsp; ASHA SWEET CENTER') }${btn('New Month','▣ &nbsp;'+short(month).replace(' ',''))}${btn('Audit Trail','✅ Browser demo')} M:${month.slice(5)} (Chat: ADMIN) <i>◉</i> Demo only · Use fictional data · Saved in this browser</div>`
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
 $('.slip').innerHTML=`<h2>ASHA SWEET CENTER · ${caps[0]}</h2><p>${caps[1]} &nbsp; ${esc(e.name)} · ${e.id} &nbsp; | &nbsp; ${caps[2]} &nbsp; ${short(month)}</p><p>${caps[11]} &nbsp; ${e.paid} / ${e.days}</p><table>${['basic','hra','allowance','extra','gross','deductions','reimbursement','net'].map((k,i)=>`<tr><td>${caps[i+3]}${k==='deductions'?' (PF '+e.pf+', ESI '+e.esi+', TDS '+(e.tds||0)+')':''}</td><td>₹ ${money(e[k])}</td></tr>`).join('')}</table><p>${esc(e.remarks)}</p><small>Sample payroll · ${m.locked?'Locked':'Draft'}</small>`
 }
 $('#lang').onchange=$('#second').onchange=fill
 $('[data-go="fill"]').onclick=ev=>{ev.stopPropagation();fill()};fill()
}
function openPage(route,replace=false){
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
 case 'Short keys info':return show(n,actions(...quick.map((x,i)=>btn(x,keys[i]+' · '+x)))+'<p>Ctrl + K &nbsp; Search &nbsp; · &nbsp; Esc &nbsp; Close window</p>')
 case 'Quick Start':case 'Video tutorials':return show(n,'<h3>Continue where you left off</h3>'+actions(...recent.map(x=>btn(x)))+'<h3>Run your first sample payroll</h3><p>Choose a month, review employee rates, record attendance and adjust earnings and deductions. Review the salary sheet before locking the month.</p>'+actions(...['New Month','Employee','Attendance register','Salary Editor','Salary Sheet','Lock Month','Pay Slip'].map(x=>btn(x)))+'<p>Local walkthrough · Video content was not supplied.</p>')
 case 'Search':{
 let names=[...new Set([...Object.values(menus).flat(),...groups.flat(),...toolbar])]
 show(n,'<input id="search" autofocus placeholder="Menu or employee"><div id="matches"></div>')
 function search(){let q=$('#search').value.toLowerCase();$('#matches').innerHTML=actions(...names.filter(x=>x.toLowerCase().includes(q)).map(x=>btn(x)))+table(s.employees.filter(x=>(x.name+x.id).toLowerCase().includes(q)).slice(0,30),['id','name','dept'],'profile:')}
 $('#search').oninput=search;return search()
 }
 case 'Import employees':return show(n,'<p>Append employees from a JSON array. Each entry needs name, dept, basic and join (YYYY-MM-DD). Review a backup first.</p><form id="import" class="actions"><input type="file" name="file" accept=".json" required><button>Import JSON</button></form>'+actions(btn('Backup'),btn('template','Sample JSON')))
 case 'Company':case 'Licence Info':case 'Connected users':case 'Contact us':case 'Remote support':return show(n,'<h3>ASHA SWEET CENTER · ASHA_SWEETS</h3><p>Premium v21.00 · FY '+fy+' · '+(fy===2027?'8530':fy===2026?'8310':'Demo')+'</p><p>ADMIN · 1 local session · IndexedDB</p><p class="note">Demonstration company. Licence details are illustrative. Vendor registration, remote support and live chat services are disconnected.</p>'+actions(btn('Product codes'),btn('Chat'),btn('General mail')))
 case 'Product codes':return show(n,table(items('Premium|Professional|Standard|Special (CA)|Corporate|SecuFam Premium|SecuFam Standard|SecuFam Corporate|Saral e-PFESI|Saral ESS').map((name,i)=>({category:name,'FY 2026–27':[8310,8320,8330,8370,8390,8400,8420,8450,8490,8520][i]+'','FY 2027–28':[8530,8540,8550,8560,8570,8580,8590,8600,8650,8660][i]+''})),['category','FY 2026–27','FY 2027–28']))
 case "What's new":case "What's New":return show('What’s new · v21.00','<p>18 December 2026 · Interactive payroll dashboards, classification history, bilingual payslips and period comparisons.</p>'+actions(btn('Analyzers'),btn('Employee 360°'),btn('Pay Slip'),btn('Product codes'),btn('PF ECR')))
 case 'Last backup':return show(n,'<p>Last backup requested · '+esc(s.backup||'Never')+'</p>'+actions(btn('Backup','Download JSON backup')))
 case 'Exit':case 'Minimise':return show('ASHA SWEET CENTER','<p>Local changes are saved. Close this browser tab to leave the workspace.</p>'+actions(btn('close','Resume')))
 case 'Leave Tracking':return report('Attendance register')
 default:return report(n)
 }
}
async function act(el){
 let route=el.dataset.go,[n,id]=route.split(':')
 menu.hidden=true
 switch(n){
 case 'menu':{
 let r=el.getBoundingClientRect()
 menu.innerHTML=(menus[id]||extra[id]).map(x=>btn(x)).join('');menu.hidden=false
 menu.style.top=r.bottom+'px';menu.style.left=Math.max(0,Math.min(innerWidth-menu.offsetWidth-8,r.left))+'px';break}
 case 'fold':localStorage[id]=localStorage[id]==='yes'?'no':'yes';render();break
 case 'Fullscreen':return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 case 'close':return dlg.close()
 case 'back':return openPage(historyStack.pop(),true)
 case 'Print':return window.print()
 case 'Excel':return download('PayPack-'+month+'.xlsx',excel(exportRows,exportKeys));case 'CSV':{
 let cell=v=>{let x=String(v??'');return '"'+(/^\s*[=+@-]/.test(x)?"'":'')+x.replaceAll('"','""')+'"'}
 return download('PayPack-'+month+'.csv','\ufeff'+[exportKeys.map(label),...exportRows.map(e=>exportKeys.map(k=>e[k]))].map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv;charset=utf-8')}
 case 'toggle':await api(id);return openPage(screen,true)
 case 'Backup':await api('backup');download('ASHA_SWEETS-'+month+'.json',JSON.stringify(s));return openPage('Last backup',true)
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
 if(keys.includes(ev.key)||ev.ctrlKey&&ev.key==='k'){ev.preventDefault();openPage(quick[keys.indexOf(ev.key)]||'Search')}
})
api().catch(e=>notify(e.message))



