// الفوتر
import { DATA } from "../data/store-data.js";
import { SETTINGS } from "../data/settings.js";

// لينكات التواصل بتظهر بس لما تكون متحددة في settings.contact
function contactLinks() {
  const c = SETTINGS.contact;
  return [
    c.whatsapp && { label: "واتساب", href: `https://wa.me/${String(c.whatsapp).replace(/\D/g, "")}` },
    c.phone && { label: c.phone, href: `tel:${c.phone}` },
    c.email && { label: c.email, href: `mailto:${c.email}` },
    c.instagram && { label: "إنستجرام", href: c.instagram },
    c.facebook && { label: "فيسبوك", href: c.facebook },
    c.tiktok && { label: "تيك توك", href: c.tiktok },
  ]
    .filter(Boolean)
    .map((i) => `<a href="${i.href}" target="_blank" rel="noopener">${i.label}</a>`)
    .join("");
}

export function footerMarkup() {
  const catLinks = DATA.categories.map((c) => `<a href="#${c.id}">${c.name}</a>`).join("\n      ");
  const contacts = contactLinks();

  return `
<div class="container footer-grid">
  <div class="footer-brand">
    <span class="logo-mark">${SETTINGS.store.name}</span>
    <span class="logo-latin">${SETTINGS.store.nameLatin}</span>
    <p>${SETTINGS.store.tagline}. ${SETTINGS.store.city}.</p>
  </div>
  <div class="footer-col">
    <h4>الأقسام</h4>
    ${catLinks}
  </div>
  <div class="footer-col">
    <h4>خدمة العملاء</h4>
    <a href="#about">الشحن والتوصيل</a>
    <a href="#about">سياسة الاستبدال</a>
    <a href="#about">دليل المقاسات</a>
    ${contacts}
  </div>
  <div class="footer-col">
    <h4>عننا</h4>
    <a href="#about">حكايتنا</a>
    <a href="#about">فروعنا</a>
    <a href="#about">الوظائف</a>
    <a href="#about">سياسة الخصوصية</a>
  </div>
</div>
<div class="container footer-bottom">
  <span>© ${new Date().getFullYear()} ${SETTINGS.store.name} — كل الحقوق محفوظة</span>
  <span>الدفع عند الاستلام · الشحن ${SETTINGS.shipping.days}</span>
</div>`;
}
