import {execFileSync} from 'node:child_process';
import {instagramFiles} from './instagram-locales.mjs';
import {sourceFiles} from './sourcing.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const origin = 'https://s2hcorp.com/';
const key = '5b1ed49791c49684fd67122808c98214';
const paths = [...sourceFiles,'magazine.html','magazine-food.html','magazine-beauty.html','magazine-living.html','', 'company.html', 'product.html', 'seller.html', 'brand.html', 'brand-partnership.html', 'contact.html', 'seller-guide.html', 'category-guide.html', 'faq.html', 'vendor-guide.html',instagramFiles[0],'quote-calculator.html','commission-calculator.html'];
// Include the exact public entities from this build after verifying the live sitemap.
const entities = [...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(m=>m[1]).filter(s=>s.startsWith(origin+'product-s2h-')||s.startsWith(origin+'showroom-'));
for (const url of entities) {
  const path=decodeURIComponent(new URL(url).pathname).slice(1);
  assert.ok(/^((product-s2h-\d+)|(showroom-[a-zA-Z가-힣0-9_-]+))\.html$/.test(path));
  const source=fs.readFileSync(path,'utf8');
  assert.ok(source.includes('<link rel="canonical" href="'+url+'">')&&source.includes('id="seoInitial'));
}
const urls = [...paths.map(p=>origin+p),...entities];
// Use the push diff to avoid resubmitting unchanged product and magazine URLs.
// For a manual full refresh the verified public manifest is still available.
function changedEntries(changed){
 const selected=urls.filter(u=>changed.has(decodeURIComponent(new URL(u).pathname.slice(1))||'index.html'));
 if(selected.length)return selected;
 // A sitemap/key refresh may need the full manifest. Templates, private pages and
 // workflow-only edits must not trigger another submission of the entire site.
 return changed.has('sitemap.xml')||changed.has(key+'.txt')?null:[];
}
function publishedChanges(){
 if(process.env.GITHUB_EVENT_NAME!=='push'||!process.env.GITHUB_EVENT_PATH)return null;
 const {before,after}=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
 if(![before,after].every(sha=>/^[0-9a-f]{40}$/.test(sha))||after!==process.env.GITHUB_SHA||/^0+$/.test(before))return null;
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:18000});
 try{
  try{git('cat-file','-e',before+'^{commit}')}catch{git('fetch','--no-tags','--depth=1','origin',before)}
  const changed=new Set(git('diff','--name-only','-z',before,after,'--').split('\0'));
  return changedEntries(changed);
 }catch{console.log('Push diff unavailable. Checking full manifest.');return null}
}
const batch=publishedChanges();
const submitUrls=batch||urls;
const marker=fs.readFileSync('index.html','utf8').match(/assets\/s2h-traffic\.js\?v=[\w-]+/)?.[0];
assert.ok(marker);
const request = async url => fetch(url, {signal: AbortSignal.timeout(20000), redirect:'error',cache:'no-store'});
async function ready() {
  const response = await request(origin+key+'.txt');
  assert.equal(response.status,200);
  assert.equal((await response.text()).trim(),key);
  const faq = await request(origin+'faq.html');
  assert.equal(faq.status,200);
  const faqHTML=await faq.text();
  assert.ok(faqHTML.includes('vendor-guide.html#comparison')&&faqHTML.includes(marker),'Waiting for this deployment');
  assert.ok(faqHTML.includes('id="vendor-selection"'),'Updated FAQ not deployed');
  const sitemap = await request(origin+'sitemap.xml');
  assert.equal(sitemap.status,200);
  const xml = await sitemap.text();
  for (const url of urls) assert.ok(xml.includes('<loc>'+url+'</loc>'),'Missing production sitemap URL: '+url);
  if(batch){
    for(let i=0;i<batch.length;i+=4)await Promise.all(batch.slice(i,i+4).map(async url=>{
      const path=decodeURIComponent(new URL(url).pathname.slice(1))||'index.html';
      const res=await request(url);
      assert.equal(res.status,200);
      assert.ok((await res.text()).trim()===fs.readFileSync(path,'utf8').trim(),'Waiting for current public copy of '+path);
    }));
  }
  const samples=[origin+'product.html',origin+'sourcing.html',origin+'sourcing-meals.html',...paths.filter(p=>p.startsWith('vendor-guide')||p.startsWith('magazine')||[...instagramFiles,'quote-calculator.html','commission-calculator.html'].includes(p)).map(p=>origin+p),entities.find(u=>u.startsWith(origin+'product-')),entities.find(u=>u.startsWith(origin+'showroom-'))];
  for(const u of samples.filter(Boolean)){
    const page=await request(u);
    assert.equal(page.status,200);
    const html=await page.text();
    if(u.includes('/product')){
      assert.ok(html.includes('product-answers.js?v=20261231-mag1'),'Waiting for product answers');
      if(entities.includes(u))assert.ok(html.includes('entity-seo.js?v=20261231-mag1'),'Waiting for product markup');
    }
    assert.ok(html.includes(marker)&&html.includes('<link rel="canonical" href="'+u+'">'),'Waiting for the public catalog');
  }
}
if(process.argv.includes('--test')){
  assert.ok(/^[a-f0-9]{32}$/.test(key));
  assert.ok(!urls.some(u=>/-(en|zh)\.html$/.test(u)));
  assert.deepEqual(changedEntries(new Set(['vendor-guide.html','instagram-sourcing.html'])),[origin+'vendor-guide.html',origin+'instagram-sourcing.html']);
  assert.equal(fs.readFileSync(key+'.txt','utf8').trim(),key);
  assert.equal(new Set(urls).size,urls.length);
  assert.ok(urls.every(url=>new URL(url).origin===new URL(origin).origin&&!url.includes('/admin/')));
  assert.deepEqual(changedEntries(new Set(['admin/index.html','privacy.html','404.html','product-detail.html','brand-showroom.html','terms.html','scripts/indexnow.mjs','.github/workflows/indexnow.yml'])),[]);
  assert.deepEqual(changedEntries(new Set(['sitemap.xml'])),null);
  assert.deepEqual(changedEntries(new Set(['index.html'])),[origin]);
  for(const url of urls){
    const file=decodeURIComponent(new URL(url).pathname.slice(1))||'index.html';
    assert.deepEqual(changedEntries(new Set([file,'admin/index.html'])),[url]);
  }
  console.log('Verified every public IndexNow entry, key and exclusions');process.exit(0);
}
if(!submitUrls.length){
  console.log('No changed public entry pages. No notification sent.');process.exit(0);
}
for(let attempt=1;;attempt++){
  try{await ready();break;}catch(error){if(attempt===12)throw error;console.log('Waiting for verified live deployment ('+attempt+'/12)');await new Promise(resolve=>setTimeout(resolve,30000));}
}
const result = await fetch('https://api.indexnow.org/indexnow',{
  method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
  body:JSON.stringify({host:'s2hcorp.com',key,keyLocation:origin+key+'.txt',urlList:submitUrls}),
  signal:AbortSignal.timeout(20000)
});
console.log('IndexNow HTTP '+result.status+' for '+submitUrls.length+' public entry URLs');
if(![200,202].includes(result.status))throw Error('IndexNow rejected submission: '+result.status);
if(result.status===202)console.log('Key validation pending; not proof of indexing.');
