// سكشن «أقسامنا»: كروت الأقسام الأربعة
import { DATA } from "../data/store-data.js";

const chevron =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>';

const brush =
  '<svg viewBox="0 0 186 15" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11.5C44 4.5 118 3.5 183 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';

export function categoriesMarkup() {
  const cards = DATA.categories.map(
    (cat) => `
    <a class="cat-card" href="#${cat.id}">
      <div class="cat-media"><img src="assets/${cat.img}.webp" alt="${cat.name}" loading="lazy" width="1000" height="1000"></div>
      <span class="cat-name">${cat.name}${chevron}</span>
    </a>`
  ).join("");

  return `
<section class="section container" id="cats">
  <div class="sec-head sec-head-center">
    <div class="sec-title-wrap">
      <span class="eyebrow">اختار اللي يريحك</span>
      <h2 class="sec-title"><span class="brush">أقسامنا${brush}</span></h2>
    </div>
  </div>
  <div class="cats">${cards}
  </div>
</section>`;
}
