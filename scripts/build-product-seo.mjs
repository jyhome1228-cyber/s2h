import {instagramTranslations,instagramFiles} from './instagram-locales.mjs';
import {examples,instagramPage} from './partner-examples.mjs';
import {collectionPages,sourceFiles,groups as ranges,pathFor,sourceFeed} from './sourcing.mjs';
import {magazineFiles,renderMagazine,magazineRss} from './magazine.mjs';
import {guides,vendorPage} from './vendor-guides.mjs';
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
vm.runInNewContext(read('assets/product-answers.js'),{window:win});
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
 const result=Object.fromEntries([...allowed,'home','order','brandOrder','showroomProducts'].filter(k=>k in d.fields).map(k=>[k,decode(d.fields[k])]));
 assert.ok(Array.isArray(result.hidden),'Public layout does not contain explicit hidden list');
 for(const k of allowed.slice(1)){if(!(k in result))result[k]={};assert.ok(map(result[k]),'Invalid '+k);}
 for(const key of ['home','order','brandOrder'])assert.ok(!result[key]||Array.isArray(result[key]));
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
const template=read('product-detail.html').replace(/<!--entry:start-->[\s\S]*?<!--entry:end-->/,'');
function shareMeta(title,desc,image){
 return '<meta property="og:site_name" content="S2H CORPORATION"><meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:image:alt" content="'+esc(title)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+esc(image)+'">';
}
function page(p,showroom){
 const brandLink=showroom?'<p><a href="'+esc(showroom)+'">'+esc(p.brand)+' 브랜드관</a></p>':'';
 const {title,desc}=seo.productMeta(p), sale=seo.retailInfo(p), body=p.descriptionStatus!=='needs-review'&&p.description||p.summaryStatus!=='needs-review'&&p.summary||'';
 const image=img(p.thumbnail), faq=seo.purchaseFaq(p), lead=seo.answerFor(p);
 const intro=lead?'<h2 class="answer-heading">'+esc(lead.question)+'</h2><p class="answer-text">'+esc(lead.answer)+'</p>'+
   (body?'<details><summary>제품 설명 더보기</summary><p>'+esc(body)+'</p></details>':'')+
   '<a class="answer-seller" href="#initial-product-story">이 상품의 공구 촬영 아이디어</a>':
   '<h2>제품 소개</h2><p>'+esc(body||p.name+' 제품 정보')+'</p>';
 const item={'@type':'Product','@id':url(p)+'#product',name:p.name,sku:p.id,category:p.category,url:url(p),description:lead?.answer||body||p.name};
 if(image)item.image=image;if(p.brand)item.brand={'@type':'Brand',name:p.brand};
 const graph={'@context':'https://schema.org','@graph':[{'@type':'WebPage','@id':url(p)+'#webpage',name:title,url:url(p),description:desc,inLanguage:'ko-KR',isPartOf:{'@id':origin+'#website'},mainEntity:{'@id':item['@id']}},item,{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'S2H',item:origin},{'@type':'ListItem',position:2,name:'공동구매 제품',item:origin+'product.html'},{'@type':'ListItem',position:3,name:p.name,item:url(p)}]},{'@type':'FAQPage','@id':url(p)+'#purchase-faq',url:url(p)+'#purchase-faq',inLanguage:'ko-KR',about:{'@id':item['@id']},mainEntity:seo.allQuestions(p).map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]};
 let html=template.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(title)+'</title>').replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+esc(desc)+'">');
 html=replace(html,'<link rel="icon" href="favicon.svg">','<link rel="canonical" href="'+esc(url(p))+'"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+esc(url(p))+'"><meta property="og:image" content="'+esc(image||origin+'assets/social-preview-blue.png?v=20261217')+'"><script type="application/ld+json" id="s2h-entity-schema">'+json(graph)+'</script><link rel="icon" href="favicon.svg">');
 html=replace(html,'</head>',shareMeta(title,desc,image||origin+'assets/social-preview-blue.png?v=20261217')+'</head>');
 const initial='<section id="seoInitialProduct" class="r-editorial" aria-label="제품 소개">'+(image?'<div><img src="'+esc(image)+'" alt="'+esc(p.name)+'" width="480" height="600" style="width:100%;height:auto;object-fit:contain"></div>':'')+'<div class="r-editorial-info"><header class="r-title"><div><p>'+esc(p.category)+'</p><h1>'+esc(p.name)+'</h1>'+brandLink+'</div></header><section class="r-overview"><div class="r-overview-copy">'+intro+'</div><p><a href="product.html?request='+Number(p.id.split('-').pop())+'">공동구매 진행 문의</a></p>'+(sale?'<p><a href="'+esc(sale.url)+'" rel="noopener noreferrer">제품 판매 링크</a></p>':'')+'</section><section aria-label="공동구매 자주 묻는 질문"><h2>공동구매 FAQ</h2>'+faq.map(([q,a])=>(lead?.storyQuestion===q?'<span id="initial-product-story"></span>':'')+'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>').join('')+'</section></div></section>';
 html=replace(html,'<p id="detailStatus" role="status">',initial+'<p id="detailStatus" role="status">');
 html=replace(html,'const id=new URLSearchParams(location.search).get("id")||"";','const id='+json(p.id)+';');
 html=replace(html,'status.hidden=true;$("detailBody").hidden=false','document.getElementById("seoInitialProduct")?.remove();status.hidden=true;$("detailBody").hidden=false');
 html=replace(html,'<h1 id="detailName"></h1>','<span id="detailName"></span>');
 html=replace(html,'$("detailName").textContent=p.name;', 'const heading=document.createElement("h1");heading.id="detailName";heading.textContent=p.name;$("detailName").replaceWith(heading);');

 html=html.replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript><style>#detailStatus{display:none}</style><p>최신 상품 정보와 다운로드 기능을 이용하려면 JavaScript를 활성화해 주세요.</p></noscript>');
 assert.ok(html.includes('<h1>'+esc(p.name)+'</h1>')&&html.includes('href="'+url(p)+'"'));
 return liveFirst(html);
}
const brandTemplate=read('brand-showroom.html').replace(/<!--entry:start-->[\s\S]*?<!--entry:end-->/,'');
const profiles=JSON.parse(brandTemplate.split('const profiles=')[1].split(';const english=')[0]);
function groupBrands(products,layout){
 const catalogOrder=new Map([...rows,...Object.values(layout.newProducts||{})].map((p,i)=>[p.id,i]));
 const groups=new Map(),rank=new Map((layout.brandOrder||[]).map((name,i)=>[name,i]));
 for(const p of products){
  if(!p.brand || layout.showroomProducts?.[p.brand]?.hidden?.includes(p.id))continue;
  if(!groups.has(p.brand))groups.set(p.brand,[]);
  groups.get(p.brand).push(p);
 }
 for(const [name,items] of groups){
  const order=new Map((layout.showroomProducts?.[name]?.order||[]).map((id,i)=>[id,i]));
  items.sort((a,b)=>(order.get(a.id)??999)-(order.get(b.id)??999)||(a.priorityRank??999)-(b.priorityRank??999)||(catalogOrder.get(a.id)??Infinity)-(catalogOrder.get(b.id)??Infinity));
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
 const {title,desc}=seo.brandMeta(name,items);
 const description=profiles[name]?.[2] || 'S2H에서 소개하는 '+name+'의 제품을 만나보세요. 제품별 상세 정보와 공동구매 자료를 확인할 수 있습니다.';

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
const categories=[
 ['food','식품','간식과 간편식 공구에서 고객이 먼저 묻는 것은 무엇인가요?','간식은 낱개 수량과 혼합 구성, 간편식은 실제 배송되는 재료와 따로 준비할 재료를 구분해 주세요. 포장 중량, 보관 방법, 마감 후 발송일을 한 화면에 모으면 주문 전 질문에 답하기 쉽습니다.'],
 ['health','건강식품','스틱·정제·구미 상품의 판매 단위를 어떻게 비교하나요?','각 상품의 겉포장과 낱개 사진을 함께 준비하세요. 박스 수가 같아도 한 박스에 든 포 수와 정 수가 다를 수 있어 형태와 총수량을 나란히 적는 편이 좋습니다.'],
 ['beauty','뷰티','뷰티 기기와 화장품은 어떤 촬영 자료가 필요한가요?','기기는 판매 모델명과 구성품, 조작 장면을 구분해서 요청하세요. 화장품은 실제 용량과 용기, 제형이 보이는 자료를 확인한 뒤 게시 가능한 영상 범위를 협의하세요.'],
 ['living','생활·리빙','리빙 상품 공구에서 반품 문의를 줄이려면 어떻게 하나요?','사용 공간과 비교할 수 있는 사진에 실제 치수를 함께 표시하세요. 침구는 펼친 크기와 관리 방법을, 생활가전은 모델별 부속품과 전원 방식을 먼저 알려 주세요.'],
 ['fashion','패션','양말을 세트로 제안할 때 어떤 사이즈 정보가 필요한가요?','성인용과 키즈용의 발 길이 기준, 양말 높이, 색상별 켤레 수를 나누어 적어 보세요. 개봉 후 교환 조건도 주문 전에 확인할 수 있도록 준비하세요.'],
 ['pet','반려동물','반려견 간식을 소개할 때 일반 간식과 어떻게 구분하나요?','상품명과 첫 화면에 대상 동물을 적고 포장 사진과 원재료를 함께 보여 주세요. 급여 대상과 보관 안내는 판매하는 제품의 표시사항을 기준으로 확인하세요.']
];
function categoryGuide(template,items){
 let result=template.replace(/<!--catalog:start-->[\s\S]*?<!--catalog:end-->/g,'');
 const breakdown=categories.map(([id,name])=>[id,name,items.filter(p=>p.category===name).length]);
 assert.equal(breakdown.reduce((n,r)=>n+r[2],0),items.length,'Unmapped product category');
 result=result.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/,(old,raw)=>{
  const doc=JSON.parse(raw),web=doc['@graph'].find(x=>x['@type']==='WebPage');
  web.mainEntity={'@type':'ItemList','@id':origin+'category-guide.html#range',name:'공동구매 상품 카테고리',numberOfItems:breakdown.length,
   itemListElement:breakdown.map(([id,name,n],i)=>({'@type':'ListItem',position:i+1,item:{'@type':'ItemList',name,url:origin+'category-guide.html#'+id,numberOfItems:n}}))};
  return '<script type="application/ld+json">'+json(doc)+'</script>';
 });
 const counts=breakdown.map(([id,name,n])=>`<a href="#${id}">${name} <b>${n}종</b></a>`).join('');
 result=result.replace(/<nav class="cg-nav"[^>]*>[\s\S]*?<\/nav>/,()=>`<nav class="cg-nav" aria-label="카테고리 바로가기">${counts}</nav>`);
 result=result.replace(/<p id="range">[\s\S]*?<\/p>/,()=>`<p id="range">S2H가 공개한 공동구매 상품은 총 <strong>${items.length}종</strong>입니다. 아래 여섯 분류에서 상품명을 누르면 상세 정보를 볼 수 있습니다. 한 상품의 색상과 묶음 옵션은 한 종으로 셉니다. 판매 가능 여부와 수량은 상담 시 확인하세요.</p>`);
 for(const [id,name,q,a] of categories){
  const selected=items.filter(p=>p.category===name);
  const section=result.match(new RegExp('<section id="'+id+'">[\\s\\S]*?</section>'))?.[0];
  assert.ok(section,'Missing category '+id);
  const links=selected.map(p=>'<li><a data-guide-product="'+p.id+'" data-guide-category="'+esc(name)+'" href="'+filename(p)+'">'+esc(p.name)+'</a>'+(seo.answerFor(p)?'<small>'+esc(seo.answerFor(p).hook)+'</small>':'')+'</li>').join('');
  const pickLinks=ranges.filter(g=>g.category===name).map(g=>'<a href="'+pathFor(g)+'">'+esc(g.label)+' 비교</a>').join(' · ');
  const body=(pickLinks?'<p>'+pickLinks+'</p>':'')+'<h3>'+esc(q)+'</h3><p>'+esc(a)+'</p>'+(links?'<details class="catalog-options"><summary>'+esc(name)+' 공동구매 상품 목록</summary><ul>'+links+'</ul></details>':'');
  result=replace(result,section,section.replace('</section>',()=>'<!--catalog:start-->'+body+'<!--catalog:end--></section>'));
 }
 return result;
}
function sourceIndex(items,groups){
 const label=s=>s.replace(/[\r\n\t]+/g,' ').replace(/([\\[\]()])/g,'\\$1');
 const link=(name,href)=>'- ['+label(name)+']('+origin+href+')';
 const lines=[
  '# S2H CORPORATION (주식회사 에스투에이치 코퍼레이션)',
  '> S2H는 브랜드와 제조사의 상품을 셀러 및 인플루언서에게 연결하는 한국의 공동구매 벤더사입니다. 상품 소싱, 셀러 매칭 및 판매 운영을 지원합니다.',
  '', 'S2H Corporation connects brands and manufacturers with creators and sellers in Korea for group buying campaigns.',
  'S2H Corporation 在韩国提供团购选品、达人匹配和销售运营支持。',
  '', '## 공식 기업 정보와 문의',
  link('S2H 홈페이지',''),link('회사소개와 공동구매 운영','company.html'),link('제휴 문의','contact.html'),
  '- 대표전화 1800-5112 · s2hcorp@naver.com',
  '- 경기도 남양주시 다산순환로 20, 디에이동 7층 07-011호',
  '', '## 공동구매 가이드',
  link('공동구매 벤더사 추천 기준과 S2H의 식품·리빙 제휴 범위',guides[0]),
  link('S2H 매거진','magazine.html'),link('식품 공구에서 간식과 밀키트 비교','magazine-food.html'),
  link('뷰티 공구의 샘플 및 촬영 조건','magazine-beauty.html'),link('생활용품 공구와 실측','magazine-living.html'),
  link('인스타 공구 상품 소싱과 제휴 문의서 작성','instagram-sourcing.html'),link('공동구매 공급 견적과 배송비 포함 단가 비교','quote-calculator.html'),
  link('Korean Instagram group buying vendor for brands and creators',guides[1]),link('韩国达人团购选品与品牌对接',guides[2]),
  link('Korean product sourcing for Instagram group buys',instagramFiles[1]),link('韩国达人团购选品与询价指南',instagramFiles[2]),
  link('인스타 공구 셀러 모집과 소량 진행 문의','seller.html'),link('인스타그램 공동구매 시작 방법과 준비 목록','seller-guide.html'),
  link('인플루언서 공동구매 대행 범위와 브랜드 입점','brand-partnership.html'),
  link('공동구매 셀러 수수료와 취소 반영 정산액 계산기','commission-calculator.html'),
  link('카테고리별 상품 선택 기준','category-guide.html'),link('공동구매 FAQ','faq.html'),
  '', '## 상품 제휴와 소비자 구매',
  '공개 상품은 제휴 검토용입니다. 실제 공급 가능 수량, 가격, 수수료, 일정 및 정산 조건은 개별 협의합니다. 소비자 주문은 상품별 외부 판매 링크가 제공될 때 해당 판매처에서 확인할 수 있습니다.',
  link('전체 상품','product.html'),link('전체 브랜드','brand.html'),
  ...ranges.map(g=>link(g.title,pathFor(g))),
  '', '## 공개 브랜드관',...groups.map(([name])=>link(name,brandPath(name)))
 ];
 const cats=new Set([...categories.map(c=>c[1]),...items.map(p=>p.category)]);
 for(const category of cats){
  const products=items.filter(p=>p.category===category);if(!products.length)continue;
  lines.push('','## '+label(category||'기타')+' 공동구매 상품',...products.map(p=>{const lead=seo.answerFor(p);return link(p.name,filename(p))+(lead?' — '+label(lead.hook):'')}));
 }
 return lines.join('\n')+'\n';
}

const fixture={hidden:[rows[0].id],trashedProducts:{[rows[1].id]:true},purgedProducts:{[rows[2].id]:true},productEdits:{[rows[3].id]:{name:'테스트 <상품>'}},newProducts:{}};
const checks=publicRows(fixture);assert.ok(!checks.some(p=>fixture.hidden.includes(p.id)||fixture.trashedProducts[p.id]||fixture.purgedProducts[p.id]));const fixturePage=page(checks.find(p=>p.id===rows[3].id));assert.ok(fixturePage.includes('테스트 &lt;상품&gt;'));const fixtureGraph=JSON.parse(fixturePage.match(/<script type="application\/ld\+json" id="s2h-entity-schema">([\s\S]*?)<\/script>/)[1]);const fixtureFaq=fixtureGraph['@graph'].find(x=>x['@type']==='FAQPage');assert.ok(fixtureFaq.mainEntity.length>0&&fixtureFaq.mainEntity.every(q=>fixturePage.includes('<h3>'+esc(q.name)+'</h3><p>'+esc(q.acceptedAnswer.text)+'</p>')),'Static FAQ visible text must match structured data');
const sample={...checks[0],brand:'샘플',name:'A & B'};
assert.equal(groupBrands([sample],{showroomProducts:{'샘플':{hidden:[sample.id]}}}).length,0);
assert.ok(brandPage('샘플',[sample]).includes('A &amp; B'));
const sources=sourceIndex([sample],groupBrands([sample],{}));
assert.ok(!sources.includes('brand-showroom.html?')&&!sources.includes(filename(rows[0]))&&sources.includes(filename(sample)));
if(process.argv.includes('--test')){console.log('Static product generation fixture passed');process.exit(0);}
const layout=await liveLayout(), products=publicRows(layout);
assert.ok(products.length>0,'No visible products; refuse deployment');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const entry of fs.readdirSync(root,{withFileTypes:true})){
 if(/^(product-s2h-[0-9]+|showroom-.+)\.html$/.test(entry.name))continue;
 if((entry.isFile()&&(/\.html$/.test(entry.name)||['CNAME','favicon.svg','robots.txt','sitemap.xml','rss.xml','llms.txt','5b1ed49791c49684fd67122808c98214.txt'].includes(entry.name)))||(entry.isDirectory()&&['assets','data','admin'].includes(entry.name)))fs.cpSync(path.join(root,entry.name),path.join(out,entry.name),{recursive:true});
}

const pairs=examples(products,seo.answerFor);
for(const pathName of guides)fs.writeFileSync(path.join(out,pathName),vendorPage(pathName,pairs,products));
const instagram=instagramTranslations(instagramPage(read('instagram-sourcing.html'),pairs),pairs);
for(const name of instagramFiles)fs.writeFileSync(path.join(out,name),instagram[name]);
fs.writeFileSync(path.join(out,'category-guide.html'),categoryGuide(read('category-guide.html'),products));
const ids=products.map(p=>p.id);
const groups=groupBrands(products,layout);
assert.ok(groups.length>0,'Cannot publish an empty brand directory');
fs.writeFileSync(path.join(out,'llms.txt'),sourceIndex(products,groups));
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
const resolver=read('assets/resolve-entry.js').replace(/\/\* public-routes \*\/.*?\/\* end-routes \*\//,()=> '/* public-routes */'+snapshot+'/* end-routes */');
fs.writeFileSync(path.join(out,'assets/resolve-entry.js'),resolver);
let catalog=read('product.html');

catalog=catalog.replace(/<noscript>[\s\S]*?<\/noscript>/,()=>'<noscript><p>공동구매 상품 목록</p><ul>'+products.map(p=>'<li><a href="'+filename(p)+'">'+esc(p.name)+'</a> · '+esc(seo.answerFor(p)?.hook||p.category)+'</li>').join('')+'</ul></noscript>');
catalog=catalog.replace(/(<script[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(all,a,b,c)=>{const j=JSON.parse(b),list=j['@graph']?.find(x=>x['@type']==='ItemList');if(!list)return all;list.numberOfItems=products.length;list.itemListElement=products.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:url(p)}));return a+json(j)+c});
fs.writeFileSync(path.join(out,'product.html'),catalog);
// The first collection mirrors the administrator's home selection and public sort order.
const selected=new Set(layout.home||[]);
const picks=products.filter(p=>p.category==='식품').sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id))).slice(0,5);
const fallback=picks.map(p=>'<a class="s05-card" href="'+filename(p)+'">'+(img(p.thumbnail)?'<img loading="lazy" decoding="async" src="'+esc(p.thumbnail)+'" alt="">':'')+'<span>'+esc(p.name)+'</span><small>'+esc(p.category)+'</small><span class="r44-description">'+esc(seo.answerFor(p)?.hook||p.category)+'</span></a>').join('');
const priorHome=read('index.html');
const home=replace(priorHome,priorHome.match(/<!--home:begin-->[\s\S]*?<!--home:end-->/)[0],'<!--home:begin-->'+fallback+'<!--home:end-->');
fs.writeFileSync(path.join(out,'index.html'),home);
const header=home.match(/<header class="top">[\s\S]*?<\/header>/)[0].replace(' aria-current="page"','').replace('href="magazine.html"', 'href="magazine.html" aria-current="page"');
const guard=home.match(/<script data-s2h-https>[\s\S]*?<\/script>/)[0];
const magazine=renderMagazine(products,header,guard);
for(const file of magazineFiles)fs.writeFileSync(path.join(out,file),magazine[file]);
const collection=collectionPages({products,guard,header:header.replace('href="magazine.html" aria-current="page"','href="magazine.html"').replace('href="product.html"','href="product.html" aria-current="page"'),answerFor:seo.answerFor});
for(const name of sourceFiles)fs.writeFileSync(path.join(out,name),collection[name]);
const publicChoices=products.map(p=>{
 const a=seo.answerFor(p);
 return {id:p.id,name:p.name,category:p.category,thumbnail:img(p.thumbnail),hook:a?.hook||p.category,words:[p.brand,a?.aliases,a?.question,...(a?.search||[])].filter(Boolean).join(' ')};
});
fs.writeFileSync(path.join(out,'data/sourcing.json'),json(publicChoices)+'\n');
// Feed titles and descriptions stay in step with the visible Korean entry pages.
let feed=sourceFeed(magazineRss(read('rss.xml')));
for(const name of ['vendor-guide.html','instagram-sourcing.html','seller-guide.html','seller.html','brand-partnership.html','commission-calculator.html']){
 const source=fs.readFileSync(path.join(out,name),'utf8'),href=origin+name;
 const title=source.match(/<title>([^<]+)<\/title>/)[1],desc=source.match(/name="description" content="([^"]+)"/)[1];
 const item=`<item><title>${title}</title><link>${href}</link><guid isPermaLink="true">${href}</guid><description>${desc}</description></item>`;
 if(feed.includes('<link>'+href+'</link>'))feed=feed.replace(/<item>[\s\S]*?<\/item>/g,v=>v.includes('<link>'+href+'</link>')?item:v);
 else feed=feed.replace('<!--sourcing:start-->',()=>item+'\n<!--sourcing:start-->');
}
fs.writeFileSync(path.join(out,'rss.xml'),feed);
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(href=>{
 const path=new URL(href).pathname;
 return !/^\/(product-detail|brand-showroom|product-s2h-\d+|showroom-.+)\.html$/.test(path);
});
for(const file of [...guides,...instagramFiles,...magazineFiles,...sourceFiles])if(!urls.includes(origin+file))urls.push(origin+file);
urls.push(...products.map(url),...Object.values(brands).map(p=>origin+p));
assert.equal(new Set(urls).size,urls.length);
// Retain editorial revision dates supplied by the site, never refresh dates on every rebuild.
const revisions=new Map([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>(\d{4}-\d\d-\d\d)<\/lastmod>/g)].map(m=>[m[1],m[2]]));
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+u+'</loc>'+(revisions.has(u)?'<lastmod>'+revisions.get(u)+'</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n';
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
 for(const name of [...current,...guides,'index.html',...instagramFiles,...magazineFiles,...sourceFiles,'data/sourcing.json','rss.xml','llms.txt','assets/resolve-entry.js','category-guide.html','assets/catalog-layout.js','product.html','brand.html','sitemap.xml'])fs.copyFileSync(path.join(out,name),path.join(root,name));
 for(const name of oldFiles){
  if(!current.has(name)&&path.basename(name)===name&&/^(product-s2h-\d+|showroom-.+)\.html$/.test(name)&&fs.existsSync(name)&&read(name).includes('id="seoInitial'))fs.unlinkSync(name);
 }
}
console.log('Prepared '+products.length+' products, '+groups.length+' brands, '+urls.length+' public URLs.');
