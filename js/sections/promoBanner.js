// بانر العرض في الرئيسية — بيظهر بس لو في عرض شغال دلوقتي وفيه نص بانر
import { activeBanner } from "../data/store-data.js";

export function bannerMarkup() {
  const promo = activeBanner();
  if (!promo) return "";

  const b = promo.banner || {};
  const tag = promo.label ? `<span class="promo-tag">${promo.label}</span>` : "";
  const cta = b.cta ? `<a class="promo-cta" href="${b.href || "#cats"}">${b.cta}</a>` : "";

  return `
<div class="promo-strip${b.theme ? " theme-" + b.theme : ""}">
  <div class="container promo-inner">
    ${tag}
    <span class="promo-text">${b.text}</span>
    ${cta}
  </div>
</div>`;
}
