import fs from 'node:fs';
import assert from 'node:assert/strict';
const origin = 'https://s2hcorp.com/';
const key = '5b1ed49791c49684fd67122808c98214';
const paths = ['', 'company.html', 'product.html', 'seller.html', 'brand.html', 'brand-partnership.html', 'contact.html', 'seller-guide.html', 'category-guide.html', 'faq.html'];
const urls = paths.map(p => origin+p);
const request = async url => fetch(url, {signal: AbortSignal.timeout(20000), redirect:'error',cache:'no-store'});
async function ready() {
  const response = await request(origin+key+'.txt');
  assert.equal(response.status,200);
  assert.equal((await response.text()).trim(),key);
  const faq = await request(origin+'faq.html');
  assert.equal(faq.status,200);
  assert.ok((await faq.text()).includes('id="vendor-selection"'),'Updated FAQ not deployed');
  const sitemap = await request(origin+'sitemap.xml');
  assert.equal(sitemap.status,200);
  const xml = await sitemap.text();
  for (const url of urls) assert.ok(xml.includes('<loc>'+url+'</loc>'),'Missing production sitemap URL: '+url);
}
if(process.argv.includes('--test')){
  assert.ok(/^[a-f0-9]{32}$/.test(key));
  assert.equal(fs.readFileSync(key+'.txt','utf8').trim(),key);
  assert.equal(new Set(urls).size,urls.length);
  assert.ok(urls.every(url=>new URL(url).origin===new URL(origin).origin&&!url.includes('/admin/')));
  console.log('IndexNow public URL list and key verified');process.exit(0);
}
for(let attempt=1;;attempt++){
  try{await ready();break;}catch(error){if(attempt===12)throw error;console.log('Waiting for verified live deployment ('+attempt+'/12)');await new Promise(resolve=>setTimeout(resolve,30000));}
}
const result = await fetch('https://api.indexnow.org/indexnow',{
  method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
  body:JSON.stringify({host:'s2hcorp.com',key,keyLocation:origin+key+'.txt',urlList:urls}),
  signal:AbortSignal.timeout(20000)
});
console.log('IndexNow HTTP '+result.status+' for '+urls.length+' public entry URLs');
if(![200,202].includes(result.status))throw Error('IndexNow rejected submission: '+result.status);
if(result.status===202)console.log('Key validation pending; not proof of indexing.');
