(()=>{"use strict";
const panel=document.getElementById("acquisition-panel");if(!panel)return;
const rows=panel.querySelector("#acquisition-rows"),status=panel.querySelector("#acquisition-status"),period=panel.querySelector("#acquisition-period");
const labels={google:"Google",naver:"네이버",daum:"다음",bing:"Bing",chatgpt:"ChatGPT",perplexity:"Perplexity",gemini:"Gemini",claude:"Claude",instagram:"Instagram",youtube:"YouTube",facebook:"Facebook",direct:"직접 접속 / 출처 없음",other:"기타 사이트",unknown:"출처 미확인"};
const groups={search:["google","naver","daum","bing"],ai:["chatgpt","perplexity","gemini","claude"],social:["instagram","youtube","facebook"]};let generation=0,sourceRows=null,cache=null;
const day=86400000,fmt=n=>n.toLocaleString("ko-KR");
const reset=()=>{rows.replaceChildren();panel.querySelectorAll("[data-acq]").forEach(e=>e.textContent="—")};
function clear(){generation++;sourceRows=null;cache=null;reset();status.textContent="관리자 로그인 후 확인할 수 있습니다."}
async function refresh(){const run=++generation;reset();status.textContent="유입 통계 조회 중";try{const {store:s,db,session}=await window.S2HFirebaseReady;if(!session.currentUser)throw Error("로그인 필요");
const uid=session.currentUser.uid;
const n=new Date(Date.now()+9*3600000),today=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())-9*3600000;
const start=period.value==="today"?today:period.value==="week"?today-((n.getUTCDay()+6)%7)*day:Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),1)-9*3600000;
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
const normalize=k=>Object.hasOwn(labels,k)?k:"unknown";if(visits.status==="fulfilled")for(const d of visits.value.docs){counts[normalize(d.data().channel)][0]++}if(inquiries.status==="fulfilled")for(const d of inquiries.value.docs){const v=d.data();if(["seller","product_request","brand"].includes(v.kind))counts[normalize(v.fields?.entryChannel)][v.kind==="brand"?2:1]++}
if(reuse)for(const k of Object.keys(labels)){counts[k][1]=cache.totals[k][0];counts[k][2]=cache.totals[k][1]}
else if(inquiries.status==="fulfilled")cache={key,at:Date.now(),totals:Object.fromEntries(Object.keys(labels).map(k=>[k,counts[k].slice(1)]))};
const total=Object.values(counts).reduce((a,b)=>a+b[0],0);for(const [group,keys] of Object.entries(groups))panel.querySelector('[data-acq="'+group+'"]').textContent=visits.status==="fulfilled"?fmt(keys.reduce((a,k)=>a+counts[k][0],0)):"—";for(const k of Object.keys(labels).sort((a,b)=>counts[b][0]-counts[a][0])){const [v,i,b]=counts[k],tr=document.createElement("tr");for(const value of [labels[k],visits.status==="fulfilled"?fmt(v):"—",visits.status==="fulfilled"?(total?(100*v/total).toFixed(1)+"%":"0%"):"—",inquiries.status==="fulfilled"?fmt(i):"—",inquiries.status==="fulfilled"?fmt(b):"—"]){const td=document.createElement("td");td.textContent=value;tr.append(td)}rows.append(tr)}status.textContent=visits.status==="fulfilled"&&inquiries.status==="fulfilled"?"한국 시간 기준 · 유입 기록 "+fmt(total)+"건":visits.status==="rejected"?"유입 기록을 조회할 수 없습니다. 최신 보안 규칙 게시 및 연결 상태를 확인해 주세요.":"문의 기록을 조회할 수 없습니다. 연결 상태를 확인해 주세요."}catch(e){if(run!==generation)return;status.textContent="통계를 조회할 수 없습니다. 관리자 로그인 및 연결 상태를 확인해 주세요."}}period.addEventListener("change",refresh);
function update(docs,today,full){sourceRows=docs;if(full)cache=null;return refresh()}
window.S2HAcquisitionAdmin={refresh,clear,update};clear();})();(()=>{
  "use strict";
  const container=document.getElementById("channel-start");
  if(!container)return;
  const $=key=>container.querySelector("#share-"+key);
  const posts={
    sourcing:["instagram-sourcing.html","인스타 공구, 첫 상품을 어디서 찾을까요?\n팔로워가 댓글로 자주 묻는 질문에서 시작해 보세요. 식품부터 리빙까지 여섯 상품군의 촬영 아이디어를 보고 내 채널에 맞는 소싱 문의서를 만들어 보세요."],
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
