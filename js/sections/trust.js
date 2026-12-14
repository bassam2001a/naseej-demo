// شريط الثقة (شحن / دفع عند الاستلام / استبدال / دعم)
const items = [
  {
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></svg>',
    title: "شحن 2 إلى 4 أيام",
    note: "لكل محافظات مصر",
  },
  {
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M2.5 10.5h19"/></svg>',
    title: "الدفع عند الاستلام",
    note: "كاش أو فودافون كاش",
  },
  {
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>',
    title: "استبدال 14 يوم",
    note: "من غير أسئلة",
  },
  {
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0-9 9v5a2 2 0 0 0 2 2h2v-6H5"/><path d="M21 17v-5a9 9 0 0 0-9-9"/><path d="M19 19h-2v-6h2"/></svg>',
    title: "دعم على واتساب",
    note: "من 10ص لـ 10م",
  },
];

export function trustMarkup() {
  const cards = items
    .map(
      (item) => `
    <div class="trust-item">
      ${item.icon}
      <div><b>${item.title}</b><span>${item.note}</span></div>
    </div>`
    )
    .join("");

  return `
<section class="container">
  <div class="trust">${cards}
  </div>
</section>`;
}
