// No production traffic. Exercise the collector using synthetic tabs and optionally a local emulator.
import vm from 'node:vm';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
import {createRequire} from 'node:module';
const source=fs.readFileSync('assets/s2h-traffic.js','utf8');
const tab=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
function open(opts={}){
 const calls=[],replaced=[],timers=[],listeners={},navigator=opts.navigator||{};
 const window={addEventListener:(type,cb)=>listeners[type]=cb,get sessionStorage(){if(opts.blocked)throw Error('blocked');return opts.storage}};
 const ctx={window,history:{state:null,replaceState:(_,__,path)=>replaced.push(path)},document:{referrer:opts.ref||'',prerendering:opts.prerender,addEventListener:window.addEventListener},
  location:{hostname:'s2hcorp.com',href:'https://s2hcorp.com'+(opts.path||'/')+(opts.search||'')+'#top',pathname:opts.path||'/',search:opts.search||''},crypto:webcrypto,
  navigator,URL,URLSearchParams,console:{debug(){}},performance:{getEntriesByType:()=>[{type:opts.type||'navigate'}]},
  setTimeout:f=>{timers.push(f);return timers.length},fetch:async(u,o)=>{
   assert.equal(o.keepalive,true);assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');
   const {writes}=JSON.parse(o.body);calls.push(writes);
   return opts.fetch?opts.fetch(u,o):{ok:true};
  }};
 const run=()=>vm.runInNewContext(source,ctx);run();
 return {calls,replaced,timers,listeners,run,window};
}
const tick=()=>new Promise(r=>setImmediate(r));
const first=tab(),a=open({storage:first,ref:'https://gemini.google.com/private?query=private'});
assert.equal(a.calls[0].length,3);
assert.equal(a.window.S2HEntrySource(),'gemini');
assert.ok(!JSON.stringify(a.calls).includes('private'));
a.run();assert.equal(a.calls.length,1);
const b=open({storage:first,ref:'https://s2hcorp.com/'});
assert.equal(b.calls[0].length,1);
assert.equal(b.window.S2HEntrySource(),'gemini');
await tick();
assert.equal(JSON.parse(first.getItem('s2h-pending-2')).length,0);
first.setItem('s2h-visit-day','2025-01-01');
assert.equal(open({storage:first}).calls[0].length,3);
assert.equal(open({blocked:true}).calls[0].length,3);
for(const o of [{type:'reload'},{type:'back_forward'},{ref:'https://s2hcorp.com/company.html'}])assert.equal(open({...o,blocked:true}).calls[0].length,1);
for(const navigator of [{webdriver:true},{doNotTrack:'1'},{globalPrivacyControl:true}])assert.equal(open({navigator}).calls.length,0);
assert.equal(open({path:'/admin/'}).calls.length,0);
const pr=open({prerender:true});assert.equal(pr.calls.length,0);pr.listeners.prerenderingchange();assert.equal(pr.calls.length,1);
const store=tab(),failed=open({storage:store,fetch:async()=>{throw Error('network')}});
await tick();assert.equal(failed.timers.length,1);
const resumed=open({storage:store});await tick();
assert.equal(resumed.calls.length,2);
assert.equal(resumed.calls[0].length,1);
assert.equal(JSON.stringify(resumed.calls[1]),JSON.stringify(failed.calls[0]));
const denied=open({storage:tab(),fetch:async()=>({ok:false,status:403,json:async()=>({error:{status:"PERMISSION_DENIED"}})})});
await tick();assert.equal(denied.calls[1].length,2);
assert.deepEqual(denied.calls[1],denied.calls[0].slice(0,2));
if(process.env.S2H_LOCAL_EMULATOR==='true'){
 const local='http://127.0.0.1:8495/v1/projects/demo-s2h/databases/(default)/documents';
 let complete;
 const done=new Promise(resolve=>complete=resolve);
 const mock=open({storage:tab(),fetch:async(u,o)=>{
   const body=o.body.replaceAll('projects/s2h-corporation','projects/demo-s2h');
   const post=()=>fetch(local+':commit',{...o,body});
   const saved=await post(),again=await post();
   complete([saved,again]);return saved;
 }});
 const [saved,again]=await done;
 console.log('Emulator HTTP',saved.status,again.status,(await again.clone().json()).error?.status);
 if(!saved.ok)throw Error(await saved.text());
 assert.ok(!again.ok);
 for(const [col,n] of [['visitEvents',2],['acquisitionEvents',1]]){
   const result=await fetch(local+'/'+col,{headers:{Authorization:'Bearer owner'}});
   const docs=(await result.json()).documents||[];
   assert.equal(docs.length,n);assert.ok(docs.every(d=>d.fields.createdAt.timestampValue));
   assert.equal((await fetch(local+'/'+col)).status,403);
 }
 assert.equal(mock.calls.length,1);
}
console.log('Anonymous collection checks passed.');
const {midnight,reconcile,sum,DAY}=createRequire(import.meta.url)('../assets/admin-traffic.js');
const time=Date.parse("2026-12-30T00:00:00+09:00"),ts={toMillis:()=>time};
const doc=(id,kind='visit',createdAt=ts)=>({id,data:()=>({createdAt,kind,channel:'direct'})});
const id='1'.repeat(32),lost='2'.repeat(32);
const test=reconcile([doc('legacy'),doc('legacy'),doc('v2_'+id),doc('bad','visit','invalid'),doc('view','pageview'),
 doc('previous','visit',new Date(time-1).toISOString()),doc('oldSeconds','visit',{seconds:time/1000-2,nanoseconds:0})],
 [doc('a2_'+id),doc('a2_'+lost),doc('a2_'+lost),doc('unpaired'),doc('unpaired2')]);
assert.deepEqual(test.daily.get(midnight(time)),[3,1]);
assert.deepEqual(test.daily.get(midnight(time-1)),[2,0]);
assert.equal(test.converted,2);assert.equal(test.restored,1);assert.equal(test.invalid,1);
assert.deepEqual(sum(test.daily,time-DAY,time+DAY),[5,1]);
assert.equal(reconcile([doc('pv','pageview')],[doc('unknown')]).daily.get(time)[0],0);
console.log('KST history, dated evidence, matching IDs and no double counts verified.');

const {goal}=createRequire(import.meta.url)('../assets/admin-traffic.js');
const reference=midnight(Date.now());
const sample=new Map([5,2,3,1,0,0,1,2,15].map((n,i)=>[reference-i*DAY,[n,110]]));
assert.deepEqual(goal(reference,sample),{visits:5,remaining:4,hits:0,average:"1.3"});
sample.set(reference,[9,11]);sample.set(reference-DAY,[8,14]);sample.set(reference-2*DAY,[10,15]);
assert.deepEqual(goal(reference,sample),{visits:9,remaining:0,hits:1,average:"3.1"});
for(const [tag,expected] of [["IG","instagram"],["l.instagram.com","instagram"],["naver-blog","naver"],["naver_cafe","naver"],["chatgpt.com","chatgpt"],["www.bing.com","bing"],["openai.com","chatgpt"],["notnaver.com","direct"],["constructor","direct"]]){
 const landing=open({storage:tab(),search:"?utm_source="+tag});
 assert.equal(landing.window.S2HEntrySource(),expected);
 assert.equal(landing.calls[0][2].update.fields.channel.stringValue,expected);
}
const redirect=fs.readFileSync("index.html","utf8").match(/<script data-s2h-https>(.*?)<\/script>/)[1];
for(const [protocol,hostname,expected] of [["http:","s2hcorp.com",1],["http:","www.s2hcorp.com",1],["https:","s2hcorp.com",0],["http:","localhost",0]]){
 const urls=[],window={};
 vm.runInNewContext(redirect,{window,URL,document:{referrer:""},navigator:{},location:{protocol,hostname,pathname:"/seller.html",search:"?utm_source=instagram",hash:"#seller-faq",replace:v=>urls.push(v)}});
 assert.equal(urls.length,expected);
 if(expected){assert.equal(urls[0],"https://s2hcorp.com/seller.html?utm_source=instagram#seller-faq");vm.runInNewContext(source,{window})}
}
console.log("Verified independent daily goal, source aliases and HTTPS upgrades without live visits.");
const preview=tab();
assert.equal(open({storage:preview,search:"?s2h_preview=1"}).calls.length,0);
assert.equal(open({storage:preview,ref:"https://s2hcorp.com/index.html",path:"/seller.html"}).calls.length,0);
assert.equal(open({storage:tab(),ref:"https://www.google.com",path:"/sourcing.html"}).calls[0].length,3);
assert.equal(open({blocked:true,search:"?s2h_preview=1"}).calls.length,0);
console.log("Admin preview tabs excluded, normal public tabs still counted.");

const legacy=fs.readFileSync('assets/resolve-entry.js','utf8');
function jump(code,href,ref='',navigator={}){
 const window={},location=new URL(href);let dest;
 location.replace=h=>{dest=h};
 vm.runInNewContext(code,{window,location,document:{referrer:ref},navigator,URL,URLSearchParams});
 return dest&&new URL(dest);
}
const base='https://s2hcorp.com';
for(const [path,ref,final,channel] of [
 ['/product-detail.html?id=98','https://chatgpt.com/','/product-s2h-098.html','chatgpt'],
 ['/brand-showroom.html?brand=NGT','https://search.naver.com/','/showroom-NGT.html','naver'],
 ['/bbs/content.php?co_id=company','https://www.google.co.kr/','/company.html','google'],
 ['/index.php','https://gemini.google.com/','/','gemini'],
 ['/bbs/board.php?bo_table=product&wr_id=222','https://www.bing.com/','/product-s2h-077.html','bing']
]){
 const previous=base+path;
 const dest=jump(legacy,previous,ref+'?q=private');
 assert.equal(dest.href,base+final+'?s2h_via='+channel);
 for(const opts of [{storage:tab()},{blocked:true}]){
  const entry=open({...opts,ref:previous,path:dest.pathname,search:dest.search});
  assert.equal(entry.calls[0][2].update.fields.channel.stringValue,channel);
  assert.equal(entry.replaced[0],final+'#top');
  assert.ok(!JSON.stringify(entry.calls).includes('private'));
 }
}
const old=base+'/product-detail.html?id=98';
const http=old.replace('https:','http:');
const up=jump(redirect,http,'https://www.google.co.kr/private');
assert.equal(up.href,old+'&s2h_via=google');
assert.equal(jump(legacy,up.href,http).search,'?s2h_via=google');
assert.equal(jump(legacy,old+'&utm_source=naver_blog&utm_medium=referral#x','https://chatgpt.com/').href,base+'/product-s2h-098.html?utm_source=naver_blog&utm_medium=referral#x');
for(const privacy of [{globalPrivacyControl:true},{doNotTrack:'1'}]){
 assert.equal(jump(legacy,old,'https://chatgpt.com/',privacy).search,'');
 assert.equal(jump(redirect,http,'https://chatgpt.com/',privacy).search,'?id=98');
}
assert.equal(jump(legacy,old+'&s2h_preview=1','https://chatgpt.com/').search,'?s2h_preview=1');
assert.equal(jump(legacy,old,'https://fakechatgpt.com/').search,'');
assert.equal(jump(legacy,base+'/product-detail.html?id=9999','https://chatgpt.com/'),undefined);
assert.equal(open({blocked:true,ref:old}).calls[0].length,1);
assert.equal(open({blocked:true,ref:old,search:'?s2h_via=chatgpt',type:'reload'}).calls[0].length,1);
assert.equal(open({storage:tab(),ref:base+'/seller.html',search:'?s2h_via=chatgpt'}).window.S2HEntrySource(),'unknown');
assert.equal(open({storage:tab(),search:'?s2h_via=chatgpt'}).window.S2HEntrySource(),'direct');
assert.equal(open({storage:tab(),ref:old,search:'?s2h_via=chatgpt&utm_source=ig'}).window.S2HEntrySource(),'instagram');
const returning=tab();
open({storage:returning,ref:'https://www.google.com/'});
await tick();
const later=open({storage:returning,ref:old,search:'?s2h_via=chatgpt'});
assert.equal(later.calls[0].length,1);
assert.equal(later.window.S2HEntrySource(),'chatgpt');
await tick();
assert.equal(open({storage:returning,ref:base+'/product.html'}).window.S2HEntrySource(),'chatgpt');
console.log('Legacy entries, source handoff, privacy, blocked storage and same-day re-entry passed.');
