const copyrightYear = document.querySelector("[data-copyright-year]");
const currentYear = new Date().getFullYear();

if (copyrightYear && currentYear > Number(copyrightYear.textContent)) {
  copyrightYear.textContent = String(currentYear);
}
