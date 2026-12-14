// ============================================================
// الطلبات — دالة placeOrder واحدة بتشتغل بأي طريقة استقبال
// يختارها المتجر في js/data/settings.js (settings.orders.mode)
// ============================================================
import { SETTINGS } from "../data/settings.js";
import * as cart from "./store.js";
import { byId, pricing } from "../data/store-data.js";
import { withCurrency } from "./format.js";

const ORDERS = SETTINGS.orders;
const CONTACT = SETTINGS.contact;

function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

// سطور الطلب من السلة
export function orderLines(items = cart.getItems()) {
  return items
    .map((it) => {
      const product = byId[it.id];
      if (!product) return null;
      return {
        id: it.id,
        name: product.name,
        size: it.size,
        color: it.color,
        qty: it.qty,
        price: pricing(product).price,
        line: pricing(product).price * it.qty,
      };
    })
    .filter(Boolean);
}

// الحساب: مجموع + شحن
export function orderTotals(items = cart.getItems()) {
  const lines = orderLines(items);
  const subtotal = lines.reduce((sum, l) => sum + l.line, 0);
  const freeShipping = subtotal >= SETTINGS.shipping.freeOver;
  const shipping = subtotal === 0 || freeShipping ? 0 : SETTINGS.shipping.flat;
  return { lines, subtotal, shipping, freeShipping, total: subtotal + shipping };
}

// نص الطلب الجاهز للإرسال (واتساب / إيميل / فورم)
export function orderText(customer = {}, totals = orderTotals()) {
  const rows = totals.lines.map(
    (l, i) => `${i + 1}) ${l.name} — ${l.size} · ${l.color} × ${l.qty} = ${withCurrency(l.line)}`
  );
  const customerRows = [
    customer.name ? `الاسم: ${customer.name}` : "",
    customer.phone ? `الموبايل: ${customer.phone}` : "",
    customer.address ? `العنوان: ${customer.address}` : "",
    customer.notes ? `ملاحظات: ${customer.notes}` : "",
  ].filter(Boolean);

  return [
    `طلب جديد من ${SETTINGS.store.name}`,
    "—————————————",
    ...rows,
    "—————————————",
    `المجموع: ${withCurrency(totals.subtotal)}`,
    `الشحن: ${totals.freeShipping ? "مجاني" : withCurrency(totals.shipping)}`,
    `الإجمالي: ${withCurrency(totals.total)}`,
    ...(customerRows.length ? ["—————————————", ...customerRows] : []),
  ].join("\n");
}

// نقطة واحدة للطلب — بترجع { ok, channel, url | endpoint, order }
export function placeOrder(customer = {}) {
  const items = cart.getItems();
  if (!items.length) {
    return { ok: false, reason: "cart_empty", message: SETTINGS.messages.cartEmpty };
  }
  if (!ORDERS.enabled) {
    return { ok: false, reason: "orders_disabled", message: SETTINGS.messages.ordersSoon };
  }

  const totals = orderTotals(items);
  const order = { ...totals, customer, text: orderText(customer, totals) };

  switch (ORDERS.mode) {
    case "whatsapp": {
      const number = digits(CONTACT.whatsapp);
      if (!number) {
        return { ok: false, reason: "missing_whatsapp", message: SETTINGS.messages.ordersSoon, order };
      }
      return {
        ok: true,
        channel: "whatsapp",
        url: `https://wa.me/${number}?text=${encodeURIComponent(order.text)}`,
        order,
      };
    }

    case "email": {
      const to = ORDERS.email || CONTACT.email;
      if (!to) {
        return { ok: false, reason: "missing_email", message: SETTINGS.messages.ordersSoon, order };
      }
      const subject = `طلب جديد — ${SETTINGS.store.name}`;
      return {
        ok: true,
        channel: "email",
        url: `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(order.text)}`,
        order,
      };
    }

    case "form": {
      if (!ORDERS.formEndpoint) {
        return { ok: false, reason: "missing_endpoint", message: SETTINGS.messages.ordersSoon, order };
      }
      return { ok: true, channel: "form", endpoint: ORDERS.formEndpoint, order };
    }

    default:
      return { ok: false, reason: "unknown_mode", message: SETTINGS.messages.ordersSoon, order };
  }
}

// لو الطريقة "form": بيبعت الطلب على لينك الفورم
export async function submitOrderForm(placed) {
  if (!placed || !placed.ok || placed.channel !== "form") return { ok: false };
  try {
    const res = await fetch(placed.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(placed.order),
    });
    return { ok: res.ok, status: res.status };
  } catch (e) {
    return { ok: false, reason: "network" };
  }
}
