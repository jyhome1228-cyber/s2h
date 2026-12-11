/* Firebase web configuration is public; access is governed by deployed rules. */
window.S2H_API_CONFIG={enabled:true};
const root=new URL(".",document.currentScript.src);
const ready=(async()=>{
 await new Promise((resolve,reject)=>{if(window.S2HFirebaseConfig)return resolve();const s=document.createElement("script");s.src=new URL("firebase-settings.js",root);s.onload=resolve;s.onerror=reject;document.head.append(s)});
 const [app,store,auth]=await Promise.all(["app","firestore","auth"].map(n=>import("https://www.gstatic.com/firebasejs/13.5.0/firebase-"+n+".js")));
 const instance=app.getApps().length?app.getApp():app.initializeApp(window.S2HFirebaseConfig);
 return {store,auth,db:store.getFirestore(instance),session:auth.getAuth(instance)};
})();
ready.catch(()=>{});
window.S2HFirebaseReady=ready;
window.S2HInquiryAPI={
 isConfigured(){return true},
 async submit(kind,fields){
 const {store:s,db}=await ready;
 if(!["seller","brand","contact","product_request"].includes(kind))throw Error("Invalid kind");
 const entry=window.S2HEntrySource?.()||"unknown";const trackedFields={...fields};if(Object.keys(trackedFields).length<25)trackedFields.entryChannel=entry;const doc=await s.addDoc(s.collection(db,"inquiries"),{kind,fields:trackedFields,source:location.pathname,createdAt:s.serverTimestamp(),status:"접수"});
 return {configured:true,success:true,id:doc.id};
 },
 async login(email,password){
 const {auth,session}=await ready;
 await auth.setPersistence(session,auth.browserLocalPersistence);
 const result=await auth.signInWithEmailAndPassword(session,email,password);
 const token=await result.user.getIdTokenResult(true);
 if(result.user.uid!=="qoWdVXCLecTyT6oHJcXJ7pVpiGb2"){await auth.signOut(session);throw Error("관리자 권한이 없습니다.");}
 return token.token;
 },
 async restore(){const {auth,session}=await ready;await session.authStateReady();const user=session.currentUser;if(!user)return null;if(user.uid!=="qoWdVXCLecTyT6oHJcXJ7pVpiGb2"){await auth.signOut(session);return null;}return user.getIdToken();},
 async logout(){const {auth,session}=await ready;await auth.signOut(session)},
 async adminList(kind){
 const {store:s,db,session}=await ready;
 if(session.currentUser?.uid!=="qoWdVXCLecTyT6oHJcXJ7pVpiGb2")throw Error("관리자 인증 필요");
 const snapshot=await s.getDocs(s.query(s.collection(db,"inquiries"),s.where("kind","==",kind)));
 const items=snapshot.docs.map(d=>{const v=d.data();return {...v,id:d.id,createdAt:v.createdAt?.toDate?.().toISOString()||null}});
 return {configured:true,items,total:items.length};
 }
};