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
 const result=Object.fromEntries([...allowed,'order','brandOrder','showroomProducts'].filter(k=>k in d.fields).map(k=>[k,decode(d.fields[k])]));
 assert.ok(Array.isArray(result.hidden),'Public layout does not contain explicit hidden list');
 for(const k of allowed.slice(1)){if(!(k in result))result[k]={};assert.ok(map(result[k]),'Invalid '+k);}
 for(const key of ['order','brandOrder'])assert.ok(!result[key]||Array.isArray(result[key]));
 assert.ok(!result.showroomProducts||map(result.showroomProducts));
 return result;
}
function publicRows(layout){
 assert.ok(Array.isArray(layout.hidden)&&map(layout.trashedProducts)&&map(layout.purgedProducts)&&map(layout.productEdits)&&map(layout.newProducts));
 const result=win.S2HApplyProductEdits(rows,layout).filter(p=>/^s2h-\d+$/.test(p.id)&&!layout.hidden.includes(p.id)&&!layout.trashedProducts[p.id]&&!layout.purgedProducts[p.id]&&typeof p.name==='string'&&p.name.trim());
 assert.ok(new Set(result.map(p=>p.id)).size===result.length,'Duplicate product ID');
 const position=new Map((layout.order||[]).map((id,i)=>[id,i]));
 return result.sort((a,b)=>(position.get(a.id)??99999)-(position.get(b.id)??99999));
}
const filename=p=>'product-'+p.id+'.html';
const url=p=>origin+filename(p);
const img=v=>typeof v==='string'&&/^https:\/\//i.test(v)?v:'';
const replace=(s,needle,value)=>{assert.ok(s.includes(needle),'Template marker missing: '+needle.slice(0,60));return s.replace(needle,()=>value);};
// Serve readable content without JavaScript. With JavaScript, check the live
// publication state before drawing any item, just as the original pages do.
function liveFirst(html){
 return replace(html,'</head>','<style>@media (scripting:enabled){#seoInitialProduct,#seoInitialBrand{display:none!important}}</style></head>');
}
const template=read('product-detail.html');
function shareMeta(title,desc,image){
 return '<meta property="og:site_name" content="S2H CORPORATION"><meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:image:alt" content="'+esc(title)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+esc(image)+'">';
}
function page(p,showroom){
 const brandLink=showroom?'<p><a href="'+esc(showroom)+'">'+esc(p.brand)+' 브랜드관</a></p>':'';
 const {title,desc}=seo.productMeta(p), sale=seo.retailInfo(p), body=p.descriptionStatus!=='needs-review'&&p.description||p.summaryStatus!=='needs-review'&&p.summary||'';
 const image=img(p.thumbnail), faq=seo.purchaseFaq(p);
 const item={'@type':'Product','@id':url(p)+'#product',name:p.name,sku:p.id,category:p.category,url:url(p),description:body||p.name};
 if(image)item.image=image;if(p.brand)item.brand={'@type':'Brand',name:p.brand};
 const graph={'@context':'https://schema.org','@graph':[{'@type':'WebPage','@id':url(p)+'#webpage',name:title,url:url(p),description:desc,inLanguage:'ko-KR',isPartOf:{'@id':origin+'#website'},mainEntity:{'@id':item['@id']}},item,{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'S2H',item:origin},{'@type':'ListItem',position:2,name:'공동구매 제품',item:origin+'product.html'},{'@type':'ListItem',position:3,name:p.name,item:url(p)}]},{'@type':'FAQPage','@id':url(p)+'#purchase-faq',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]};
 let html=template.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(title)+'</title>').replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+esc(desc)+'">');
 html=replace(html,'<link rel="icon" href="favicon.svg">','<link rel="canonical" href="'+esc(url(p))+'"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+esc(url(p))+'"><meta property="og:image" content="'+esc(image||origin+'assets/social-preview-blue.png?v=20261217')+'"><script type="application/ld+json" id="s2h-entity-schema">'+json(graph)+'</script><link rel="icon" href="favicon.svg">');
 html=replace(html,'</head>',shareMeta(title,desc,image||origin+'assets/social-preview-blue.png?v=20261217')+'</head>');
 const initial='<section id="seoInitialProduct" class="r-editorial" aria-label="제품 소개">'+(image?'<div><img src="'+esc(image)+'" alt="'+esc(p.name)+'" width="480" height="600" style="width:100%;height:auto;object-fit:contain"></div>':'')+'<div class="r-editorial-info"><header class="r-title"><div><p>'+esc(p.category)+'</p><h1>'+esc(p.name)+'</h1>'+brandLink+'</div></header><section class="r-overview"><div class="r-overview-copy"><h2>제품 소개</h2><p>'+esc(body||p.name+' 제품 정보')+'</p></div><p><a href="product.html?request='+Number(p.id.split('-').pop())+'">공동구매 진행 문의</a></p>'+(sale?'<p><a href="'+esc(sale.url)+'" rel="noopener noreferrer">제품 판매 링크</a></p>':'')+'</section><section aria-label="공동구매 자주 묻는 질문"><h2>공동구매 FAQ</h2>'+faq.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')+'</section></div></section>';
 html=replace(html,'<p id="detailStatus" role="status">',initial+'<p id="detailStatus" role="status">');
 html=replace(html,'const id=new URLSearchParams(location.search).get("id")||"";','const id='+json(p.id)+';');
 html=replace(html,'status.hidden=true;$("detailBody").hidden=false','document.getElementById("seoInitialProduct")?.remove();status.hidden=true;$("detailBody").hidden=false');
 html=replace(html,'<h1 id="detailName"></h1>','<span id="detailName"></span>');
 html=replace(html,'$("detailName").textContent=p.name;', 'const heading=document.createElement("h1");heading.id="detailName";heading.textContent=p.name;$("detailName").replaceWith(heading);');

 html=html.replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript><style>#detailStatus{display:none}</style><p>최신 상품 정보와 다운로드 기능을 이용하려면 JavaScript를 활성화해 주세요.</p></noscript>');
 assert.ok(html.includes('<h1>'+esc(p.name)+'</h1>')&&html.includes('href="'+url(p)+'"'));
 return liveFirst(html);
}
const brandTemplate=read('brand-showroom.html');
const profiles=JSON.parse(brandTemplate.split('const profiles=')[1].split(';const english=')[0]);
function groupBrands(products,layout){
 const groups=new Map(),rank=new Map((layout.brandOrder||[]).map((name,i)=>[name,i]));
 for(const p of products){
  if(!p.brand || layout.showroomProducts?.[p.brand]?.hidden?.includes(p.id))continue;
  if(!groups.has(p.brand))groups.set(p.brand,[]);
  groups.get(p.brand).push(p);
 }
 for(const [name,items] of groups){
  const order=new Map((layout.showroomProducts?.[name]?.order||[]).map((id,i)=>[id,i]));
  items.sort((a,b)=>(order.get(a.id)??999)-(order.get(b.id)??999)||(a.priorityRank??999)-(b.priorityRank??999));
 }
 return [...groups].sort(([a],[b])=>(rank.get(a)??999)-(rank.get(b)??999)||a.localeCompare(b,'ko'));
}
function brandFile(name){
 const slug=Array.from(name.normalize('NFC')).map(c=>/[가-힣A-Za-z0-9-]/.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('');
 assert.ok(slug && Buffer.byteLength(slug)<=215);
 return 'showroom-'+slug+'.html';
}
const brandPath=name=>encodeURIComponent(brandFile(name));
function brandPage(name,items){
 const href=origin+brandPath(name);
 const title=name+' 공동구매 상품·인플루언서 공구 제휴 | S2H';
 const description=profiles[name]?.[2] || 'S2H에서 소개하는 '+name+'의 제품을 만나보세요. 제품별 상세 정보와 공동구매 자료를 확인할 수 있습니다.';
 const desc=description+' S2H에서 브랜드 상품 소싱과 공동구매 진행을 문의할 수 있습니다.';
 const faq=seo.brandFaq(name,items),preview=img(items[0].thumbnail)||origin+'assets/social-preview-blue.png';
 const graph={'@context':'https://schema.org','@graph':[
  {'@type':'CollectionPage','@id':href+'#webpage',url:href,name:title,description:desc,inLanguage:'ko-KR',isPartOf:{'@id':origin+'#website'},about:{'@type':'Brand',name}},
  {'@type':'ItemList',name:name+' 공동구매 제품',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:url(p)}))},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'S2H',item:origin},{'@type':'ListItem',position:2,name:'브랜드',item:origin+'brand.html'},{'@type':'ListItem',position:3,name,item:href}]},
  {'@type':'FAQPage',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
 ]};
 let html=brandTemplate.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(title)+'</title>').replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+esc(desc)+'">');
 const meta='<link rel="canonical" href="'+href+'"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+href+'"><meta property="og:image" content="'+esc(preview)+'"><script type="application/ld+json" id="s2h-entity-schema">'+json(graph)+'</script>';
 html=replace(html,'</head>',meta+shareMeta(title,desc,preview)+'</head>');
 const initial='<section id="seoInitialBrand"><h1>'+esc(name)+'</h1><p>'+esc(description)+'</p><ul>'+items.map(p=>'<li><a href="'+filename(p)+'">'+esc(p.name)+'</a></li>').join('')+'</ul><h2>공동구매 제휴 FAQ</h2>'+faq.map(([q,a])=>'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')+'</section>';
 html=replace(html,'<p id="showroomStatus" class="showroom-status" role="status">브랜드 정보를 불러오는 중입니다.</p>',initial+'<p id="showroomStatus" class="showroom-status" role="status">브랜드 정보를 불러오는 중입니다.</p>');
 html=replace(html,'const name=new URLSearchParams(location.search).get("brand")||"";','const name='+json(name)+';');
 html=replace(html,'<h1 id="showroomName"></h1>','<span id="showroomName"></span>');
 html=replace(html,'$("showroomName").textContent=name;', 'const heading=document.createElement("h1");heading.id="showroomName";heading.textContent=name;$("showroomName").replaceWith(heading);');
 html=replace(html,'$("showroomBody").hidden=false;', '$("seoInitialBrand")?.remove();$("showroomBody").hidden=false;');
 return liveFirst(html.replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript><style>#showroomStatus{display:none}</style></noscript>'));
}
function brandCard([name,items]){
 const [p,q=p]=items;
 return '<article class="s09-brand" data-categories="'+esc([...new Set(items.map(x=>x.category))].join('|'))+'"><a class="r36-brand-card" href="'+brandPath(name)+'"><div class="s09-brand-photo"><img src="'+esc(img(p.thumbnail))+'" alt="'+esc(p.name)+'" loading="lazy" decoding="async"><img class="r77-brand-alt" src="'+esc(img(q.thumbnail))+'" alt="'+esc(q.name)+'" loading="lazy" decoding="async"><span class="r77-hover-label">'+esc(q.name)+'</span></div><div class="r36-brand-label"><h3>'+esc(name)+'</h3><span>'+items.length+'개 제품</span></div><p class="r77-brand-description">'+esc(name)+'의 공동구매 상품을 만나보세요.</p></a></article>';
}
const fixture={hidden:[rows[0].id],trashedProducts:{[rows[1].id]:true},purgedProducts:{[rows[2].id]:true},productEdits:{[rows[3].id]:{name:'테스트 <상품>'}},newProducts:{}};
const checks=publicRows(fixture);assert.ok(!checks.some(p=>fixture.hidden.includes(p.id)||fixture.trashedProducts[p.id]||fixture.purgedProducts[p.id]));const fixturePage=page(checks.find(p=>p.id===rows[3].id));assert.ok(fixturePage.includes('테스트 &lt;상품&gt;'));const fixtureGraph=JSON.parse(fixturePage.match(/<script type="application\/ld\+json" id="s2h-entity-schema">([\s\S]*?)<\/script>/)[1]);const fixtureFaq=fixtureGraph['@graph'].find(x=>x['@type']==='FAQPage');assert.ok(fixtureFaq.mainEntity.length>0&&fixtureFaq.mainEntity.every(q=>fixturePage.includes('<h3>'+esc(q.name)+'</h3><p>'+esc(q.acceptedAnswer.text)+'</p>')),'Static FAQ visible text must match structured data');
const sample={...checks[0],brand:'샘플',name:'A & B'};
assert.equal(groupBrands([sample],{showroomProducts:{'샘플':{hidden:[sample.id]}}}).length,0);
assert.ok(brandPage('샘플',[sample]).includes('A &amp; B'));
if(process.argv.includes('--test')){console.log('Static product generation fixture passed');process.exit(0);}
const layout=await liveLayout(), products=publicRows(layout);
assert.ok(products.length>0,'No visible products; refuse deployment');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const entry of fs.readdirSync(root,{withFileTypes:true})){
 if(/^(product-s2h-[0-9]+|showroom-.+)\.html$/.test(entry.name))continue;
 if((entry.isFile()&&(/\.html$/.test(entry.name)||['CNAME','favicon.svg','robots.txt','sitemap.xml','rss.xml','llms.txt','5b1ed49791c49684fd67122808c98214.txt'].includes(entry.name)))||(entry.isDirectory()&&['assets','data','admin'].includes(entry.name)))fs.cpSync(path.join(root,entry.name),path.join(out,entry.name),{recursive:true});
}

const ids=products.map(p=>p.id);
const groups=groupBrands(products,layout);
assert.ok(groups.length>0,'Cannot publish an empty brand directory');
const brands=Object.fromEntries(groups.map(([name])=>[name,brandPath(name)]));
assert.equal(new Set(Object.values(brands).map(x=>x.toLowerCase())).size,groups.length);
for(const [name,items] of groups)fs.writeFileSync(path.join(out,brandFile(name)),brandPage(name,items));
const brandLinks=new Map(groups.flatMap(([name,items])=>items.map(p=>[p.id,brandPath(name)])));
for(const p of products)fs.writeFileSync(path.join(out,filename(p)),page(p,brandLinks.get(p.id)));
const cards=groups.map(brandCard).join('');
let directory=read('brand.html');
const existing=directory.match(/id="s09Brands" data-catalog-pending aria-busy="true">([\s\S]*?)<\/div><p id="s09Empty"/);
assert.ok(existing?.[1]);
directory=replace(directory,existing[1],cards);
directory=directory.replace(/(<script[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(all,a,b,c)=>{
 const obj=JSON.parse(b),graph=obj['@graph'];
 if(!graph?.some(n=>n.url===origin+'brand.html'))return all;
 const main=graph.find(n=>n.url===origin+'brand.html');
 main['@type']='CollectionPage';
 main.mainEntity={'@id':origin+'brand.html#brands'};
 obj['@graph']=graph.filter(n=>n['@id']!==origin+'brand.html#brands');
 obj['@graph'].push({'@type':'ItemList','@id':origin+'brand.html#brands',numberOfItems:groups.length,
  itemListElement:groups.map(([name],i)=>({'@type':'ListItem',position:i+1,name,url:origin+brandPath(name)}))});
 return a+json(obj)+c;
});
fs.writeFileSync(path.join(out,'brand.html'),directory);
const before=layoutCode.split('/* public-pages */')[1].split('/* end-pages */')[0];
const prior=JSON.parse(before);
const snapshot=json({products:ids,brands});
fs.writeFileSync(path.join(out,'assets/catalog-layout.js'),replace(layoutCode,before,snapshot));
let catalog=read('product.html');

catalog=catalog.replace(/<noscript>[\s\S]*?<\/noscript>/,()=>'<noscript><p>공동구매 상품 목록</p><ul>'+products.map(p=>'<li><a href="'+filename(p)+'">'+esc(p.name)+'</a> · '+esc(p.category)+'</li>').join('')+'</ul></noscript>');
catalog=catalog.replace(/(<script[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(all,a,b,c)=>{const j=JSON.parse(b),list=j['@graph']?.find(x=>x['@type']==='ItemList');if(!list)return all;list.numberOfItems=products.length;list.itemListElement=products.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:url(p)}));return a+json(j)+c});
fs.writeFileSync(path.join(out,'product.html'),catalog);
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(href=>{
 const path=new URL(href).pathname;
 return !/^\/(product-detail|brand-showroom|product-s2h-\d+|showroom-.+)\.html$/.test(path);
});
urls.push(...products.map(url),...Object.values(brands).map(p=>origin+p));
assert.equal(new Set(urls).size,urls.length);
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n';
fs.writeFileSync(path.join(out,'sitemap.xml'),sitemap);
fs.writeFileSync(path.join(out,'.nojekyll'),'');
// Only synchronize generated pages, never user assets, admin settings or Firestore data.
if(process.argv.includes('--sync')){
 const oldFiles=[...prior.products.map(id=>'product-'+id+'.html'),...Object.values(prior.brands).map(decodeURIComponent)];
 const current=new Set([...products.map(filename),...groups.map(([n])=>brandFile(n))]);
 for(const name of current){
  assert.ok(path.basename(name)===name);
  if(fs.existsSync(name))assert.ok(read(name).includes('id="seoInitial'),'Refusing to replace a hand-written page');
 }
 for(const name of [...current,'assets/catalog-layout.js','product.html','brand.html','sitemap.xml'])fs.copyFileSync(path.join(out,name),path.join(root,name));
 for(const name of oldFiles){
  if(!current.has(name)&&path.basename(name)===name&&/^(product-s2h-\d+|showroom-.+)\.html$/.test(name)&&fs.existsSync(name)&&read(name).includes('id="seoInitial'))fs.unlinkSync(name);
 }
}
console.log('Prepared '+products.length+' products, '+groups.length+' brands, '+urls.length+' public URLs.');
