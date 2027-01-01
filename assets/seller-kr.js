// Calculation stays on this page. Form data is neither stored nor submitted.
(() => {
  'use strict';
  const money = n => n.toLocaleString('ko-KR')+'원';
  const quotes=document.getElementById('vendor-cost');
  if (quotes) {
    const inputs=Array.from(quotes.querySelectorAll('input'));
    const output=quotes.querySelector('output');
    const update=()=>{
      if (inputs.some(i=>!i.validity.valid)) {
        output.textContent='발송 건수는 1~10만 건, 금액은 0~1억 원 사이의 정수를 입력하세요.';
        return;
      }
      const [count,priceA,shippingA,sampleA,priceB,shippingB,sampleB]=inputs.map(i=>i.valueAsNumber);
      const totalA=count*(priceA+shippingA)+sampleA;
      const totalB=count*(priceB+shippingB)+sampleB;
      const diff=totalA-totalB;
      let verdict=diff===0?'두 견적의 총비용이 같습니다.':(diff<0?'A':'B')+'의 총비용이 '+money(Math.abs(diff))+' 낮습니다.';
      output.textContent='A '+money(totalA)+'  ·  B '+money(totalB)+'\n'+verdict;
    };
    quotes.addEventListener('input',update);
    quotes.querySelector('button').addEventListener('click',()=>{inputs.forEach(i=>i.value=i.defaultValue);update()});
    quotes.hidden=false;
    update();
  }
  const planner=document.getElementById('sourcing-date');
  if (!planner) return;
  const launch=planner.querySelector('[type=date]');
  const inputs=[...planner.querySelectorAll('input')];
  const output=planner.querySelector('output');
  const pad=n=>String(n).padStart(2,'0');
  const format=d=>d.getUTCFullYear()+'년 '+(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 ('+'일월화수목금토'[d.getUTCDay()]+')';
  const dateInKorea=new Date(Date.now()+9*3600000);
  launch.min=dateInKorea.getUTCFullYear()+'-'+pad(dateInKorea.getUTCMonth()+1)+'-'+pad(dateInKorea.getUTCDate());
  function update(){
    if(!launch.value){output.textContent='희망 오픈일을 선택하면 샘플 수령 기한을 계산합니다.';return}
    if(inputs.some(i=>!i.validity.valid)){
      output.textContent='오늘 이후의 오픈일과 0~90일 사이의 준비 기간을 입력하세요.';
      return;
    }
    const days=inputs[1].valueAsNumber+inputs[2].valueAsNumber;
    const receive=new Date(launch.valueAsNumber-days*86400000);
    const late=receive.toISOString().slice(0,10)<launch.min;
    output.textContent='샘플 수령 기한은 '+format(receive)+'입니다.'+
      (late?' 이미 지난 날짜입니다. 오픈일이나 준비 기간을 조정하세요.':
       (receive.getUTCDay()%6===0?' 주말 수령이 어렵다면 직전 영업일로 요청하세요.':''));
  }
  planner.addEventListener('input',update);
  planner.hidden=false;
  update();
})();
