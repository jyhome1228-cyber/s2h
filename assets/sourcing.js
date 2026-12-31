(()=>{
"use strict";
const $=id=>document.getElementById(id),catalog=$('source-nav'),params=new URLSearchParams(location.search);
const isForm=!catalog&&$('contactForm')&&params.get('type')==='product'&&params.has('items');
if(!catalog&&!isForm)return;
const key='s2h-shortlist-1';
const read=()=>{try{return sessionStorage.getItem(key)||''}catch{return ''}};
const write=v=>{try{sessionStorage.setItem(key,v)}catch{}};
let saved=read();
const linkSelection=()=>new URLSearchParams(location.hash.slice(1)).get('pick');
const fetchJson=async()=>{
 const r=await fetch('data/sourcing.json?v=2',{cache:'no-cache'});
 if(!r.ok)throw Error('catalog unavailable');
 return r.json();
};
async function load(){
 if(isForm&&!window.S2HCatalogLayout)await new Promise((ok,no)=>{
 const el=document.createElement('script');el.src='assets/catalog-layout.js?v=20261230-public';el.onload=ok;el.onerror=no;document.head.append(el);
 });
 const [live,products]=await Promise.race([Promise.all([window.S2HCatalogLayout,fetchJson()]),new Promise((_,no)=>setTimeout(()=>no(Error('catalog timeout')),12500))]);
 if(!live||!Array.isArray(live.hidden))throw Error('publication status missing');
 const rows=new Map();
 for(const p of products){
  const id=p.id,e=live.productEdits?.[id];
  if(live.hidden.includes(id)||live.trashedProducts?.[id]||live.purgedProducts?.[id]||e?.category&&e.category!==p.category)continue;
  if(e?.name&&e.name!==p.name){p.name=e.name;p.hook=p.category;p.words=''}
  if(e?.thumbnail)p.thumbnail=e.thumbnail;
  if(typeof e?.summary==='string'||typeof e?.description==='string'){p.words='';p.hook=p.category;p.ignoreTopics=true}
  rows.set(id,p);
 }
 const parse=value=>Array.from(new Set((value||'').slice(0,100).split(',').filter(n=>/^\d{3,9}$/.test(n)).map(n=>'s2h-'+n).filter(id=>rows.has(id)))).slice(0,3);
 if(isForm){
  const input=$('message'),selected=parse(params.get('items'));
  if(!selected.length||input.value.trim()||!$('contactForm').querySelector('input[name=type][value="상품 문의"]:checked'))return;
  input.value=['안녕하세요. 아래 상품으로 공동구매를 진행하고 싶습니다.','',...selected.map(id=>'· '+rows.get(id).name),'','각 상품의 샘플 제공 여부, 최소 수량, 공급가와 배송비, 가능한 출고 일정을 알려 주세요.','','판매 채널 주소','주요 고객층','희망 일정'].join('\n');
  input.dispatchEvent(new Event('input',{bubbles:true}));return;
 }
 const example=$('compare-products');
 if(example&&example.dataset.examples.split(',').some(id=>!rows.has(id)||rows.get(id).ignoreTopics||!rows.get(id).words))example.remove();
 const list=document.querySelector('.choices'),cards=Array.from(list.children),tray=$('tray'),picks=$('picks'),state=$('pick-state');
 let selected=parse(linkSelection()??saved),link='';
 const buttons=new Map();
 for(const card of cards){
  const id=card.dataset.choice,p=rows.get(id);
  if(!p){card.remove();continue}
  const img=card.querySelector('img');
  if(img&&/^https:\/\//.test(p.thumbnail)&&img.src!==p.thumbnail)img.src=p.thumbnail;
  card.querySelector('h2').textContent=p.name;card.querySelector('p').textContent=p.hook;
  const button=card.querySelector('button');buttons.set(id,button);
  button.addEventListener('click',()=>toggle(id));
 }
 function toggle(id){
  if(selected.includes(id))selected=selected.filter(v=>v!==id);
  else if(selected.length<3)selected.push(id);
  else {state.textContent='최대 3개까지 담을 수 있습니다. 담은 상품을 먼저 빼 주세요.';return}
  render();
 }
 function render(){
  const ids=selected.map(id=>id.slice(4)).join(',');
  write(ids);saved=ids;
  link='https://s2hcorp.com/sourcing.html#pick='+ids;
  if(linkSelection()!==null&&linkSelection()!==ids)history.replaceState(null,'',location.pathname+location.search+(ids?'#pick='+ids:''));
  for(const a of catalog.querySelectorAll('a'))a.hash=ids?'pick='+ids:'';
  state.textContent='';$('manual-link').hidden=true;
  tray.hidden=!selected.length;picks.replaceChildren();
  $('ask').href='contact.html?type=product&items='+ids+'#contactForm';
  for(const [id,b] of buttons){
   const on=selected.includes(id);
   b.setAttribute('aria-pressed',String(on));b.textContent=on?'담은 상품 빼기':'담기';
   b.setAttribute('aria-label',rows.get(id).name+(on?' 빼기':' 담기'));
  }
  for(const id of selected){
   const name=rows.get(id).name,tag=document.createElement('div'),remove=document.createElement('button'),a=document.createElement('a');
   a.textContent=name;a.href='product-'+id+'.html';
   remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',name+' 선택 해제');
   remove.addEventListener('click',()=>{toggle(id);(picks.querySelector('button')||buttons.get(id)||$('source-filter')).focus({preventScroll:true})});
   tag.append(a,remove);picks.append(tag);
  }
  space();
 }
 function space(){document.body.style.setProperty('--tray-height',tray.hidden?'0px':(tray.offsetHeight+12)+'px')}
 if(window.ResizeObserver)new ResizeObserver(space).observe(tray);
 $('copy-picks').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(link);state.textContent='선택한 상품의 공유 주소를 복사했습니다.'}
  catch{const box=$('manual-link');box.hidden=false;box.value=link;box.select();state.textContent='선택된 주소를 복사해 주세요.'}
 });
 window.addEventListener('hashchange',()=>{if(linkSelection()!==null){selected=parse(linkSelection());render()}});
 window.addEventListener('pageshow',e=>{if(e.persisted&&read()!==saved){selected=parse(read());render()}});
 function filter(){
  const query=$('source-filter').value;
  let n=0;
  for(const card of list.children){
   card.hidden=!window.S2HMatchCatalog(rows.get(card.dataset.choice),query);if(!card.hidden)n++;
  }
  $('source-count').textContent=n?n+'개 상품':'검색 결과가 없습니다. 다른 단어로 찾아보세요.';
 }
 $('source-filter').addEventListener('input',filter);
 $('loading').hidden=true;document.querySelector('.chooser').hidden=false;filter();render();
 document.documentElement.classList.add('verified');
}
load().catch(()=>{
 if(catalog){
  $('loading').textContent='공개 상품을 확인하지 못했습니다. ';
  const retry=document.createElement('button');retry.type='button';retry.textContent='다시 시도';retry.onclick=()=>location.reload();
  $('loading').append(retry);
 } else if(!$('message').value)$('message').placeholder='선택 상품을 불러오지 못했습니다. 상품명과 문의 내용을 입력해 주세요.';
});
})();
