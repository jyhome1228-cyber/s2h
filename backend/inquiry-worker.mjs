// Deploy as a Cloudflare Worker with D1 binding DB and secret ADMIN_TOKEN.
// Never place ADMIN_TOKEN in the public website or repository.
const schemas={
 seller:{required:["sellerName","instagram","phone","email","message","consent"],optional:["categories"]},
 brand:{required:["brandName","manager","phone","email","productName","message","consent"],optional:["productUrl"]},
 product_request:{required:["seller","instagram","productId","productName","message","consent"],optional:["category"]},
 contact:{required:["name","email","type","message","consent"],optional:["company","phone"]}
};
const defaultOrigins=["https://s2hcorp.com","https://www.s2hcorp.com","https://jyhome1228-cyber.github.io"];
function equal(a,b){const x=new TextEncoder().encode(a),y=new TextEncoder().encode(b);let diff=x.length^y.length;for(let i=0;i<Math.max(x.length,y.length);i++)diff|=(x[i]||0)^(y[i]||0);return diff===0}
export default {async fetch(req,env){
 const origin=req.headers.get("Origin"),allowed=(env.ALLOWED_ORIGINS||defaultOrigins.join(",")).split(",").map(s=>s.trim()),cors=origin&&allowed.includes(origin)?{"Access-Control-Allow-Origin":origin,"Vary":"Origin"}:{};
 const headers={...cors,"Cache-Control":"no-store","Content-Type":"application/json; charset=utf-8","X-Content-Type-Options":"nosniff"};
 const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(origin&&!allowed.includes(origin))return json({ok:false},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{...headers,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Max-Age":"600"}});
 const url=new URL(req.url);
 try{
 if(url.pathname==="/inquiries"&&req.method==="POST"){
  if(!origin||!req.headers.get("Content-Type")?.startsWith("application/json"))return json({ok:false},415);
  const reader=req.body?.getReader();if(!reader)return json({ok:false},400);let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16000){await reader.cancel();return json({ok:false},413)}chunks.push(value)}
  let payload;try{payload=JSON.parse(await new Blob(chunks).text())}catch{return json({ok:false},400)}
  const kind=payload?.kind,schema=Object.hasOwn(schemas,kind)?schemas[kind]:null,f=payload?.fields;if(!schema||!f||typeof f!=="object"||Array.isArray(f))return json({ok:false},400);
  const fields={};for(const key of [...schema.required,...schema.optional]){let v=f[key];if(key==="productId"&&Number.isSafeInteger(v))v=String(v);if(v==null)continue;if(typeof v!=="string")return json({ok:false},400);v=v.trim();if(v.length>(key==="message"?3000:500))return json({ok:false},400);fields[key]=v}
  if(schema.required.some(k=>!fields[k])||fields.consent!=="confirmed"||(fields.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)))return json({ok:false,error:"invalid_fields"},400);
  if(kind==="contact"&&!["브랜드 제휴","셀러 협업","상품 문의","기타 문의"].includes(fields.type))return json({ok:false},400);
  if(kind==="product_request"&&!/^\d+$/.test(fields.productId))return json({ok:false},400);
  // Production requires a bound Cloudflare rate limiter; fail closed if absent.
  if(!env.INQUIRY_LIMITER)return json({ok:false,error:"rate_limit_not_configured"},503);
  const ip=req.headers.get("CF-Connecting-IP")||"unknown";const limit=await env.INQUIRY_LIMITER.limit({key:ip});if(!limit.success)return json({ok:false},429);
  const id=crypto.randomUUID(),createdAt=new Date().toISOString();
  await env.DB.prepare("INSERT INTO inquiries (id,kind,fields,created_at,status) VALUES (?,?,?,?,?)").bind(id,kind,JSON.stringify(fields),createdAt,"접수").run();
  return json({ok:true,id},201);
 }
 if(url.pathname==="/admin/inquiries"&&req.method==="GET"){
  const auth=req.headers.get("Authorization")||"";if(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32||!equal(auth,"Bearer "+env.ADMIN_TOKEN))return json({ok:false},401);
  const kind=url.searchParams.get("kind");if(!Object.hasOwn(schemas,kind))return json({ok:false},400);
  const [records,count]=await Promise.all([env.DB.prepare("SELECT id,fields,created_at,status FROM inquiries WHERE kind=? ORDER BY created_at DESC LIMIT 200").bind(kind).all(),env.DB.prepare("SELECT COUNT(*) AS total FROM inquiries WHERE kind=?").bind(kind).first()]);
  return json({items:records.results.map(r=>({id:r.id,fields:JSON.parse(r.fields),createdAt:r.created_at,status:r.status})),total:count.total});
 }
 return json({ok:false},404);
 }catch{return json({ok:false,error:"server_error"},500)}
}};
