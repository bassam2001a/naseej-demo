// ============================================================
// بيانات المتجر: بتتقرأ من data/catalog.json و data/promotions.json
// الملفين دول بيتكتبوا من لوحة الإدارة (/admin) أو بإيدك.
// ============================================================

export const DATA = { categories: [], products: [], slides: [], promotions: [] };

// فهرس المنتجات بالـ id — بيتبني بعد التحميل
export const byId = {};

const CATALOG_URL = "data/catalog.json";
const PROMOTIONS_URL = "data/promotions.json";

async function getJson(url) {
  // بصمة وقت: تضمن إن أي تعديل من اللوحة يبان على طول مش نسخة قديمة من الكاش
  const res = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

export async function loadStoreData() {
  const [catalog, promotions] = await Promise.all([
    getJson(CATALOG_URL),
    getJson(PROMOTIONS_URL).catch(() => ({ promotions: [] })),
  ]);

  DATA.categories = catalog.categories || [];
  DATA.products = catalog.products || [];
  DATA.slides = catalog.slides || [];
  DATA.promotions = promotions.promotions || [];

  Object.keys(byId).forEach((key) => delete byId[key]);
  DATA.products.forEach((p) => {
    byId[p.id] = p;
  });

  return DATA;
}

export function categoryName(id) {
  const cat = DATA.categories.find((c) => c.id === id);
  return cat ? cat.name : "";
}

export function productsOfCategory(id) {
  return DATA.products.filter((p) => p.cat === id);
}

// ---------------- العروض ----------------

function timeOf(value, endOfDay) {
  if (!value) return null;
  const iso = String(value);
  const t = Date.parse(iso.length <= 10 && endOfDay ? `${iso}T23:59:59` : iso);
  return Number.isNaN(t) ? null : t;
}

// العرض شغال لو مفعّل، وجوه الفترة (لو الفترة متحددة)
export function isLive(promo, now = Date.now()) {
  if (!promo || promo.active === false) return false;
  const start = timeOf(promo.startsAt, false);
  const end = timeOf(promo.endsAt, true);
  if (start && now < start) return false;
  if (end && now > end) return false;
  return true;
}

export function livePromotions(now = Date.now()) {
  return DATA.promotions.filter((p) => isLive(p, now));
}

function amountOff(promo, product) {
  const base = Number(product.price) || 0;
  const value = Number(promo.value) || 0;
  const off = promo.kind === "amount" ? value : (base * value) / 100;
  return Math.min(Math.max(off, 0), base);
}

function matches(promo, product) {
  if (promo.scope === "all") return true;
  if (promo.scope === "category") return promo.target === product.cat;
  if (promo.scope === "product") return promo.target === product.id;
  return false;
}

// أقوى عرض شغال على المنتج
export function promoFor(product, now = Date.now()) {
  const candidates = livePromotions(now).filter((p) => matches(p, product));
  if (!candidates.length) return null;
  return candidates.reduce((best, p) =>
    amountOff(p, product) > amountOff(best, product) ? p : best
  );
}

// السعر النهائي بعد العروض + نسبة الخصم المعروضة
export function pricing(product, now = Date.now()) {
  const base = Number(product.price) || 0;
  const original = Number(product.old) > base ? Number(product.old) : base;
  const promo = promoFor(product, now);
  const price = promo ? Math.max(0, Math.round(base - amountOff(promo, product))) : base;
  const discount = original > price ? Math.round(((original - price) / original) * 100) : 0;
  return { price, old: original, discount, promo };
}

// البانر اللي بيظهر في الرئيسية وقت العرض بس
export function activeBanner(now = Date.now()) {
  const withBanner = livePromotions(now).filter((p) => p.banner && p.banner.text);
  return withBanner[0] || null;
}
