(function () {
  'use strict';
  // Equal full coupon periods, purchased on a coupon date; no accrued interest.
  function calculate({face, price, coupon, months, frequency, tax}) {
    if (![face, price, coupon, months, frequency, tax].every(Number.isFinite) ||
        face <= 0 || face > 1e12 || price <= 0 || price > 1e12 ||
        coupon < 0 || coupon > 100 || !Number.isInteger(months) || months < 1 || months > 600 ||
        ![1, 2, 4, 12].includes(frequency) || tax < 0 || tax > 100 || months * frequency % 12 !== 0) {
      throw new Error('금액은 0 초과~1조 원, 금리·세율은 0~100%, 기간은 1~600개월로 입력하세요. 기간은 지급주기의 정수 배여야 합니다.');
    }
    const periods = months * frequency / 12;
    const periodic = face * coupon / 100 / frequency;
    const interest = periodic * periods;
    const estimatedTax = interest * tax / 100;
    const netInterest = interest - estimatedTax;
    const receipts = face + netInterest;
    const profit = receipts - price;
    return {periods, periodic, interest, estimatedTax, netInterest, receipts, profit,
      redemption: face - price, netReturn: profit / price * 100};
  }
  if (typeof module !== 'undefined') module.exports = {calculate};
  if (typeof document === 'undefined') return;
  const form = document.querySelector('#bond-form');
  const result = document.querySelector('#calc-result');
  const error = document.querySelector('#calc-error');
  // No named financial fields or usable submit button without this handler.
  // This also prevents accidental GET submission when JavaScript is disabled.
  const won = value => new Intl.NumberFormat('ko-KR', {maximumFractionDigits: 0}).format(value) + '원';
  form.addEventListener('input', () => { result.hidden = true; error.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    result.hidden = true;
    try {
      const input = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim() === '' ? NaN : Number(value)]));
      const output = calculate(input);
      for (const [key, value] of Object.entries(output)) {
        const target = document.querySelector('[data-value="' + key + '"]');
        if (target) target.textContent = key === 'netReturn' ? value.toFixed(2) + '%' : key === 'periods' ? value + '회' : won(value);
      }
      error.textContent = '';
      result.hidden = false;
      result.focus();
    } catch (failure) { error.textContent = failure.message; error.focus(); }
  });
  for (const field of form.querySelectorAll('input, select')) field.name = field.id;
  form.querySelector('button[type="submit"]').disabled = false;
})();
