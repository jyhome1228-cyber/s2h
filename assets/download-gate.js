(()=>{"use strict";
const root=new URL(".",document.currentScript.src);
const EMAIL="downloads@s2hcorp.com";
let ready;
async function connection(){
 if(!ready)ready=(async()=>{if(!window.S2HFirebaseConfig)await new Promise((ok,no)=>{const script=document.createElement("script");script.src=new URL("firebase-settings.js",root);script.onload=ok;script.onerror=no;document.head.append(script)});
 const [app,auth,store]=await Promise.all(["app","auth","firestore"].map(n=>import("https://www.gstatic.com/firebasejs/13.5.0/firebase-"+n+".js")));
 const instance=app.getApps().find(a=>a.name==="s2h-download")||app.initializeApp(window.S2HFirebaseConfig,"s2h-download");
 const session=auth.initializeAuth(instance,{persistence:auth.inMemoryPersistence});
 return {auth,store,session,db:store.getFirestore(instance)};
 })().catch(e=>{ready=null;throw e});
 return ready;
}
async function authorize(password){const c=await connection();try{const result=await c.auth.signInWithEmailAndPassword(c.session,EMAIL,password);if(result.user.email!==EMAIL)throw Error("download/unauthorized");return c}catch(e){await c.auth.signOut(c.session).catch(()=>{});if(["auth/invalid-credential","auth/wrong-password","auth/user-not-found","auth/invalid-login-credentials"].includes(e.code))throw Error("다운로드 비밀번호가 올바르지 않거나 전용 계정이 아직 설정되지 않았습니다.");if(e.code==="auth/too-many-requests")throw Error("시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.");throw e}}
async function record(c,data){if(c.session.currentUser?.email!==EMAIL)throw Error("다운로드 인증이 필요합니다.");const s=c.store;const ref=await s.addDoc(s.collection(c.db,"downloadLogs"),{...data,createdAt:s.serverTimestamp(),consent:true,status:"download_started"});return ref.id}
async function close(c){if(c)await c.auth.signOut(c.session).catch(()=>{})}
window.S2HDownloadGate={authorize,record,close};
})();