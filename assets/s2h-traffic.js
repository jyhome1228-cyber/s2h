/* Anonymous traffic counts: one visit per tab per Korean calendar day; pageviews per load. */
(async()=>{
 if(location.pathname.split('/').includes('admin')||navigator.webdriver||navigator.globalPrivacyControl||navigator.doNotTrack==="1")return;
 try{
 const day=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 let fresh=false;try{fresh=sessionStorage.getItem("s2h-visit-day")!==day}catch{}
 const root=new URL(".",document.currentScript?.src||new URL("assets/s2h-traffic.js",location.href));
 if(!window.S2HFirebaseReady){
 if(!window.S2HFirebaseConfig)await new Promise((ok,no)=>{const el=document.createElement("script");el.src=new URL("firebase-settings.js",root);el.onload=ok;el.onerror=no;document.head.append(el)});
 }
 const fb=window.S2HFirebaseReady?await window.S2HFirebaseReady:await (async()=>{const [a,s]=await Promise.all(["app","firestore"].map(n=>import("https://www.gstatic.com/firebasejs/13.5.0/firebase-"+n+".js")));return {store:s,db:s.getFirestore(a.getApps().length?a.getApp():a.initializeApp(window.S2HFirebaseConfig))}})();
 const {store:s,db}=fb;const channel=window.S2HEntrySource?.()||"unknown";
 const batch=s.writeBatch(db);const col=s.collection(db,"visitEvents");
 batch.set(s.doc(col),{kind:"pageview",createdAt:s.serverTimestamp()});
 if(fresh)batch.set(s.doc(col),{kind:"visit",createdAt:s.serverTimestamp()});
 await batch.commit();if(fresh){try{await s.addDoc(s.collection(db,"acquisitionEvents"),{channel,createdAt:s.serverTimestamp()})}catch(e){console.debug("Acquisition metrics unavailable",e.code||"")}}
 if(fresh)try{sessionStorage.setItem("s2h-visit-day",day)}catch{}
 }catch(e){console.debug("S2H traffic unavailable",e.code||"");}
})();