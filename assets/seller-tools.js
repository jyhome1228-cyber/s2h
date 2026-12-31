(()=>{
 "use strict";
 const $=id=>document.getElementById(id);
 if($("compose")){
   const groups=Array.from(document.querySelectorAll("#ideas tbody tr"),r=>[r.cells[0].innerText.trim(),r.cells[2].innerText.trim()]);
   for(const [i,[name]] of groups.entries())$("category").add(new Option(name,String(i)));
   const value=(id,placeholder)=>$(id).value.trim()||placeholder;
   const output=$("preview"),status=$("compose").querySelector("[role=status]");
   function render(){
     const [name,questions]=groups[$("category").selectedIndex];
     const d=$("compose").dataset;
     const ask=d.exampleItem===$("item").value&&d.exampleCategory===$("category").value?d.exampleAsk:questions;
     output.textContent=`안녕하세요. 인스타그램에서 ${value("audience","[주제]")} 콘텐츠를 만드는 셀러입니다. 희망 일정은 ${value("when","[오픈 시기]")}입니다.\n\n${name} 공동구매를 준비하고 있습니다. ${value("item","[관심 상품이나 구성]")} 관련 상품을 제안받을 수 있을까요?\n\n샘플 일정, 세트별 공급가와 배송비, 최소 수량, 반품 접수 방법과 정산일이 궁금합니다. ${ask}에 대해서도 알려주시면 감사하겠습니다.`;
     status.textContent="";
   }
   $("compose").hidden=false;
   $("compose").addEventListener("input",render);$("category").addEventListener("change",render);
   render();
   $("copy").addEventListener("click",async()=>{
      try{await navigator.clipboard.writeText(output.textContent);status.textContent="문의 문구를 복사했습니다."}
      catch{const range=document.createRange();range.selectNodeContents(output);window.getSelection().removeAllRanges();window.getSelection().addRange(range);status.textContent="선택한 문구를 복사해 주세요."}
   });
 }
 if($("quotes")){
   const fmt=x=>Math.round(x).toLocaleString("ko-KR")+"원";
   const result=$("verdict"),panels=Array.from($("quotes").children);
   const compute=()=>{
     const [a,b]=panels.map(p=>{
       const fields=Array.from(p.querySelectorAll("input")),output=p.querySelector("output");
       if(fields.some(f=>!f.validity.valid)){output.textContent="—";return null}
       const [qty,price,delivery]=fields.map(f=>f.valueAsNumber);
       const total=price+delivery,unit=total/qty;
       output.textContent=`합계 ${fmt(total)} · 개당 ${fmt(unit)}`;
       return {total,qty,unit};
     });
     if(!a||!b){result.textContent="수량은 1~100만 개, 금액은 0~100억 원 사이의 정수로 입력해 주세요.";return}
     const delta=Math.abs(a.unit-b.unit);
     result.textContent=delta===0?"두 견적의 개당 단가가 같습니다.":
       `견적 ${a.unit<b.unit?"A":"B"}의 개당 단가가 ${delta<1?"1원 미만":"약 "+fmt(delta)} 더 낮습니다.`;
     if(a.qty!==b.qty)result.textContent+=" 전체 수량이 달라 개당 단가로만 비교했습니다.";
     else if(delta)result.textContent+=` 총액 차이는 ${fmt(Math.abs(a.total-b.total))}입니다.`;
   };
   $("quotes").hidden=$("reset").hidden=result.hidden=false;
   $("quotes").addEventListener("input",compute);
   $("reset").addEventListener("click",()=>{for(const f of $("quotes").querySelectorAll("input"))f.value=f.defaultValue;compute()});
   compute();
 }
})();

// Only share the public, canonical URL. Never include form values or inbound tracking parameters.
(()=>{
 const button=document.getElementById("share"),note=document.getElementById("share-note");
 const url=document.querySelector('link[rel="canonical"]').href;
 button.hidden=false;
 button.addEventListener("click",async()=>{
   note.textContent="";
   if(navigator.share){
    try{await navigator.share({title:document.title,url});return}
    catch(err){if(err.name==="AbortError")return}
   }
   try{await navigator.clipboard.writeText(url);note.textContent="글 주소를 복사했습니다."}
   catch{note.textContent=url;const r=document.createRange();r.selectNodeContents(note);window.getSelection().removeAllRanges();window.getSelection().addRange(r)}
 });
})();
