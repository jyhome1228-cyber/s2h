// S2H browser smoke tests against a local copy of the public site.
// No real inquiries are sent. External images/fonts are isolated from layout checks.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import {pathToFileURL} from "node:url";
for(const script of ["public-visibility.mjs","traffic.mjs"])await import(pathToFileURL(process.cwd()+"/tests/"+script).href);
const base = process.env.S2H_TEST_BASE || "http://127.0.0.1:8000/";
const pages = ["index.html","company.html","product.html","seller.html","brand.html","contact.html","privacy.html","terms.html","admin/index.html"];
// Local-only catalog fixture. Tests never access a production account, write to
// Firestore or submit a form. Derive expected links from the checked-in sitemap.
const siteMap=await readFile("sitemap.xml","utf8");
const routeList=Array.from(siteMap.matchAll(/<loc>https:\/\/s2hcorp\.com\/([^<]+)<\/loc>/g),m=>m[1]);
const ids=routeList.filter(p=>p.startsWith("product-s2h-")).map(p=>p.slice(8,-5));
const brands=routeList.filter(p=>p.startsWith("showroom-"));
const rows=JSON.parse(await readFile("data/products.json","utf8"));
const hidden=rows.filter(p=>!ids.includes(p.id)).map(p=>p.id);
const offlineLayout={hidden,order:ids,home:[],brandOrder:[],newProducts:{},productEdits:{},purgedProducts:{},trashedProducts:{},showroomProducts:{}};
assert.ok(ids.length && brands.length);
pages.push("brand-partnership.html","product-s2h-013.html","product-detail.html?id=s2h-013","showroom-NGT.html","brand-showroom.html?brand=NGT");
const instagramPages=["instagram-sourcing.html","instagram-sourcing-en.html","instagram-sourcing-zh.html"];
const vendorPages=["vendor-guide.html","vendor-guide-en.html","vendor-guide-zh.html"];
pages.push(...routeList.filter(path=>path.startsWith("sourcing")),"magazine.html","magazine-food.html","magazine-beauty.html","magazine-living.html",...vendorPages,...instagramPages,"quote-calculator.html","commission-calculator.html","category-guide.html","seller-guide.html","faq.html");
const sizes = [320,390,768,1024,1440];
const report = [];
await mkdir("qa-results",{recursive:true});
const browser = await chromium.launch({headless:true});
try {
 for (const width of sizes) {
  const context = await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce",isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1});
  context.setDefaultTimeout(6000);
  // Provide the same read-only fixture for all pages. No external SDK is loaded.
  await context.addInitScript(layout=>{
   const readLayout=async()=>({data:()=>layout});
   const store={getDocFromServer:readLayout,getDoc:readLayout,doc:()=>({}),
    query:ref=>ref,collection:(_,name)=>({name}),where:()=>({}),Timestamp:{fromMillis:t=>t},
    orderBy:()=>({}),limit:()=>({}),getDocsFromServer:async ref=>{
      const now=Date.now(),ts={toMillis:()=>now};
      const event=(id,kind,createdAt=ts)=>({id,data:()=>({kind,createdAt})});
      if(ref?.name==="inquiries")return {docs:["셀러 협업","상품 문의","브랜드 제휴","기타 문의"].map(type=>({data:()=>({kind:"contact",fields:{entryChannel:"naver",type}})}))};
      if(ref?.name==="visitEvents")return {docs:[event(window.innerWidth<600?"older":"v2_"+"f".repeat(32),"visit",new Date(now).toISOString()),event("v2_"+"a".repeat(32),"visit"),event("p","pageview")]};
      if(ref?.name==="acquisitionEvents")return {docs:["a","b"].map(c=>({id:"a2_"+c.repeat(32),data:()=>({channel:"naver",createdAt:ts})}))};
      return {docs:[]};
    }};
   window.S2HFirebaseReady=Promise.resolve({store,db:{},session:{currentUser:{uid:"local-fixture"}}});
   window.S2HInquiryAPI={isConfigured:()=>true,restore:async()=>"fixture",adminList:async()=>({configured:true,items:[],total:0})};
  },offlineLayout);
  await context.route("**/*", async route => {
   const u = new URL(route.request().url());
   if(u.origin===new URL(base).origin && u.pathname.endsWith("/assets/inquiry-api.js"))return route.fulfill({status:200,contentType:"application/javascript",body:"/* Offline fixture installed by test */"});
   // Force the catalog data to arrive before the deferred layout script at tablet width.
   if(width===768 && u.pathname.endsWith("/assets/catalog-layout.js") &&
      /\/(?:showroom-NGT|product-s2h-013|brand-showroom|product-detail)\.html$/.test(new URL(route.request().frame().url()).pathname)){
    await new Promise(resolve=>setTimeout(resolve,300));
   }
   if(u.origin===new URL(base).origin) return route.continue();
   if(u.pathname.endsWith("/jszip.min.js"))return route.fulfill({status:200,contentType:"application/javascript",body:"/* No download in smoke checks */"});
   if(route.request().resourceType()==="image")return route.fulfill({status:200,contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><rect width="480" height="480" fill="#edf6f8"/></svg>'});
   return route.abort();
  });
  for (const path of pages) {
   const page = await context.newPage(), errors=[], problems=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("response",r=>{if(r.url().startsWith(base)&&r.status()>=400)problems.push(r.status()+" "+r.url())});
   try {
    const response=await page.goto(base+path,{waitUntil:"domcontentloaded"});
    assert.equal(response?.status(),200,"page response");
    if(path!=="admin/index.html"&&!vendorPages.includes(path)&&![...instagramPages,"quote-calculator.html","commission-calculator.html","category-guide.html","seller-guide.html","faq.html"].includes(path)){
     await page.locator("#entryScreen").waitFor({state:"hidden",timeout:5000});
     await page.locator(".s2h-mobile-toggle").waitFor({state:"attached"});
     if(width<=760){
      await page.locator(".s2h-mobile-toggle").click();
      assert.equal(await page.locator(".s2h-mobile-toggle").getAttribute("aria-expanded"),"true");
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".s2h-mobile-toggle").getAttribute("aria-expanded"),"false");
     }
    }
    if(path.startsWith("sourcing")){
     await page.locator(".choices li").first().waitFor({state:"visible"});
     const cards=page.locator(".choices li:visible");
     if(path==="sourcing.html"){
      assert.equal(await cards.count(),ids.length);
      for(const [term,number] of [["식품 밀키트 소싱","098"],["인스타 공구 생활용품","043"],["집밥 간편식","026"],["살림용품 주방매트","032"],["홈카페 음료","081"],["뷰티 기기 공구","025"]]){
       await page.locator("#source-filter").fill(term);
       assert.ok(await page.locator('[data-choice="s2h-'+number+'"]').isVisible(),term);
       assert.ok(await cards.count()<ids.length);
      }
      await page.locator("#source-filter").fill("동태탕");
      assert.equal(await cards.count(),1);
      await cards.first().locator("button").click();
      await page.locator("#source-filter").fill("");
      for(let i=0;i<3;i++)await cards.nth(i).locator("button").click();
      assert.equal(await page.locator("#picks a").count(),3);
      assert.ok((await page.locator("#pick-state").innerText()).includes("3개"));
      await page.locator("#picks button").last().click();
      assert.equal(await page.locator("#picks a").count(),2);
      await page.locator("#copy-picks").click();
      await page.waitForFunction(()=>document.getElementById("pick-state").textContent);
      const href=await page.locator("#ask").getAttribute("href");
      assert.match(href,/items=098,013#contactForm/);
      await page.locator("#ask").click();
      await page.waitForFunction(()=>document.getElementById("message")?.value.includes("홍익동태탕"));
      assert.ok((await page.locator("#message").inputValue()).includes("김미떡"));
      assert.ok(await page.locator('[name=type][value="상품 문의"]').isChecked());
      assert.equal(await page.locator("#contactForm").evaluate(f=>f.checkValidity()),false);
     }else{
      const compared=page.locator("#compare-products");
      assert.equal(await compared.locator("article a").count(),2);
      const linked=await compared.locator("article a").evaluateAll(links=>links.map(a=>a.getAttribute("href").slice(12,-5)));
      assert.equal(await compared.locator(".compare-pick").getAttribute("href"),"sourcing.html#pick="+linked.join(","));
      assert.ok(await cards.count()>=2);await cards.first().locator("button").click();
      assert.equal(await page.locator("#picks a").count(),1);
     }
    }
    if(path==="magazine.html"){
     assert.equal(await page.locator(".issue").count(),3);
     assert.equal(await page.locator(".desktop-nav [aria-current]").textContent(),"MAGAZINE");
    }
    if(path.startsWith("magazine-")){
     assert.equal(await page.locator(".scene a").count(),2);
     assert.equal(await page.locator(".actions a").first().getAttribute("href"),"contact.html");
     await page.locator("#copy").click();
     await page.waitForFunction(()=>document.getElementById("result").textContent.length>0);
    }
    if(vendorPages.includes(path)||instagramPages.includes(path)){
     const examples=page.locator("#product-examples .case-grid article");
     await examples.first().waitFor({state:"visible"});
     assert.equal(await examples.count(),3);
     for(const entry of await examples.all()){
       const ids=(await entry.getAttribute("data-pair")).split(",");
       assert.equal(await entry.locator("a[data-pid]").count(),2);
       assert.ok((await entry.locator(".case-actions a").getAttribute("href")).endsWith("#pick="+ids.join(",")));
     }
    }
    if(vendorPages.includes(path)){
     assert.equal(await page.locator(".topline [aria-current]").getAttribute("href"),path);
     assert.equal(await page.locator("tbody tr").count(),5);
     assert.match(await page.locator("#questions").innerText(),new RegExp(String(ids.length)));
     for(const [id,href] of [["seller","seller.html"],["brand","brand-partnership.html"]]){
      assert.equal(await page.locator("#"+id+" .actions a").getAttribute("href"),href);
      await page.locator("#"+id+" button").click();
      await page.waitForFunction(id=>document.querySelector("#"+id+" [role=status]").textContent.length>0,id);
     }
    }
    if(instagramPages.includes(path)){
     await page.locator("#estimate").fill("12 + 8 <test>");
     assert.ok((await page.locator("#preview").innerText()).includes("12 + 8 <test>"));
     await page.locator("#estimate").fill("");
     assert.ok(!(await page.locator("#preview").innerText()).includes("12 + 8"));
    }
    if(instagramPages.slice(1).includes(path)){
     const en=path.endsWith("-en.html");
     assert.equal(await page.locator(".topline [aria-current]").getAttribute("href"),path);
     for(const card of await page.locator("[data-pair]").all()){
      await card.locator("button").click();
      const preview=await page.locator("#preview").innerText();
      for(const name of await card.locator("[data-pid]").allTextContents())assert.ok(preview.includes(name));
      assert.ok(preview.includes(en?"minimums by option":"各规格供货价"));
     }
     await page.locator("#category").selectOption("0");
     await page.locator("#item").fill("Example <em>123</em>");
     const updated=await page.locator("#preview").innerText();
     assert.ok(updated.includes("Example <em>123</em>")&&updated.includes(en?"combined shipping":"合并配送"));
     await page.locator("#copy").click();
     await page.waitForFunction(()=>document.querySelector("#compose [role=status]").textContent);
    }
    if(path==="vendor-guide.html"){
     const fee=page.locator("#vendor-cost output");
     assert.match(await fee.innerText(),/B의 총비용이 10,000원/);
     const count=page.locator("#vendor-cost .total input");
     await count.fill("0");assert.match(await fee.innerText(),/정수/);
     await page.locator("#vendor-cost button").click();
     assert.match(await fee.innerText(),/A 260,000원.*B 250,000원/);
    }
    if(path==="instagram-sourcing.html"){
     const date=page.locator("#sourcing-date input[type=date]"), deadline=page.locator("#sourcing-date output");
     await date.fill("2096-03-03");
     assert.match(await deadline.innerText(),/2096년 2월 27일/);
     await page.locator("#sourcing-date input[type=number]").first().fill("91");
     assert.match(await deadline.innerText(),/준비 기간/);
     for(const [pair,product,question] of [["098,099","홍익동태탕","합배송"],["032,043","바나코 타월","교환 조건"],["025,062","듀얼테트라","영상의 재사용"]]){
       await page.locator('[data-pair="'+pair+'"] button').click();
       const value=await page.locator("#preview").innerText();
       assert.ok(value.includes(product)&&value.includes(question));
     }
     await page.locator("#category").selectOption("1");
     await page.locator("#audience").fill("주말의 뷰티");
     await page.locator("#item").fill("마스크팩 <b>예시</b>");
     await page.locator("#when").fill("3월");
     const preview=await page.locator("#preview").innerText();
     for(const phrase of ["주말의 뷰티","마스크팩 <b>예시</b>","3월","이미지 사용 범위"])assert.ok(preview.includes(phrase));
     await page.locator("#copy").click();await page.waitForFunction(()=>document.querySelector("#compose [role=status]").textContent);
    }
    if(path==="commission-calculator.html"){
     const answer=page.locator("#difference"),warning=page.locator("#settlement-warning");
     assert.match(await answer.innerText(),/A.*3,800원/);
     await page.fill("#orders","25"); assert.match(await answer.innerText(),/B.*700원/);
     await page.fill("#refunds","27");assert.ok((await warning.innerText()).includes("클 수 없습니다"));
     assert.ok(await page.locator("#settlement-results").isHidden());
     await page.fill("#refunds","25");assert.match(await answer.innerText(),/음수/);
     await page.fill("#cost-b","0");assert.match(await answer.innerText(),/같습니다/);
     await page.fill("#refunds","0");await page.fill("#rate-a","15.01");assert.match(await answer.innerText(),/A.*75원/);
     await page.fill("#rate-b","150");assert.ok(await warning.isVisible());
     await page.locator("#settlement button[type=reset]").click();assert.match(await answer.innerText(),/A.*3,800원/);
     await page.locator("#share").click();await page.waitForFunction(()=>document.getElementById("share-note").textContent);
    }
    if(path==="quote-calculator.html"){
     const verdict=page.locator("#verdict"),inputs=page.locator("#quotes input");
     assert.match(await verdict.innerText(),/B.*83원.*1,000원/);
     await inputs.nth(2).fill("0");assert.match(await verdict.innerText(),/A.*2,000원/);
     await inputs.nth(1).fill("26000");assert.match(await verdict.innerText(),/같습니다/);
     await inputs.nth(0).fill("0");assert.match(await verdict.innerText(),/정수/);
     await page.locator("#reset").click();assert.match(await verdict.innerText(),/B.*83원/);
    }
    if(path==="category-guide.html"){
     await page.locator(".catalog-options").first().waitFor({state:"visible"});
     const linked=await page.locator("a[data-guide-product]").evaluateAll(links=>links.map(a=>a.dataset.guideProduct));
     assert.deepEqual(linked.sort(),[...ids].sort());
     await page.locator("#food summary").click();
     await page.locator("#food a[data-guide-product]").first().waitFor({state:"visible"});
    }
    if(path==="index.html"){
     assert.equal(await page.locator(".s2h-partner-list a").first().getAttribute("href"),"brand-partnership.html");
     assert.equal(await page.locator("#heroTitle").count(),0);
     const dots=page.locator(".s2h-banner-dot");
     assert.equal(await dots.count(),4);
     await dots.nth(1).click();
     assert.equal(await dots.nth(1).getAttribute("aria-pressed"),"true");
     const items=page.locator("#s05Catalog .s05-card");
     await items.first().waitFor();
     const old=await items.first().getAttribute("href");
     assert.ok(routeList.includes(old));
     await page.locator("button[data-category=건강식품]").click();
     await page.waitForFunction(previous=>document.querySelector("#s05Catalog .s05-card")?.getAttribute("href")!==previous,old);
     await items.first().waitFor();
     assert.ok(routeList.includes(await items.first().getAttribute("href")));
    }
    if(path==="company.html"){
     assert.equal(await page.locator(".s08-metric").count(),5);
     assert.equal(await page.locator(".s08-metric [data-s08-count]").count(),5);
     await page.locator('a[href^="product-s2h-"]').first().waitFor();
    }
    if(path==="product.html"){
     await page.locator(".catalog-card").first().waitFor();
     const hrefs=await page.locator(".catalog-card-button").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
     assert.deepEqual(hrefs,ids.map(id=>"product-"+id+".html"));
     assert.equal(await page.locator(".catalog-tag").first().innerText(),rows.find(p=>p.id===ids[0]).category);
     const cols=await page.locator("#productGrid").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length);
     assert.equal(cols,width<=760?2:width<=1050?3:4);
     await page.locator(".product-filters button[data-filter=식품]").click();
     assert.ok(await page.locator(".catalog-card").count()>0 && await page.locator(".catalog-card").count()<ids.length);
     assert.equal(await page.locator('.catalog-card-button[href="product-s2h-027.html"]:visible').count(),1);
     await page.locator(".product-filters button[data-filter=뷰티]").click();
     for(const id of ["025","028"])assert.equal(await page.locator('.catalog-card-button[href="product-s2h-'+id+'.html"]:visible').count(),1);
     await page.locator(".product-filters button[data-filter=전체]").click();
     for(const [query,expected] of [["인스타 공구 생활용품","043"],["집밥 간편식","026"],["홈카페 음료","081"],["튜브형 거품팩","007"],["곡물 발효 효소","034"],["여행용 일회용 액상 치약","051"],["스틱 생강차","081"],["물에 타 먹는 제니스칼","091"],["동태탕 밀키트 650g 구성","098"],["도시락 샐러드용 올리브오일","080"],["인스타 공구 잡채호떡","044"],["반려견 간식","045"],["아귀찜","026"],["동태탕 650g","098"]]){
      await page.locator("#productSearch").fill(query);
      const link=page.locator('.catalog-card-button[href="product-s2h-'+expected+'.html"]');
      assert.equal(await link.count(),1,query);
      assert.ok((await link.locator(".r44-description").textContent()).length>3);
     }
     await page.locator("#productSearch").fill("아빠가만든");
     assert.equal(await page.locator(".catalog-card").count(),1);
     assert.equal(await page.locator(".catalog-card-button").getAttribute("href"),"product-s2h-063.html");
     await page.locator("#clearProductSearch").click();
     assert.equal(await page.locator(".catalog-card").count(),ids.length);
     await page.goto(base+"product.html?request=13");
     await page.locator("#productModal").waitFor({state:"visible"});
     assert.equal(await page.locator("#productRequestForm").evaluate(f=>f.checkValidity()),false);
     await page.locator("#productModalClose").click();
     await page.locator("#productModal").waitFor({state:"hidden"});
    }
    if(path.startsWith("product-")){
     await page.locator("#detailBody").waitFor({state:"visible"});
     assert.equal(await page.locator("main h1").innerText(),"김미떡 5종");
     const graph=JSON.parse(await page.locator("#s2h-entity-schema").textContent())["@graph"];
     const questions=graph.find(g=>g["@type"]==="FAQPage").mainEntity;
     assert.deepEqual(await page.locator("#detailHeading,#purchaseFaqList summary").allTextContents(),questions.map(q=>q.name));
     assert.deepEqual(await page.locator("#detailIntro .answer-text,#purchaseFaqList details p").allTextContents(),questions.map(q=>q.acceptedAnswer.text));
     assert.match(await page.locator("#detailIntro .answer-text").innerText(),/신호등 꿀떡/);
     await page.locator("#detailIntro summary").click();
     assert.equal(await page.locator("#productDescription").isVisible(),true);
     await page.locator("#detailIntro .answer-seller").click();
     assert.equal(await page.locator("#product-story").getAttribute("open"),"");

     assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://s2hcorp.com/product-s2h-013.html");
     assert.ok(brands.includes(await page.locator("#specBrand a").getAttribute("href")));
     assert.equal(await page.locator("#detailRequest").getAttribute("href"),"product.html?request=13");
    }
    if(path==="brand.html"){
     await page.locator("#s09Brands:not([data-catalog-pending]) a").first().waitFor();
     const hrefs=await page.locator("#s09Brands a").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
     assert.deepEqual(hrefs.sort(),[...brands].sort());
     await page.locator("#s09BrandSearch").fill("김미떡");
     assert.equal(await page.locator("#s09Brands a:visible").count(),1);
    }
    if(path.startsWith("showroom-")||path.startsWith("brand-showroom")){
     await page.locator("#showroomBody").waitFor({state:"visible"});
     assert.equal(await page.locator("main h1").innerText(),"NGT");
     assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://s2hcorp.com/showroom-NGT.html");
     const items=await page.locator("#showroomGrid a").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
     assert.ok(items.length>0&&items.every(href=>routeList.includes(href)));
    }
    if(path==="seller.html"){
     const items=page.locator("a.s10-card:not([data-catalog-pending])");
     await items.first().waitFor();
     assert.ok(await items.count()>0);
     assert.ok(routeList.includes(await items.first().getAttribute("href")));
    }
    if(["seller.html","brand-partnership.html"].includes(path)){
     await page.locator(".partner-apply-trigger").first().click();
     await page.locator("#partnerModal").waitFor({state:"visible"});
     assert.equal(await page.locator("#partnerRequestForm").evaluate(f=>f.checkValidity()),false);
     await page.locator("#partnerModalClose").click();
     await page.locator("#partnerModal").waitFor({state:"hidden"});
    }
    if(path==="contact.html"){
     await page.locator("#message").fill("테스트");
     assert.equal(await page.locator("#messageCount").innerText(),"3");
     assert.equal(await page.locator("#contactForm").evaluate(f=>f.checkValidity()),false);
    }
    if(path==="admin/index.html"){
     assert.match(await page.locator(".sidebar-bottom a").getAttribute("href"),/s2h_preview=1/);
     const tabs=page.locator("#adminNav");
     await page.waitForFunction(n=>document.querySelector('[data-page="products"] .small-count')?.textContent===String(n),ids.length);
     await tabs.locator('[data-page="traffic"]').click();
     const panel=page.locator("#page-traffic");
     await panel.locator(".traffic-audit summary").waitFor({state:"visible"});
     assert.match(await panel.locator(".traffic-audit summary").innerText(),/방문 3회 · 복구 포함 2회/);
     assert.match(await panel.locator("[data-goal-today]").innerText(),/오늘 3회 · 달성까지 6회/);
     assert.equal(await page.locator("[data-channel-diagnosis]").count(),2);
     await page.waitForFunction(()=>Array.from(document.querySelectorAll("[data-channel-diagnosis]")).every(d=>d.innerText.includes("마지막 방문 기록")||d.textContent.includes("마지막 방문 기록")));
     const sourceRow=panel.locator("#acquisition-rows tr").filter({hasText:"네이버"});
     await sourceRow.waitFor();
     assert.deepEqual((await sourceRow.locator("td").allInnerTexts()).slice(-2),["2","1"]);
     const picker=panel.locator("#acquisition-period + .admin-select-wrap");
     for(const [period,label] of [["last7","최근 7일"],["last28","최근 28일"],["month","이번 달"]]){
      await picker.locator(".admin-select-trigger").click();
      await picker.getByRole("option",{name:label,exact:true}).click();
      assert.equal(await panel.locator("#acquisition-period").inputValue(),period);
      await panel.locator("#acquisition-check").waitFor({state:"visible"});
      const summary=await panel.locator("#acquisition-check").innerText();
      assert.match(summary,/전체 방문 3회.*검색·AI·SNS 2건/);
      // Test both an unpairable legacy ID and a current visit known to lack its source.
      if(width<600)assert.doesNotMatch(summary,/경로 기록이 없는 방문/);
      else assert.match(summary,/경로 기록이 없는 방문 1회/);
     }
     await panel.locator("#share-channel").selectOption("blog");
     for(const [post,file] of [["payout","commission-calculator.html"],["begin","seller-guide.html"],["apply","seller.html"],["categories","category-guide.html"]]){
      await panel.locator("#share-post").selectOption(post);
      const url=new URL(await panel.locator("#share-url").inputValue());
      assert.equal(url.pathname,"/"+file);
      assert.equal(url.searchParams.get("utm_source"),"naver_blog");
     }
     await panel.locator("#share-post").selectOption("meals");
     assert.match(await panel.locator("#share-url").inputValue(),/sourcing-meals\.html\?utm_source=naver_blog/);
     await panel.locator("#share-post").selectOption("compare");
     const link=new URL(await panel.locator("#share-url").inputValue());
     assert.equal(link.origin+link.pathname,"https://s2hcorp.com/quote-calculator.html");
     assert.equal(link.searchParams.get("utm_source"),"naver_blog");
     assert.ok((await panel.locator("#share-text").inputValue()).includes(link.href));
     await panel.locator('[data-share="text"]').click();
     await page.waitForFunction(()=>document.querySelector("#share-state").textContent);
     await panel.locator(".traffic-audit summary").click();
     assert.equal(await panel.locator("[data-audit-days] tr").count(),1);
     await panel.locator("[data-traffic-period=month]").click();
     assert.equal(await panel.locator('[data-count="0:0"]').innerText(),"3");
     await panel.locator("[data-traffic-refresh]").click();
     await page.waitForFunction(()=>document.querySelector("#acquisition-status")?.textContent.includes("유입 기록 2건"));
     assert.equal(await panel.locator('[data-count="0:0"]').innerText(),"3");
     assert.equal(await page.locator('[data-traffic] [data-count="0:0"]').count(),2);
     for(const e of await page.locator('[data-traffic] [data-count="0:0"]').all())assert.equal(await e.textContent(),"3");
     const originalQuery=await page.evaluate(async()=>{
      const {store}=await window.S2HFirebaseReady;
      const get=store.getDocsFromServer;
      store.getDocsFromServer=async()=>{throw Object.assign(new Error("denied"),{code:"permission-denied"})};
      await window.S2HTrafficAdmin.refresh();
      store.getDocsFromServer=get;
      return document.querySelector('[data-traffic] [data-status]').textContent;
     });
     assert.match(originalQuery,/이전 집계 표시 중/);
     assert.equal(await panel.locator('[data-count="0:0"]').innerText(),"3");
     await page.evaluate(()=>window.S2HTrafficAdmin.clear());
     assert.ok(await panel.locator("[data-channel-diagnosis]").isHidden());
     assert.equal(await panel.locator('[data-count="0:0"]').innerText(),"—");
     await page.evaluate(()=>window.S2HTrafficAdmin.refresh());
     await tabs.locator('[data-page="products"]').click();
     await page.locator("#productsBody tr").first().waitFor();
     assert.equal(await page.locator("#productsBody tr").count(),ids.length);
     await page.locator("#productsBody .table-action").first().click();
     await page.locator("#productEditDialog").waitFor({state:"visible"});
     await page.locator("#productEditDialog [data-edit-close]").first().click();
     await page.locator("#productEditDialog").waitFor({state:"hidden"});
     if(hidden.length){
      await tabs.locator('[data-page="hidden-products"]').click();
      await page.locator("#productsBody .is-hidden").first().waitFor();
      assert.equal(await page.locator("#productsBody tr").count(),hidden.length);
     }
    }
    const layout=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
    assert.ok(layout.document<=layout.viewport+2,"horizontal overflow "+JSON.stringify(layout));
    assert.deepEqual(errors,[],"uncaught JS errors");
    assert.deepEqual(problems,[],"local resource errors");
    report.push({path,width,result:"PASS"});
   }catch(error){
    report.push({path,width,result:"FAIL",message:String(error),errors,problems});
    await page.screenshot({path:"qa-results/"+path.replaceAll("/","-")+"-"+width+".png",fullPage:true}).catch(()=>{});
   }finally{await page.close()}
  }
  await context.close();
 }
}finally{await browser.close();await writeFile("qa-results/report.json",JSON.stringify(report,null,2));}
console.table(report);
assert.ok(report.every(x=>x.result==="PASS"),"browser QA failures: "+report.filter(x=>x.result==="FAIL").length);
