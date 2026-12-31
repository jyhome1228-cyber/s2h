/* One anonymous visit per tab and KST day. No user, device or page identifier is sent. */
(()=>{
  "use strict";
  if (window.S2HRedirecting || window.S2HTrafficStarted || location.pathname.split("/").includes("admin") ||
      !["s2hcorp.com","www.s2hcorp.com"].includes(location.hostname)) return;
  window.S2HTrafficStarted=true;
  // An admin preview opts this tab out before any event is prepared. Strip the flag
  // from the address so sharing the visible URL never opts out a customer.
  const previewKey="s2h-preview-tab";
  const params=new URLSearchParams(location.search);
  const previewEntry=params.get("s2h_preview")==="1";
  const relay=params.get("s2h_via");
  if(params.has("s2h_via")||previewEntry){
    try{
      const clean=new URL(location.href);
      clean.searchParams.delete("s2h_via");clean.searchParams.delete("s2h_preview");
      history.replaceState(history.state,"",clean.pathname+clean.search+clean.hash);
    }catch{}
  }
  let preview=previewEntry;
  try{
    if(previewEntry)window.sessionStorage.setItem(previewKey,"1");
    preview=preview||window.sessionStorage.getItem(previewKey)==="1";
  }catch{}
  if(preview){window.S2HEntrySource=()=>"unknown";return}
  const optOut=()=>navigator.webdriver||navigator.globalPrivacyControl||navigator.doNotTrack==="1"||window.doNotTrack==="1";
  const day=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
  const key="s2h-visit-day", sourceKey="s2h-entry-v1", pendingKey="s2h-pending-2";
  const sources={
    gemini:["gemini.google.com"],google:["google.com","google.co.kr"],naver:["naver.com","naver.me"],
    daum:["daum.net"],bing:["bing.com"],chatgpt:["chatgpt.com","openai.com"],
    perplexity:["perplexity.ai"],claude:["claude.ai"],instagram:["instagram.com"],
    youtube:["youtube.com","youtu.be"],facebook:["facebook.com"]
  };
  const allowed=new Set([...Object.keys(sources),"direct","other","unknown"]);
  const origin="projects/s2h-corporation/databases/(default)/documents";
  const endpoint="https://firestore.googleapis.com/v1/"+origin+":commit";
  let ref="";
  try {ref=new URL(document.referrer).hostname.toLowerCase()} catch {}
  const matches=d=>ref===d||ref.endsWith("."+d);
  const internal=matches("s2hcorp.com");
  const tagged=!!params.get("utm_source")?.trim();
  // Only entry redirects may start a visit in a storage-blocked tab on a same-site referrer.
  let migrated=false;
  if(internal){
    try{
      const prior=new URL(document.referrer);
      migrated=prior.protocol==="http:"||["/product-detail.html","/brand-showroom.html","/index.php","/bbs/content.php","/bbs/board.php","/bbs/write.php"].includes(prior.pathname);
    }catch{}
  }
  const carried=migrated&&relay&&Object.hasOwn(sources,relay)?relay:null;
  function identify(){
    const tag=new URLSearchParams(location.search).get("utm_source")?.trim().toLowerCase().replace(/-/g,"_");
    const aliases={ig:"instagram",insta:"instagram",instagram_stories:"instagram",instagram_reels:"instagram",
      naver_blog:"naver",naver_cafe:"naver",naver_search:"naver",youtube_shorts:"youtube",yt:"youtube",
      openai:"chatgpt",chatgpt_search:"chatgpt",fb:"facebook",kakaotalk:"other",kakao:"other",linktree:"other"};
    if(tag&&allowed.has(tag))return tag;
    if(tag&&Object.hasOwn(aliases,tag))return aliases[tag];
    if(tag)for(const [name,domains] of Object.entries(sources)){
      if(domains.some(d=>tag===d||tag.endsWith("."+d)))return name;
    }
    if(carried)return carried;
    if(internal)return "unknown";
    for(const [name,domains] of Object.entries(sources))if(domains.some(matches))return name;
    return ref?"other":"direct";
  }
  const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
  function write(collection,id,key,value){
    return {
      update:{name:origin+"/"+collection+"/"+id,fields:{[key]:{stringValue:value}}},
      currentDocument:{exists:false},
      updateTransforms:[{fieldPath:"createdAt",setToServerValue:"REQUEST_TIME"}]
    };
  }
  // The same IDs are used after an interrupted request. No retries can overwrite or duplicate events.
  async function commit(event,withSource=true){
    const {id,first,channel}=event;
    const writes=[write("visitEvents","p2_"+id,"kind","pageview")];
    if(first){
      writes.push(write("visitEvents","v2_"+id,"kind","visit"));
      if(withSource)writes.push(write("acquisitionEvents","a2_"+id,"channel",channel));
    }
    const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({writes}),credentials:"omit",referrerPolicy:"no-referrer",keepalive:true,
      ...(typeof AbortSignal!=="undefined"&&AbortSignal.timeout?{signal:AbortSignal.timeout(15000)}:{})});
    if(response.ok)return true;
    const problem=await response.json().catch(()=>({}));
    if(problem.error?.status==="ALREADY_EXISTS")return true;
    // A legacy deployment may permit visits but not acquisition writes.
    if(response.status===403&&first&&withSource)return commit(event,false);
    throw Error(problem.error?.status||String(response.status));
  }
  function start(){
    if(optOut()){window.S2HEntrySource=()=>"unknown";return}
    let storage=null;
    try{
      const s=window.sessionStorage;
      s.setItem("s2h-storage-check","1");s.removeItem("s2h-storage-check");storage=s;
    }catch{}
    const get=k=>{try{return storage?.getItem(k)}catch{return null}};
    const set=(k,v)=>{try{if(storage){storage.setItem(k,v);return true}}catch{}return false};
    const today=day(),last=get(key),saved=get(sourceKey);
    let historyType;
    try{historyType=performance.getEntriesByType("navigation")[0]?.type}catch{}
    // When session storage is unavailable only an external/direct landing starts a visit.
    const first=storage?last!==today:(!internal||(migrated&&(tagged||!!carried)))&&historyType!=="reload"&&historyType!=="back_forward";
    // The first visit of a tab/day stays unique. A later external entry can identify an
    // inquiry without retroactively moving or adding a visit.
    const incoming=identify();
    const attributed=tagged&&(Object.hasOwn(sources,incoming)||incoming==="other");
    const reentry=historyType!=="reload"&&historyType!=="back_forward"&&(!!carried||(attributed&&migrated)||(!internal&&(attributed||!!ref)));
    const channel=last===today&&allowed.has(saved)&&!reentry?saved:incoming;
    window.S2HEntrySource=()=>optOut()?"unknown":channel;
    function readPending(){
     try{
      const prior=JSON.parse(get(pendingKey)||"[]");
      if(Array.isArray(prior)) return prior.filter(e=>e && e.day===today&&/^[a-f0-9]{32}$/.test(e.id)&&
        typeof e.first==="boolean"&&allowed.has(e.channel));
     }catch{}
     return [];
    }
    let queue=readPending();
    // Under prolonged outages keep the visit even when expiring older pending views.
    if(queue.length>=32)queue=[...queue.filter(x=>x.first).slice(0,1),...queue.filter(x=>!x.first).slice(-30)];
    const current={day:today,id:randomId(),first:first&&!queue.some(e=>e.first),channel};
    queue.push(current);
    const save=()=>set(pendingKey,JSON.stringify(queue));
    const persisted=save();
    if(persisted){set(key,today);set(sourceKey,channel)}
    const active=new Set();
    let timer,step=0;
    function retry(){
      if(timer||!queue.length||optOut()||day()!==today)return;
      timer=setTimeout(()=>{timer=null;flush()},[2000,8000,30000,120000,600000][Math.min(step++,4)]);
    }
    async function send(e){
      if(active.has(e.id)||optOut()||e.day!==day())return;
      active.add(e.id);
      try{
        await commit(e);
        queue=queue.filter(item=>item.id!==e.id);
        // Another document in the tab may have enqueued newer requests meanwhile.
        if(persisted&&day()===today)set(pendingKey,JSON.stringify(readPending().filter(x=>x.id!==e.id)));
        if(!persisted&&e.first&&day()===today){set(key,today);set(sourceKey,channel)}
      }catch(err){
        console.debug("S2H anonymous count pending",err.name);
        retry();
      }finally{active.delete(e.id)}
    }
    function flush(){
      if(optOut()||day()!==today)return;
      for(const e of queue.slice(0,4))void send(e);
      if(queue.length>4)retry();
    }
    // Count before layout, catalog, motion or authentication work completes.
    void send(current);
    if(queue.length>1)flush();
    window.addEventListener("online",flush);
    window.addEventListener("pageshow",e=>{
      if(!e.persisted||day()!==today||!storage)return;
      // Restoring from the back-forward cache must not resurrect a previous page's pending queue.
      if(persisted)queue=readPending();flush();
    });
  }
  if(document.prerendering)document.addEventListener("prerenderingchange",start,{once:true});
  else start();
})();
