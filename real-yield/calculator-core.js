/* All money inputs are KRW integers; rates use four decimal places. No IO. */
(function (root) {
  "use strict";
  const SCALE = 10000n;
  function parse(value, name, max, decimals = 0, optional = false) {
    const s = String(value ?? "").trim();
    if (!s && optional) return 0n;
    if (s.length > 24) throw new Error(name + ": 입력 범위를 초과했습니다.");
    if (
      !s ||
      !new RegExp("^\\d+(?:\\.\\d{1," + (decimals || 1) + "})?$").test(s) ||
      (!decimals && s.includes("."))
    )
      throw new Error(
        name +
          ": 숫자만 입력해 주세요. 금액은 정수 원, 비율은 소수 넷째 자리까지입니다.",
      );
    const [a, b = ""] = s.split(".");
    const n =
      BigInt(a) * 10n ** BigInt(decimals) +
      BigInt(b.padEnd(decimals, "0") || "0");
    if (n > BigInt(max) * 10n ** BigInt(decimals))
      throw new Error(name + ": 입력 범위를 초과했습니다.");
    return n;
  }
  function parseMoney(value, name, optional = false) {
    const text = String(value ?? "").trim();
    if (!text && optional) return 0n;
    if (text.length > 24) throw new Error(name + ": 입력 범위를 초과했습니다.");
    if (!/^(?:\d+|[1-9]\d{0,2}(?:,\d{3})+)$/.test(text))
      throw new Error(
        name + ": 정수 원을 입력해 주세요. 쉼표는 세 자리마다 구분해 주세요.",
      );
    return parse(text.replaceAll(",", ""), name, 10000000000000);
  }
  function formatMoneyKorean(value) {
    try {
      let amount = parseMoney(value, "금액");
      if (amount === 0n) return "0원";
      const parts = [];
      for (const [unit, label] of [
        [1000000000000n, "조"],
        [100000000n, "억"],
        [10000n, "만"],
      ]) {
        const group = amount / unit;
        if (group) parts.push(group.toLocaleString("ko-KR") + label);
        amount %= unit;
      }
      if (amount)
        return [...parts, amount.toLocaleString("ko-KR") + "원"].join(" ");
      return parts.join(" ") + " 원";
    } catch {
      return "";
    }
  }
  function calculate(values, mode) {
    const money = (key, label, optional = true) =>
      parseMoney(values[key], label, optional);
    const rent = money("rent", "월세", false);
    const loan = money("loan", "대출금"),
      deposit = money("deposit", "보증금"),
      cost = money("cost", "연비용");
    const rate = parse(values.rate, "연 금리", 100, 4, true);
    const vacancy = parse(values.vacancy, "공실 개월", 12, 0, true);
    // Annual cash flow numerator / (100 * SCALE). Preserve fractional interest exactly.
    const denominator = 100n * SCALE;
    const cash = (rent * (12n - vacancy) - cost) * denominator - loan * rate;
    let price, equity, target;
    if (mode === "target") {
      target = parse(values.target, "목표 수익률", 1000, 4);
      if (target <= 0n) throw new Error("목표 수익률은 0%보다 커야 합니다.");
      if (cash <= 0n)
        throw new Error(
          "연 순현금흐름이 0원 이하라 양수 목표 수익률을 달성할 수 없습니다. 월세·금리·비용을 수정해 주세요.",
        );
      price = deposit + loan + cash / target;
      if (price > 10000000000000n)
        throw new Error("목표 기준 매매가가 지원 범위인 10조 원을 초과합니다.");
      equity = price - loan - deposit;
      if (equity <= 0n)
        throw new Error(
          "원 단위 내림 후 자기자본이 0원입니다. 목표나 임대 조건을 수정해 주세요.",
        );
    } else {
      price = money("price", "매매가", false);
      equity = price - loan - deposit;
      if (equity <= 0n)
        throw new Error(
          "실투자금이 0원 이하라 수익률을 계산할 수 없습니다. 매매가·보증금·대출금을 수정해 주세요.",
        );
    }
    return {
      price: Number(price),
      equity: Number(equity),
      annual: Number(cash) / Number(denominator),
      monthly: Number(cash) / Number(denominator) / 12,
      yield: (Number(cash) / Number(denominator) / Number(equity)) * 100,
    };
  }
  const api = { calculate, formatMoneyKorean };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.RealYield = api;
})(globalThis);
