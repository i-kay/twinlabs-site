(() => {
  "use strict";
  const form = document.querySelector("#calculator");
  const result = document.querySelector("#result");
  const error = document.querySelector("#error");
  const format = (n) =>
    new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 }).format(n);
  const moneyFields = ["price", "rent", "deposit", "loan", "cost"];
  function updateMoneyPreviews() {
    for (const key of moneyFields)
      document.querySelector("#" + key + "-amount").textContent =
        RealYield.formatMoneyKorean(form.elements[key].value);
  }
  const clear = () => {
    result.hidden = true;
    error.textContent = "";
  };
  function modeChanged() {
    clear();
    const target = form.elements.mode.value === "target";
    document.querySelector("#price-field").hidden = target;
    document.querySelector("#target-field").hidden = !target;
  }
  form.addEventListener("input", () => {
    clear();
    updateMoneyPreviews();
  });
  form.addEventListener("change", (event) => {
    if (event.target.name === "mode") modeChanged();
  });
  form.addEventListener("reset", () => {
    clear();
    for (const key of moneyFields)
      document.querySelector("#" + key + "-amount").textContent = "";
    document.querySelector("#price-field").hidden = false;
    document.querySelector("#target-field").hidden = true;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clear();
    try {
      const mode = form.elements.mode.value;
      const data = Object.fromEntries(new FormData(form));
      const value = RealYield.calculate(data, mode);
      document.querySelector("#result-title").textContent =
        mode === "target"
          ? "목표 수익률 기준 매매가"
          : "입력 조건의 연 순수익률";
      document.querySelector("#primary-result").textContent =
        mode === "target"
          ? format(value.price) + "원"
          : format(value.yield) + "%";
      document.querySelector("#rounding").hidden = mode !== "target";
      for (const key of ["equity", "annual", "monthly"])
        document.querySelector("#" + key).textContent =
          format(value[key]) + "원";
      document.querySelector("#yield").textContent = format(value.yield) + "%";
      result.hidden = false;
      result.focus();
      form.dispatchEvent(new Event("ry:calculated"));
    } catch (e) {
      error.textContent = e.message;
      error.focus();
    }
  });
  document.querySelectorAll("[data-example]").forEach((button) =>
    button.addEventListener("click", () => {
      form.reset();
      const extra = button.dataset.example === "conditions";
      for (const [key, value] of Object.entries({
        rent: button.dataset.rent || "1000000",
        price: button.dataset.price || (extra ? "240000000" : "200000000"),
        deposit: extra ? "20000000" : "",
        loan: extra ? "100000000" : "",
        rate: extra ? "4" : "",
        cost: extra ? "800000" : "",
        target: "6",
        type: button.dataset.type || "",
      }))
        form.elements[key].value = value;
      form.querySelector("details").open = extra;
      updateMoneyPreviews();
      modeChanged();
    }),
  );
  form.querySelector('button[type="submit"]').disabled = false;
  updateMoneyPreviews();
})();
