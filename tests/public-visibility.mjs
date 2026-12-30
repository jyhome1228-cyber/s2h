// Verify the exact checked-in public build without contacting production.
import fs from 'node:fs';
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
 assert.ok(head.includes('application/rss+xml'),file);
 const schema=[...head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 assert.ok(schema.length>0,file);
 const linked=new Set();
 for(const [,href] of html.replace(/<script\b[\s\S]*?<\/script>/g,'').matchAll(/<a\s[^>]*?href="([^"]+)"/g)){
  const link=new URL(href,u);
  if(link.origin+'/'!==origin)continue;
  link.hash='';link.search='';
  const target=link.href===origin+'index.html'?origin:link.href;
  if(/\/(product-s2h-|showroom-)/.test(link.pathname))assert.ok(listed.has(target),file+' stale product or brand link '+target);
  if(listed.has(target))linked.add(target);
 }
 tree.set(u,linked);
}
const reachable=new Set([origin]);
for(const url of reachable)for(const v of tree.get(url))reachable.add(v);
assert.deepEqual(reachable,listed,'Every URL in the sitemap must have a crawlable path from the homepage');
console.log('Verified '+urls.length+' public URLs, unique metadata, structured data, links and tracking.');
