/* S2H site motion and accessible mobile navigation */
(()=>{"use strict";
 const root=document.documentElement,top=document.querySelector(".top"),nav=top?.querySelector(".desktop-nav"),mobile=matchMedia("(max-width:760px)"),reduced=matchMedia("(prefers-reduced-motion:reduce)");
 if(top&&nav){
  nav.id="s2h-primary-nav";
  const toggle=document.createElement("button");toggle.type="button";toggle.className="s2h-mobile-toggle";toggle.setAttribute("aria-controls",nav.id);toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","메뉴 열기");
  const menuIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const closeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  function setMenu(open){open=mobile.matches&&open;top.classList.toggle("s2h-menu-open",open);toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"메뉴 닫기":"메뉴 열기");toggle.innerHTML=open?closeIcon:menuIcon;nav.inert=mobile.matches&&!open;}
  top.querySelector(".top-inner").insertBefore(toggle,nav);root.classList.add("s2h-nav-ready");setMenu(false);
  toggle.addEventListener("click",()=>setMenu(!top.classList.contains("s2h-menu-open")));
  nav.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false)});
  top.addEventListener("focusout",e=>{if(e.relatedTarget&&!top.contains(e.relatedTarget))setMenu(false)});
  window.addEventListener("pageshow",()=>setMenu(false));
  document.addEventListener("pointerdown",e=>{if(!top.contains(e.target))setMenu(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&top.classList.contains("s2h-menu-open")){setMenu(false);toggle.focus()}});
  mobile.addEventListener?.("change",()=>setMenu(false));
 }
 const entry=document.getElementById("entryScreen");
 if(entry){setTimeout(()=>{if(entry.isConnected&&!entry.classList.contains("is-hidden")){entry.classList.add("is-hidden");entry.setAttribute("aria-hidden","true");setTimeout(()=>entry.remove(),350)}},900)}
 // Public page entrance and viewport reveal. No navigation interception or hidden content.
 const main=document.querySelector("main");
 const running=new Set(),seenItems=new WeakSet();
 const ease="cubic-bezier(.22,.72,.24,1)";
 function reveal(el,delay=0,distance=12,duration=460){
  if(!el||seenItems.has(el)||reduced.matches||document.hidden||!el.animate)return;
  seenItems.add(el);
  if(el.contains(document.activeElement))return;
  const a=el.animate([{opacity:0,translate:"0 "+distance+"px"},{opacity:1,translate:"0 0px"}],{duration,delay,easing:ease,fill:"backwards"});
  running.add(a);a.finished.then(()=>running.delete(a),()=>running.delete(a));
 }
 if(main&&!reduced.matches){
  const selectors=[
   "h1","h2","h1 + p","h2 + p",".s08-intro>div:first-child>.s08-copy",".s08-intro>div:first-child>a",
   ".s08-intro-gallery>a",".s08-metrics>article",".s08-flow>div",".s08-ops>article",".s08-partner-grid>a",
   ".s05-card",".s05-services>div",".s2h-partner-list>a",".s05-company-grid>div",
   ".s09-value> *",".s09-steps> *",".s10-support> *",".s10-process li",
   ".business-card",".partner-feature",".partner-step",".service-card",".metric-card",".catalog-card",
   ".s2h-gallery-photo",".contact-info",".contact-form",".info-table"
  ].join(",");
  const candidates=[...main.querySelectorAll(selectors)];
  const selected=new Set(candidates);
  const items=candidates.filter(el=>{for(let p=el.parentElement;p&&p!==main;p=p.parentElement)if(selected.has(p))return false;return true});
  const delayFor=el=>{const siblings=[...el.parentElement.children].filter(x=>selected.has(x));return Math.min(Math.max(0,siblings.indexOf(el)),4)*(mobile.matches?35:65)};
  const observer="IntersectionObserver"in window?new IntersectionObserver(entries=>{
   for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);reveal(e.target,delayFor(e.target),12,460)}
  },{threshold:0,rootMargin:"0px 0px -24px 0px"}):null;
  const navEntry=performance.getEntriesByType?.("navigation")?.[0];
  const restored=navEntry?.type==="back_forward"||location.hash.length>1||scrollY>40;
  for(const el of items){
   const rect=el.getBoundingClientRect();
   if(rect.bottom<0)continue;
   if(rect.top<innerHeight){if(!restored)reveal(el,Math.min(180,delayFor(el)+35),8,380)}
   else observer?.observe(el);
  }
  if(!restored){const banner=main.querySelector(".s2h-banner-copy");if(banner){for(const [i,el] of [...banner.children].entries())reveal(el,i*65,8,420)}}
  const cancel=()=>{for(const a of running)a.cancel();running.clear()};
  reduced.addEventListener?.("change",()=>{if(reduced.matches){observer?.disconnect();cancel()}});
  document.addEventListener("focusin",e=>{for(const a of running)if(a.effect?.target?.contains(e.target))a.cancel()});
  window.addEventListener("pagehide",cancel);
  // Cross-document transition where supported; ordinary navigation remains the fallback.
  const style=document.createElement("style");style.textContent="@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}::view-transition-old(root){animation:150ms ease-out both s2hPageOut}::view-transition-new(root){animation:220ms ease-out both s2hPageIn}@keyframes s2hPageOut{to{opacity:0}}@keyframes s2hPageIn{from{opacity:.65}to{opacity:1}}}";document.head.append(style);
 }
 window.S2HMotion=Object.freeze({
  closeDialog(modal,finish){if(!modal||modal.hidden||modal.classList.contains("s2h-closing"))return;if(reduced.matches||document.hidden){finish();return}modal.classList.add("s2h-closing");const dialog=modal.querySelector('[role="dialog"]');let done=false;function complete(){if(done)return;done=true;modal.classList.remove("s2h-closing");finish()}if(dialog)dialog.addEventListener("animationend",complete,{once:true});setTimeout(complete,220);}
 });
 // Static partner-gallery images: accessible fallback without layout shifts.
 for(const img of document.querySelectorAll(".s2h-gallery-photo img")){
  const fallback=()=>{const photo=img.parentElement;if(!photo||photo.classList.contains("s2h-image-error"))return;photo.classList.add("s2h-image-error");img.hidden=true;const label=document.createElement("span");label.className="s2h-gallery-fallback";label.textContent="이미지 준비 중";photo.append(label);};
  img.addEventListener("error",fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback();
 }
 const title=document.getElementById("heroTitle");
 if(title&&"MutationObserver" in window){let animation;new MutationObserver(()=>{if(reduced.matches||document.hidden||!title.animate)return;animation?.cancel();animation=title.animate([{opacity:.35,transform:"translateY(6px)"},{opacity:1,transform:"translateY(0)"}],{duration:340,easing:"cubic-bezier(.22,.7,.2,1)"});}).observe(title,{childList:true,subtree:true});reduced.addEventListener?.("change",()=>{if(reduced.matches)animation?.cancel()})}
})();
;(()=>{if(location.pathname.split('/').includes('admin'))return;const root=new URL(".",document.currentScript.src);const el=document.createElement("script");el.src=new URL("entry-source.js?v=20261211",root);const traffic=()=>{const t=document.createElement("script");t.src=new URL("s2h-traffic.js?v=20261211-acq",root);document.head.append(t)};el.onload=traffic;el.onerror=traffic;document.head.append(el)})();