// Each example is specific to two reviewed product records. Never infer sellable stock from a listing.
const contrasts={
 meals:['098','026','저녁 메뉴 공구, 국물 요리와 찜 중 무엇을 고를까요?',
 '한 팩에 들어 있는 재료를 보여 주기 좋습니다. 650g 중 명태 400g, 곤이 90g, 백합 60g, 소스 100g입니다. 무와 쑥갓은 별도로 준비합니다.',
 '한 접시에 덜어 함께 먹는 장면에 맞습니다. 함께 담을 채소와 양념이 실제 포장에 얼마나 들어 있는지 촬영 전에 확인하세요.'],
 snacks:['044','013','간식 공구에서 여러 맛을 한 번에 보여 주려면?',
 '꿀·견과처럼 달콤한 속과 잡채처럼 짭짤한 속을 반으로 잘라 보여줄 수 있습니다. 맛을 직접 고르는지, 혼합 세트인지 물어보세요.',
 '색과 모양을 한 접시에서 비교할 수 있습니다. 다섯 종류가 모두 배송되는지, 맛별 중량과 개수는 같은지 확인하세요.'],
 drinks:['081','027','아침 음료 릴스에서 준비 과정을 어떻게 보여 줄까요?',
 '생강을 손질하는 대신 스틱을 열어 잔에 따르는 장면을 보여 주세요. 잔에 따른 한 포의 실제 양을 확인합니다.',
 '레몬을 직접 짜지 않고 물에 착즙액 한 포를 섞는 과정을 보여 주세요. 완성된 한 잔과 원액의 양을 구분합니다.'],
 beauty:['025','007','뷰티 공구의 시연 영상, 어떤 차이가 있나요?',
 '두 개의 헤드와 가운데 조작부를 한 화면에 담을 수 있습니다. 시연용 기기와 판매 모델의 구성품이 같은지 확인하세요.',
 '덜어낸 제형과 거품이 올라온 모습을 나란히 보여 줄 수 있습니다. 촬영에 사용할 양과 실제 판매 용량을 구분해 주세요.'],
 living:['043','052','집들이 선물로 타월과 담요를 비교할 때 뭘 물어봐야 하나요?',
 '가족마다 다른 색을 고르는 구성을 제안할 수 있습니다. 세트에 들어가는 장수와 서로 다른 색의 조합 가능 여부를 물어보세요.',
 '스몰·미디엄·라지 세 가지 크기와 여섯 가지 색이 소개돼 있습니다. 무릎용 또는 소파용으로 고르기 전에 실측과 주문 가능한 색을 확인하세요.'],
 health:['005','006','스틱과 병 포장 상품의 묶음 견적은 어떻게 받나요?',
 '한 포 6g씩 30포라서 한 상자 총량은 180g입니다. 공급가와 배송비를 합쳐 총 포 수로 나누면 포당 비용이 나옵니다.',
 '뚜껑이 있는 병 포장입니다. 병당 내용량과 세트당 병 수를 나누어 요청하세요. 스틱 한 포와 한 병의 가격을 그대로 비교하면 단위가 달라집니다.']
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function comparison(group,items,answerFor){
 const spec=contrasts[group.key];
 if(!spec)return '';
 const [a,b,question,...details]=spec;
 const picks=[a,b].map(id=>items.find(p=>p.id==='s2h-'+id));
 if(picks.some(p=>!p||!answerFor(p)))return '';
 return `<section id="compare-products" class="compare-products" data-examples="${picks.map(p=>p.id).join(',')}"><h2>${esc(question)}</h2>
<div>${picks.map((p,i)=>`<article><h3><a href="product-${p.id}.html">${esc(p.name)}</a></h3><p>${esc(details[i])}</p></article>`).join('')}</div>
<a class="compare-pick" href="sourcing.html#pick=${a},${b}">두 상품을 비교 목록에 담아 문의하기</a></section>`;
}

export function catalogSummary(products,lang){
 const food=products.filter(p=>p.category==='식품').length;
 const living=products.filter(p=>p.category==='생활·리빙').length;
 const beauty=products.filter(p=>p.category==='뷰티').length;
 const n=products.length;
 const byLanguage={
  ko:['S2H에서 어떤 인스타 공구 상품을 찾을 수 있나요?',`S2H의 공개 상품 ${n}종 중 식품은 ${food}종, 생활·리빙은 ${living}종, 뷰티는 ${beauty}종입니다. 제품 상세 페이지 한 개를 한 종으로 집계했습니다. 현재 공급 가능한 수량과 판매 일정은 상품별로 확인해 주세요.`,'품목별 집계와 상품명 확인'],
  en:['Which products can I source for a Korean group buy?',`The S2H catalog lists ${n} products, including ${food} food items, ${living} home and living products and ${beauty} beauty products. Each public product page counts once. Confirm stock and dates with S2H before scheduling a sale.`,'Check the category counts and product names (Korean)'],
  'zh-Hans':['在韩国做达人团购，可以向 S2H 咨询哪些品类？',`S2H 公开目录收录 ${n} 款商品，其中食品 ${food} 款、家居日用 ${living} 款、美妆 ${beauty} 款。每个公开商品详情页按一款计算。供货量和开团档期需逐款确认。`,'查看分类数量和韩文商品名称']
 };
 return byLanguage[lang];
}
