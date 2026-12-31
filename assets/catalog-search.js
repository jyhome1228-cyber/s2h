// Shared vocabulary for the main catalog and sourcing lists. This module never adds product records.
(()=>{
 const context={
  '식품':'먹거리 식품공구',
  '생활·리빙':'생활용품 리빙용품 살림 살림용품 생활잡화',
  '뷰티':'홈케어 뷰티공구',
  '반려동물':'반려견 강아지 펫용품',
  '패션':'패션잡화'
 };
 const topics=[
  ['098 026 099','밀키트 간편식 집밥 저녁메뉴 한끼식품 해산물'],
  ['095 059 097 033 055','집밥 반찬 한끼식품'],
  ['013 044 063','홈카페 디저트 간식'],
  ['058 046 074','간식 안주'],
  ['081 027 054 085 087 088 090','홈카페 음료'],
  ['032','주방용품 주방매트 부엌'],
  ['043 051','욕실용품 욕실 여행용'],
  ['038 042 052','침구 침실'],
  ['025 001','뷰티기기 미용기기 뷰티디바이스']
 ].map(([ids,words])=>[new Set(ids.split(' ')),words]);
 const simplify=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\s·_-]/g,'');
 const ignored=new Set(['추천','공구','공동구매','상품','제품','인스타','인스타그램','소싱','구성','알려줘','찾기','셀러','모집','벤더','벤더사','업체','초보','처음','소량','대행']);
 window.S2HMatchCatalog=(p,query,lead)=>{
  if(!query.trim())return true;
  const num=String(p.id).replace(/^s2h-/,'').padStart(3,'0');
  const hints=(lead||p.words)&&!p.ignoreTopics?topics.filter(([set])=>set.has(num)).map(([,v])=>v):[];
  const fields=[p.name,p.brand,p.category,p.words,p.hook,lead?.hook,lead?.aliases,lead?.question,...(lead?.search||[]),context[p.category],...hints].filter(Boolean).map(simplify);
  const terms=query.normalize('NFKC').toLowerCase().trim().split(/[\s,·]+/).map(simplify).filter(t=>t&&!ignored.has(t));
  if(!terms.length)return /공구|공동구매|소싱|상품|추천|제품|찾기/.test(query);
  return terms.every(t=>fields.some(f=>f.includes(t)||(t.length>2&&t.endsWith('용')&&f.includes(t.slice(0,-1)))));
 };
})();
