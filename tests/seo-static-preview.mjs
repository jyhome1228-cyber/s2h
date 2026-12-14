// Preview only: requires a fresh, explicitly supplied public catalog layout snapshot.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import assert from 'node:assert/strict';
const read = p => JSON.parse(fs.readFileSync(p,'utf8'));
const rows = read('data/products.json');
const win = {};
const layoutCode = fs.readFileSync('assets/catalog-layout.js','utf8');
const marker = 'window.S2HCatalogLayout=(async()=>';
assert.ok(layoutCode.includes(marker));
vm.runInNewContext(layoutCode.slice(0,layoutCode.indexOf(marker))+'})();',{window:win,document:{currentScript:{src:'https://s2hcorp.com/assets/catalog-layout.js'}},URL});
vm.runInNewContext(fs.readFileSync('assets/entity-seo.js','utf8'),{window:win});
function publicRows(layout){
 assert.ok(layout && Array.isArray(layout.hidden) && layout.trashedProducts && layout.purgedProducts && layout.productEdits && layout.newProducts, 'Explicit complete public layout required');
 return win.S2HApplyProductEdits(rows,layout).filter(p=>/^s2h-\d+$/.test(p.id)&&!layout.hidden.includes(p.id)&&!layout.trashedProducts[p.id]&&!layout.purgedProducts[p.id]&&typeof p.name==='string'&&p.name.trim());
}
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(p){
 const {title,desc}=win.S2HSeo.productMeta(p);
 const url='https://s2hcorp.com/product-detail.html?id='+encodeURIComponent(p.id);
 const body=p.descriptionStatus!=='needs-review'&&p.description||p.summaryStatus!=='needs-review'&&p.summary||'';
 const faq=win.S2HSeo.purchaseFaq(p);
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+esc(url)+'"></head><body><main><h1>'+esc(p.name)+'</h1><p>'+esc(p.category)+'</p><p>'+esc(body)+'</p><section><h2>공동구매 안내</h2>'+faq.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')+'</section><a href="'+esc(url)+'">최신 제품 정보 및 제휴 문의</a></main></body></html>';
}
const fixture={hidden:[rows[0].id],trashedProducts:{[rows[1].id]:true},purgedProducts:{[rows[2].id]:true},productEdits:{[rows[3].id]:{name:'테스트 <상품>'}},newProducts:{}};
const test=publicRows(fixture);
assert.ok(!test.some(p=>fixture.hidden.includes(p.id)||fixture.trashedProducts[p.id]||fixture.purgedProducts[p.id]));
assert.ok(render(test.find(p=>p.id===rows[3].id)).includes('테스트 &lt;상품&gt;'));
assert.throws(()=>publicRows({}));
if(!process.argv[2]){console.log('Preview tests passed; no files published');process.exit(0);}
const envelope=read(process.argv[2]);
assert.ok(Number.isFinite(Date.parse(envelope.capturedAt))&&Date.now()-Date.parse(envelope.capturedAt)>=0&&Date.now()-Date.parse(envelope.capturedAt)<300000,'Snapshot must be less than five minutes old');
const output=fs.mkdtempSync(path.join(os.tmpdir(),'s2h-seo-preview-'));
for(const p of publicRows(envelope.layout))fs.writeFileSync(path.join(output,p.id+'.html'),render(p));
console.log('Non-indexable local preview: '+output);
