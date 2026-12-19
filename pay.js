function compute(e,month,m){
 const a=m.rows[e.id]||{},days=new Date(...month.split('-'),0).getDate()
 const activeDays=Math.max(0,(e.exit?.startsWith(month)?+e.exit.slice(-2):days)-(e.join.startsWith(month)?+e.join.slice(-2)-1:0))
 const paid=Math.max(0,activeDays-(a.unpaid||0)),rate=a.rate||e.basic
 const basic=Math.round(rate*paid/days),hra=Math.round(basic*.4),allowance=Math.round(basic*.1)
 const sum=keys=>keys.split(' ').reduce((t,k)=>t+(a[k]||0),0)
 const extra=sum('ot bonus other incentive arrears gratuity settlement encashment exgratia')
 const gross=basic+hra+allowance+extra
 const pfBase=a.theoryPF>0 && a.earnedPF!=null ? (e.cutoff||15000)*a.earnedPF/a.theoryPF : Math.min(basic,(e.cutoff||15000)*paid/days)
 const pf=e.employeePF?Math.round(pfBase*.12):0
 const pension=e.higher&&month>='2026-10'?Math.round(Math.max(0,basic-15000)*.0116):0
 const esi=e.esi?Math.ceil(gross*.0075):0
 const deductions=pf+esi+sum('loan advance insurance group sss pt tds')
 return {...e,...a,rate,days,paid,basic,hra,allowance,extra,gross,pf,pension,esi,otesi:e.esi?Math.ceil((a.ot||0)*.0075):0,deductions,net:gross-deductions+(a.reimbursement||0),service:+month.slice(0,4)-Number(e.join.slice(0,4))}
}
if(typeof module!=='undefined')module.exports=compute

