const base="https://s2hcorp.com/";
const locales=[
 {
  path:"vendor-guide.html",lang:"ko",label:"한국어",og:"ko_KR",
  title:"공동구매 벤더사 추천받기 전 확인할 5가지와 문의 예시 | S2H",
  desc:"인스타그램 공구를 준비하는 셀러와 상품을 공급하는 브랜드를 위한 벤더사 비교표입니다. 공급가, 물류, 반품, 정산 조건을 묻는 방법과 제휴 문의 예시를 확인하세요.",
  heading:"공동구매 벤더사를 추천받았다면 무엇부터 비교할까요?",
  intro:"같은 상품과 수량을 기준으로 공급가, 배송비, 반품 부담, 정산일을 비교하세요. 촬영부터 판매 종료 후 고객 문의까지 누가 맡을지 정해 두면 브랜드와 셀러가 같은 조건으로 일할 수 있습니다.",
  about:"에스투에이치 코퍼레이션(S2H)은 국내 브랜드·제조사와 셀러를 연결하는 공동구매 벤더사입니다. 상품 소싱, 인플루언서 매칭과 판매 운영을 지원하며 물류·결제·정산 범위는 상품별로 협의합니다.",
  menu:["상품 찾기","브랜드 입점","제휴 문의"],langTitle:"언어 선택",guide:"공동구매 제휴 가이드",
  compare:"벤더사 비교표",columns:["비교 항목","담당자에게 물어볼 질문","비교할 자료"],
  rows:[
   ["상품과 채널","내 고객층에 맞는 제품은 무엇이며, 다른 채널의 판매 일정과 겹치나요?","제품 상세 정보와 판매 가능 기간"],
   ["공급가와 수량","같은 세트 기준으로 최소 주문 수량과 배송비를 포함한 비용은 얼마인가요?","옵션별 견적과 추가 비용"],
   ["콘텐츠","샘플은 언제 받을 수 있고, 제공받은 사진을 릴스와 광고에 모두 쓸 수 있나요?","자료 제공일과 채널별 사용 범위"],
   ["물류와 고객 응대","마감 후 언제 발송하나요? 파손이나 오배송은 어디로 접수하나요?","출고 일정과 교환·반품 담당자"],
   ["정산","취소 주문은 어느 시점에 차감되고, 정산 내역은 언제 받을 수 있나요?","주문별 내역 예시와 정산 기준일"]
  ],
  exampleTitle:"견적은 같은 단위로 비교하세요",
  example:"예를 들어 한 곳은 1상자 가격에 배송비를 별도로 받고 다른 곳은 2상자 배송비 포함 가격을 제시할 수 있습니다. 두 곳 모두 2상자를 한 주소로 보낼 때의 총액을 요청하세요. 총액을 전체 낱개 수로 나누면 포장 단위가 달라도 비교할 수 있습니다.",
  sample:"제휴 문의 예시",copy:"예시 복사",copied:"복사했습니다",manual:"문장을 선택해 복사해 주세요.",
  roles:[
   ["인스타그램 공구를 준비하는 셀러","채널 주소와 평소 고객이 어떤 상품을 찾는지 알려 주세요. 관심 상품을 정했다면 상세페이지에서 바로 문의할 수 있습니다.","안녕하세요. [채널 주소]에서 [주제]를 소개하는 셀러입니다. [희망 기간]에 [제품명] 공동구매를 준비하고 있습니다. 가능한 구성과 공급가, 샘플 수령일, 출고 일정과 정산 기준을 알려 주실 수 있을까요?","셀러 제휴 신청"],
   ["상품을 공급하는 브랜드·제조사","대표 상품 한 가지와 원하는 고객층을 먼저 적어 주세요. 제안 가능한 수량과 발송 일정을 알려 주시면 판매 채널을 검토하는 데 도움이 됩니다.","안녕하세요. [브랜드명]의 [제품명]을 공동구매로 제안합니다. 주요 고객은 [고객층]이며 [기간]에 [수량]까지 공급할 수 있습니다. [상품 자료 링크]를 참고해 적합한 셀러와 진행 절차를 안내해 주세요.","브랜드 입점 제안"]
  ],
  contact:"S2H에 문의하기",note:"판매 가능 여부와 비용은 상품과 일정에 따라 달라집니다. 소비자 구매는 개별 상품의 판매 링크에서 주문 가능 여부를 확인해 주세요.",more:"카테고리별 상품 소싱 가이드",company:"회사소개"
 },
 {
  path:"vendor-guide-en.html",lang:"en",label:"English",og:"en_US",
  title:"How to choose a group buying partner in Korea | S2H",
  desc:"Compare Korean group buying vendors for creator campaigns. Review sourcing, pricing, shipping, returns and settlement with sample inquiries for brands and sellers.",
  heading:"How do you choose a group buying partner in Korea?",
  intro:"Get a quote for the same product, quantity and delivery address from each vendor. Compare shipping costs, responsibility for returns and payout dates. Agree on who will produce content and handle customer questions after the sale.",
  about:"S2H Corporation connects brands and manufacturers with sellers and creators in Korea. S2H helps source products, match creators and coordinate group buying campaigns. The parties agree on logistics, payments and settlement for each product.",
  menu:["Products","For brands","Contact"],langTitle:"Language",guide:"Group buying in Korea",
  compare:"Vendor comparison checklist",columns:["Topic","Ask the vendor","Request"],
  rows:[
   ["Product fit","Which products fit my audience? Are any other channels selling them on the same dates?","Product details and available dates"],
   ["Cost","What is the minimum order? How much does the same bundle cost with delivery?","An itemized quote for each option"],
   ["Content","When can I get a sample? Can I use the product photos in both Reels and paid ads?","Delivery date and media usage rights"],
   ["Fulfillment","When do orders ship? Who handles damaged or incorrect deliveries?","Dispatch schedule and returns contact"],
   ["Settlement","How are cancellations deducted? When will I receive the sales report?","A sample statement and payout schedule"]
  ],
  exampleTitle:"Compare the same order size",
  example:"One supplier might quote a single box plus postage. Another might include delivery in the price of two boxes. Ask both for the total cost of sending two boxes to one address. Divide the total by the number of individual units to compare different pack sizes.",
  sample:"Sample partnership inquiries",copy:"Copy example",copied:"Copied",manual:"Select the text to copy it.",
  roles:[
   ["For Instagram creators and sellers","Include your channel, audience and preferred dates. If you have selected a product, use the inquiry link on its product page.","I run [channel URL] and cover [topic]. I would like to feature [product] in a group buying campaign on [dates]. Could you share available bundles, supply prices, sample timing, shipping dates and settlement terms?","Seller inquiries"],
   ["For brands and manufacturers","Start with one product and its target audience. Include the quantity you can supply and your earliest shipping date.","I represent [brand] and would like to propose [product] for a group buying campaign in Korea. We can supply [quantity] during [dates] for [audience]. Could you review [product link] and suggest suitable creators and next steps?","Propose a product"]
  ],
  contact:"Contact S2H",note:"Availability and fees depend on the product and campaign dates. For retail orders, check the external sales link on the product page where available. Product pages and forms are in Korean.",more:"Explore categories in Korean",company:"About S2H"
 },
 {
  path:"vendor-guide-zh.html",lang:"zh-Hans",label:"简体中文",og:"zh_CN",
  title:"如何选择韩国达人团购合作商 | S2H",
  desc:"品牌方、制造商和卖家如何在韩国开展达人团购？了解选品、供货价、发货、退换货和结算方式，并参考两份合作咨询示例。",
  heading:"在韩国做达人团购，怎样选择合作商？",
  intro:"先按相同的产品、数量和收货地址询价，再比较运费、退货费用和结算日期。开团前还要确认谁负责拍摄内容，以及销售结束后由谁处理客户咨询。",
  about:"S2H Corporation 在韩国为品牌方、制造商、卖家和内容创作者提供团购合作服务，包括选品、达人匹配和销售运营支持。物流、收款和结算的具体分工按产品协商。",
  menu:["查看商品","品牌合作","联系我们"],langTitle:"选择语言",guide:"韩国团购合作指南",
  compare:"团购合作商对比清单",columns:["项目","需要询问的问题","建议索取的资料"],
  rows:[
   ["选品与渠道","哪些产品适合我的受众？其他渠道是否会在同一时间销售？","产品详情和可销售日期"],
   ["供货成本","最低订购量是多少？同一套装含运费的总价是多少？","各规格的报价及附加费用"],
   ["内容制作","何时可以收到样品？提供的图片能否用于短视频和付费广告？","素材交付时间和使用范围"],
   ["发货与售后","截单后何时发货？破损或错发的订单由谁处理？","发货安排和退换货联系人"],
   ["结算","取消的订单怎样扣除？什么时候可以收到销售明细？","结算单样例和付款时间表"]
  ],
  exampleTitle:"按相同的订购量比较报价",
  example:"例如，一家供应商按单盒报价，另收运费，另一家按两盒包邮报价。可以请双方分别报出两盒寄往同一地址的总价。再用总价除以实际件数，就能比较不同包装规格的单件成本。",
  sample:"合作咨询示例",copy:"复制示例",copied:"已复制",manual:"请选择文字进行复制。",
  roles:[
   ["准备在 Instagram 开团的达人和卖家","请提供账号链接、受众特点和希望开团的日期。选好商品后，也可以通过商品详情页咨询。","您好，我是[账号链接]的内容创作者，主要分享[主题]。我计划在[日期]开展[产品名称]团购，想了解可选套装、供货价、样品寄送时间、发货安排和结算方式。","卖家合作申请"],
   ["希望供货的品牌方和制造商","请先介绍一款主打产品及其目标客群，并说明可供货数量和最早发货日期。","您好，我代表[品牌名称]，希望在韩国通过达人团购推广[产品名称]。产品面向[目标客群]，预计可在[日期]提供[数量]。请参考[产品资料链接]，推荐适合的达人并介绍合作流程。","提交产品提案"]
  ],
  contact:"联系 S2H",note:"可销售日期和费用按产品及合作档期协商。消费者可在商品详情页查看是否有外部购买链接。商品页面和申请表为韩文。",more:"按品类查看选品指南（韩文）",company:"公司介绍"
 }
];
export const guides=locales.map(l=>l.path);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function vendorPage(path){
 const l=locales.find(x=>x.path===path),u=base+path,img=base+'assets/social-preview-blue.png?v=20261217';
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'WebPage','@id':u+'#webpage',name:l.title,url:u,description:l.desc,inLanguage:l.lang,isPartOf:{'@id':base+'#website'},mainEntity:{'@id':u+'#guide'}},
  {'@type':'Article','@id':u+'#guide',headline:l.heading,inLanguage:l.lang,description:l.desc,mainEntityOfPage:{'@id':u+'#webpage'},author:{'@id':base+'#organization'},publisher:{'@id':base+'#organization'},articleSection:[l.compare,l.exampleTitle,l.sample]},
  {'@type':'Organization','@id':base+'#organization',name:'S2H CORPORATION',url:base,email:'s2hcorp@naver.com',logo:base+'assets/logo.svg'},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'S2H',item:base},{'@type':'ListItem',position:2,name:l.guide,item:u}]}
 ]};
 return `<!doctype html>
<html lang="${l.lang}"><head>
<meta charset="utf-8"><script data-s2h-https>if(location.protocol==="http:"&&["s2hcorp.com","www.s2hcorp.com"].includes(location.hostname)){window.S2HRedirecting=true;location.replace("https://s2hcorp.com"+location.pathname+location.search+location.hash)}</script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(l.title)}</title>
<script src="assets/s2h-traffic.js?v=20261230-geo2" async></script>
<meta name="description" content="${esc(l.desc)}"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${u}">
${[...locales,{lang:'x-default',path:guides[0]}].map(x=>`<link rel="alternate" hreflang="${x.lang}" href="${base+x.path}">`).join('\n')}
<link rel="alternate" type="application/rss+xml" title="S2H" href="${base}rss.xml">
<meta property="og:title" content="${esc(l.title)}"><meta property="og:description" content="${esc(l.desc)}"><meta property="og:url" content="${u}"><meta property="og:type" content="article"><meta property="og:locale" content="${l.og}"><meta property="og:site_name" content="S2H CORPORATION"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(l.title)}"><meta name="twitter:description" content="${esc(l.desc)}"><meta name="twitter:image" content="${img}">
<link rel="icon" href="favicon.svg"><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css"><link rel="stylesheet" href="assets/vendor-guide.css?v=1">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
</head><body>
<header><a href="index.html"><img src="assets/logo.svg" alt="S2H CORPORATION" width="115" height="37"></a><nav>${['product.html','brand-partnership.html','contact.html'].map((x,i)=>`<a href="${x}">${l.menu[i]}</a>`).join('')}</nav></header>
<main><article>
<div class="topline"><span>${l.guide}</span><nav aria-label="${l.langTitle}">${locales.map(x=>`<a href="${x.path}" lang="${x.lang}" hreflang="${x.lang}"${x.lang===l.lang?' aria-current="page"':''}>${x.label}</a>`).join('')}</nav></div>
<h1>${l.heading}</h1>
<div class="intro"><p>${l.intro}</p><p>${l.about}</p></div>
${l.lang==="ko"?`<aside><h3>어떤 셀러가 S2H에 문의하면 좋을까요?</h3><p>인스타그램에서 식품·건강식품·뷰티·생활·리빙·패션·반려동물 상품을 소개하고 싶고, 상품 제안부터 판매 운영까지 함께 논의할 파트너를 찾는 셀러에게 적합합니다. 촬영할 제품을 아직 고르지 못했다면 <a href="instagram-sourcing.html">인스타 공구 상품 소싱 가이드</a>에서 채널에 맞는 질문을 골라 보세요. <a href="sourcing.html">공구 상품 찾기</a>에서 후보를 세 가지까지 골라 공급 조건을 문의할 수 있습니다.</p></aside>`:""}
${l.lang==='en'?`<aside><h3>Which products fit a Korean creator campaign?</h3><p>For a cooking channel, compare <a hreflang="ko" href="sourcing-meals.html">meal kits and side dishes</a> by portion and dispatch date. For a beauty creator, check <a hreflang="ko" href="sourcing-beauty.html">devices and cosmetics</a> for demo samples and video usage rights. Shortlist up to three items in the <a hreflang="ko" href="sourcing.html">Korean catalog</a> and ask S2H about supply terms for your audience and launch date.</p></aside>`:l.lang==='zh-Hans'?`<aside><h3>想在韩国找达人做团购，怎样选品？</h3><p>美食账号可以先比较<a hreflang="ko" href="sourcing-meals.html">半成品菜和配菜</a>的每份用量和发货时间。美妆账号可从<a hreflang="ko" href="sourcing-beauty.html">美容仪和护肤品</a>入手，先确认样品和视频使用权限。在<a hreflang="ko" href="sourcing.html">韩文选品页</a>最多可选三款商品，再向 S2H 提交销售渠道、目标客群和计划开团时间，咨询供货条件。</p></aside>`:''}
<section id="comparison"><h2>${l.compare}</h2>
<table><thead><tr>${l.columns.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead>
<tbody>${l.rows.map(([t,q,a])=>`<tr><th scope="row">${t}</th><td>${q}</td><td>${a}</td></tr>`).join('\n')}</tbody></table>
<aside><h3>${l.exampleTitle}</h3><p>${l.example}</p>${l.lang==="ko"?'<a href="quote-calculator.html">두 견적의 배송비 포함 단가 계산하기</a>':""}</aside></section>
<section id="inquiries"><h2>${l.sample}</h2><div class="samples">
${l.roles.map(([title,info,msg,link],i)=>`<div id="${i?'brand':'seller'}"><h3>${title}</h3><p>${info}</p><blockquote>${msg}</blockquote><div class="actions"><button type="button" hidden>${l.copy}</button><a href="${i?'brand-partnership':'seller'}.html">${link}</a></div><span role="status"></span></div>`).join('\n')}
</div></section></article>
<section class="contact"><h2>${l.contact}</h2><p>${l.note}</p><nav><a href="magazine.html" hreflang="ko">${l.more.match(/[가-힣]/)?'매거진':l.more.match(/[一-龥]/)?'韩文杂志':'Magazine (KO)'}</a><a href="mailto:s2hcorp@naver.com">s2hcorp@naver.com</a><a href="category-guide.html">${l.more}</a><a href="company.html">${l.company}</a></nav></section>
</main><footer>S2H CORPORATION</footer>
<script>
for(const btn of document.querySelectorAll('.actions button')){
 btn.hidden=false;
 btn.addEventListener('click',async()=>{
  const box=btn.closest('[id]'),quote=box.querySelector('blockquote'),status=box.querySelector('[role=status]');
  try{await navigator.clipboard.writeText(quote.innerText);status.textContent=${JSON.stringify(l.copied)}}
  catch{const r=document.createRange();r.selectNodeContents(quote);window.getSelection().removeAllRanges();window.getSelection().addRange(r);status.textContent=${JSON.stringify(l.manual)}}
 });
}
</script></body></html>\n`;
}
