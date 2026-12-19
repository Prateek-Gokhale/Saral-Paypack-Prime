const test=require('node:test'),assert=require('node:assert/strict'),compute=require('./public/pay.js')
const e={id:'00001',join:'2021-04-01',basic:40000,employeePF:true,higher:true}
const run=(a={},month='2026-12',emp=e)=>compute(emp,month,{rows:{'00001':a}})
test('Restricted PF from release notes',()=>assert.equal(run({earnedPF:34840,theoryPF:39880},'2026-12',{...e,cutoff:25000}).pf,2621))
test('Higher pension starts in October for opted-in employees',()=>{
 assert.equal(run({},'2026-09').pension,0);assert.equal(run({},'2026-10').pension,290);assert.equal(run({},'2026-12',{...e,higher:false}).pension,0)
})
test('Working days and leave',()=>{assert.equal(run({unpaid:1},'2028-02').paid,28);assert.equal(run({},'2026-12',{...e,join:'2026-12-20'}).paid,12)})
test('Net includes reimbursements and deductions',()=>assert.equal(run({tds:1200,reimbursement:500,loan:2000}).net,55500))
test('Monthly rate overrides basic',()=>assert.equal(run({rate:25000}).gross,37500))
