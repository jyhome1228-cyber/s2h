const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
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
class Element {
 constructor(){this.children=[];this.dataset={};this.attrs={};this.style={setProperty:(k,v)=>{this.style[k]=v}};this.listeners={};this.textContent='';}
 append(...v){this.children.push(...v)} replaceChildren(...v){this.children=v} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,v){this.listeners[k]=v}
}
function panel(){const p=new Element,periods=['day','week','month'].map(trafficPeriod=>Object.assign(new Element,{dataset:{trafficPeriod}})),counts=Array.from({length:6},(_,i)=>Object.assign(new Element,{dataset:{count:`${Math.floor(i/2)}:${i%2}`}})),nodes=Object.fromEntries(['[data-status]','[data-bars]','[data-traffic-summary]','[data-traffic-refresh]'].map(k=>[k,new Element]));p.querySelector=k=>nodes[k];p.querySelectorAll=k=>k==='[data-count]'?counts:periods;return{p,periods,counts,nodes};}
const settle=()=>new Promise(r=>setImmediate(r));
test('overview/detail stay synced, longer periods load lazily, cache, refresh and logout',async()=>{
 const panels=[panel(),panel()],calls=[],session={currentUser:{uid:'admin'}},acquisition={refreshes:0,refresh(){this.refreshes++},clear(){}};
 const store={collection:(_,name)=>name,where:(_,op,n)=>({op,n}),Timestamp:{fromMillis:n=>n},query:(name,...bounds)=>({name,bounds}),getDocsFromServer:async q=>{calls.push(q);return{docs:fakeRecords.filter(d=>{const t=d.data().createdAt.toMillis();return t>=q.bounds[0].n&&t<q.bounds[1].n})}}};
 const window={S2HFirebaseReady:Promise.resolve({store,db:{},session}),S2HAcquisitionAdmin:acquisition};
 class Clock extends Date {static now(){return now}}
 vm.runInNewContext(fs.readFileSync(require.resolve('../assets/admin-traffic.js'),'utf8'),{window,document:{querySelectorAll:()=>panels.map(x=>x.p),createElement:()=>new Element},Date:Clock,console});
 await window.S2HTrafficAdmin.refresh();assert.equal(calls.length,1);assert.equal(calls[0].bounds[0].n,Date.parse('2026-11-28T00:00:00+09:00'));assert.equal(acquisition.refreshes,1);
 for(const p of panels){assert.deepEqual(p.counts.map(e=>e.textContent),['3','12','7','12','7','39']);assert.equal(p.nodes['[data-bars]'].children[0].children.length,21);assert.equal(p.nodes['[data-traffic-summary]'].textContent,'총 9 방문 · 39 조회');assert.match(p.nodes['[data-status]'].textContent,/최근 20일/);assert.equal(p.periods[0].attrs['aria-pressed'],'true');}
 panels[0].periods[1].listeners.click();await settle();assert.equal(calls.length,2);assert.equal(panels[1].periods[1].attrs['aria-pressed'],'true');assert.equal(panels[1].nodes['[data-bars]'].children[0].children.length,7);
 panels[1].periods[2].listeners.click();await settle();assert.equal(calls.length,3);assert.equal(panels[0].nodes['[data-traffic-summary]'].textContent,'총 10 방문 · 39 조회');
 panels[0].periods[0].listeners.click();await settle();assert.equal(calls.length,3);assert.equal(acquisition.refreshes,1);
 await window.S2HTrafficAdmin.refresh();assert.equal(calls.length,4);assert.equal(acquisition.refreshes,2);
 store.getDocsFromServer=async()=>{throw Object.assign(new Error('denied'),{code:'permission-denied'})};await window.S2HTrafficAdmin.refresh();assert.equal(panels[0].counts[0].textContent,'—');assert.match(panels[0].nodes['[data-status]'].textContent,/조회 권한 없음/);
 session.currentUser=null;window.S2HTrafficAdmin.clear();assert.equal(panels[1].nodes['[data-bars]'].children.length,0);assert.equal(panels[1].nodes['[data-traffic-refresh]'].disabled,false);
});
test('both live panels include period controls, refresh and cache-busted assets',()=>{
 const html=fs.readFileSync(require.resolve('../admin/index.html'),'utf8');
 assert.equal((html.match(/data-traffic-period="day"/g)||[]).length,2);
 assert.equal((html.match(/data-traffic-refresh>/g)||[]).length,2);
 assert.match(html,/admin-traffic\.css\?v=20261217-stats-dense/);assert.match(html,/admin-traffic\.js\?v=20261217-stats-dense/);
});
