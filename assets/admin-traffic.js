(()=>{
  "use strict";
  const DAY=86400000, OFFSET=9*3600000, DAILY_DAYS=20;
  const fmt=n=>n.toLocaleString("ko-KR");
  const dateAt=t=>new Date(t+OFFSET);
  const midnight=t=>Math.floor((t+OFFSET)/DAY)*DAY-OFFSET;
  const monday=t=>t-((dateAt(t).getUTCDay()+6)%7)*DAY;
  const monthStart=(t,offset=0)=>{const d=dateAt(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset,1)-OFFSET};
  const shortDate=t=>{const d=dateAt(t);return `${d.getUTCMonth()+1}.${d.getUTCDate()}`};
  const fullDate=t=>{const d=dateAt(t);return `${d.getUTCFullYear()}.${d.getUTCMonth()+1}.${d.getUTCDate()}`};
  const periodNames={day:`최근 ${DAILY_DAYS}일`,week:"최근 6주",month:"최근 6개월"};
  function buckets(today,period){
    const end=today+DAY;
    if(period==="week")return Array.from({length:6},(_,i)=>{
      const start=monday(today)-(5-i)*7*DAY,stop=Math.min(start+7*DAY,end);
      return {start,stop,label:shortDate(start),secondary:`~${shortDate(stop-DAY)}`};
    });
    if(period==="month")return Array.from({length:6},(_,i)=>{
      const start=monthStart(today,i-5),stop=Math.min(monthStart(today,i-4),end),d=dateAt(start);
      return {start,stop,label:`${d.getUTCMonth()+1}월`,secondary:`${d.getUTCFullYear()}`};
    });
    return Array.from({length:DAILY_DAYS},(_,i)=>{
      const start=today-(DAILY_DAYS-1-i)*DAY;
      return {start,stop:start+DAY,label:shortDate(start),secondary:"일월화수목금토"[dateAt(start).getUTCDay()]};
    });
  }
  function timestamp(value){
    let ms=NaN;
    if(typeof value?.toMillis==="function")ms=value.toMillis();
    else if(Number.isFinite(value?.seconds))ms=value.seconds*1000+Math.floor((value.nanoseconds||0)/1e6);
    else if(value instanceof Date)ms=value.valueOf();
    else if(typeof value==="string"&&/^\d{4}-\d\d-\d\dT.+(?:Z|[+-]\d\d:\d\d)$/.test(value))ms=Date.parse(value);
    else if(typeof value==="number")ms=value>=1e12?value:value*1000;
    return Number.isFinite(ms)&&ms>0&&ms<8640000000000000-OFFSET?ms:NaN;
  }
  function reconcile(visits,sources=[]){
    const daily=new Map(),audit=new Map(),matched=new Set(),seen=new Set(),acqSeen=new Set();
    let restored=0,converted=0,invalid=0,legacyVisits=0,legacySources=0;
    function row(time){
      const k=midnight(time);
      if(!daily.has(k)){daily.set(k,[0,0]);audit.set(k,{channels:0,restored:0})}
      return [daily.get(k),audit.get(k)];
    }
    for(const doc of visits){
      if(doc.id&&seen.has(doc.id))continue;
      if(doc.id)seen.add(doc.id);
      const v=doc.data(),time=timestamp(v.createdAt);
      if(!Number.isFinite(time)||!["visit","pageview"].includes(v.kind)){invalid++;continue}
      const [counts,detail]=row(time);
      counts[v.kind==="visit"?0:1]++;
      if(v.kind!=="visit")continue;
      if(/^v2_[a-f0-9]{32}$/.test(doc.id))matched.add(doc.id.slice(3));
      else legacyVisits++;
      if(typeof v.createdAt?.toMillis!=="function"){detail.restored++;converted++}
    }
    for(const doc of sources){
      if(doc.id&&acqSeen.has(doc.id))continue;
      if(doc.id)acqSeen.add(doc.id);
      const v=doc.data(),time=timestamp(v.createdAt);
      if(!Number.isFinite(time)||typeof v.channel!=="string"){invalid++;continue}
      const [counts,detail]=row(time);detail.channels++;
      // Old, independent IDs cannot be joined by day or timestamp. Never add them to visits.
      if(!/^a2_[a-f0-9]{32}$/.test(doc.id)){legacySources++;continue}
      const id=doc.id.slice(3);
      if(!matched.has(id)){matched.add(id);counts[0]++;detail.restored++;restored++}
    }
    return {daily,audit,restored,converted,invalid,legacyExcess:Math.max(0,legacySources-legacyVisits)};
  }
  function aggregate(docs){return reconcile(docs).daily}
  function sum(daily,start,stop){
    const total=[0,0];
    for(const [t,pair] of daily)if(t>=start&&t<stop){total[0]+=pair[0];total[1]+=pair[1]}
    return total;
  }
  function axis(values){
    const max=Math.max(1,...values.flat()),rough=max/4;
    const magnitude=10**Math.floor(Math.log10(Math.max(1,rough)));
    const step=Math.max(1,Math.ceil([1,2,2.5,3,4,5,6,8,10].map(n=>n*magnitude).find(n=>n>=rough)||10*magnitude));
    return {max:step*4,ticks:[4,3,2,1,0].map(n=>n*step)};
  }
  const target=9;
  // Count complete KST dates separately from the current partial day. No write to event totals.
  function goal(today,daily){
    const visits=daily.get(today)?.[0]||0;
    const prior=Array.from({length:7},(_,i)=>daily.get(today-(i+1)*DAY)?.[0]||0);
    return {visits,remaining:Math.max(0,target-visits),hits:prior.filter(n=>n>=target).length,
      average:(prior.reduce((a,b)=>a+b,0)/7).toFixed(1)};
  }
  function diagnosis(today,daily,visits,acquisition){
    let last=0;
    const start=today-7*DAY;
    const [recent,views]=sum(daily,start,today),[prior,priorViews]=sum(daily,start-7*DAY,start);
    const sources={search:0,ai:0,social:0,direct:0,other:0};
    for(const doc of visits){
      const d=doc.data(),ms=timestamp(d.createdAt);
      if(d.kind==="visit"&&Number.isFinite(ms)&&ms<today+DAY)last=Math.max(last,ms);
    }
    if(acquisition)for(const doc of acquisition){
      const d=doc.data(),ms=timestamp(d.createdAt);
      if(Number.isFinite(ms)&&ms<today+DAY&&/^a2_[a-f0-9]{32}$/.test(doc.id))last=Math.max(last,ms);
      if(!Number.isFinite(ms)||ms<start||ms>=today||typeof d.channel!=="string")continue;
      const group=["google","naver","daum","bing"].includes(d.channel)?"search":
        ["chatgpt","gemini","perplexity","claude"].includes(d.channel)?"ai":
        ["instagram","youtube","facebook"].includes(d.channel)?"social":
        ["direct","unknown"].includes(d.channel)?"direct":"other";
      sources[group]++;
    }
    return {recent,prior,views,priorViews,last,sources:acquisition?sources:null};
  }
  function showDiagnosis(today,daily,visits,acq){
    const {recent,prior,views,priorViews,last,sources}=diagnosis(today,daily,visits.docs.values(),acq?.docs.values());
    const pad=n=>String(n).padStart(2,"0");
    const cutoff=last?fullDate(last)+" "+pad(dateAt(last).getUTCHours())+":"+pad(dateAt(last).getUTCMinutes()):"기록 없음";
    const [v,p]=daily.get(today)||[0,0];
    const intro="마지막 방문 기록 "+cutoff+" (한국 시간)";
    const todayNote=v?"":p?" · 오늘 페이지 조회만 기록됨":" · 오늘 집계된 방문과 조회가 없습니다. 관리자 페이지는 제외됩니다.";
    const trend="어제까지 7일　방문 "+fmt(recent)+"회 · 조회 "+fmt(views)+"회　　직전 7일　방문 "+fmt(prior)+"회 · 조회 "+fmt(priorViews)+"회";
    const pieces=[["검색",sources?.search],["AI",sources?.ai],["SNS",sources?.social],["직접·출처 미확인",sources?.direct],["기타",sources?.other]];
    const channels=sources?"어제까지 7일 출처별 기록　"+pieces.map(([name,n])=>name+" "+fmt(n)+"건").join(" · "):"유입 경로 기록을 조회할 수 없습니다.";
    for(const t of targets){
      const box=t.querySelector("[data-channel-diagnosis]");
      if(!box)continue;
      box.hidden=false;box.replaceChildren(el("div","",intro+todayNote),el("div","",trend),el("div","",channels));
    }
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={diagnosis,goal,DAY,midnight,monday,monthStart,buckets,aggregate,sum,axis,reconcile,timestamp};return;}
  const targets=[...document.querySelectorAll("[data-traffic]")];
  if(!targets.length)return;
  let period="day",generation=0,cache=null;
  function el(tag,className,content){
    const node=document.createElement(tag);if(className)node.className=className;if(content!==undefined)node.textContent=content;return node;
  }
  function syncPeriod(){
    for(const t of targets)for(const b of t.querySelectorAll("[data-traffic-period]"))b.setAttribute("aria-pressed",String(b.dataset.trafficPeriod===period));
  }
  function setState(message,{busy=false,reset=false}={}){
    for(const t of targets){
      t.querySelector("[data-status]").textContent=message;
      t.setAttribute("aria-busy",String(busy));
      t.querySelector("[data-traffic-refresh]").disabled=busy;
      if(reset){const diagnostic=t.querySelector("[data-channel-diagnosis]");if(diagnostic){diagnostic.hidden=true;diagnostic.replaceChildren()}t.querySelector("[data-goal]").hidden=true;for(const part of t.querySelectorAll("[data-goal] span"))part.textContent=""}
      if(reset)t.querySelectorAll("[data-count]").forEach(e=>e.textContent="—");
      t.querySelector("[data-bars]").replaceChildren();
      t.querySelector("[data-traffic-summary]").textContent="";
    }
  }
  function render(today,daily){
    const end=today+DAY,rows=buckets(today,period),totals=[today,monday(today),monthStart(today)].map(start=>sum(daily,start,end));
    const values=rows.map(b=>sum(daily,b.start,b.stop)),scale=axis(values),selectedTotal=sum(daily,rows[0].start,end);
    for(const t of targets){
      t.querySelectorAll("[data-count]").forEach(e=>{const [i,j]=e.dataset.count.split(":").map(Number);e.textContent=fmt(totals[i][j])});
      const {visits,remaining,hits,average}=goal(today,daily);
      t.querySelector("[data-goal]").hidden=false;
      t.querySelector("[data-goal-today]").textContent=`오늘 ${fmt(visits)}회 · `+(remaining?`달성까지 ${remaining}회`:"목표 달성");
      t.querySelector("[data-goal-week]").textContent=`어제까지 7일 중 ${hits}일 달성 · 일평균 ${average}회`;
      t.querySelector("[data-status]").textContent=`${periodNames[period]} · ${fullDate(rows[0].start)} ~ ${fullDate(today)} (한국 시간)`;
      t.querySelector("[data-traffic-summary]").textContent=`총 ${fmt(selectedTotal[0])} 방문 · ${fmt(selectedTotal[1])} 조회`;
      t.setAttribute("aria-busy","false");t.querySelector("[data-traffic-refresh]").disabled=false;
      const chart=el("div",`traffic-chart-grid${period==="day"?" traffic-chart-daily":""}`);chart.style.setProperty("--traffic-columns",String(rows.length));
      const rail=el("div","traffic-axis");rail.setAttribute("aria-hidden","true");
      for(const tick of scale.ticks)rail.append(el("span","",fmt(tick)));
      chart.append(rail);
      rows.forEach((b,i)=>{
        const [visits,views]=values[i],group=el("div",`traffic-column${i===rows.length-1?" traffic-column-current":""}`);
        const plot=el("div","traffic-bars");plot.setAttribute("aria-hidden","true");
        for(const [n,kind] of [[visits,"visits"],[views,"views"]]){
          const bar=el("div",`traffic-bar traffic-bar-${kind}`);bar.style.height=`${100*n/scale.max}%`;plot.append(bar);
        }
        const caption=el("div","traffic-date"),numbers=el("div","traffic-values");
        caption.append(el("strong","",b.label),el("small","",b.secondary));
        numbers.append(el("span","traffic-value-visits",fmt(visits)),el("span","traffic-value-views",fmt(views)));
        group.title=`${fullDate(b.start)} ~ ${fullDate(b.stop-DAY)}: 방문 ${fmt(visits)}회, 페이지 조회 ${fmt(views)}회`;
        group.setAttribute("role","group");group.setAttribute("aria-label",group.title);
        group.append(plot,caption,numbers);chart.append(group);
      });
      const host=t.querySelector("[data-bars]");host.replaceChildren(chart);
      // Narrow screens open at the latest dates, while the full range remains scrollable.
      if(host.clientWidth>0)host.scrollLeft=Math.max(0,host.scrollWidth-host.clientWidth);
    }
  }
  let active=false,busy=false,lastSync=0;
  function showHistory(result,hasSources){
    const {daily,audit,restored,converted,invalid,legacyExcess}=result;
    const all=sum(daily,-Infinity,Infinity);
    const dates=[...daily.keys()].sort((a,b)=>b-a);
    const clock=new Date(lastSync).toLocaleTimeString("ko-KR",{timeZone:"Asia/Seoul",hour12:false});
    for(const t of targets){
      t.querySelector(".traffic-audit").hidden=false;
      t.querySelector("[data-audit-summary]").textContent="전체 기록 대조 · 방문 "+fmt(all[0])+"회 · 복구 포함 "+fmt(restored+converted)+"회 · "+clock+" 갱신"+(hasSources?"":" · 유입 조회 실패");
      t.querySelector("[data-audit-info]").textContent="기록이 있는 날짜만 표시합니다. 이전 날짜 형식에서 "+fmt(converted)+"회, 연결된 유입 기록에서 "+fmt(restored)+"회를 복구했습니다. 조회만 있는 기록은 방문에 더하지 않습니다."+
        (hasSources?" 이전 유입 기록은 방문과 별도로 집계합니다.":" 유입 내역을 불러오지 못해 방문 원본만 표시합니다.")+
        (legacyExcess?" 번호가 없는 과거 유입이 과거 방문보다 "+fmt(legacyExcess)+"건 많아 별도 확인이 필요합니다.":"")+
        (invalid?" 날짜나 종류 확인이 필요한 기록 "+fmt(invalid)+"건은 제외했습니다.":"");
      const body=t.querySelector("[data-audit-days]");
      body.replaceChildren(...dates.map(date=>{
        const tr=el("tr"),detail=audit.get(date);
        for(const v of [fullDate(date),...daily.get(date).map(fmt),hasSources?fmt(detail.channels):"—",fmt(detail.restored)])tr.append(el("td","",v));
        return tr;
      }));
    }
  }
  function clear(){
    window.S2HAcquisitionAdmin?.clear();generation++;cache=null;period="day";syncPeriod();
    active=false;busy=false;lastSync=0;
    for(const t of targets){
      t.querySelector(".traffic-audit").hidden=true;
      for(const sel of ["[data-audit-summary]","[data-audit-info]","[data-audit-days]"])t.querySelector(sel).replaceChildren();
    }
    setState("관리자 로그인 후 확인할 수 있습니다.",{reset:true});
  }
  // Both event collections are append-only. Fetch history once, then use an inclusive
  // timestamp cursor for each collection and merge by ID to retain simultaneous writes.
  async function readEvents(s,db,name,previous){
    const ref=s.collection(db,name);
    const snapshot=await s.getDocsFromServer(previous?.cursor?s.query(ref,s.where("createdAt",">=",previous.cursor)):ref);
    const docs=previous?.docs||new Map();
    let cursor=previous?.cursor,latest=cursor?.toMillis?.()||0;
    for(const doc of snapshot.docs){
      const value=doc.data(),ts=value.createdAt;
      docs.set(doc.id,{id:doc.id,data:()=>value});
      if(ts?.toMillis?.()>latest){cursor=ts;latest=ts.toMillis()}
    }
    return {docs,cursor};
  }
  async function load(full=false){
    if(!active||busy)return;
    const run=++generation;
    busy=true;syncPeriod();
    try{
      const {store:s,db,session}=await window.S2HFirebaseReady;
      if(run!==generation)return;
      const uid=session.currentUser?.uid;
      if(!uid){clear();return}
      if(cache&&cache.uid!==uid){clear();return}
      const today=midnight(Date.now());
      const prev=full?null:cache;
      if(!cache)setState("방문·유입 원본 대조 중…",{busy:true,reset:true});
      const [events,sources]=await Promise.allSettled([
        readEvents(s,db,"visitEvents",prev?.visits),readEvents(s,db,"acquisitionEvents",prev?.sources)
      ]);
      if(run!==generation)return;
      if(session.currentUser?.uid!==uid){clear();return}
      if(events.status==="rejected")throw events.reason;
      const visits=events.value,acq=sources.value;
      const result=reconcile(visits.docs.values(),acq?.docs.values());
      lastSync=Date.now();
      cache={uid,visits,sources:acq,today,result};
      render(today,result.daily);showHistory(result,!!acq);showDiagnosis(today,result.daily,visits,acq);
      window.S2HAcquisitionAdmin?.update(acq?.docs,today,full,result.daily,visits.docs);
    }catch(e){
      if(run!==generation)return;
      const message=e.code==="permission-denied"?"방문 기록 조회 권한이 없습니다.":"방문 기록 조회 실패 · 연결 상태를 확인해 주세요.";
      if(cache)for(const t of targets)t.querySelector("[data-status]").textContent=message+" 이전 집계 표시 중";
      else setState(message,{reset:true});
      console.warn("S2H traffic query",e.code||"unavailable");
    }finally{if(run===generation)busy=false}
  }
  function refresh(){active=true;return load(true)}
  function resume(){
    if(active&&!document.hidden&&targets.some(t=>t.getClientRects().length)&&
      (Date.now()-lastSync>15000||cache?.today!==midnight(Date.now())))void load();
  }
  window.S2HTrafficAdmin={refresh,clear,timestamp};
  for(const t of targets){
    t.querySelector("[data-traffic-refresh]").addEventListener("click",refresh);
    for(const b of t.querySelectorAll("[data-traffic-period]"))b.addEventListener("click",()=>{
      period=b.dataset.trafficPeriod;syncPeriod();
      if(cache)render(cache.today,cache.result.daily);
      resume();
    });
  }
  document.addEventListener("visibilitychange",resume);
  window.addEventListener("hashchange",resume);
  window.addEventListener("online",resume);
  setInterval(resume,60000);
  clear();
})();
