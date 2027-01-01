// The example is independent of the product catalog and uses hypothetical supplier quotes.
export const choiceGuide = `<section class="kr-guide" id="choose-vendor">
<h2>언제 벤더사에 맡기고, 언제 제조사에 직접 문의할까요?</h2>
<div class="guide-choices">
<div><h3>첫 공구를 여는 셀러</h3><p>판매할 제품을 아직 고르지 않았다면 팔로워가 자주 묻는 질문과 희망 일정을 보내세요. S2H에 서로 다른 브랜드의 상품을 같은 조건으로 문의할 수 있습니다.</p><a href="instagram-sourcing.html#brief">상품 제안 요청서 작성</a></div>
<div><h3>제품을 정한 셀러</h3><p>특정 제품을 내 채널 전용 세트로 구성하고 싶다면 제조사에 최소 생산량과 납기를 먼저 물어보세요. 주문 취합과 출고까지 맡길 때는 업무별 비용을 따로 받으세요.</p><a href="#comparison">벤더사 비교표 보기</a></div>
<div><h3>셀러를 찾는 브랜드</h3><p>제품 사용 장면과 맞는 채널을 찾는다면 공급 가능한 수량과 샘플 발송일을 알려 주세요. S2H에서 셀러 매칭과 판매 구성에 관해 상담할 수 있습니다.</p><a href="brand-partnership.html">브랜드 입점 상담</a></div>
</div></section>`;
export const costTool = `<section class="kr-guide" id="shipping-cost">
<h2>공급가가 싼 벤더사가 실제로도 저렴할까요?</h2>
<p>20명에게 한 세트씩 보낸다고 가정해 볼게요. A는 세트당 9,000원에 배송비 3,500원, B는 9,500원에 배송비 2,500원입니다. 샘플 비용이 각각 1만 원으로 같다면 A는 총 26만 원, B는 25만 원입니다. 세트 가격이 높은 B가 1만 원 저렴합니다.</p>
<div class="kr-tool" id="vendor-cost" hidden>
<label class="total">예상 발송 건수<input type="number" min="1" max="100000" inputmode="numeric" required value="20"></label>
${['A','B'].map((name,i)=>`<fieldset><legend>견적 ${name}</legend><div class="fields">${['세트당 공급가','건당 배송비','샘플 총비용'].map((label,j)=>`<label>${label} (원)<input type="number" min="0" max="100000000" inputmode="numeric" required value="${[[9000,3500,10000],[9500,2500,10000]][i][j]}"></label>`).join('')}</div></fieldset>`).join('')}
<output aria-live="polite"></output><button type="button">예시로 초기화</button>
</div>
<p class="fineprint">예시 금액은 가상 견적입니다. 발송 한 건에 한 세트를 기준으로 공급가와 배송비를 더해 발송 건수를 곱하고, 샘플 비용은 한 번만 더합니다. 반품비와 판매 수수료는 별도로 확인하세요.</p>
</section>`;
