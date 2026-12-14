// كارت المنتج — مستخدم في سكاشن المنتجات وفي نتائج البحث
import { money, CURRENCY } from "../core/format.js";
import { categoryName, pricing } from "../data/store-data.js";

const icons = {
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16l-1.3 11.2a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8L4 7z"/><path d="M8.5 7V5.5a3.5 3.5 0 0 1 7 0V7"/></svg>',
};

function swatches(product) {
  const shown = (product.colors || []).slice(0, 2).map((c) => `<span class="sw">${c}</span>`);
  const extra = (product.colors || []).length - 2;
  if (extra > 0) shown.push(`<span class="sw sw-more">+${extra}</span>`);
  return shown.join("");
}

export function productCard(product, { search = false } = {}) {
  const { price, old, discount } = pricing(product);
  const soldOut = product.available === false;
  const saleBadge = discount > 0 ? `<span class="badge-sale">خصم ${discount}%</span>` : "";
  const soldOutBadge = soldOut ? '<span class="badge-sale badge-out">خلص</span>' : "";

  const media = search
    ? `<div class="card-media">
         <img src="assets/${product.img}.webp" alt="${product.name}" loading="lazy">
         <div class="card-actions" style="opacity:1;transform:none">
           <button class="icon-btn" data-act="quick" data-id="${product.id}" aria-label="نظرة سريعة">${icons.eye}</button>
         </div>
       </div>
       <div class="card-body">
         <h3 class="card-title">${product.name}</h3>
         <div class="price"><b>${money(price)}<small>${CURRENCY}</small></b></div>
       </div>`
    : `<div class="card-media">
         <img src="assets/${product.img}.webp" alt="${product.name}" loading="lazy" width="1000" height="1000">
         ${saleBadge}${soldOutBadge}
         <div class="card-actions">
           <button class="icon-btn" data-act="quick" data-id="${product.id}" aria-label="نظرة سريعة على ${product.name}">${icons.eye}</button>
           <button class="icon-btn" data-act="add" data-id="${product.id}" aria-label="أضف ${product.name} للسلة">${icons.bag}</button>
         </div>
       </div>
       <div class="card-body">
         <span class="card-cat">${categoryName(product.cat)}</span>
         <h3 class="card-title">${product.name}</h3>
         <div class="price"><b>${money(price)}<small>${CURRENCY}</small></b>${
           old > price ? `<s>${money(old)} ${CURRENCY}</s>` : ""
         }</div>
         <div class="swatches">${swatches(product)}</div>
       </div>`;

  return `<article class="card" data-id="${product.id}">${media}</article>`;
}
