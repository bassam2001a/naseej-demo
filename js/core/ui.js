// أدوات واجهة عامة: التوست، فتح/قفل الطبقات، وأنيميشن الظهور
let toastEl = null;
let toastTimer = null;

export function toast(message, duration = 2200) {
  if (!toastEl) toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), duration);
}

export function openLayer(el, scrim) {
  el.classList.add("is-open");
  el.setAttribute("aria-hidden", "false");
  if (scrim) scrim.classList.add("is-on");
}

export function closeLayer(el, scrim) {
  el.classList.remove("is-open");
  el.setAttribute("aria-hidden", "true");
  if (scrim) scrim.classList.remove("is-on");
}

// ظهور ناعم للعناصر أثناء النزول
export function initReveal(root = document) {
  const targets = root.querySelectorAll(
    ".card, .cat-card, .trust, .story-copy, .sec-head"
  );
  if (!("IntersectionObserver" in window)) return;

  // لو المستخدم مفعّل تقليل الحركة، المحتوى يظهر على طول من غير أنيميشن
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -40px 0px", threshold: 0.05 }
  );

  targets.forEach((t) => {
    t.classList.add("reveal");
    io.observe(t);
  });

  // شبكة أمان: لو حصل أي عطل في المراقب، المحتوى يظهر بعد شوية
  setTimeout(() => targets.forEach((t) => t.classList.add("is-in")), 2600);
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
