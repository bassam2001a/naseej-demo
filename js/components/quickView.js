// النظرة السريعة على المنتج (مقاس + لون + إضافة للسلة)
import { byId, categoryName, pricing } from "../data/store-data.js";
import { money, CURRENCY } from "../core/format.js";
import { openLayer, closeLayer } from "../core/ui.js";
import * as cart from "../core/store.js";

const closeIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function quickViewMarkup() {
  return `
<div class="modal" id="quickView" aria-hidden="true">
  <div class="modal-card">
    <button class="tool-btn modal-close" id="quickClose" aria-label="اقفل">${closeIcon}</button>
    <div class="modal-media"><img id="qvImg" src="" alt=""></div>
    <div class="modal-info">
      <span class="card-cat" id="qvCat"></span>
      <h3 id="qvName"></h3>
      <div class="price price-start" id="qvPrice"></div>
      <p id="qvDesc"></p>
      <div class="qv-row"><span class="qv-label">المقاس</span><div class="chips" id="qvSizes"></div></div>
      <div class="qv-row"><span class="qv-label">اللون</span><div class="chips" id="qvColors"></div></div>
      <button class="btn btn-solid btn-block" id="qvAdd">أضف للسلة</button>
      <p class="cart-hint">الشحن 2 إلى 4 أيام · الدفع عند الاستلام</p>
    </div>
  </div>
</div>`;
}

export function mountQuickView(root, { onAdded } = {}) {
  root.insertAdjacentHTML("beforeend", quickViewMarkup());

  const modal = root.querySelector("#quickView");
  const el = {
    img: root.querySelector("#qvImg"),
    cat: root.querySelector("#qvCat"),
    name: root.querySelector("#qvName"),
    price: root.querySelector("#qvPrice"),
    desc: root.querySelector("#qvDesc"),
    sizes: root.querySelector("#qvSizes"),
    colors: root.querySelector("#qvColors"),
  };
  const state = { id: null, size: null, color: null };

  function open(id) {
    const product = byId[id];
    if (!product) return;
    state.id = id;
    state.size = product.sizes[0];
    state.color = product.colors[0];

    el.img.src = `assets/${product.img}.webp`;
    el.img.alt = product.name;
    el.cat.textContent = categoryName(product.cat);
    el.name.textContent = product.name;
    const { price, old } = pricing(product);
    el.price.innerHTML = `<b>${money(price)}<small>${CURRENCY}</small></b>${
      old > price ? `<s>${money(old)} ${CURRENCY}</s>` : ""
    }`;
    el.desc.textContent = product.desc;
    el.sizes.innerHTML = product.sizes
      .map((s, i) => `<button class="chip${i === 0 ? " is-on" : ""}" data-size="${s}">${s}</button>`)
      .join("");
    el.colors.innerHTML = product.colors
      .map((c, i) => `<button class="chip${i === 0 ? " is-on" : ""}" data-color="${c}">${c}</button>`)
      .join("");

    openLayer(modal);
  }

  function close() {
    closeLayer(modal);
  }

  el.sizes.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-size]");
    if (!chip) return;
    state.size = chip.dataset.size;
    Array.from(el.sizes.children).forEach((c) => c.classList.toggle("is-on", c === chip));
  });

  el.colors.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-color]");
    if (!chip) return;
    state.color = chip.dataset.color;
    Array.from(el.colors.children).forEach((c) => c.classList.toggle("is-on", c === chip));
  });

  root.querySelector("#quickClose").addEventListener("click", close);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  root.querySelector("#qvAdd").addEventListener("click", () => {
    cart.add(state.id, state.size, state.color, 1);
    close();
    if (onAdded) onAdded();
  });

  return { open, close };
}
