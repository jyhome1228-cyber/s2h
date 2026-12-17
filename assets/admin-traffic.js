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
  function aggregate(docs){
    const daily=new Map();
    for(const doc of docs){
      const v=doc.data(),time=v.createdAt?.toMillis?.();
      if(!Number.isFinite(time)||!["visit","pageview"].includes(v.kind))continue;
      const t=midnight(time),pair=daily.get(t)||[0,0];
      pair[v.kind==="visit"?0:1]++;daily.set(t,pair);
    }
    return daily;
  }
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
  if(typeof module!=="undefined"&&module.exports){module.exports={DAY,midnight,monday,monthStart,buckets,aggregate,sum,axis};return;}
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
  function clear(){
    window.S2HAcquisitionAdmin?.clear();generation++;cache=null;period="day";syncPeriod();
    setState("관리자 로그인 후 확인할 수 있습니다.",{reset:true});
  }
  async function load(force=false){
    const run=++generation;
    syncPeriod();
    try{
      const {store:s,db,session}=await window.S2HFirebaseReady;
      if(run!==generation)return;
      const uid=session.currentUser?.uid;if(!uid)throw Error("로그인 필요");
      const today=midnight(Date.now()),end=today+DAY,rows=buckets(today,period);
      const earliest=Math.min(monthStart(today),monday(today),rows[0].start);
      if(!force&&cache?.uid===uid&&cache.today===today&&cache.earliest<=earliest){render(today,cache.daily);return;}
      setState("통계 조회 중…",{busy:true,reset:true});
      // Load wider history only when requested. Never write or modify existing records.
      const snapshot=await s.getDocsFromServer(s.query(s.collection(db,"visitEvents"),s.where("createdAt",">=",s.Timestamp.fromMillis(earliest)),s.where("createdAt","<",s.Timestamp.fromMillis(end))));
      if(run!==generation||session.currentUser?.uid!==uid)return;
      const daily=aggregate(snapshot.docs);cache={uid,today,earliest,daily};render(today,daily);
    }catch(e){
      if(run!==generation)return;cache=null;
      const code=e.code||"",message=code==="permission-denied"?"조회 권한 없음 · Firestore visitEvents 읽기 규칙 확인":code==="failed-precondition"?"Firestore 색인 또는 데이터베이스 설정 확인":code==="unavailable"?"네트워크 연결 실패 · 다시 시도해 주세요":e.message==="로그인 필요"?"관리자 로그인 필요":"통계 조회 실패"+(code?` (${code})`:" · 연결 확인");
      setState(message,{reset:true});console.warn("S2H traffic query",code,e.message);
    }
  }
  function refresh(){cache=null;window.S2HAcquisitionAdmin?.refresh();return load(true);}
  window.S2HTrafficAdmin={refresh,clear};
  for(const t of targets){
    t.querySelector("[data-traffic-refresh]").addEventListener("click",refresh);
    for(const b of t.querySelectorAll("[data-traffic-period]"))b.addEventListener("click",()=>{if(period!==b.dataset.trafficPeriod){period=b.dataset.trafficPeriod;load()}});
  }
  clear();
})();
