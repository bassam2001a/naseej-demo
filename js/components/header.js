// الهيدر: الشريط العلوي + اللوجو + القائمة + أيقونات السلة والبحث
import { CATEGORIES } from "../data/catalog.js";

const searchIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>';
const bagIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16l-1.3 11.2a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8L4 7z"/><path d="M8.5 7V5.5a3.5 3.5 0 0 1 7 0V7"/></svg>';

export function headerMarkup() {
  const navLinks = CATEGORIES.map((c) => `<a href="#${c.id}">${c.name}</a>`).join("\n      ");

  return `
<div class="topbar">
  <div class="container topbar-inner">
    <span>شحن مجاني للطلبات فوق 750 ج.م</span>
    <span class="dot-sep"></span>
    <span>استبدال خلال 14 يوم</span>
    <span class="dot-sep"></span>
    <span>الدفع عند الاستلام</span>
    <span class="demo-flag">نسخة تجريبية للعرض</span>
  </div>
</div>

<div class="site-header" id="header">
  <div class="container header-top">
    <div class="header-tools">
      <button class="tool-btn" id="searchOpen" aria-label="ابحث في المتجر">${searchIcon}</button>
      <button class="tool-btn" id="cartOpen" aria-label="السلة">
        ${bagIcon}
        <span class="cart-count" id="cartCount">0</span>
      </button>
    </div>

    <a class="logo" href="#top">
      <span class="logo-mark">نسيج</span>
      <span class="logo-latin">NASEEJ</span>
    </a>

    <div class="header-side">
      <span class="header-phone">واتساب: 0100 000 0000</span>
    </div>

    <button class="menu-btn" id="menuBtn" aria-label="القائمة" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>

  <nav class="nav" id="nav" aria-label="أقسام المتجر">
    <div class="container nav-inner">
      ${navLinks}
      <a href="#new">وصل حديثًا</a>
      <a href="#sale">تخفيضات</a>
      <a href="#about">عن نسيج</a>
    </div>
  </nav>
</div>`;
}

export function mountHeader(root) {
  root.innerHTML = headerMarkup();
  wireHeader(root);
}

function wireHeader(root) {
  const header = root.querySelector("#header");
  const menuBtn = root.querySelector("#menuBtn");
  const nav = root.querySelector("#nav");

  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("is-stuck", window.scrollY > 24);
    },
    { passive: true }
  );

  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuBtn.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A" && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      menuBtn.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });
}
