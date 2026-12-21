import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const root=process.cwd(), out=path.resolve(root,'_seo_site'), origin='https://s2hcorp.com/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
const rows=JSON.parse(read('data/products.json'));
const win={};
const layoutCode=read('assets/catalog-layout.js'), mark='window.S2HCatalogLayout=(async()=>';
assert.ok(layoutCode.includes(mark));
vm.runInNewContext(layoutCode.slice(0,layoutCode.indexOf(mark))+'})();',{window:win,document:{currentScript:{src:origin+'assets/catalog-layout.js'}},URL});
const seoCode=read('assets/entity-seo.js');
vm.runInNewContext(seoCode,{window:win});
const seo=win.S2HSeo;
const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
function decode(v){
 if('nullValue' in v)return null;
 if('stringValue' in v)return v.stringValue;
 if('booleanValue' in v)return v.booleanValue;
 if('integerValue' in v)return Number(v.integerValue);
 if('doubleValue' in v)return Number(v.doubleValue);
 if('timestampValue' in v)return Date.parse(v.timestampValue);
 if('arrayValue' in v)return (v.arrayValue.values||[]).map(decode);
 if('mapValue' in v)return Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,decode(x)]));
 throw Error('Unsupported catalog field type');
}
async function liveLayout(){
 const cfg=read('assets/firebase-settings.js');
 const project=cfg.match(/projectId:\s*["']([^"']+)["']/)?.[1];
 assert.ok(project&&/^[a-z0-9-]+$/.test(project));
 const res=await fetch('https://firestore.googleapis.com/v1/projects/'+project+'/databases/(default)/documents/catalogLayout/public',{signal:AbortSignal.timeout(20000),cache:'no-store'});
 assert.ok(res.ok,'Public catalog request failed: '+res.status);
 const d=await res.json(); assert.ok(map(d.fields),'Public layout is missing');
 const allowed=['hidden','trashedProducts','purgedProducts','productEdits','newProducts'];
 const result=Object.fromEntries(allowed.filter(k=>k in d.fields).map(k=>[k,decode(d.fields[k])]));
 assert.ok(Array.isArray(result.hidden),'Public layout does not contain explicit hidden list');
 for(const k of allowed.slice(1)){if(!(k in result))result[k]={};assert.ok(map(result[k]),'Invalid '+k);}
 return result;
}
function publicRows(layout){
 assert.ok(Array.isArray(layout.hidden)&&map(layout.trashedProducts)&&map(layout.purgedProducts)&&map(layout.productEdits)&&map(layout.newProducts));
 const result=win.S2HApplyProductEdits(rows,layout).filter(p=>/^s2h-\d+$/.test(p.id)&&!layout.hidden.includes(p.id)&&!layout.trashedProducts[p.id]&&!layout.purgedProducts[p.id]&&typeof p.name==='string'&&p.name.trim());
 assert.ok(new Set(result.map(p=>p.id)).size===result.length,'Duplicate product ID');
 return result;
}
const filename=p=>'product-'+p.id+'.html';
const url=p=>origin+filename(p);
const img=v=>typeof v==='string'&&/^https:\/\//i.test(v)?v:'';
const replace=(s,needle,value)=>{assert.ok(s.includes(needle),'Template marker missing: '+needle.slice(0,60));return s.replace(needle,()=>value);};
const template=read('product-detail.html');
function page(p){
 const {title,desc}=seo.productMeta(p), sale=seo.retailInfo(p), body=p.descriptionStatus!=='needs-review'&&p.description||p.summaryStatus!=='needs-review'&&p.summary||'';
 const image=img(p.thumbnail), faq=seo.purchaseFaq(p);
 const item={'@type':'Product','@id':url(p)+'#product',name:p.name,sku:p.id,category:p.category,url:url(p),description:body||p.name};
 if(image)item.image=image;if(p.brand)item.brand={'@type':'Brand',name:p.brand};
 const graph={'@context':'https://schema.org','@graph':[{'@type':'WebPage','@id':url(p)+'#webpage',name:title,url:url(p),description:desc,inLanguage:'ko-KR',mainEntity:{'@id':item['@id']}},item,{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'S2H',item:origin},{'@type':'ListItem',position:2,name:'공동구매 제품',item:origin+'product.html'},{'@type':'ListItem',position:3,name:p.name,item:url(p)}]},{'@type':'FAQPage','@id':url(p)+'#purchase-faq',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]};
 let html=template.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(title)+'</title>').replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+esc(desc)+'">');
 html=replace(html,'<link rel="icon" href="favicon.svg">','<link rel="canonical" href="'+esc(url(p))+'"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+esc(url(p))+'"><meta property="og:image" content="'+esc(image||origin+'assets/social-preview-blue.png?v=20261217')+'"><script type="application/ld+json" id="s2h-entity-schema">'+json(graph)+'</script><link rel="icon" href="favicon.svg">');
 const initial='<section id="seoInitialProduct" class="r-editorial" aria-label="제품 소개">'+(image?'<div><img src="'+esc(image)+'" alt="'+esc(p.name)+'" width="480" height="600" style="width:100%;height:auto;object-fit:contain"></div>':'')+'<div class="r-editorial-info"><header class="r-title"><div><p>'+esc(p.category)+'</p><h1>'+esc(p.name)+'</h1></div></header><section class="r-overview"><div class="r-overview-copy"><h2>제품 소개</h2><p>'+esc(body||p.name+' 제품 정보')+'</p></div><p><a href="product.html?request='+Number(p.id.split('-').pop())+'">공동구매 진행 문의</a></p>'+(sale?'<p><a href="'+esc(sale.url)+'" rel="noopener noreferrer">제품 판매 링크</a></p>':'')+'</section><section aria-label="공동구매 자주 묻는 질문"><h2>공동구매 FAQ</h2>'+faq.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')+'</section></div></section>';
 html=replace(html,'<p id="detailStatus" role="status">',initial+'<p id="detailStatus" role="status">');
 html=replace(html,'const id=new URLSearchParams(location.search).get("id")||"";','const id='+json(p.id)+';');
 html=replace(html,'status.hidden=true;$("detailBody").hidden=false','document.getElementById("seoInitialProduct")?.remove();status.hidden=true;$("detailBody").hidden=false');
 html=replace(html,'if(!p||layout?.hidden?.includes(p.id)){','if(!p||layout?.hidden?.includes(p.id)){document.getElementById("seoInitialProduct")?.remove();document.getElementById("s2h-entity-schema")?.remove();');
 html=replace(html,'.catch(()=>{status.textContent="제품 정보를 불러오지 못했습니다. 새로고침해 주세요."})','.catch(()=>{document.getElementById("seoInitialProduct")?.remove();document.getElementById("s2h-entity-schema")?.remove();status.textContent="제품 정보를 불러오지 못했습니다. 새로고침해 주세요."})');
 html=html.replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript><p>최신 상품 정보와 다운로드 기능을 이용하려면 JavaScript를 활성화해 주세요.</p></noscript>');
 assert.ok(html.includes('<h1>'+esc(p.name)+'</h1>')&&html.includes('href="'+url(p)+'"'));
 return html;
}
const fixture={hidden:[rows[0].id],trashedProducts:{[rows[1].id]:true},purgedProducts:{[rows[2].id]:true},productEdits:{[rows[3].id]:{name:'테스트 <상품>'}},newProducts:{}};
const checks=publicRows(fixture);assert.ok(!checks.some(p=>fixture.hidden.includes(p.id)||fixture.trashedProducts[p.id]||fixture.purgedProducts[p.id]));const fixturePage=page(checks.find(p=>p.id===rows[3].id));assert.ok(fixturePage.includes('테스트 &lt;상품&gt;'));const fixtureGraph=JSON.parse(fixturePage.match(/<script type="application\/ld\+json" id="s2h-entity-schema">([\s\S]*?)<\/script>/)[1]);const fixtureFaq=fixtureGraph['@graph'].find(x=>x['@type']==='FAQPage');assert.ok(fixtureFaq.mainEntity.length>0&&fixtureFaq.mainEntity.every(q=>fixturePage.includes('<h3>'+esc(q.name)+'</h3><p>'+esc(q.acceptedAnswer.text)+'</p>')),'Static FAQ visible text must match structured data');
if(process.argv.includes('--test')){console.log('Static product generation fixture passed');process.exit(0);}
const layout=await liveLayout(), products=publicRows(layout);
assert.ok(products.length>0,'No visible products; refuse deployment');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const entry of fs.readdirSync(root,{withFileTypes:true})){
 if((entry.isFile()&&(/\.html$/.test(entry.name)||['CNAME','favicon.svg','robots.txt','sitemap.xml','rss.xml','llms.txt','5b1ed49791c49684fd67122808c98214.txt'].includes(entry.name)))||(entry.isDirectory()&&['assets','data','admin'].includes(entry.name)))fs.cpSync(path.join(root,entry.name),path.join(out,entry.name),{recursive:true});
}
for(const p of products)fs.writeFileSync(path.join(out,filename(p)),page(p));
const ids=products.map(p=>p.id);
const oldUrl='base+"product-detail.html?id="+encodeURIComponent(p.id)';
const newUrl='base+(staticIds.has(p.id)?"product-"+p.id+".html":"product-detail.html?id="+encodeURIComponent(p.id))';
const patchedSeo=replace(seoCode,'function product(p){const url='+oldUrl,'const staticIds=new Set('+json(ids)+');function product(p){const url='+newUrl);
fs.writeFileSync(path.join(out,'assets/entity-seo.js'),patchedSeo);
let catalog=read('product.html');
catalog=catalog.replace(/<noscript>[\s\S]*?<\/noscript>/,()=>'<noscript><p>공동구매 상품 목록</p><ul>'+products.map(p=>'<li><a href="'+filename(p)+'">'+esc(p.name)+'</a> · '+esc(p.category)+'</li>').join('')+'</ul></noscript>');
catalog=catalog.replace(/(<script[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(all,a,b,c)=>{const j=JSON.parse(b),list=j['@graph']?.find(x=>x['@type']==='ItemList');if(!list)return all;list.numberOfItems=products.length;list.itemListElement=products.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:url(p)}));return a+json(j)+c});
catalog=replace(catalog,'button.href="product-detail.html?id=s2h-"+String(p.id).padStart(3,"0");','const canonicalId="s2h-"+String(p.id).padStart(3,"0");button.href='+json(ids)+'.includes(canonicalId)?"product-"+canonicalId+".html":"product-detail.html?id="+canonicalId;');
fs.writeFileSync(path.join(out,'product.html'),catalog);
let sitemap=read('sitemap.xml').replace(/^\s*<url><loc>https:\/\/s2hcorp\.com\/product-detail\.html\?id=[^<]+<\/loc><\/url>\s*$/gm,'');
sitemap=replace(sitemap,'</urlset>',products.map(p=>'  <url><loc>'+url(p)+'</loc></url>').join('\n')+'\n</urlset>');
fs.writeFileSync(path.join(out,'sitemap.xml'),sitemap);
fs.writeFileSync(path.join(out,'.nojekyll'),'');
console.log('Prepared '+products.length+' visible product pages. No repository data changed.');
