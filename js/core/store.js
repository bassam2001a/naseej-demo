// حالة السلة: تخزين + اشتراك + عمليات
const STORAGE_KEY = "naseej-cart";

let items = load();
const listeners = new Set();

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    /* التخزين مش متاح — السلة هتفضل في الذاكرة */
  }
}

function emit() {
  listeners.forEach((fn) => fn(items));
}

export function subscribe(fn) {
  listeners.add(fn);
  fn(items);
}

export function getItems() {
  return items;
}

export function add(productId, size, color, qty = 1) {
  const found = items.find(
    (it) => it.id === productId && it.size === size && it.color === color
  );
  if (found) found.qty += qty;
  else items.push({ id: productId, size, color, qty });
  persist();
  emit();
}

export function changeQty(index, delta) {
  const item = items[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty < 1) items.splice(index, 1);
  persist();
  emit();
}

export function remove(index) {
  items.splice(index, 1);
  persist();
  emit();
}

export function count() {
  return items.reduce((n, it) => n + it.qty, 0);
}

export function total(priceOf) {
  return items.reduce((sum, it) => {
    const price = priceOf(it.id);
    return price ? sum + price * it.qty : sum;
  }, 0);
}
