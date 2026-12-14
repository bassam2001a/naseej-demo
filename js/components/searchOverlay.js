// البحث الفوري في المنتجات
import { DATA, categoryName } from "../data/store-data.js";
import { productCard } from "./productCard.js";
import { openLayer, closeLayer } from "../core/ui.js";

const searchIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>';
const closeIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function searchMarkup() {
  return `
<div class="search-overlay" id="searchOverlay" aria-hidden="true">
  <div class="container search-inner">
    <div class="search-bar">
      ${searchIcon}
      <input id="searchInput" type="search" placeholder="تدوّر على إيه؟ فستان، تيشيرت، شنطة…" autocomplete="off">
      <button class="tool-btn" id="searchClose" aria-label="اقفل البحث">${closeIcon}</button>
    </div>
    <div class="search-results" id="searchResults"></div>
  </div>
</div>`;
}

function haystack(product) {
  return `${product.name} ${product.colors.join(" ")} ${categoryName(product.cat)}`;
}

export function mountSearch(root) {
  root.insertAdjacentHTML("beforeend", searchMarkup());

  const overlay = root.querySelector("#searchOverlay");
  const input = root.querySelector("#searchInput");
  const results = root.querySelector("#searchResults");

  function render(term) {
    const query = (term || "").trim();
    if (!query) {
      results.innerHTML = '<p class="search-hint">اكتب اسم حاجة: فستان، تيشيرت، شنطة، بيجامة…</p>';
      return;
    }
    const hits = DATA.products.filter((p) => haystack(p).includes(query));
    results.innerHTML = hits.length
      ? hits.map((p) => productCard(p, { search: true })).join("")
      : `<p class="search-hint">مفيش نتائج لـ «${query}». جرّب كلمة تانية.</p>`;
  }

  function open() {
    openLayer(overlay);
    render("");
    setTimeout(() => input.focus(), 60);
  }

  function close() {
    closeLayer(overlay);
  }

  document.getElementById("searchOpen").addEventListener("click", open);
  root.querySelector("#searchClose").addEventListener("click", close);
  input.addEventListener("input", () => render(input.value));

  return { open, close };
}
