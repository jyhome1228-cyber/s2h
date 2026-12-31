import {comparison} from './selection.mjs';
// Collections are built strictly from the verified public catalog. No products or prices are created here.
const origin='https://s2hcorp.com/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJSON=x=>JSON.stringify(x).replaceAll('<','\\u003c');
export const groups=[
 {key:'all',label:'전체',title:'공동구매 상품 목록 | 식품·리빙·뷰티 공구 비교',heading:'인스타 공구 상품 찾기',
 summary:'공동구매 벤더사 S2H의 공개 상품을 비교해 보세요. 최대 세 가지를 담아 동료에게 공유하거나 샘플과 공급 조건을 한 번에 문의할 수 있습니다.',
 faq:[
 ['처음 공구를 여는 셀러는 어떤 상품부터 골라야 하나요?','팔로워가 최근에 구매처를 물어본 장면을 떠올려 보세요. 저녁 메뉴에 질문이 많았다면 한 끼 식품, 집 정리 영상에 질문이 많았다면 살림용품부터 고릅니다. 비슷한 두 상품의 샘플 도착일과 실제 배송비를 같은 조건으로 비교해 보세요.'],
 ['공동구매 벤더사에 상품 소싱을 문의할 때 무엇을 보내나요?','관심 상품과 판매 채널 주소, 주요 고객층, 판매 희망일을 함께 보내세요. S2H에 문의할 때는 상품을 담으면 상품명과 공급 조건 질문이 문의서에 채워집니다. 판매 가능 여부와 최종 조건은 담당자와 협의합니다.'],
 ['상품을 고르면 바로 주문되나요?','상품 담기는 공동구매 제안을 위한 비교 기능입니다. 실제 구매를 원하시면 각 상품 상세에서 판매 링크가 제공되는지 확인해 주세요.']
 ]},
 {key:'meals',label:'한 끼 식품',title:'식품 공동구매 벤더사 | 밀키트·간편식 공구 셀러 소싱',heading:'밀키트·간편식 공동구매 상품 소싱',
 category:'식품',ids:'098 026 095 099 059 097 055 033',
 summary:'집밥을 소개하는 인스타 공구 셀러를 위한 S2H의 식품 목록입니다. 국물 요리와 반찬을 골라 한 팩의 구성, 보관 방법과 합배송 조건을 문의하세요.',
 faq:[
 ['식품 공동구매 벤더사에 밀키트 소싱을 요청하려면 어떻게 하나요?','S2H에서 시식할 메뉴를 골라 촬영일과 희망 배송 주간을 알려 주세요. 한 팩 구성, 냉장·냉동 여부, 출고 마감 시각과 묶음 배송 가능 수량을 먼저 확인하면 공구 일정을 잡기 쉽습니다.'],
 ['탕과 찜 밀키트를 비교할 때 중량만 보면 될까요?','국물이나 소스가 포함된 총중량과 건더기 중량을 나눠 물어보세요. 같은 그릇에 완성된 한 팩을 담아 보여주고, 별도로 준비한 채소와 물은 구분해 주세요.'],
 ['냉동식품 공구 일정을 어떻게 정하나요?','희망 수령일에서 거꾸로 계산합니다. 판매처에 출고 마감 시각, 주말 발송 여부, 도서산간 배송 제한, 해동이나 파손이 있었을 때 필요한 사진을 먼저 요청하세요.']]},
 {key:'snacks',label:'간식·안주',title:'떡·호떡·먹태 공동구매 소싱 | 간식 공구 상품',heading:'홈카페 간식과 안주 공구 상품',
 category:'식품',ids:'044 013 063 046 058 074',
 summary:'홈카페에 어울리는 떡과 호떡, 늦은 저녁에 꺼내는 먹태와 어포를 모았습니다. 한 번에 먹을 양과 남은 간식을 보관하는 방식부터 비교해 보세요.',
 faq:[
 ['떡이나 호떡을 여러 맛으로 구성하려면 어떻게 문의하나요?','대표 맛 한 가지를 고른 구성과 여러 맛을 섞은 구성을 나눠 요청하세요. 맛별 개수와 한 봉의 중량, 개별 포장 여부를 함께 받으면 한 개당 가격을 비교할 수 있습니다.'],
 ['먹태 안주의 구성 차이는 어떻게 보여주나요?','한 봉 전체를 접시에 덜고 손으로 한 조각을 뜯어 두께를 보여주세요. 소스가 동봉되는지와 소스를 뺀 내용량을 판매 옵션별로 확인합니다.']]},
 {key:'drinks',label:'음료·홈카페',title:'진저샷·레몬즙·애사비 공구 소싱 | 음료 공동구매',heading:'스틱 음료와 홈카페 공구 상품',
 category:'식품',ids:'081 027 054 085 087 088 090',
 summary:'아침에 한 포씩 챙기는 음료부터 잔에 섞어 마시는 제품까지 비교해 보세요. 한 상자에 몇 포가 들어가는지, 물을 더해야 하는지에 따라 소개할 장면이 달라집니다.',
 faq:[
 ['스틱 음료의 공구가는 어떤 단위로 비교하나요?','기본 옵션의 총 결제액에 별도 배송비를 더해 전체 포 수로 나눕니다. 한 포당 용량이 다르면 100mL당 가격도 비교하세요. 물에 섞는 제품은 원액과 완성된 음료의 부피를 구분합니다.'],
 ['음료 샘플을 요청할 때 어떤 자료가 필요한가요?','판매 옵션과 같은 포장, 원재료 표시 사진, 제품에 안내된 음용 방법을 요청하세요. 잔에 물이나 탄산수를 더한 경우에는 촬영할 때 따로 넣은 양을 밝혀 주세요.']]},
 {key:'beauty',label:'뷰티',category:'뷰티',title:'뷰티 디바이스·화장품 공동구매 소싱 | 뷰티 공구',heading:'뷰티 기기와 화장품 공구 상품',
 summary:'기기는 조작 방법과 구성품, 화장품은 용기와 제형을 기준으로 골라 보세요. 직접 시연하고 싶은 제품을 담아 촬영용 샘플과 영상 사용 범위를 문의할 수 있습니다.',
 faq:[
 ['뷰티 디바이스 공구 전에 어떤 구성을 확인하나요?','본체 모델명, 충전 방식, 소모품과 교체 부품이 기본 구성에 포함되는지 확인하세요. 사용 중 문의가 들어올 때 연결할 수 있는 AS 담당처도 받아 두세요.'],
 ['화장품 샘플과 판매 상품의 용량이 다르면 어떻게 안내하나요?','체험용 샘플에는 샘플임을 표시하고, 판매 옵션에는 실제 본품의 용량과 수량을 적으세요. 촬영 전에 본품 사진과 사용할 수 있는 제품 설명 문구를 요청해 두면 편합니다.']]},
 {key:'living',label:'살림·리빙',category:'생활·리빙',title:'생활용품 인스타 공구 | 주방·리빙 상품 소싱과 셀러 제휴',heading:'생활용품 인스타 공구 상품 소싱',
 summary:'S2H에서 주방매트, 타월, 침구 등 리빙 공동구매 상품을 비교하세요. 살림 콘텐츠를 만드는 셀러는 옵션별 치수, 촬영 샘플과 교환 조건을 함께 문의할 수 있습니다.',
 faq:[
 ['살림 계정으로 생활용품 공구를 진행할 셀러도 신청할 수 있나요?','S2H의 셀러 제휴 문의에 채널 주소와 주로 소개하는 공간, 원하는 상품을 알려 주세요. 한 가지 색상만 소개할지, 여러 옵션을 열지에 따라 샘플 수량과 옵션별 재고를 협의합니다.'],
 ['주방매트 공구는 어떤 사이즈로 제안하면 좋을까요?','싱크대 아래의 유효 폭과 문이 열리는 높이를 먼저 실측하세요. 판매처에 가로와 세로, 두께를 옵션별로 요청하고 재단 상품이라면 교환 기준도 따로 확인합니다.'],
 ['수건과 침구 샘플을 받을 때 먼저 확인할 것은 무엇인가요?','펼쳤을 때의 치수와 소재, 라벨에 표시된 세탁 방법을 확인하세요. 같은 크기의 수건이라도 장당 무게와 세트 수량이 다를 수 있어 따로 비교하는 편이 좋습니다.']]},
 {key:'health',label:'건강식품',category:'건강식품',title:'건강식품 공동구매 소싱 | 스틱·정제·구미 공구',heading:'포장 형태로 고르는 건강식품 공구 상품',
 summary:'낱개 포장과 병 포장, 스틱과 정제를 비교해 보세요. 한 상자에 들어 있는 수량과 판매 옵션별 묶음 수를 구분하면 견적을 같은 단위로 맞출 수 있습니다.',
 faq:[
 ['같은 브랜드에 분말과 정제가 모두 있으면 어떻게 구분하나요?','상품명 옆에 형태와 포장 단위를 같이 적으세요. 분말은 상자당 포 수, 정제는 한 병 또는 한 판의 정 수를 나눠서 받고 실제 판매 옵션과 사진이 일치하는지 확인합니다.'],
 ['건강식품 공구를 준비할 때 어떤 자료부터 요청하나요?','정확한 식품 유형이 보이는 표시사항, 판매용 패키지 사진, 원재료와 소비기한 정보, 브랜드가 확인한 소개 문구를 요청하세요. 상품명이나 카테고리만으로 기능성을 판단하지 마세요.']]}
];
export const pathFor=g=>g.key==='all'?'sourcing.html':'sourcing-'+g.key+'.html';
export const sourceFiles=groups.map(pathFor);
export function sourceFeed(xml){
 const bare=xml.replace(/<!--sourcing:start-->[\s\S]*?<!--sourcing:end-->\n?/g,'');
 return bare.replace('</channel>',()=> '<!--sourcing:start-->\n'+groups.map(g=>{
 const link=origin+pathFor(g);
 return `<item><title>${esc(g.title)} | S2H</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${esc(g.summary)}</description></item>`;
 }).join('\n')+'\n<!--sourcing:end-->\n</channel>');
}
export function collectionPages({products,header,guard,answerFor}){
 const out={};
 for(const g of groups){
 const ids=g.ids?.split(' ').map(n=>'s2h-'+n);
 const items=products.filter(p=>(!g.category||g.category===p.category)&&(!ids||ids.includes(p.id)));
 if(ids)items.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));
 const url=origin+pathFor(g),title=g.title+' | S2H',img=items.find(p=>/^https:\/\//.test(p.thumbnail))?.thumbnail||origin+'assets/social-preview-blue.png';
 const list=items.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:origin+'product-'+p.id+'.html'}));
 const graph={'@context':'https://schema.org','@graph':[
 {'@type':'CollectionPage','@id':url+'#page',url,name:title,description:g.summary,inLanguage:'ko-KR',isPartOf:{'@id':origin+'#website'},publisher:{'@id':origin+'#organization'},mainEntity:{'@type':'ItemList',numberOfItems:list.length,itemListElement:list}},
 {'@type':'BreadcrumbList',itemListElement:[['S2H',origin],['공구 상품 찾기',origin+'sourcing.html'],...(g.key==='all'?[]:[[g.label,url]])].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))},
 {'@type':'FAQPage',mainEntity:g.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
 ]};
 const cards=items.map((p,i)=>{
 const hook=answerFor(p)?.hook||p.category;
 return `<li data-choice="${p.id}"><a class="detail" href="product-${p.id}.html">${/^https:\/\//.test(p.thumbnail)?`<img width="480" height="480" src="${esc(p.thumbnail)}" alt="" loading="${i<2?'eager':'lazy'}">`:'<span class="blank"></span>'}<h2>${esc(p.name)}</h2><p>${esc(hook)}</p></a><button type="button" aria-pressed="false" aria-label="${esc(p.name)} 담기">담기</button></li>`;
 }).join('\n');
 out[pathFor(g)]=`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">${guard}
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(g.summary)}">
<link rel="canonical" href="${url}"><meta name="robots" content="${items.length?'index':'noindex'},follow,max-image-preview:large">
<meta property="og:site_name" content="S2H CORPORATION"><meta property="og:locale" content="ko_KR"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(g.summary)}"><meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(g.summary)}"><meta name="twitter:image" content="${esc(img)}">
<link rel="icon" href="favicon.svg"><link rel="alternate" type="application/rss+xml" title="S2H 공동구매 가이드" href="https://s2hcorp.com/rss.xml">
<script type="application/ld+json">${safeJSON(graph)}</script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css"><link rel="stylesheet" href="assets/s2h-base.css?v=20261126-10"><link rel="stylesheet" href="assets/s2h-responsive.css?v=20261208-r52"><link rel="stylesheet" href="assets/sourcing.css?v=2">
<script src="assets/s2h-traffic.js?v=20261231-entry" async></script><script src="assets/s2h-motion.js?v=20261230-2" defer></script><script src="assets/catalog-layout.js?v=20261230-public" defer></script><script src="assets/catalog-search.js?v=1" defer></script><script src="assets/sourcing.js?v=2" defer></script>
</head><body class="sourcing"><a class="s2h-skip" href="#main-content">본문 바로가기</a>${header}
<main id="main-content"><div class="source-intro"><a href="seller.html">S2H 셀러 파트너십</a><h1>${esc(g.heading)}</h1><p>${esc(g.summary)}</p></div>
<nav aria-label="공구 상품 찾기" id="source-nav">${groups.map(x=>`<a href="${pathFor(x)}"${x===g?' aria-current="page"':''}>${x.label}</a>`).join('')}</nav>
<div class="chooser" hidden><label>상품 검색<input id="source-filter" type="search" placeholder="상품명, 브랜드, 사용 장면" maxlength="90"></label><span id="source-count" role="status"></span></div>
<p id="loading" role="status" data-nosnippet>공개 상품을 확인하고 있습니다.</p><ul class="choices">${cards}</ul>
${comparison(g,items,answerFor)}
<section class="questions"><h2>${g.key==='all'?'공동구매 상품 소싱':esc(g.label)+' 공구'} 자주 묻는 질문</h2>
${g.faq.map(([q,a])=>`<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}</section>
<nav class="resources" aria-label="셀러 실무 자료"><a href="vendor-guide.html#comparison">공동구매 벤더사 비교 기준</a><a href="instagram-sourcing.html#brief">인스타 공구 제안서 만들기</a><a href="quote-calculator.html">배송비 포함 단가 비교</a><a href="commission-calculator.html">공구 수수료 계산기</a><a href="contact.html?type=seller#contactForm">셀러 제휴 문의</a></nav>
</main>
<aside id="tray" aria-label="선택한 상품" hidden><div class="tray-inner"><div id="picks"></div><div class="options"><button type="button" id="copy-picks">목록 공유</button><a id="ask" href="contact.html?type=product#contactForm">상품 문의하기</a></div></div><span id="pick-state" role="status"></span><input readonly id="manual-link" aria-label="공유할 상품 목록 주소" hidden></aside>
<footer><strong>S2H CORPORATION</strong><a href="product.html">전체 제품</a><a href="brand.html">브랜드</a><a href="privacy.html">개인정보처리방침</a></footer></body></html>\n`;
 }
 return out;
}
