// Verify the exact checked-in public build without contacting production.
import fs from 'node:fs';
import {instagramFiles,instagramTranslations} from '../scripts/instagram-locales.mjs';
import {examples,instagramPage} from '../scripts/partner-examples.mjs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const origin='https://s2hcorp.com/';
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const listed=new Set(urls),titles=new Set(),descriptions=new Set(),tree=new Map();
assert.equal(listed.size,urls.length);
const dir=JSON.parse(read('assets/catalog-layout.js').split('/* public-pages */')[1].split('/* end-pages */')[0]);
const entities=[...dir.products.map(id=>'product-'+id+'.html'),...Object.values(dir.brands)];
assert.deepEqual(new Set(entities),new Set(urls.filter(u=>/^https:\/\/s2hcorp.com\/(product-s2h-|showroom-)/.test(u)).map(u=>u.slice(origin.length))));
assert.ok(!listed.has(origin+'terms.html')&&read('terms.html').includes('content="noindex,follow"'));
assert.ok(read('admin/index.html').includes('content="noindex,nofollow"'));
assert.ok(!read('admin/index.html').includes('s2h-traffic.js?'));
const httpsGuard=read('index.html').match(/<script data-s2h-https>.*?<\/script>/)[0];
for(const u of urls){
 assert.ok(u.startsWith(origin)&&!u.includes('?')&&!u.includes('#')&&!u.includes('/admin/'),u);
 const file=decodeURIComponent(u.slice(origin.length))||'index.html';
 const html=read(file),head=html.split('</head>')[0];
 const title=head.match(/<title>([^<]+)<\/title>/)?.[1];
 const description=head.match(/<meta name="description" content="([^"]+)"/)?.[1];
 assert.ok(title&&description&&!titles.has(title)&&!descriptions.has(description),file);
 titles.add(title);descriptions.add(description);
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file);
 assert.equal(head.split('rel="canonical"').length,2,file);
 assert.ok(head.includes('<link rel="canonical" href="'+u+'">')&&head.includes('name="robots" content="index,follow'),file);
 assert.ok(head.includes('property="og:url" content="'+u+'"'),file);
 for(const tag of ['og:title','og:description','og:image','og:type','og:site_name','og:locale','twitter:card','twitter:title','twitter:description','twitter:image']){
  assert.equal(head.split('"'+tag+'"').length,2,file+' '+tag);
 }
 assert.equal(head.split('assets/s2h-traffic.js?').length,2,file);
 assert.ok(head.includes(httpsGuard)&&head.includes('assets/s2h-traffic.js?v=20261231-entry'),file);
 assert.ok(head.includes('data-s2h-https')&&head.indexOf('data-s2h-https')<head.indexOf('assets/s2h-traffic.js?'),file);
 assert.ok(head.includes('application/rss+xml'),file);
 const schema=[...head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 assert.ok(schema.length>0,file);
 const linked=new Set();
 for(const [,href] of html.replace(/<script\b[\s\S]*?<\/script>/g,'').matchAll(/<a\s[^>]*?href="([^"]+)"/g)){
  const link=new URL(href,u);
  if(link.origin+'/'!==origin)continue;
  link.hash='';link.search='';
  assert.notEqual(link.pathname,'/index.html',file+' should link to the canonical home');
  const target=link.href;
  if(/\/(product-s2h-|showroom-)/.test(link.pathname))assert.ok(listed.has(target),file+' stale product or brand link '+target);
  if(listed.has(target))linked.add(target);
 }
 tree.set(u,linked);
}
const reachable=new Set([origin]);
for(const url of reachable)for(const v of tree.get(url))reachable.add(v);
assert.deepEqual(reachable,listed,'Every URL in the sitemap must have a crawlable path from the homepage');
console.log('Verified '+urls.length+' public URLs, unique metadata, structured data, links and tracking.');
const sourceDoc=read('llms.txt');
assert.ok(!sourceDoc.includes('brand-showroom.html?')&&!sourceDoc.includes('product-detail.html?'));
const sourceUrls=[...sourceDoc.matchAll(/\]\((https:\/\/s2hcorp\.com\/[^)\n]+)\)/g)].map(m=>m[1]);
for(const u of sourceUrls)assert.ok(listed.has(u),u);
for(const e of entities)assert.ok(sourceUrls.includes(origin+e),'Missing source '+e);
const guide=read('category-guide.html');
assert.deepEqual([...guide.matchAll(/data-guide-product="([^"]+)"/g)].map(m=>m[1]).sort(),[...dir.products].sort());
const localized=['vendor-guide.html','vendor-guide-en.html','vendor-guide-zh.html'];
for(const group of [localized,instagramFiles])for(const page of group){
 const s=read(page);
 if(page===group[0]){
  assert.ok(listed.has(origin+page)&&sourceUrls.includes(origin+page));
  assert.ok(!s.includes('rel="alternate" hreflang=')&&!s.includes('aria-label="언어 선택"'));
  assert.ok(s.includes('datePublished')&&s.includes('dateModified')&&s.includes('assets/seller-kr.js'));
  const item=read('rss.xml').match(/<item>[\s\S]*?<\/item>/g).find(v=>v.includes('<link>'+origin+page+'</link>'));
  assert.ok(item.includes('<pubDate>')&&item.includes(s.match(/<title>[^<]+<\/title>/)[0]));
  for(const f of ['index.html','brand.html','product.html'])assert.ok(read(f).includes('href="'+page),f);
  continue;
 }
 assert.ok(!listed.has(origin+page)&&!sourceUrls.includes(origin+page));
 for(const [i,lang] of ['ko','en','zh-Hans','x-default'].entries()){
  assert.ok(s.includes('rel="alternate" hreflang="'+lang+'" href="'+origin+group[i%3]+'"'));
 }
}
const questions=new Set(),leads=new Set();
const data=JSON.parse(read('data/products.json'));
const psyllium=data.find(p=>p.id==='s2h-005');
const duplicatePrefix='/cdn/uncategorized/20261204-0820';
assert.ok(psyllium.gallery.length&&!psyllium.detailImages.some(src=>src.includes(duplicatePrefix)),'CLA sheets in psyllium');

for(const e of entities){
 const s=read(decodeURIComponent(e));
 const schema=JSON.parse(s.match(/<script type="application\/ld\+json" id="s2h-entity-schema">([\s\S]+?)<\/script>/)[1]);
 const faq=schema['@graph'].find(x=>x['@type']==='FAQPage');
 const esc=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
 const lead=s.match(/<h2 class="answer-heading">([^<]+)<\/h2><p class="answer-text">([^<]+)<\/p>/);
 if(lead){
  const [first]=faq.mainEntity,product=schema['@graph'].find(o=>o['@type']==='Product');
  assert.equal(lead[1],esc(first.name));assert.equal(lead[2],esc(first.acceptedAnswer.text));
  assert.equal(product.description,first.acceptedAnswer.text);
  assert.ok(!leads.has(product.description)&&s.includes('id="initial-product-story"')&&s.includes('product-answers.js?v=20261231-mag1'));
  assert.ok(s.includes('<meta name="description" content="'+esc(product.description)));
  leads.add(product.description);
 }
 for(const [i,q] of faq.mainEntity.entries()){
  if(!lead||i!==0)assert.ok(s.includes('<h3>'+esc(q.name)+'</h3><p>'+esc(q.acceptedAnswer.text)+'</p>'),e);
  assert.ok(!questions.has(q.name),e+' repeated question '+q.name);
  questions.add(q.name);
 }
}
const annotated=Array.from(guide.matchAll(/data-guide-product="([^"]+)"[^>]*>[^<]*<\/a><small>([^<]+)<\/small>/g));
assert.equal(annotated.length,leads.size);assert.equal(new Set(annotated.map(m=>m[2])).size,leads.size);
console.log('Verified '+leads.size+' original product answers in HTML and JSON-LD.');
console.log('Verified '+questions.size+' FAQ entries against rendered text, canonical product and showroom sources and reciprocal language tags.');
const choices=JSON.parse(read('data/sourcing.json'));
assert.deepEqual(choices.map(p=>p.id),dir.products);
const choiceIds=new Set(dir.products);
const choicePages=urls.filter(url=>url.startsWith(origin+'sourcing'));
assert.equal(choicePages.length,7);
let sourcingAnswers=0;
for(const url of choicePages){
 const file=url.slice(origin.length),body=read(file);
 assert.ok(read('rss.xml').includes('<link>'+url+'</link>')&&sourceUrls.includes(url));
 const pageIDs=Array.from(body.matchAll(/data-choice="([^"]+)"/g),m=>m[1]);
 assert.ok(pageIDs.length&&pageIDs.every(id=>choiceIds.has(id)));
 if(file==='sourcing.html')assert.deepEqual(pageIDs,dir.products);
 const graph=JSON.parse(body.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 assert.deepEqual(graph[0].mainEntity.itemListElement.map(e=>e.url),pageIDs.map(id=>origin+'product-'+id+'.html'));
 for(const q of graph.find(o=>o['@type']==='FAQPage').mainEntity){
  assert.ok(body.includes('<h3>'+q.name+'</h3><p>'+q.acceptedAnswer.text+'</p>'));
  sourcingAnswers++;
 }
}
console.log('Verified all sourcing collections and '+sourcingAnswers+' visible sourcing answers.');

const normalize=v=>v.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
let partnerAnswers=0;
for(const name of [...localized,'commission-calculator.html',...instagramFiles,'seller.html','brand-partnership.html','seller-guide.html','faq.html']){
 const doc=read(name);
 const visible=normalize(doc.split('<body')[1].replace(/<script\b[\s\S]*?<\/script>/g,'').replace(/<[^>]*>/g,''));
 const graph=[...doc.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>{
  const item=JSON.parse(m[1]);return item['@graph']||[item];
 });
 const faq=graph.find(o=>[o['@type']].flat().includes('FAQPage'));
 assert.ok(faq?.mainEntity?.length,name+' missing answers');
 for(const q of faq.mainEntity){
  assert.ok(visible.includes(normalize(q.name))&&visible.includes(normalize(q.acceptedAnswer.text)),name+' missing '+q.name);
  partnerAnswers++;
 }
 if(localized.includes(name)||instagramFiles.includes(name)){
  const ids=[...doc.matchAll(/data-pid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,2*(doc.match(/data-pair="/g)||[]).length,name+' incomplete pair');
  for(const id of ids)assert.ok(choiceIds.has(id)&&doc.includes('href="product-'+id+'.html"'),name+' invalid product '+id);
 }
}
console.log('Verified '+partnerAnswers+' visible partnership answers and public example links.');

const shelf=read('index.html').split('<!--home:begin-->')[1].split('<!--home:end-->')[0];
const homeLinks=Array.from(shelf.matchAll(/class="s05-card" href="product-(s2h-\d+).html"/g),m=>m[1]);
assert.ok(homeLinks.length>0&&homeLinks.every(id=>choiceIds.has(id)));
for(const page of localized)assert.ok(read(page).includes('category-guide.html#range')&&read(page).includes(String(choiceIds.size)));
assert.ok(guide.includes('<strong>'+choiceIds.size+'종</strong>'));
for(const file of ['meals','living','snacks','drinks','beauty','health']){
 const content=read('sourcing-'+file+'.html');
 const comparison=content.match(/data-examples="([^"]+)"/);
 if(!comparison)continue;
 for(const id of comparison[1].split(','))assert.ok(choiceIds.has(id)&&content.includes('data-choice="'+id+'"')&&content.includes('href="product-'+id+'.html"'));
}
assert.ok(listed.has(origin+'commission-calculator.html')&&sourceUrls.includes(origin+'commission-calculator.html'));
assert.ok(read('rss.xml').includes('<link>'+origin+'commission-calculator.html</link>'));
console.log('Verified the home collection, sourcing comparisons and settlement calculator.');

const pairs=examples(choices,p=>p);
const renderInstagram=rows=>instagramTranslations(instagramPage(read(instagramFiles[0]),rows),rows);
const full=renderInstagram(pairs),empty=renderInstagram([]);
for(const [i,name] of instagramFiles.entries()){
 assert.equal(full[name],read(name),'Regenerate '+name);
 assert.equal(listed.has(origin+name),i===0);assert.equal(sourceUrls.includes(origin+name),i===0);
 assert.ok(read(localized[i]).includes('href="'+name+'"')&&read(name).includes('href="'+localized[i]+'"'));
 assert.ok(!empty[name].includes('product-s2h-')&&!empty[name].includes('data-pair='),name+' stale product example or schema link');
}
console.log('Verified localized Instagram guide rebuilds, reciprocal links and removal of unavailable examples.');
