const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const {DAY,midnight,monday,monthStart,buckets,aggregate,sum,axis}=require('../assets/admin-traffic.js');
const now=Date.parse('2026-12-17T10:50:00+09:00');
const today=midnight(now);
const at=(d,kind,n=1)=>Array.from({length:n},()=>({data:()=>({kind,createdAt:{toMillis:()=>Date.parse(d)}})}));
const fakeRecords=[...at('2026-12-17T00:00:00+09:00','visit',3),...at('2026-12-17T08:00:00+09:00','pageview',12),...at('2026-12-14T09:00:00+09:00','visit',4),...at('2026-12-13T23:59:59+09:00','pageview',27),...at('2026-11-30T23:59:59+09:00','visit',2),...at('2026-07-01T00:00:00+09:00','visit',1),...at('2026-12-17T10:00:00+09:00','unrelated',5)];
test('KST day, Monday week boundary and month ranges',()=>{
 assert.equal(today,Date.parse('2026-12-17T00:00:00+09:00'));
 assert.equal(monday(today),Date.parse('2026-12-14T00:00:00+09:00'));
 assert.equal(monthStart(today),Date.parse('2026-12-01T00:00:00+09:00'));
 assert.equal(buckets(today,'day').length,20);
 assert.equal(buckets(today,'day')[0].start,Date.parse('2026-11-28T00:00:00+09:00'));
 assert.equal(buckets(today,'week').length,6);
 assert.equal(buckets(today,'month').length,6);
 assert.equal(buckets(today,'month')[0].start,Date.parse('2026-07-01T00:00:00+09:00'));
 for(const period of ['day','week','month']){
  const list=buckets(today,period);assert.equal(list.at(-1).stop,today+DAY);
  for(let i=1;i<list.length;i++)assert.equal(list[i-1].stop,list[i].start);
 }
 assert.equal(buckets(midnight(Date.parse('2027-01-02T12:00:00+09:00')),'month')[0].start,Date.parse('2026-08-01T00:00:00+09:00'));
});
test('visit and pageview counts remain separate; leading and trailing boundaries',()=>{
 const map=aggregate(fakeRecords);
 assert.deepEqual(sum(map,today,today+DAY),[3,12]);
 assert.deepEqual(sum(map,monday(today),today+DAY),[7,12]);
 assert.deepEqual(sum(map,monthStart(today),today+DAY),[7,39]);
 assert.deepEqual(sum(map,buckets(today,'month')[0].start,today+DAY),[10,39]);
 assert.deepEqual(sum(map,today+DAY,today+2*DAY),[0,0]);
 assert.equal(axis([[0,0]]).max,4);assert.ok(axis([[7,112]]).max>=112);
 assert.deepEqual(axis([[7,12]]).ticks,[12,9,6,3,0]);
 assert.equal(axis([[7,112]]).max,120);
});
test('two complete KST weeks, channel groups, last visit and missing sources',()=>{
 const {diagnosis}=require('../assets/admin-traffic.js');
 const records=Array.from({length:15},(_,i)=>[today-i*DAY,[i===0?9:i<=7?2:1,5]]);
 const row=(channel,d)=>({data:()=>({channel,createdAt:new Date(today-d*DAY).toISOString()})});
 const data=[row('naver',0),row('instagram',1),row('naver',7),row('google',8),row('chatgpt',2),row('direct',4),row('unknown',4),row('other',3)];
 const summary=diagnosis(today,new Map(records),fakeRecords,data);
 assert.deepEqual(summary,{recent:14,prior:7,views:35,priorViews:35,last:today,sources:{search:1,ai:1,social:1,direct:2,other:1}});
 assert.equal(diagnosis(today,new Map(records),fakeRecords,null).sources,null);
});
test('both live panels include period controls, refresh and cache-busted assets',()=>{
 const html=fs.readFileSync(require.resolve('../admin/index.html'),'utf8');
 assert.equal((html.match(/data-traffic-period="day"/g)||[]).length,2);
 assert.equal((html.match(/data-traffic-refresh>/g)||[]).length,2);
 assert.equal((html.match(/data-channel-diagnosis/g)||[]).length,2);
 assert.match(html,/admin-traffic\.css\?v=20261230-geo2/);assert.match(html,/admin-traffic\.js\?v=20261231-compare/);
});
