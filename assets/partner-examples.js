(()=>{
 "use strict";
 const section=document.getElementById('product-examples');
 if(!section)return;
 const get=id=>document.getElementById(id);
 const form=get("compose");
 const refresh=async()=>{
  const live=await window.S2HCatalogLayout;
  if(!live){section.hidden=true;return}
  const blocked=new Set([...live.hidden,...Object.keys(live.trashedProducts||{}),...Object.keys(live.purgedProducts||{})]);
  for(const card of section.querySelectorAll('[data-pair]')){
   const products=[...card.querySelectorAll('[data-pid]')];
   const outdated=products.some(a=>{
    const id=a.dataset.pid,edit=live.productEdits?.[id];
    return blocked.has(id)||(edit?.name&&edit.name!==a.textContent)||!!edit?.category||typeof edit?.description==="string"||typeof edit?.summary==="string";
   });
   if(outdated){card.remove();continue}
   const btn=card.querySelector('[data-fill]');
   if(!form||!btn||form.hidden)continue;
   btn.hidden=false;
   btn.addEventListener('click',()=>{
     get('category').value=btn.dataset.fill;
     get('item').value=products.map(a=>a.textContent).join(' · ');
     if(!get('audience').value.trim()||get('audience').value===form.dataset.autoTopic){
       get('audience').value=btn.dataset.topic;form.dataset.autoTopic=btn.dataset.topic;
     }
     form.dataset.exampleItem=get('item').value;
     form.dataset.exampleCategory=btn.dataset.fill;
     form.dataset.exampleAsk=btn.dataset.ask;
     get('category').dispatchEvent(new Event("change",{bubbles:true}));
     get('brief').scrollIntoView({block:'start'});
     get('when').focus({preventScroll:true});
   });
  }
  section.hidden=!section.querySelector('[data-pair]');
  section.classList.add('is-verified');
 };
 refresh().catch(()=>{section.hidden=true});
})();
