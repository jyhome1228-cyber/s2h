// Each story remains useful without any associated catalog item.
// Generate cards only from the current, approved public snapshot.
const issues=[
 {key:'food',group:'식품',file:'magazine-food.html',title:'인스타 식품 공구, 호떡과 동태탕 중 무엇을 고를까?',
  meta:'식품 공동구매 상품 소싱 가이드 | 간식과 밀키트 비교',
  intro:'댓글에 “어떤 맛이에요?”가 많다면 간식의 단면부터, “한 팩이면 저녁이 되나요?”가 많다면 간편식의 구성부터 보여주세요. 첫 공구의 기준은 자주 받는 질문에 직접 답할 수 있는 상품입니다.',
  desc:'간식과 밀키트 중 어떤 상품이 내 채널에 맞을까요? 식품 공동구매 벤더사에 확인할 혼합 구성, 중량, 배송일과 촬영 순서를 정리했습니다.',
  cards:[['044',2,'바른호떡 7종','아이스크림을 곁들인 호떡','꿀과 견과, 잡채처럼 속재료가 다른 호떡을 잘라 보세요. 사진의 아이스크림은 연출용으로 구분하고, 실제로 구매할 수 있는 맛 조합은 판매 옵션에서 확인합니다.'],
  ['098',0,'홍익동태탕','냄비에 담긴 동태탕과 생선 한 점','한 팩 650g은 명태 400g, 명태곤이 90g, 백합 60g, 소스 100g입니다. 무와 쑥갓은 따로 준비합니다. 완성 사진 전에 포장 안에 들어 있는 네 가지를 펼쳐 보세요.']],
  lead:'첫 장면을 바꾸는 댓글 한 줄',
  story:'간식 계정이라면 접시에 호떡 한 장을 올리고 반으로 자르는 장면으로 시작해 보세요. 반면 퇴근 후 집밥을 소개하는 계정에서는 장 본 재료와 배송받은 재료를 구분하는 장면이 더 유용합니다. 같은 음식 사진이어도 보는 사람이 내리는 결정이 다릅니다.',
  compare:'공동구매 제안서에서 무엇을 비교할까요?',cols:['간식','밀키트'],
  rows:[['한 세트','맛별 개수와 선택 가능 여부','주재료·소스 중량과 별도 재료'],['촬영','조리 전 크기와 단면','포장을 연 상태와 완성 냄비'],['발송','혼합 옵션별 남은 수량','보관 온도와 출고 불가일'],['고객 응대','다른 맛이 도착한 경우','해동·누수 문의를 받을 담당자']],
  ask:'식품 공구를 준비하고 있습니다. 맛별 개수 또는 팩별 중량이 적힌 구성표, 촬영용 샘플 도착일, 보관 방법, 지역별 배송비와 첫 출고일을 알려주세요. 사진 속 재료 중 별도 준비가 필요한 것도 구분해 주세요.',
  faq:[['7가지 맛이 있으면 7개가 한 세트인가요?','맛의 종류와 판매 단위는 다릅니다. 7종을 판매하더라도 고객이 한 가지 맛만 고르는 옵션일 수 있습니다. 결제 화면의 옵션별 개수로 안내하세요.'],['밀키트 중량만 보고 몇 인분인지 표시해도 될까요?','총중량에는 소스나 국물이 포함될 수 있습니다. 포장에 적힌 인분 수를 먼저 확인하고, 표시가 없으면 주재료와 총중량을 구분해 적으세요.']]},
 {key:'beauty',group:'뷰티',file:'magazine-beauty.html',title:'뷰티 공구, 사용 전후 사진 없이 무엇을 보여줄까?',
  meta:'뷰티 공동구매 벤더사에 요청할 샘플과 촬영 자료',
  intro:'뷰티 기기는 손에 쥐었을 때 크기와 조작부를, 패치는 한 장의 형태와 한 팩의 수량을 먼저 보여주세요. 구매자가 화면만 보고도 무엇을 받는지 알 수 있는 장면입니다.',
  desc:'뷰티 기기와 부분 패치의 공동구매를 준비하는 셀러를 위해 모델 확인, 샘플 촬영, 영상 사용 범위와 문의 예시를 정리했습니다.',
  cards:[['025',1,'듀얼테트라','손으로 든 두 헤드의 뷰티 기기','두 헤드가 겹치지 않게 본체를 정면에 세운 다음 옆으로 돌려 보세요. 조작부 위치와 손잡이 두께가 보입니다. 화면에 함께 둔 화장품은 구성품인지 별도 상품인지 구분합니다.'],
  ['062',2,'아바노바 드뉴 마스크 패치','개별 포장과 패치 모양','상자와 낱개 포장을 나란히 둔 뒤 한 장의 모양이 보이는 사진을 추가합니다. 한 번에 쓰는 매수는 해당 상품의 사용 안내를 확인한 뒤 적습니다.']],
  lead:'샘플을 열기 전에 찍어 둘 한 컷',story:'샘플 박스를 열기 전 모델명과 용량이 보이는 면을 찍어 두세요. 촬영이 끝난 뒤 공급사에서 다른 옵션을 제안해도 같은 상품인지 바로 대조할 수 있습니다. 기기 본체와 함께 받은 부속품도 실제 판매 세트와 일치하는지 확인합니다.',
  compare:'샘플을 요청할 때 어떤 항목이 달라질까요?',cols:['뷰티 기기','부분 패치'],
  rows:[['상품 확인','판매 모델명과 색상','용도와 부착 부위'],['상자 안','본체, 충전선 등 포함 품목','상자당 팩 수와 팩당 매수'],['촬영','크기와 버튼 위치','한 장의 크기와 포장 방식'],['판매 후','초기 불량과 수리 접수처','누락과 포장 손상 접수처']],
  ask:'뷰티 공구 촬영을 계획하고 있습니다. 실제 판매 옵션과 동일한 샘플, 구성품 표, 사용 안내 자료를 받을 수 있을까요? 브랜드 영상의 릴스 편집, 광고 재사용 가능 여부와 사용 기한도 확인 부탁드립니다.',
  faq:[['공급사 영상을 릴스와 광고에 모두 써도 될까요?','원본을 받았다면 게시 가능한 채널, 편집 허용 여부, 유료 광고 활용 범위, 기한을 각각 확인하세요. 자막과 배경음 재사용 조건도 따로 물어보세요.'],['샘플과 판매 버전이 달라졌다면 어떻게 하나요?','달라진 모델이나 구성품을 표로 비교하고 해당 장면을 다시 찍습니다. 재촬영이 어려우면 새 버전의 공식 자료를 받아 차이가 드러나는 장면을 교체하세요.']]},
 {key:'living',group:'리빙',file:'magazine-living.html',title:'수건과 주방매트, 사진 한 장에 크기를 담는 법',
  meta:'생활용품 공구 상품 소싱 | 수건과 주방매트 촬영법',
  intro:'수건은 접은 모습과 펼친 모습을, 주방매트는 실제로 놓을 자리와 모서리를 보여주세요. 여기에 실측값을 적으면 고객이 자기 집에 맞는 옵션을 고를 수 있습니다.',
  desc:'생활용품 공동구매에서 색상과 크기를 안내하는 방법입니다. 타월 세트 구성, 주방매트 실측과 배송 조건을 비교해 보세요.',
  cards:[['043',2,'바나코 타월','주황색 타월을 들어 올린 모습','색상별로 접어 쌓은 모습 다음에 한 장을 펼친 사진을 넣습니다. 색을 고를 수 있는지, 사진의 조합으로 배송되는지 주문 옵션과 맞춰 보세요.'],
  ['032',0,'릴렉_PVC 투명 주방매트','싱크대 아래에 깔린 투명 매트','매트 끝과 수납장 하단이 함께 보이도록 낮은 각도에서 촬영해 보세요. 싱크대 길이와 바닥 폭을 재는 장면은 고객이 집에서 따라 하기 좋습니다.']],
  lead:'“우리 집에도 맞을까요?”에 답하는 순서',story:'먼저 촬영한 공간의 크기를 숫자로 보여주고, 그 안에 놓인 상품의 가로와 세로를 표시하세요. 예를 들어 빈 바닥 길이가 180cm이고 매트가 160cm라면 양쪽에 각각 10cm가 남습니다. 예시 치수는 실제 판매 규격과 구분해 두세요.',
  compare:'두 상품의 옵션표에서 확인할 항목',cols:['타월','주방매트'],
  rows:[['치수','펼친 가로와 세로','가로·세로·두께'],['옵션','색상별 수량, 혼합 여부','규격과 재단 가능 여부'],['촬영','같은 조명에서 색상 비교','바닥 무늬와 모서리 높이'],['배송','선물 포장과 합배송','말아서 오는지, 추가 배송비가 있는지']],
  ask:'생활용품 공동구매를 검토하고 있습니다. 옵션별 실측표와 색상 구성, 실제 배송 포장 사진을 부탁드립니다. 규격별 배송비, 합배송 기준과 교환 시 회수 방식도 알려주세요.',
  faq:[['수건 색상을 사진 한 장에서 어떻게 비교하나요?','모든 색을 같은 빛과 같은 배경에서 한 번에 촬영해 색상 이름을 적어 보세요. 판매 옵션의 색상 순서에 맞추면 주문할 때 대조하기 쉽습니다.'],['매트는 가로와 세로만 확인하면 될까요?','문이 열리는 자리라면 바닥과 문 아래의 간격도 확인합니다. 매트 두께와 모서리가 놓일 위치를 함께 안내하세요.']]}
];
export const magazineFiles=['magazine.html',...issues.map(x=>x.file)];
const base='https://s2hcorp.com/',name='S2H 매거진';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const href=(u,t)=>`<a href="${esc(u)}">${esc(t)}</a>`;
const brand={'@type':'Organization','@id':base+'#organization',name:'S2H CORPORATION',url:base,logo:base+'assets/logo.svg'};
const homeTitle='S2H 매거진 | 인스타 공구 상품 소싱과 공동구매 실무';
const homeDesc='식품, 뷰티, 리빙 상품을 어떤 기준으로 고르고 촬영할까요? 인스타 공동구매 셀러를 위한 제품 비교, 촬영 순서와 벤더사 문의 문구를 만나 보세요.';
const stamp='2026-12-31T14:00:00+09:00';
export function renderMagazine(products,header,https){
 const byId=new Map(products.map(p=>[p.id.slice(4),p]));
 const list=issues.map(i=>({...i,cards:i.cards.flatMap(([id,n,title,alt,info])=>{
  const p=byId.get(id);
  if(!p||p.name!==title||!p.gallery?.[n]?.startsWith('https://')||p.summaryStatus==='edited'||p.descriptionStatus==='edited')return [];
  return [{id,title,alt,info,img:p.gallery[n],file:'product-'+p.id+'.html'}];
 })}));
 const image=(c,lead=false)=>c?`<img width="800" height="800" src="${esc(c.img)}" alt="${esc(c.alt)}" ${lead?'fetchpriority="high"':'loading="lazy"'}>`:'';
 const card=(a,n)=>`<a class="issue" href="${a.file}"><div class="image">${image(a.cards[0],n===0)}</div><span class="label">${a.group}</span><h2>${a.title}</h2><p>${a.intro.split('. ')[0]}.</p></a>`;
 const index=`<div class="mast"><p class="label">S2H MAGAZINE　 VOL. 01</p><h1>첫 공구를 열기 전에</h1><p>무엇을 팔지 고민될 때, 팔로워가 남긴 질문에서 시작해 보세요.</p></div>
 <div class="issues">${list.map(card).join('')}</div><section class="tools"><h2>셀러를 위한 실무 도구</h2><nav>${href('vendor-guide.html#comparison','공동구매 벤더사 비교표')}${href('instagram-sourcing.html#brief','인스타 공구 제휴 문의서')}${href('quote-calculator.html','배송비 포함 단가 계산기')}</nav></section>`;
 const article=i=>`<article>
 <div class="opening"><div><a class="label" href="magazine.html">S2H MAGAZINE</a>　${i.group}<h1>${i.title}</h1><p>${i.intro}</p><small>S2H CORPORATION　<time datetime="2026-12-31">2026. 12. 31</time></small></div>${i.cards.length?'<div class="image">'+image(i.cards[0],true)+'</div>':''}</div>
 <section><h2>${i.lead}</h2><p>${i.story}</p></section>
 ${i.cards.length?`<section class="pair"><h2>실제 상품으로 살펴보기</h2>${i.cards.map((c,n)=>`<div class="scene"><a href="${c.file}">${image(c)}<span>${esc(c.title)}</span></a><p>${esc(c.info)}</p></div>`).join('')}</section>`:''}
 <section><h2>${i.compare}</h2><table><thead><tr><th scope="col">기준</th>${i.cols.map(t=>'<th scope="col">'+t+'</th>').join('')}</tr></thead>
 <tbody>${i.rows.map(([a,b,c])=>`<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></section>
 <section><h2>셀러가 자주 묻는 질문</h2>${i.faq.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join('')}</section>
 <section class="ask"><h2>벤더사에 이렇게 물어보세요</h2><blockquote id="brief">${i.ask}</blockquote><button hidden type="button" id="copy">문의 문구 복사</button><span id="result" role="status"></span><p>상품 목록은 제휴 검토용입니다. 공급 가능 여부와 단가, 일정은 채널별로 협의합니다.</p>
 <div class="actions">${href('contact.html','S2H에 공구 문의하기')}${href('category-guide.html#'+i.key,i.group+' 상품 목록 보기')}</div></section>
 </article><section class="tools"><h2>이어서 읽기</h2><nav>${list.filter(x=>x!==i).map(x=>href(x.file,x.title)).join('')}${href('magazine.html','매거진 전체 보기')}</nav></section>`;
 const pages={};
 for(const i of [null,...list]){
  const f=i?.file||magazineFiles[0],url=base+f,title=i?i.meta+' | '+name:homeTitle,desc=i?.desc||homeDesc;
  const preview=(i||list[0]).cards[0]?.img||base+'assets/social-preview-blue.png';
  const graph=[brand,{'@type':'BreadcrumbList',itemListElement:[['S2H',base],[name,base+'magazine.html'],...(i?[[i.title,url]]:[])].map(([name,item],j)=>({'@type':'ListItem',position:j+1,name,item}))}];
  const common={'@id':url+'#main',url,inLanguage:'ko-KR',description:desc,publisher:{'@id':brand['@id']}};
  if(i)graph.push({...common,'@type':'Article',mainEntityOfPage:url,headline:i.title,articleSection:i.group,author:brand,datePublished:stamp,dateModified:stamp,image:preview}, {'@type':'FAQPage',mainEntity:i.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});
  else graph.push({...common,'@type':'CollectionPage',name:homeTitle,mainEntity:{'@type':'ItemList',itemListElement:list.map((x,j)=>({'@type':'ListItem',position:j+1,url:base+x.file,name:x.title}))}});
  pages[f]=`<!doctype html><html lang="ko"><head><meta charset="utf-8">${https}
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="icon" href="favicon.svg"><link rel="alternate" type="application/rss+xml" title="S2H 공동구매 가이드" href="${base}rss.xml">
<meta property="og:title" content="${esc(title)}"><meta property="og:url" content="${url}"><meta property="og:type" content="${i?'article':'website'}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(preview)}"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="S2H CORPORATION">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(preview)}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css"><link rel="stylesheet" href="assets/s2h-base.css?v=20261126-10"><link rel="stylesheet" href="assets/s2h-responsive.css?v=20261208-r52"><link rel="stylesheet" href="assets/magazine.css?v=1">
<script src="assets/s2h-traffic.js?v=20261231-entry" async></script><script src="assets/s2h-motion.js?v=20261230-2" defer></script>
</head><body class="journal"><a class="s2h-skip" href="#main-content">본문 바로가기</a>${header}
<main id="main-content">${i?article(i):index}</main>
<footer><strong>S2H CORPORATION</strong><nav>${href('magazine.html','매거진')}${href('seller.html','셀러 제휴')}${href('brand-partnership.html','브랜드 입점')}${href('contact.html','문의하기')}${href('privacy.html','개인정보처리방침')}</nav></footer>
${i?`<script>
const copy=document.getElementById('copy'),brief=document.getElementById('brief'),result=document.getElementById('result');
copy.hidden=false;copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(brief.textContent);result.textContent="복사했습니다."}catch{let r=document.createRange();r.selectNodeContents(brief);getSelection().removeAllRanges();getSelection().addRange(r);result.textContent="선택된 문구를 복사해 주세요."}});
</script>`:''}</body></html>\n`;
 }
 return pages;
}
export function magazineRss(source){
 const entries=issues.map(i=>`<item><title>${esc(i.title)}</title><link>${base+i.file}</link><guid isPermaLink="true">${base+i.file}</guid><pubDate>${new Date(stamp).toUTCString()}</pubDate><description>${esc(i.desc)}</description></item>`).join('\n');
 return source.replace(/<!--issue:start-->[\s\S]*?<!--issue:end-->\n?/,'').replace('<item>',()=>'<\!--issue:start-->\n'+entries+'\n<!--issue:end-->\n<item>');
}

