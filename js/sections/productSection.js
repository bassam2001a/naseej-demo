// سكشن منتجات قسم واحد — بيتكرر لكل قسم (حريمي / رجالي / أطفال / إكسسوارات)
import { DATA, productsOfCategory } from "../data/store-data.js";
import { productCard } from "../components/productCard.js";

const brush =
  '<svg viewBox="0 0 186 15" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11.5C44 4.5 118 3.5 183 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
const chevron =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>';

export function productSectionMarkup(category) {
  const cards = productsOfCategory(category.id).map((p) => productCard(p)).join("");

  return `
<section class="section container" id="${category.id}">
  <div class="sec-head">
    <div class="sec-title-wrap">
      <span class="eyebrow">${category.blurb}</span>
      <h2 class="sec-title"><span class="brush">${category.name}${brush}</span></h2>
    </div>
    <a class="sec-more" href="#${category.id}">عرض الكل${chevron}</a>
  </div>
  <div class="grid-products">${cards}
  </div>
</section>`;
}

export function allProductSectionsMarkup() {
  return DATA.categories.map((cat) => productSectionMarkup(cat)).join("");
}
