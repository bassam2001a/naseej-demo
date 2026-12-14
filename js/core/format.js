// تنسيق الأرقام والأسعار (العملة من settings)
import { SETTINGS } from "../data/settings.js";

export const CURRENCY = SETTINGS.currency.label;

export function money(n) {
  return Number(n || 0).toLocaleString("en-US");
}

export function withCurrency(n) {
  return `${money(n)} ${CURRENCY}`;
}

export function priceParts(p) {
  return { price: money(p.price), old: money(p.old), discount: discountOf(p) };
}

export function discountOf(p) {
  return Math.round(((p.old - p.price) / p.old) * 100);
}
