// السلايدر الرئيسي (الهيرو): ٣ سلايدات بكولاج صور ودايرة خصم
import { DATA } from "../data/store-data.js";

const arrowPrev =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 6l6 6-6 6"/></svg>';
const arrowNext =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>';

const AUTOPLAY_MS = 6500;

function slideMarkup(slide, index) {
  const tiles = slide.tiles
    .map(
      (img) =>
        `<div class="tile"><img src="assets/${img}.webp" alt="" loading="${index === 0 ? "eager" : "lazy"}" width="1000" height="1000"></div>`
    )
    .join("");

  return `
<div class="hero-slide theme-${slide.theme}${index === 0 ? " is-active" : ""}" data-slide="${index}">
  <div class="hero-inner container">
    <div class="hero-copy">
      <span class="hero-kicker">${slide.kicker}</span>
      <h1 class="hero-title">${slide.title}</h1>
      <p class="hero-sub">${slide.sub}</p>
      <div class="hero-cta">
        <a class="btn btn-light" href="#${slide.target}">${slide.cta}</a>
        <span class="hero-note">الدفع عند الاستلام</span>
      </div>
    </div>
    <div class="hero-collage">
      <span class="hero-badge">${slide.badge}</span>
      <div class="big"><img src="assets/${slide.big}.webp" alt="${slide.title}" width="1000" height="1000" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}></div>
      <div class="tiles">${tiles}</div>
    </div>
  </div>
</div>`;
}

export function heroMarkup() {
  const slides = DATA.slides.map(slideMarkup).join("");
  const dots = DATA.slides.map(
    (_, i) =>
      `<button class="dot${i === 0 ? " is-active" : ""}" data-goto="${i}" aria-label="الشريحة ${i + 1}"></button>`
  ).join("");

  return `
<section class="hero" id="hero" aria-label="عروض المتجر">
  <div class="hero-track">${slides}</div>
  <div class="hero-controls">
    <button class="hero-arrow" data-dir="-1" aria-label="الشريحة السابقة">${arrowPrev}</button>
    <div class="hero-dots">${dots}</div>
    <button class="hero-arrow" data-dir="1" aria-label="الشريحة التالية">${arrowNext}</button>
  </div>
</section>`;
}

export function initHero(root) {
  const hero = root.querySelector("#hero");
  const slides = Array.from(hero.querySelectorAll(".hero-slide"));
  const dots = Array.from(hero.querySelectorAll(".dot"));
  let current = 0;
  let timer = null;

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === current));
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(() => goTo(current + 1), AUTOPLAY_MS);
  }

  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      goTo(Number(dot.dataset.goto));
      startAuto();
    });
  });

  hero.querySelectorAll(".hero-arrow").forEach((btn) => {
    btn.addEventListener("click", () => {
      goTo(current + Number(btn.dataset.dir));
      startAuto();
    });
  });

  hero.addEventListener("mouseenter", stopAuto);
  hero.addEventListener("mouseleave", startAuto);

  // مع تقليل الحركة: من غير تبديل تلقائي (الشريحة بتتغير بالسهم أو النقطة)
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) startAuto();
}
