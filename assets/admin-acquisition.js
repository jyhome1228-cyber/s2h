(()=>{"use strict";
const panel=document.getElementById("acquisition-panel");if(!panel)return;
const rows=panel.querySelector("#acquisition-rows"),status=panel.querySelector("#acquisition-status"),period=panel.querySelector("#acquisition-period");
const labels={google:"Google",naver:"네이버",daum:"다음",bing:"Bing",chatgpt:"ChatGPT",perplexity:"Perplexity",gemini:"Gemini",claude:"Claude",instagram:"Instagram",youtube:"YouTube",facebook:"Facebook",direct:"직접 접속 / 출처 없음",other:"기타 사이트",unknown:"출처 미확인"};
const groups={search:["google","naver","daum","bing"],ai:["chatgpt","perplexity","gemini","claude"],social:["instagram","youtube","facebook"]};let generation=0,sourceRows=null,cache=null;
const check=panel.querySelector('#acquisition-check');
let daily=null,events=null;
const day=86400000,fmt=n=>n.toLocaleString("ko-KR");
const reset=()=>{check.hidden=true;check.textContent="";rows.replaceChildren();panel.querySelectorAll("[data-acq]").forEach(e=>e.textContent="—")};
function clear(){generation++;daily=null;events=null;sourceRows=null;cache=null;reset();status.textContent="관리자 로그인 후 확인할 수 있습니다."}
async function refresh(){const run=++generation;reset();status.textContent="유입 통계 조회 중";try{const {store:s,db,session}=await window.S2HFirebaseReady;if(!session.currentUser)throw Error("로그인 필요");
const uid=session.currentUser.uid;
const n=new Date(Date.now()+9*3600000),today=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())-9*3600000;
const start=period.value==="last7"?today-6*day:period.value==="last28"?today-27*day:period.value==="today"?today:period.value==="week"?today-((n.getUTCDay()+6)%7)*day:Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),1)-9*3600000;
const key=[uid,start,today].join("/");
const query=()=>s.getDocsFromServer(s.query(s.collection(db,"inquiries"),s.where("createdAt",">=",s.Timestamp.fromMillis(start)),s.where("createdAt","<",s.Timestamp.fromMillis(today+day))));
const visits=sourceRows?{status:"fulfilled",value:{docs:Array.from(sourceRows.values()).filter(d=>{
 const time=window.S2HTrafficAdmin.timestamp(d.data().createdAt);
 return time>=start&&time<today+day;
})}}:{status:"rejected"};
// Reuse the anonymous event scan. Only retain inquiry totals in memory.
let inquiries={status:"fulfilled",value:{docs:[]}};
const reuse=cache?.key===key&&Date.now()-cache.at<300000;
if(!reuse)[inquiries]=await Promise.allSettled([query()]);
if(run!==generation||session.currentUser?.uid!==uid)return;
const counts=Object.fromEntries(Object.keys(labels).map(k=>[k,[0,0,0]]));
const normalize=k=>Object.hasOwn(labels,k)?k:"unknown";if(visits.status==="fulfilled")for(const d of visits.value.docs){counts[normalize(d.data().channel)][0]++}if(inquiries.status==="fulfilled")for(const d of inquiries.value.docs){const v=d.data();const mapped=v.kind==="contact"?new Map([["셀러 협업","seller"],["상품 문의","product_request"],["브랜드 제휴","brand"]]).get(v.fields?.type):v.kind;
if(["seller","product_request","brand"].includes(mapped))counts[normalize(v.fields?.entryChannel)][mapped==="brand"?2:1]++}
if(reuse)for(const k of Object.keys(labels)){counts[k][1]=cache.totals[k][0];counts[k][2]=cache.totals[k][1]}
else if(inquiries.status==="fulfilled")cache={key,at:Date.now(),totals:Object.fromEntries(Object.keys(labels).map(k=>[k,counts[k].slice(1)]))};
const total=Object.values(counts).reduce((a,b)=>a+b[0],0);
if(daily&&events&&sourceRows){
 let visits=0,missing=0;
 for(const [date,pair] of daily)if(date>=start&&date<today+day)visits+=pair[0];
 // Only v2 visit and acquisition rows have matching anonymous event IDs.
 // No date-based guesses about the legacy records.
 for(const [id,doc] of events){
  if(!/^v2_[0-9a-f]{32}$/.test(id))continue;
  const event=doc.data(),ms=window.S2HTrafficAdmin.timestamp(event.createdAt);
  if(event.kind!=="visit"||!Number.isFinite(ms)||ms<start||ms>=today+day)continue;
  if(!sourceRows.has("a2_"+id.slice(3)))missing++;
 }
 const known=[...groups.search,...groups.ai,...groups.social].reduce((sum,k)=>sum+counts[k][0],0);
 check.textContent="전체 방문 "+fmt(visits)+"회 · 검색·AI·SNS "+fmt(known)+"건 · 직접 접속·출처 미확인 "+fmt(counts.direct[0]+counts.unknown[0])+"건 · 기타 사이트 "+fmt(counts.other[0])+"건"+(missing?" · 경로 기록이 없는 방문 "+fmt(missing)+"회 (기록 번호가 일치하는지 확인할 수 있는 방문만 대조)":"");
 check.hidden=false;
}
for(const [group,keys] of Object.entries(groups))panel.querySelector('[data-acq="'+group+'"]').textContent=visits.status==="fulfilled"?fmt(keys.reduce((a,k)=>a+counts[k][0],0)):"—";for(const k of Object.keys(labels).sort((a,b)=>counts[b][0]-counts[a][0])){const [v,i,b]=counts[k],tr=document.createElement("tr");for(const value of [labels[k],visits.status==="fulfilled"?fmt(v):"—",visits.status==="fulfilled"?(total?(100*v/total).toFixed(1)+"%":"0%"):"—",inquiries.status==="fulfilled"?fmt(i):"—",inquiries.status==="fulfilled"?fmt(b):"—"]){const td=document.createElement("td");td.textContent=value;tr.append(td)}rows.append(tr)}status.textContent=visits.status==="fulfilled"&&inquiries.status==="fulfilled"?"한국 시간 기준 · 유입 기록 "+fmt(total)+"건":visits.status==="rejected"?"유입 기록을 조회할 수 없습니다. 최신 보안 규칙 게시 및 연결 상태를 확인해 주세요.":"문의 기록을 조회할 수 없습니다. 연결 상태를 확인해 주세요."}catch(e){if(run!==generation)return;status.textContent="통계를 조회할 수 없습니다. 관리자 로그인 및 연결 상태를 확인해 주세요."}}period.addEventListener("change",refresh);
function update(docs,today,full,counts,records){daily=counts;events=records;sourceRows=docs;if(full)cache=null;return refresh()}
window.S2HAcquisitionAdmin={refresh,clear,update};clear();})();(()=>{
  "use strict";
  const container=document.getElementById("channel-start");
  if(!container)return;
  const $=key=>container.querySelector("#share-"+key);
  const posts={
    pick:["sourcing.html","다음 공구 상품을 찾고 있다면 후보 세 가지를 담아 보세요. 비교 목록을 팀에 공유하고 샘플과 공급 조건을 한 번에 문의할 수 있습니다."],
    meals:["sourcing-meals.html","오늘 저녁엔 어떤 메뉴를 올릴까요? 탕과 찜, 반찬을 비교하고 밀키트 공구에 필요한 출고 조건을 문의해 보세요."],
    snacks:["sourcing-snacks.html","홈카페 간식부터 저녁 안주까지, 한 번에 먹을 양과 묶음 구성을 비교해 다음 공구를 준비해 보세요."],
    drinks:["sourcing-drinks.html","한 잔에 몇 포가 들어갈까요? 아침에 챙기는 음료와 홈카페 상품을 골라 샘플을 문의해 보세요."],
    beauty:["sourcing-beauty.html","직접 시연해 보고 싶은 뷰티 기기와 화장품을 담고 촬영용 샘플과 공급 조건을 문의해 보세요."],
    living:["sourcing-living.html","주방부터 침실까지, 집에서 직접 써 보고 싶은 살림용품을 비교하고 공동구매를 제안해 보세요."],
    health:["sourcing-health.html","스틱, 정제, 낱개 포장 상품을 모았습니다. 구성과 수량이 궁금한 제품을 담아 공동구매를 문의해 보세요."],
    sourcing:["instagram-sourcing.html","인스타 공구, 첫 상품을 어디서 찾을까요?\n팔로워가 댓글로 자주 묻는 질문에서 시작해 보세요. 식품부터 리빙까지 여섯 상품군의 촬영 아이디어를 보고 내 채널에 맞는 소싱 문의서를 만들어 보세요."],
    payout:["commission-calculator.html","공구 수수료가 12%일 때와 15%일 때, 어느 쪽이 더 남을까요? 가상 견적에 취소 건수와 촬영비를 바꿔 넣어 두 제안을 비교해 보세요."],
    begin:["seller-guide.html","첫 인스타 공구를 시작할 때 어디서 상품을 찾을까요? 샘플을 받기 전부터 첫 발주까지, 하나씩 확인할 항목을 정리했습니다."],
    apply:["seller.html","요리와 살림 콘텐츠에 어울리는 첫 공구 상품을 찾고 계신가요? S2H에 채널 주소와 관심 상품, 희망 일정을 알려 주세요. 샘플과 공급 조건을 함께 확인합니다."],
    categories:["category-guide.html","다음 공구 상품을 찾는다면 식품부터 생활용품과 뷰티까지, S2H에서 카테고리별로 상품 구성과 촬영 아이디어를 확인해 보세요."],
    compare:["quote-calculator.html","한 상자 12,000원과 두 상자 26,000원, 어떤 견적이 유리할까요?\n배송비 3,000원만 더해도 결과가 바뀔 수 있어요. 두 견적의 수량과 배송비를 입력해 개당 단가를 비교해 보세요."],
    vendor:["vendor-guide.html","공동구매 벤더사를 추천받았다면 공급가 외에 무엇을 확인해야 할까요?\n샘플 도착일, 사진 사용 범위, 반품 담당자, 정산일을 한눈에 비교하고 셀러와 브랜드용 제휴 문의 예시도 확인하세요."],
    brand:["brand-partnership.html","우리 브랜드에 맞는 공구 셀러를 찾고 계신가요?\n대표 상품과 주요 고객층, 공급 가능한 구성과 출고 일정을 정리해 S2H에 협업을 제안해 주세요."]
  };
  const channels={profile:["instagram","social"],story:["instagram","social"],blog:["naver_blog","referral"],cafe:["naver_cafe","referral"],video:["youtube","video"],facebook:["facebook","social"]};
  function show(){
    const key=$("post").value,placement=$("channel").value;
    const [path,copy]=posts[key],[source,medium]=channels[placement];
    const url=new URL(path,"https://s2hcorp.com/");
    url.search=new URLSearchParams({utm_source:source,utm_medium:medium,utm_campaign:"s2h_"+key,utm_content:placement});
    $("url").value=url.href;
    $("text").value=copy+"\n\n"+url.href;
    $("state").textContent="";
  }
  for(const key of ["post","channel"])$(key).addEventListener("change",show);
  for(const btn of container.querySelectorAll("[data-share]"))btn.addEventListener("click",async()=>{
    const field=$(btn.dataset.share);
    try {await navigator.clipboard.writeText(field.value);$("state").textContent="복사했습니다."}
    catch {field.focus();field.select();$("state").textContent="선택한 내용을 복사해 주세요."}
  });
  show();
})();
