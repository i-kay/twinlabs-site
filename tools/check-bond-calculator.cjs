const assert = require('node:assert/strict');
const fs = require('node:fs');
const {calculate} = require('../bond-temperature/calculator.js');
const base = {face:1000000, price:980000, coupon:4, months:12, frequency:2, tax:15.4};
const example = calculate(base);
assert.equal(example.interest, 40000);
assert.equal(example.estimatedTax, 6160);
assert.equal(example.receipts, 1033840);
assert.equal(example.profit, 53840);
assert.equal(example.netReturn.toFixed(2), '5.49');
assert.equal(calculate({...base, price:1100000}).profit, -66160);
assert.equal(calculate({...base, coupon:0, price:1000000}).profit, 0);
assert.equal(calculate({...base, tax:0}).profit, 60000);
assert.equal(calculate({...base, tax:100}).netInterest, 0);
assert.equal(calculate({...base, months:1, frequency:12}).periods, 1);
assert.equal(calculate({...base, months:600, frequency:12, face:1e12}).periods, 600);
for (const overrides of [{face:0},{price:-1},{tax:101},{coupon:-1},{months:0},{months:601},{months:1},{months:1.5},{frequency:3},{price:Infinity},{tax:NaN},{face:1e13}]) {
  assert.throws(() => calculate({...base,...overrides}));
}
// Independent cash-flow sum for 8 quarterly coupons.
const quarterly = calculate({...base, months:24, frequency:4});
assert.equal(quarterly.receipts, 1000000 + 8 * 10000 * .846);
const html = fs.readFileSync('bond-temperature/calculator.html','utf8');
const href = id => new URL(html.match(new RegExp('id="'+id+'"[^>]*href="([^"]+)"'))[1].replaceAll('&amp;','&'));
const ios = href('calc-ios');
assert(ios.pathname.endsWith('/id6814157574'));
assert.equal(ios.searchParams.get('pt'),'127521610');
assert.equal(ios.searchParams.get('ct'),'bond_web_calc');
const play = href('calc-android');
assert.equal(play.searchParams.get('id'),'studio.twinlabs.bondtemperature');
const referrer = new URLSearchParams(play.searchParams.get('referrer'));
assert.equal(referrer.get('utm_source'),'twinlabs_web');
assert.equal(referrer.get('utm_medium'),'referral');
assert.equal(referrer.get('utm_campaign'),'bond_web_calc');
assert(!/https?:\/\//.test(fs.readFileSync('bond-temperature/calculator.js','utf8')));
console.log('PASS: worked examples, loss, zero coupon, tax boundaries, frequency, invalid input, cash flows and both campaign hrefs');
