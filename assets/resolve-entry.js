// Only load on previous entry pages and the 404 page. Destinations come from this build.
(()=>{
 if(window.S2HRedirecting || !["s2hcorp.com","www.s2hcorp.com"].includes(location.hostname))return;
 const entries=/* public-routes */{"products":["s2h-013","s2h-027","s2h-081","s2h-058","s2h-046","s2h-074","s2h-030","s2h-031","s2h-034","s2h-082","s2h-089","s2h-093","s2h-092","s2h-001","s2h-002","s2h-003","s2h-004","s2h-005","s2h-006","s2h-007","s2h-022","s2h-024","s2h-025","s2h-026","s2h-028","s2h-029","s2h-032","s2h-033","s2h-035","s2h-036","s2h-038","s2h-042","s2h-043","s2h-044","s2h-045","s2h-050","s2h-051","s2h-052","s2h-053","s2h-054","s2h-055","s2h-059","s2h-060","s2h-061","s2h-062","s2h-063","s2h-064","s2h-075","s2h-076","s2h-077","s2h-078","s2h-080","s2h-085","s2h-087","s2h-088","s2h-090","s2h-091","s2h-094","s2h-095","s2h-097","s2h-098","s2h-099"],"brands":{"김미떡":"showroom-%EA%B9%80%EB%AF%B8%EB%96%A1.html","더하이라인":"showroom-%EB%8D%94%ED%95%98%EC%9D%B4%EB%9D%BC%EC%9D%B8.html","리투":"showroom-%EB%A6%AC%ED%88%AC.html","맥스메이드":"showroom-%EB%A7%A5%EC%8A%A4%EB%A9%94%EC%9D%B4%EB%93%9C.html","몽벨레":"showroom-%EB%AA%BD%EB%B2%A8%EB%A0%88.html","미니멀룸":"showroom-%EB%AF%B8%EB%8B%88%EB%A9%80%EB%A3%B8.html","비타민하우스":"showroom-%EB%B9%84%ED%83%80%EB%AF%BC%ED%95%98%EC%9A%B0%EC%8A%A4.html","사노셀":"showroom-%EC%82%AC%EB%85%B8%EC%85%80.html","쎄담":"showroom-%EC%8E%84%EB%8B%B4.html","이투비":"showroom-%EC%9D%B4%ED%88%AC%EB%B9%84.html","잇데이":"showroom-%EC%9E%87%EB%8D%B0%EC%9D%B4.html","피타니":"showroom-%ED%94%BC%ED%83%80%EB%8B%88.html","홍익":"showroom-%ED%99%8D%EC%9D%B5.html","NGT":"showroom-NGT.html"}}/* end-routes */;
 const legacy=/* old-ids */{"222": "077", "221": "089", "220": "061", "219": "097", "218": "078", "217": "076", "215": "093", "214": "095", "212": "092", "211": "064", "210": "032", "209": "074", "208": "063", "207": "062", "205": "099", "204": "045", "203": "025", "199": "035", "198": "098", "197": "028", "196": "080", "194": "085", "193": "075", "191": "027", "190": "081", "189": "031", "188": "030", "187": "050", "185": "034", "178": "082", "177": "060", "165": "006", "164": "004", "163": "005", "162": "003", "161": "002", "150": "059", "149": "087", "148": "088", "147": "090", "146": "091", "145": "094", "144": "058", "142": "046", "141": "054", "140": "053", "138": "044", "137": "038", "136": "043", "135": "051", "133": "013", "132": "024", "124": "036", "114": "007", "99": "029", "71": "042", "64": "055", "63": "026", "61": "052", "57": "022", "42": "033", "120": "001"}/* end-ids */;
 const params=new URLSearchParams(location.search),path=location.pathname;
 const value=k=>params.get(k)||"";
 let dest="";
 const product=(n)=>{
   if(!/^(?:s2h-)?\d{1,6}$/.test(n))return;
   const key='s2h-'+n.replace(/^s2h-/,'').padStart(3,'0');
   if(entries.products.includes(key))dest='product-'+key+'.html';
 };
 if(path==='/product-detail.html'){
   if(!value('id'))dest='product.html';else product(value('id'));
 }else if(path==='/brand-showroom.html'){
   const name=value('brand');
   if(!name)dest='brand.html';else if(Object.hasOwn(entries.brands,name))dest=entries.brands[name];
 }else if(path==='/bbs/content.php'&&value('co_id')==='company')dest='company.html';
 else if(path==='/bbs/board.php'&&value('bo_table')==='product'){
   if(!value('wr_id'))dest='product.html';
   else if(Object.hasOwn(legacy,value('wr_id')))product(legacy[value('wr_id')]);
 }else if(['/bbs/board.php','/bbs/write.php'].includes(path)&&value('bo_table')==='contact'&&!params.has('wr_id')&&!params.has('w'))dest='contact.html';
 else if(path==='/index.php')dest='';
 else return;
 if(!dest && path!=='/index.php')return;
 const target=new URL(dest,'https://s2hcorp.com/');
 for(const [k,v] of params)if(/^utm_(source|medium|campaign|content|term)$/.test(k))target.searchParams.append(k,v);
 if(params.get('s2h_preview')==='1')target.searchParams.set('s2h_preview','1');
 target.hash=location.hash;
 // If this entry has already been upgraded from HTTP, carry only a supported category.
 if(!navigator.globalPrivacyControl&&navigator.doNotTrack!=="1"&&window.doNotTrack!=="1"&&!params.has('utm_source')&&!params.has('s2h_preview')){
   const sources={
    gemini:["gemini.google.com"],google:["google.com","google.co.kr"],naver:["naver.com","naver.me"],
    daum:["daum.net"],bing:["bing.com"],chatgpt:["chatgpt.com","openai.com"],
    perplexity:["perplexity.ai"],claude:["claude.ai"],instagram:["instagram.com"],
    youtube:["youtube.com","youtu.be"],facebook:["facebook.com"]
  };
   try{
     const ref=new URL(document.referrer);
     const upgraded=ref.protocol==='http:'&&['s2hcorp.com','www.s2hcorp.com'].includes(ref.hostname);
     const relay=params.get('s2h_via');
     const match=Object.entries(sources).find(([,domains])=>domains.some(d=>ref.hostname===d||ref.hostname.endsWith('.'+d)));
     if(match)target.searchParams.set('s2h_via',match[0]);
     else if(upgraded&&relay&&Object.hasOwn(sources,relay))target.searchParams.set('s2h_via',relay);
   }catch{}
 }
 window.S2HRedirecting=true;
 location.replace(target.href);
})();

