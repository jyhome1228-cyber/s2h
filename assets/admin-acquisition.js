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
window.S2HAcquisitionAdmin={refresh,clear,update};clear();})();