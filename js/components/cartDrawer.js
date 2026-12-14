// سلة الشراء الجانبية + عدّاد السلة في الهيدر
import * as cart from "../core/store.js";
import { money } from "../core/format.js";
import { byId } from "../data/catalog.js";
import { openLayer, closeLayer, toast } from "../core/ui.js";

const closeIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function cartMarkup() {
  return `
<div class="scrim" id="scrim"></div>
<aside class="drawer" id="cartDrawer" aria-hidden="true" aria-label="سلة الشراء">
  <div class="drawer-head">
    <h3>سلة الشراء</h3>
    <button class="tool-btn" id="cartClose" aria-label="اقفل السلة">${closeIcon}</button>
  </div>
  <div class="drawer-body" id="cartItems"></div>
  <div class="drawer-foot">
    <div class="cart-total"><span>الإجمالي</span><b id="cartTotal">0 ج.م</b></div>
    <button class="btn btn-solid btn-block" id="checkoutBtn">إتمام الشراء</button>
    <p class="cart-hint" id="cartHint">الدفع غير مفعّل في النسخة التجريبية.</p>
  </div>
</aside>`;
}

function rowMarkup(item, index) {
  const product = byId[item.id];
  if (!product) return "";
  return `
  <div class="cart-row">
    <img src="assets/${product.img}.webp" alt="${product.name}">
    <div>
      <h4>${product.name}</h4>
      <div class="meta">${item.size} · ${item.color}</div>
      <div class="qty">
        <button data-qty="-1" data-i="${index}" aria-label="قلل الكمية">−</button>
        <span>${item.qty}</span>
        <button data-qty="1" data-i="${index}" aria-label="زود الكمية">+</button>
      </div>
    </div>
    <div style="text-align:left">
      <div class="line">${money(product.price * item.qty)} ج.م</div>
      <button class="cart-remove" data-remove="${index}">شيل</button>
    </div>
  </div>`;
}

export function mountCart(root) {
  root.insertAdjacentHTML("beforeend", cartMarkup());

  const drawer = root.querySelector("#cartDrawer");
  const scrim = root.querySelector("#scrim");
  const list = root.querySelector("#cartItems");
  const totalEl = root.querySelector("#cartTotal");
  const countEl = document.getElementById("cartCount");

  function render(items) {
    const count = cart.count();
    countEl.textContent = count;
    countEl.hidden = count === 0;
    totalEl.textContent = `${money(cart.total((id) => (byId[id] ? byId[id].price : 0)))} ج.م`;

    if (!items.length) {
      list.innerHTML = '<p class="cart-empty">السلة فاضية. اختار حاجة من التشكيلة وارجع هنا.</p>';
      return;
    }
    list.innerHTML = items.map(rowMarkup).join("");
  }

  cart.subscribe(render);

  list.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.qty) cart.changeQty(Number(btn.dataset.i), Number(btn.dataset.qty));
    if (btn.dataset.remove !== undefined) cart.remove(Number(btn.dataset.remove));
  });

  document.getElementById("cartOpen").addEventListener("click", () => openLayer(drawer, scrim));
  root.querySelector("#cartClose").addEventListener("click", () => closeLayer(drawer, scrim));
  scrim.addEventListener("click", () => closeLayer(drawer, scrim));
  root.querySelector("#checkoutBtn").addEventListener("click", () => {
    toast("الدفع غير مفعّل في النسخة التجريبية");
  });

  return { drawer, scrim, open: () => openLayer(drawer, scrim), close: () => closeLayer(drawer, scrim) };
}
