// نقطة التشغيل: تحميل البيانات ثم تركيب السكاشن والكومبوننتس وربط الأحداث
import { loadStoreData, byId } from "./data/store-data.js";
import { mountHeader } from "./components/header.js";
import { heroMarkup, initHero } from "./components/hero.js";
import { bannerMarkup } from "./sections/promoBanner.js";
import { categoriesMarkup } from "./sections/categories.js";
import { allProductSectionsMarkup } from "./sections/productSection.js";
import { trustMarkup } from "./sections/trust.js";
import { storyMarkup } from "./sections/story.js";
import { footerMarkup } from "./sections/footer.js";
import { mountCart } from "./components/cartDrawer.js";
import { mountQuickView } from "./components/quickView.js";
import { mountSearch } from "./components/searchOverlay.js";
import { initReveal, toast } from "./core/ui.js";
import { SETTINGS } from "./data/settings.js";
import * as cart from "./core/store.js";

async function boot() {
  const headerRoot = document.getElementById("site-header");
  const page = document.getElementById("page");
  const footerRoot = document.getElementById("site-footer");
  const overlays = document.getElementById("overlays");

  try {
    await loadStoreData();
  } catch (err) {
    console.error(err);
    page.innerHTML =
      '<div class="container" style="padding:90px 0;text-align:center">تعذّر تحميل بيانات المتجر. جرّب تحديث الصفحة.</div>';
    return;
  }

  // الهيدر والفوتر
  mountHeader(headerRoot);
  footerRoot.classList.add("site-footer");
  footerRoot.id = "sale";
  footerRoot.innerHTML = footerMarkup();

  // محتوى الصفحة بالترتيب (بانر العرض بيظهر بس وقت وجود عرض شغال)
  page.innerHTML = [
    bannerMarkup(),
    heroMarkup(),
    categoriesMarkup(),
    allProductSectionsMarkup(),
    trustMarkup(),
    storyMarkup(),
  ].join("");

  // الطبقات: السلة / النظرة السريعة / البحث
  overlays.insertAdjacentHTML(
    "beforeend",
    '<div class="toast" id="toast" role="status" aria-live="polite"></div>'
  );
  const cartUI = mountCart(overlays);
  const quick = mountQuickView(overlays, { onAdded: () => cartUI.open() });
  const search = mountSearch(overlays);

  // أزرار الكروت (نظرة سريعة / إضافة للسلة)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.act === "add") {
      const product = byId[id];
      if (!product) return;
      cart.add(id, product.sizes[0], product.colors[0], 1);
      toast(`${SETTINGS.messages.addToCart}: ${product.name}`);
    }
    if (btn.dataset.act === "quick") quick.open(id);
  });

  // الهيرو + أنيميشن الظهور + Esc
  initHero(page);
  initReveal(page);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      quick.close();
      cartUI.close();
      search.close();
    }
  });
}

boot();
