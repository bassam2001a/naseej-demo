// الفوتر
import { CATEGORIES } from "../data/catalog.js";

export function footerMarkup() {
  const catLinks = CATEGORIES.map((c) => `<a href="#${c.id}">${c.name}</a>`).join("\n      ");

  return `
<div class="container footer-grid">
  <div class="footer-brand">
    <span class="logo-mark">نسيج</span>
    <span class="logo-latin">NASEEJ</span>
    <p>ملابس بخامات مصرية وقَصّات مريحة. القاهرة، مصر.</p>
    <p class="footer-note">نسخة تجريبية للعرض — المنتجات والأسعار تجريبية والدفع غير مفعّل.</p>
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
    <a href="#about">تواصل معنا</a>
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
  <span>© 2026 نسيج — كل الحقوق محفوظة</span>
  <span>الدفع عند الاستلام · فودافون كاش · إنستاباي</span>
</div>`;
}
