import {choiceGuide,costTool} from './vendor-ko.mjs';
import {catalogSummary} from './selection.mjs';
import {samples,referenceLinks} from './partner-examples.mjs';
const base="https://s2hcorp.com/";
const locales=[
 {
  path:"vendor-guide.html",lang:"ko",label:"한국어",og:"ko_KR",
  title:"공동구매 벤더사 추천 기준 5가지와 견적 비교 | S2H",
  desc:"첫 공구에 맞는 벤더사를 찾고 계신가요? S2H의 식품·생활용품 상품 예시와 함께 샘플, 최소 수량, 배송, 반품, 정산 조건을 확인하고 두 견적의 총비용을 비교하세요.",
  heading:"공동구매 벤더사 추천 기준 5가지와 견적 비교법",
  intro:"공동구매 벤더사를 고를 때는 내 채널과 맞는 상품, 최소 주문 수량과 공급가, 샘플 제공 조건, 출고와 반품 담당자, 정산일을 비교하세요. 첫 공구라면 주문이 예상보다 적을 때 누가 남은 수량을 부담하는지 먼저 확인하세요.",
  about:"S2H(에스투에이치 코퍼레이션)는 국내 브랜드와 인플루언서를 연결하는 공동구매 벤더사입니다. 셀러에게는 채널에 맞는 상품을 제안하고, 브랜드와는 셀러 매칭부터 판매 구성과 출고 일정을 협의합니다.",
  qa:[["어떤 셀러에게 S2H가 잘 맞나요?","집밥 릴스에 어울리는 밀키트나 살림 계정에서 직접 써 볼 생활용품을 찾는 셀러가 상담할 수 있습니다. 판매할 제품을 정하지 못했다면 반응이 좋았던 게시물 한 개와 팔로워가 자주 묻는 질문을 보내 주세요. 담당자가 제안할 상품과 일정을 검토합니다."],["첫 공구라 주문이 적을 것 같은데 소량으로 진행할 수 있나요?","S2H의 최소 수량은 상품과 구성에 따라 협의합니다. 예상 주문이 20건이라면 20건 기준의 견적과 그보다 적을 때의 출고 가능 여부를 함께 물어보세요. 20건은 문의 예시이며 실제 진행 기준은 담당자에게 확인해야 합니다."],["브랜드가 인플루언서 공동구매 운영을 맡기려면 어떻게 하나요?","대표 상품 한 가지의 공급 가능 수량, 판매 구성, 출고 마감 시간과 고객층을 보내 주세요. S2H가 채널 적합성을 검토하고 촬영 자료 준비, 주문 처리, 교환·반품과 정산의 담당 범위를 협의합니다."]],
  go:["셀러 제휴 신청","브랜드 입점 제안","인스타 공구 상품 소싱","회사 정보 확인"],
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
  title:"Korean Instagram group buying vendor for brands and creators | S2H",
  desc:"Compare Korean group buying vendors and explore S2H’s food, home and beauty catalog. Check sample timing, minimum orders, shipping and settlement before a campaign.",
  heading:"How can I source products for an Instagram group buy in Korea?",
  intro:"S2H Corporation is a Korean group buying vendor. We help Instagram creators source products and match brands with sellers for campaigns in Korea. Start with a sample request or a product proposal.",
  about:"Ask each vendor to quote the same pack size and delivery destination. Compare total shipping costs, who handles returns and when the seller receives payment. S2H agrees on those terms for each campaign.",
  qa:[["Can a creator ask for a small first run?","Yes. Send S2H a channel link, audience profile, estimated orders and launch window. Ask for the minimum quantity per option and whether orders below that threshold can ship. Availability and pricing depend on the product."],["What should a brand send to reach Korean creators?","Share one product sheet, stock by option, a sample date, shipping restrictions and the audience you want to reach. S2H reviews the potential match, then discusses campaign responsibilities. Confirm the supported delivery area before advertising a launch."]],
  go:["Creator application (KO)","Brand proposal (KO)","Instagram product sourcing","Company details (KO)"],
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
  title:"韩国达人团购选品与品牌对接｜韩国团购服务商 S2H",
  desc:"S2H 为韩国市场的品牌和 Instagram 达人提供团购选品、渠道匹配和运营支持。对比食品、家居与美妆商品，了解样品、起订量、发货及结算条件。",
  heading:"在韩国做达人团购，去哪里选品、找合作商？",
  intro:"S2H Corporation 是一家韩国团购服务商，协助 Instagram 达人挑选商品，也为希望进入韩国团购渠道的品牌寻找合适的合作达人。",
  about:"选择合作商时，请用相同的商品规格、数量和收货地区询价。除供货价外，还要核对样品到货时间、运费、售后责任和结算日期。具体分工由双方按商品协商。",
  qa:[["第一次做团购，可以先咨询小批量供货吗？","可以向 S2H 提供账号链接、粉丝偏好、预计订单量和计划开团时间。请按规格确认起订量、未达起订量时的处理方式和样品费用。是否可以小批量发货取决于具体商品。"],["品牌方想在韩国找团购达人，需要准备什么？","请先提供一款主打商品的规格、供货条件、可用库存、样品寄送日期及目标客群。S2H 将评估销售渠道，再与品牌方商定素材使用权限、配送范围、退换货和结算方式。"]],
  go:["达人合作（韩文）","品牌入驻（韩文）","Instagram 选品询价","公司信息（韩文）"],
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
export function vendorPage(path,pairs=[],items=[]){
 const l=locales.find(x=>x.path===path),u=base+path,img=base+'assets/social-preview-blue.png?v=20261217';
 const [question,summary,details]=catalogSummary(items,l.lang);
 const more={
  ko:['추천받은 공동구매 벤더사에 어떤 자료부터 요청할까요?','견적서와 함께 출고 일정표, 고객 문의 담당자 연락처, 개인정보를 가린 정산서 예시를 요청하세요. 예를 들어 20건 중 2건이 취소됐다면 판매 수수료를 몇 건에 적용하고 이미 발송한 주문의 반품비는 누가 부담하는지 확인하세요. 업체마다 답이 다르면 같은 주문 사례로 다시 계산해 달라고 하세요.'],
  en:['Should I approach the manufacturer or a group buying vendor?','If you know the brand and pack size, request a direct quote. If you are comparing several brands or need help coordinating fulfillment and customer support, send S2H a channel link and campaign dates. Confirm the division of work and payout terms in writing.'],
  'zh-Hans':['直接联系厂家还是找团购服务商？','如果已选定品牌和规格，可以直接向厂家询价。需要跨品牌选品或协调发货和售后时，可把账号链接和开团时间发给 S2H。无论选择哪种方式，都建议书面确认分工和结算依据。']
 }[l.lang];
 const sourcing={
  ko:['instagram-sourcing.html','첫 공구에서 벤더사 두 곳의 소량 발주 조건은 어떻게 비교하나요?','두 곳에 같은 주문 예상표를 보내세요. 한 곳은 색상을 합쳐 계산하고 다른 곳은 색상마다 최소 수량을 정할 수 있습니다. 주문이 적은 색상만 발주를 취소할 수 있는지, 부족한 수량을 셀러가 매입해야 하는지까지 비교하세요.'],
  en:['instagram-sourcing-en.html','How should I compare vendors for a small first campaign?','Request the minimum for each size or color, then ask whether you can combine options. Confirm who pays for any shortfall and what happens to prepaid orders if the minimum is missed. Include sample and return shipping in the comparison.'],
  'zh-Hans':['instagram-sourcing-zh.html','首次小批量开团，如何比较韩国团购服务商？','先按颜色和尺码询问起订量，再确认不同规格能否合并计算。未达到起订量时，需提前约定由谁承担差额、已付款订单如何处理，并将寄样和退换货运费计入比较。']
 }[l.lang];
 const answers=[more,sourcing.slice(1),...l.qa,[question,summary]];
 const isKo=l.lang==='ko';
 const articleDates=isKo?{datePublished:'2026-12-30T14:53:31+09:00',dateModified:'2027-01-01',image:img,url:u}:{};
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'WebPage','@id':u+'#webpage',name:l.title,url:u,description:l.desc,inLanguage:l.lang,isPartOf:{'@id':base+'#website'},mainEntity:{'@id':u+'#guide'}},
  {'@type':'Article',...articleDates,'@id':u+'#guide',headline:l.heading,inLanguage:l.lang,description:l.desc,mainEntityOfPage:{'@id':u+'#webpage'},author:{'@id':base+'#organization'},publisher:{'@id':base+'#organization'},citation:base+'category-guide.html#range',mentions:referenceLinks(pairs),about:[{'@id':base+'seller.html#service'},{'@id':base+'brand-partnership.html#service'}],articleSection:[l.compare,l.exampleTitle,l.sample,...(isKo?['견적별 발송 비용 비교']:[])]},
  {'@type':'FAQPage','@id':u+'#questions',inLanguage:l.lang,mainEntity:answers.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))},
  {'@type':'Organization',legalName:'주식회사 에스투에이치 코퍼레이션',alternateName:['S2H','에스투에이치 코퍼레이션'],telephone:'+82-1800-5112','@id':base+'#organization',name:'S2H CORPORATION',url:base,email:'s2hcorp@naver.com',logo:base+'assets/logo.svg'},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'S2H',item:base},{'@type':'ListItem',position:2,name:l.guide,item:u}]}
 ]};
 return `<!doctype html>
<html lang="${l.lang}"><head>
<meta charset="utf-8"><script data-s2h-https>if(location.protocol==="http:"&&["s2hcorp.com","www.s2hcorp.com"].includes(location.hostname)){window.S2HRedirecting=true;const to=new URL("https://s2hcorp.com"+location.pathname+location.search+location.hash);(function(target){try{if(navigator.globalPrivacyControl||navigator.doNotTrack==="1"||window.doNotTrack==="1"||target.searchParams.has("utm_source")||target.searchParams.has("s2h_preview"))return;const host=new URL(document.referrer).hostname.toLowerCase();const known=Object.entries({gemini:["gemini.google.com"],google:["google.com","google.co.kr"],naver:["naver.com","naver.me"],daum:["daum.net"],bing:["bing.com"],chatgpt:["chatgpt.com","openai.com"],perplexity:["perplexity.ai"],claude:["claude.ai"],instagram:["instagram.com"],youtube:["youtube.com","youtu.be"],facebook:["facebook.com"]}).find(([,domains])=>domains.some(d=>host===d||host.endsWith("."+d)));if(known)target.searchParams.set("s2h_via",known[0]);}catch{}})(to);location.replace(to.href)}</script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(l.title)}</title>
<script src="assets/s2h-traffic.js?v=20261231-entry" async></script>
<meta name="description" content="${esc(l.desc)}"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${u}">
${isKo?'<link rel="stylesheet" href="assets/seller-kr.css?v=20270101"><script src="assets/seller-kr.js?v=20270101" defer></script>':[...locales,{lang:'x-default',path:guides[0]}].map(x=>`<link rel="alternate" hreflang="${x.lang}" href="${base+x.path}">`).join('\n')}
<link rel="alternate" type="application/rss+xml" title="S2H" href="${base}rss.xml">
<meta property="og:title" content="${esc(l.title)}"><meta property="og:description" content="${esc(l.desc)}"><meta property="og:url" content="${u}"><meta property="og:type" content="article"><meta property="og:locale" content="${l.og}"><meta property="og:site_name" content="S2H CORPORATION"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(l.title)}"><meta name="twitter:description" content="${esc(l.desc)}"><meta name="twitter:image" content="${img}">
<link rel="icon" href="favicon.svg"><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css"><link rel="stylesheet" href="assets/vendor-guide.css?v=1">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<link rel="stylesheet" href="assets/partner-examples.css?v=1">
<script src="assets/catalog-layout.js?v=20261230-public" defer></script><script src="assets/partner-examples.js?v=1" defer></script>
</head><body>
<header><a href="./"><img src="assets/logo.svg" alt="S2H CORPORATION" width="115" height="37"></a><nav>${['product.html','brand-partnership.html','contact.html'].map((x,i)=>`<a href="${x}">${l.menu[i]}</a>`).join('')}</nav></header>
<main><article>
<div class="topline"><span>${l.guide}</span>${isKo?'<nav aria-label="가이드 선택"><a href="vendor-guide.html" aria-current="page">벤더사 선택</a><a href="#comparison">비교표</a><a href="#shipping-cost">총비용 계산</a></nav>':`<nav aria-label="${l.langTitle}">${locales.map(x=>`<a href="${x.path}" lang="${x.lang}" hreflang="${x.lang}"${x.lang===l.lang?' aria-current="page"':''}>${x.label}</a>`).join('')}</nav>`}</div>
<h1>${l.heading}</h1>${isKo?'<p class="verified-by"><a href="company.html#company-details">S2H 코퍼레이션</a> · 작성 <time datetime="2026-12-30">2026.12.30</time> · 수정 <time datetime="2027-01-01">2027.01.01</time></p>':''}
<div class="intro"><p>${l.intro}</p><p>${l.about}</p></div>
${isKo?choiceGuide:''}<div class="vendor-answers" id="questions"><nav>${['seller.html','brand-partnership.html',sourcing[0],'company.html#company-details'].map((href,i)=>`<a href="${href}" hreflang="${i===2?l.lang:'ko'}">${l.go[i]}</a>`).join('')}</nav>
${answers.map(([q,a])=>`<h2>${esc(q)}</h2><p>${esc(a)}</p>`).join('\n')}<a href="category-guide.html#range" hreflang="ko">${details}</a></div>
${samples(pairs,l.lang)}
<section id="comparison"><h2>${l.compare}</h2>
<table><thead><tr>${l.columns.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead>
<tbody>${l.rows.map(([t,q,a])=>`<tr><th scope="row">${t}</th><td>${q}</td><td>${a}</td></tr>`).join('\n')}</tbody></table>
<aside><h3>${l.exampleTitle}</h3><p>${l.example}</p>${l.lang==="ko"?'<nav><a href="quote-calculator.html">배송비 포함 단가 비교</a><a href="commission-calculator.html">인스타 공구 수수료와 정산액 비교</a></nav>':""}</aside></section>
${isKo?costTool:''}<section id="inquiries"><h2>${l.sample}</h2><div class="samples">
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
