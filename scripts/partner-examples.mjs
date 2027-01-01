// Static examples for human readers and crawlers. Only use rows approved for public product pages.
const base='https://s2hcorp.com/';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pairDefs=[
 {slug:'meals',ids:['098','099'],category:0,topic:'집밥과 저녁 메뉴',ask:'기본 구성에 빠진 채소, 냉동 보관 여부, 합배송과 출고 마감일',
 ko:['밀키트·간편식','한 팩을 끓여 먹는 국물 요리와 반찬으로 나눠 먹는 조림입니다. 촬영할 때 추가한 채소가 배송 구성에 있는지 먼저 확인하세요.'],
 en:['Meal kits and side dishes','Compare the pollock soup kit (650 g) with braised pollock and radish greens (900 g). Ask what comes in the pack and when orders can ship.'],
 'zh-Hans':['韩式料理包和配菜','可对比650克明太鱼汤料包和900克萝卜缨炖明太鱼。先核对包装内的配料和发货日，再决定拍摄时需另备哪些食材。']},
 {slug:'living',ids:['032','043'],category:2,topic:'주방과 욕실 살림',ask:'매트의 두께와 재단 후 교환 조건, 타월의 색상별 수량과 혼합 구성',
 ko:['주방·욕실 살림용품','설치할 공간이 중요한 매트와 색상 구성이 중요한 타월입니다. 매트는 문 아래 간격을 재고, 타월은 색을 섞어서 주문할 수 있는지 확인하세요.'],
 en:['Home and kitchen','For a kitchen mat, request exact dimensions and clearance under doors. For towels, ask whether one set can include multiple colors.'],
 'zh-Hans':['家居日用','厨房垫要核对厚度和门底间隙。毛巾则要确认每套的条数和能否混搭颜色。']},
 {slug:'beauty',ids:['025','062'],category:1,topic:'홈케어와 뷰티',ask:'시연용 샘플 도착일, 기기 구성품과 패치 수량, 릴스 영상의 재사용 범위',
 ko:['뷰티 기기·패치','조작법을 보여주는 기기와 부위별 모양을 보여주는 패치입니다. 시연용 샘플이 판매 구성과 같은지, 촬영한 영상을 광고에도 쓸지 먼저 정하세요.'],
 en:['Korean beauty','Compare a dual-head beauty device with targeted facial patches. Confirm the demo unit, pack contents and permission to reuse creator footage in ads.'],
 'zh-Hans':['韩国美妆','双头美容仪可展示操作方法，面部贴片可展示形状。开拍前先确认样品与销售规格是否一致，以及素材的广告使用范围。']}
];
export function examples(products,answerFor){
 const map=new Map(products.map(p=>[p.id,p]));
 return pairDefs.flatMap(def=>{
  const pair=def.ids.map(n=>map.get('s2h-'+n));
  if(pair.some(p=>!p||!answerFor(p)))return [];
  return [{...def,pair:pair.map(p=>({id:p.id,name:p.name,hook:answerFor(p).hook}))}];
 });
}
const language={
 ko:['어떤 상품으로 문의할 수 있나요?','S2H 공개 상품으로 구성한 소싱 예시입니다. 상품명을 누르면 상세 정보를, 두 상품 비교를 누르면 선택한 목록을 볼 수 있습니다. 공급 여부와 일정은 상담 후 결정됩니다.','두 상품 비교','이 조합으로 문의서 작성'],
 en:['What can you source through S2H?','These examples link to the Korean product catalog. Confirm availability and terms with S2H for each campaign.','Compare in Korean','Use in request'],
 'zh-Hans':['可以通过 S2H 对接哪些商品？','以下为韩国团购选品示例，商品详情为韩文。具体供货条件和销售档期需要逐项确认。','查看韩文商品对比','用这组商品询价']
};
export function samples(rows,lang='ko',mode='vendor'){
 if(!rows.length)return '';
 const [heading,caption,compare,fill]=language[lang];
 return `<section id="product-examples" aria-labelledby="examples-heading"><h2 id="examples-heading">${mode==='instagram'&&lang==='ko'?'내 인스타그램 채널에 맞는 첫 공구 상품은?':heading}</h2><p>${caption}</p><div class="case-grid">${rows.map(r=>{
  const [title,intro]=r[lang];
  return `<article data-pair="${r.ids.join(',')}"><h3>${title}</h3><p>${intro}</p><ul>${r.pair.map(p=>`<li lang="ko"><a data-pid="${p.id}" href="product-${p.id}.html">${esc(p.name)}</a>${lang==='ko'?`<span>${esc(p.hook)}</span>`:''}</li>`).join('')}</ul><div class="case-actions"><a hreflang="ko" href="sourcing-${r.slug}.html#pick=${r.ids.join(',')}">${compare}</a>${mode==='instagram'?`<button type="button" data-fill="${r.category}" data-topic="${esc(lang==='ko'?r.topic:title)}" data-ask="${lang==='ko'?esc(r.ask):''}" hidden>${fill}</button>`:''}</div></article>`;
 }).join('\n')}</div></section>`;
}
export function referenceLinks(rows){
 return rows.flatMap(r=>r.pair.map(p=>({'@type':'WebPage',url:base+'product-'+p.id+'.html',name:p.name})));
}
export function instagramPage(html,rows){
 const items=samples(rows,'ko','instagram');
 const marker='<!--examples:start-->';
 const block=marker+items+'<!--examples:end-->';
 if(html.includes(marker))html=html.replace(/<!--examples:start-->[\s\S]*?<!--examples:end-->/,()=>block);
 else html=html.replace('<section id="ideas">',()=>block+'\n<section id="ideas">');
 return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/,(s,raw)=>{
  const doc=JSON.parse(raw);
  const article=doc['@graph'].find(x=>x['@type']==='Article');
  article.mentions=referenceLinks(rows);article.citation=base+'category-guide.html#range';
  return '<script type="application/ld+json">'+JSON.stringify(doc).replaceAll('<','\\u003c')+'</script>';
 });
}
