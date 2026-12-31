(()=>{
 'use strict';
 const form=document.querySelector('#settlement');
 const byId=id=>document.getElementById(id);
 const won=n=>n.toLocaleString('ko-KR')+'원';
 function render(){
  const fields=Array.from(form.querySelectorAll('input'));
  const [price,orders,refunds,rateA,costA,rateB,costB]=fields.map(el=>el.valueAsNumber);
  const invalid=fields.find(el=>!el.validity.valid);
  const message=invalid?invalid.closest('label').textContent.trim()+' 항목은 '+Number(invalid.min).toLocaleString('ko-KR')+'~'+Number(invalid.max).toLocaleString('ko-KR')+' 사이의 '+(invalid.step==='1'?'정수로 입력해 주세요.':'숫자로 소수 둘째 자리까지 입력해 주세요.'):refunds>orders?'취소·반품 건수는 전체 주문 건수보다 클 수 없습니다.':'';
  for(const input of fields)input.setAttribute('aria-invalid',String(!input.validity.valid||(!invalid&&input.id==='refunds'&&refunds>orders)));
  byId('settlement-warning').textContent=message;
  byId('settlement-results').hidden=!!message;
  if(message)return;
  const confirmed=orders-refunds,amount=price*confirmed;
  const line=(id,percent,fee)=>{
   // Rate in basis points; round once on the full confirmed amount.
   const gross=Math.round(amount*Math.round(percent*100)/10000);
   byId('earned-'+id).textContent=won(gross);
   byId('after-'+id).textContent=won(gross-fee);
   return gross-fee;
  };
  const a=line('a',rateA,costA),b=line('b',rateB,costB);
  byId('orders-total').textContent=confirmed.toLocaleString('ko-KR')+'건';
  byId('amount-total').textContent=won(amount);
  byId('difference').textContent=(a===b?'두 제안의 비용 차감 후 금액이 같습니다.':`비용을 빼면 제안 ${a>b?'A':'B'}가 ${won(Math.abs(a-b))} 더 남습니다.`)+(Math.min(a,b)<0?' 음수는 고정비가 셀러 수수료보다 큰 경우입니다.':'');
 }
 form.addEventListener('input',render);
 form.addEventListener('reset',event=>{
  event.preventDefault();
  for(const field of form.querySelectorAll('input'))field.value=field.defaultValue;
  render();
 });
 form.addEventListener('submit',e=>e.preventDefault());
 render();form.hidden=false;
})();
