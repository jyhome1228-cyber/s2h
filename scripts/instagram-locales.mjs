// Localized counterparts of instagram-sourcing.html. Always reuse the verified public pairs.
import {samples,referenceLinks} from './partner-examples.mjs';
const base='https://s2hcorp.com/';
const locales=[
 {lang:'ko',name:'한국어',path:'instagram-sourcing.html'},
 {lang:'en',name:'English',path:'instagram-sourcing-en.html',vendor:'vendor-guide-en.html',og:'en_US',
  title:'Korean product sourcing for Instagram group buys | S2H',
  desc:'Compare Korean meal kits, beauty products and home goods for an Instagram group buy. Draft a sample and pricing request, including minimums by option and shipping.',
  heading:'How do I source Korean products for my first Instagram group buy?',
  lead:'If you have a particular product in mind, ask the manufacturer for a quote. To compare brands, tell a Korean group buying vendor what your followers ask for and when you plan to sell. S2H connects creators with brands for campaigns in Korea.',
  tip:'Start with a Reel that prompted questions. If viewers asked about weeknight dinners, compare two meal kits. If they asked where a kitchen mat fits, get the measurements and check the clearance under the door before filming.',
  nav:['Compare vendors','Products (KO)','Seller application (KO)','Language','Creator guide','Draft an inquiry','Share guide'],
  section:'What should I ask before filming a Reel?',columns:['Category','What to show','Ask about'],
  rows:[
   ['Food','Cook one pack and show the actual portion. Identify any ingredients you added.','storage temperature, dispatch days and combined shipping'],
   ['Beauty','Film the sample and the retail pack together. Check the model and included parts.','sample timing, instructions and image rights'],
   ['Home goods','Measure the space and show whether a cupboard or door still opens.','dimensions, pack size and damage claims'],
   ['Fashion','Lay two sizes together to show differences in length.','stock by size, measurements and exchanges'],
   ['Pet supplies','Show how much space the product takes up in a travel bag.','suitable pet sizes, use and cleaning'],
   ['Supplements','Show a single unit alongside the full box.','label details, precautions and supplied materials']
  ],
  brief:'Draft a sourcing request',help:'Choose an example above or enter your own details. Copy the draft into the Korean application or an email. Nothing entered here is sent automatically.',
  quantity:'Estimated units by option (optional)',example:'e.g. 12 small, 8 large',
  fields:['Category','Channel topic','Product or bundle','Planned dates','Preview','Copy request'],
  fallback:'I create Instagram content about [topic]. Could you quote [product] for [dates]? Please include sample timing, minimums by option, delivery costs, returns and settlement terms.',
  faq:[
   ['Can I combine two options to reach the minimum order?','Ask whether the minimum applies per option or to the full order. Suppose you expect 12 orders for one color and 8 for another. A 20-unit total would meet a combined minimum of 20. With a 10-unit minimum per color, the second color would be two units short. These are examples, not S2H terms.'],
   ['What if two suppliers quote the same price?','Compare the cost of shipping the same quantity to the same destinations. Ask who pays for exchanges, when the sample will arrive and who handles orders placed after the cutoff.'],
   ['Can I source products for delivery outside Korea?','Confirm the destination and postal code with the vendor before announcing a sale. Ask separately about sample and customer shipping. A listing in the Korean catalog does not establish overseas availability.']
  ],
  contact:'Discuss a campaign with S2H',note:'Products, comparison tools and application forms are in Korean. Confirm availability, fees and delivery dates for each product before launch.'},
 {lang:'zh-Hans',name:'简体中文',path:'instagram-sourcing-zh.html',vendor:'vendor-guide-zh.html',og:'zh_CN',
  title:'韩国达人团购选品与询价指南｜Instagram 美妆、食品与家居货源｜S2H',
  desc:'在韩国做 Instagram 团购，如何找货源、索取样品和确认起订量？对比韩式料理包、美妆和家居用品，按品类生成询价内容，核对运费、发货和结算安排。',
  heading:'第一次做韩国 Instagram 团购，去哪里找货源？',
  lead:'已经选好商品，可以直接联系厂家询价。想比较多个品牌，可以把账号链接、粉丝常问的问题和开团时间发给韩国团购服务商。S2H 协助达人和品牌对接韩国市场的团购项目。',
  tip:'先看一条留言较多的短视频。如果粉丝常问晚餐吃什么，可以对比两种料理包。如果大家想知道厨房垫能不能铺在门口，拍摄前先核实厚度和门底间隙。',
  nav:['对比团购服务商','商品目录（韩文）','达人申请（韩文）','选择语言','达人选品指南','生成询价内容','分享指南'],
  section:'拍摄短视频前要向供货商确认什么？',columns:['品类','拍摄建议','询价要点'],
  rows:[
   ['食品','展示一包煮好后的实际分量，并说明哪些食材是自己另加的。','保存温度、发货日和合并配送条件'],
   ['美妆','把样品和销售包装放在一起，核对型号和配件。','寄样时间、使用方法和图片授权范围'],
   ['家居日用','测量摆放空间，展示放入商品后柜门能否正常开合。','实际尺寸、包装数量和破损换货流程'],
   ['服饰','叠放两个尺码的衣服，展示衣长差异。','各尺码库存、实测尺寸和换码条件'],
   ['宠物用品','演示放进外出包后占用的空间。','适用宠物体型、使用及清洗方式'],
   ['保健食品','将独立包装和整盒产品一起展示。','标签信息、注意事项和可用资料']
  ],
  brief:'生成团购询价内容',help:'可选择上面的商品组合，也可以自行填写。请复制预览内容，粘贴到韩文申请表或邮件中。本页不会自动发送填写内容。',
  quantity:'各规格预计数量（选填）',example:'例如小号12件，大号8件',
  fields:['商品品类','账号主题','商品或组合','计划开团时间','询价预览','复制询价内容'],
  fallback:'您好，我在 Instagram 分享[主题]，计划于[日期]开团销售[商品]。请告知寄样时间、各规格起订量、运费、退换货和结算方式。',
  faq:[
   ['不同规格能合并计算起订量吗？','先问清是按单个规格还是按总量计算。例如两种颜色分别预订了12件和8件，合计20件。如果总量满20件即可发货，就已达到要求。如果每种颜色都要满10件，第二种颜色还差2件。以上数字仅供说明，实际条件需逐款确认。'],
   ['两家供货商报价相同，下一步比什么？','按相同数量和收货地址核对含运费的总价，再问清换货运费由谁承担、样品何时送达，以及截单后的订单由谁处理。'],
   ['商品可以发往韩国以外的地区吗？','开团前请提供目的地和邮编，分别确认样品与正式订单的配送范围和费用。商品列在韩国目录中，并不代表支持跨境发货。']
  ],
  contact:'向 S2H 咨询合作',note:'商品详情、对比工具和申请表为韩文。供货情况、费用和发货日期需逐款确认。'}
];
export const instagramFiles=locales.map(l=>l.path);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const alternates=[...locales,{lang:'x-default',path:instagramFiles[0]}].map(l=>`<link rel="alternate" hreflang="${l.lang}" href="${base+l.path}">`).join('\n');
function menu(lang,label){
 return `<nav aria-label="${label}">${locales.map(l=>`<a lang="${l.lang}" hreflang="${l.lang}" href="${l.path}"${l.lang===lang?' aria-current="page"':''}>${l.name}</a>`).join('')}</nav>`;
}
export function instagramTranslations(ko,pairs){
 const guard=ko.match(/<script data-s2h-https>.*?<\/script>/)[0];
 const styles=ko.match(/<link rel="icon"[\s\S]*?<script src="assets\/seller-tools\.js[^>]*><\/script>/)[0];
 const checks=ko.match(/<link rel="stylesheet" href="assets\/partner-examples\.css[\s\S]*?<script src="assets\/partner-examples\.js[^>]*><\/script>/)[0];
 const company=JSON.parse(ko.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'].find(x=>x['@type']==='Organization');
 const pages={};
 pages[instagramFiles[0]]=ko.replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n/g,'')
  .replace('<link rel="alternate" type=',alternates+'\n<link rel="alternate" type=')
  .replace(/<nav aria-label="언어 선택">[\s\S]*?<\/nav>/,'')
  .replace('<span>셀러 가이드</span>','<span>셀러 가이드</span>'+menu('ko','언어 선택'));
 for(const l of locales.slice(1)){
  const url=base+l.path, title=esc(l.title), desc=esc(l.desc), img=base+'assets/social-preview-blue.png?v=20261217';
  const article={'@type':'Article','@id':url+'#article',headline:l.heading,inLanguage:l.lang,description:l.desc,mainEntityOfPage:{'@id':url+'#webpage'},author:{'@id':company['@id']},publisher:{'@id':company['@id']},citation:base+'category-guide.html#range',mentions:referenceLinks(pairs),about:{'@id':base+'seller.html#service'},articleSection:[l.section,l.brief],translationOfWork:{'@id':base+instagramFiles[0]+'#article'}};
  const schema={'@context':'https://schema.org','@graph':[
   {'@type':'WebPage','@id':url+'#webpage',url,name:l.title,description:l.desc,inLanguage:l.lang,isPartOf:{'@id':base+'#website'},mainEntity:{'@id':url+'#article'}},
   article,company,{'@type':'FAQPage','@id':url+'#sourcing-questions',inLanguage:l.lang,mainEntity:l.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))},
   {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'S2H',item:base},{'@type':'ListItem',position:2,name:l.nav[4],item:url}]}
  ]};
  const links=`<a href="${l.vendor}">${l.nav[0]}</a><a href="sourcing.html" hreflang="ko">${l.nav[1]}</a><a href="seller.html" hreflang="ko">${l.nav[2]}</a>`;
  pages[l.path]=`<!doctype html>
<html lang="${l.lang}"><head>
<meta charset="utf-8">${guard}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
${alternates}
<link rel="alternate" type="application/rss+xml" title="S2H" href="${base}rss.xml">
<meta property="og:url" content="${url}"><meta property="og:locale" content="${l.og}"><meta property="og:site_name" content="S2H CORPORATION"><meta property="og:type" content="article">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${img}">
${styles}
${checks}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
</head><body>
<header><a href="./"><img src="assets/logo.svg" alt="S2H CORPORATION" width="115" height="37"></a><nav>${links}</nav></header>
<main><article>
<div class="topline"><span>${l.nav[4]}</span>${menu(l.lang,l.nav[3])}</div>
<h1>${l.heading}</h1>
<div class="actions jump"><a href="#brief">${l.nav[5]}</a><button id="share" type="button" hidden>${l.nav[6]}</button><span role="status" id="share-note"></span></div>
<div class="intro"><p>${l.lead}</p><p>${l.tip}</p></div>
${samples(pairs,l.lang,'instagram')}
<section id="ideas"><h2>${l.section}</h2>
<table><thead><tr>${l.columns.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>
${l.rows.map(([group,idea,ask])=>`<tr><th scope="row">${group}</th><td>${idea}</td><td>${ask}</td></tr>`).join('\n')}
</tbody></table></section>
<section id="brief"><h2>${l.brief}</h2><p>${l.help}</p>
<div class="samples tool" id="compose" hidden>
<div><label>${l.fields[0]}<select id="category"></select></label>
${['audience','item','when'].map((id,i)=>`<label>${l.fields[i+1]}<input id="${id}" maxlength="${[70,80,36][i]}"></label>`).join('\n')}
<label>${l.quantity}<input id="estimate" maxlength="90" placeholder="${l.example}"></label>
</div><div><h3>${l.fields[4]}</h3><blockquote id="preview"></blockquote><div class="actions"><button type="button" id="copy">${l.fields[5]}</button><a href="seller.html" hreflang="ko">${l.nav[2]}</a></div><span role="status"></span></div></div>
<noscript><blockquote>${l.fallback}</blockquote></noscript></section>
<section class="vendor-answers" id="sourcing-questions">${l.faq.map(([q,a])=>`<h2>${esc(q)}</h2><p>${esc(a)}</p>`).join('')}</section></article>
<section class="contact"><h2>${l.contact}</h2><p>${l.note}</p><nav><a href="mailto:s2hcorp@naver.com">s2hcorp@naver.com</a>${links}</nav></section>
</main><footer>S2H CORPORATION</footer></body></html>\n`;
 }
 return pages;
}
