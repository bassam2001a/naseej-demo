// تنسيق الأرقام والأسعار
export function money(n) {
  return n.toLocaleString("en-US");
}

export function priceParts(p) {
  return { price: money(p.price), old: money(p.old), discount: discountOf(p) };
}

export function discountOf(p) {
  return Math.round(((p.old - p.price) / p.old) * 100);
}
