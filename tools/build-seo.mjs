// ============================================================
// بيولّد كل حاجات السيو من مصدر واحد:
//   - وسوم الـ head في index.html (title / description / OG / Twitter / canonical / أيقونات)
//   - JSON-LD (المتجر + المنتجات)
//   - sitemap.xml / robots.txt / 404.html / manifest.webmanifest
// شغّله بعد أي تعديل في js/data/settings.js أو data/catalog.json:
//   node tools/build-seo.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SETTINGS } from "../js/data/settings.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));

// بيانات المتجر (بيتكتبوا من لوحة الإدارة)
const {
  categories: CATEGORIES,
  products: PRODUCTS,
  slides: SLIDES,
} = readJson("data/catalog.json");
const base = SETTINGS.siteUrl.endsWith("/") ? SETTINGS.siteUrl : SETTINGS.siteUrl + "/";
const abs = (p) => new URL(p, base).href;
const S = SETTINGS.store;
const CUR = SETTINGS.currency;

const description =
  `${S.name}: ${S.tagline}. حريمي ورجالي وأطفال وإكسسوارات، ` +
  `شحن ${SETTINGS.shipping.days} ${SETTINGS.shipping.coverage}، والدفع عند الاستلام.`;
const title = `${S.name} — ${S.tagline}`;
const heroImage = `assets/${SLIDES[0].big}.webp`;

const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || "";

// ---------- وسوم الـ head ----------
const head = `<!-- SEO:HEAD START — بيتولد من js/data/settings.js + data/catalog.json بـ node tools/build-seo.mjs -->
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#A65B3E">
<meta name="robots" content="${SETTINGS.indexing ? "index, follow, max-image-preview:large" : "noindex, nofollow"}">
<link rel="canonical" href="${base}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/icon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="preload" as="image" href="${heroImage}" fetchpriority="high">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${S.name}">
<meta property="og:locale" content="ar_EG">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${base}">
<meta property="og:image" content="${abs("assets/og-image.png")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${S.name} — ${S.tagline}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${abs("assets/og-image.png")}">
<!-- SEO:HEAD END -->`;

// ---------- JSON-LD ----------
const social = [
  SETTINGS.contact.instagram,
  SETTINGS.contact.facebook,
  SETTINGS.contact.tiktok,
].filter(Boolean);

const store = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  "@id": abs("#store"),
  name: S.name,
  alternateName: S.nameLatin,
  url: base,
  logo: abs("assets/icon-512.png"),
  image: abs("assets/og-image.png"),
  description,
  currenciesAccepted: CUR.code,
  paymentAccepted: "Cash on Delivery",
  areaServed: { "@type": "Country", name: "EG" },
  address: {
    "@type": "PostalAddress",
    addressCountry: "EG",
    addressLocality: "القاهرة",
  },
  ...(SETTINGS.contact.whatsapp
    ? { telephone: "+" + String(SETTINGS.contact.whatsapp).replace(/\D/g, "") }
    : {}),
  ...(social.length ? { sameAs: social } : {}),
};

const productList = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: `${S.name} — المنتجات`,
  numberOfItems: PRODUCTS.length,
  itemListElement: PRODUCTS.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Product",
      name: p.name,
      sku: p.id,
      image: abs(`assets/${p.img}.webp`),
      description: p.desc,
      category: catName(p.cat),
      brand: { "@type": "Brand", name: S.name },
      offers: {
        "@type": "Offer",
        price: p.price,
        priceCurrency: CUR.code,
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: abs(`#${p.cat}`),
      },
    },
  })),
};

const jsonld = `<!-- SEO:JSONLD START — بيانات منظمة (Store + المنتجات) -->
<script type="application/ld+json">
${JSON.stringify(store, null, 2)}
</script>
<script type="application/ld+json">
${JSON.stringify(productList, null, 2)}
</script>
<!-- SEO:JSONLD END -->`;

// ---------- حقن في index.html ----------
const indexPath = path.join(root, "index.html");
let html = fs.readFileSync(indexPath, "utf8");
const swap = (src, start, end, next) => {
  const re = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!re.test(src)) throw new Error(`مش لاقي علامة ${start} في index.html`);
  return src.replace(re, next);
};
html = swap(html, "<!-- SEO:HEAD START", "<!-- SEO:HEAD END -->", head);
html = swap(html, "<!-- SEO:JSONLD START", "<!-- SEO:JSONLD END -->", jsonld);
fs.writeFileSync(indexPath, html);

// ---------- sitemap + robots ----------
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${base}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`
);

fs.writeFileSync(
  path.join(root, "robots.txt"),
  SETTINGS.indexing
    ? `User-agent: *
Allow: /
Disallow: /404.html

Sitemap: ${abs("sitemap.xml")}
`
    : `User-agent: *
Disallow: /

# الفهرسة مقفولة مؤقتًا (settings.indexing = false).
# لما المحتوى يبقى جاهز: خليها true وبعدين node tools/build-seo.mjs
# Sitemap: ${abs("sitemap.xml")}
`
);

// ---------- manifest ----------
fs.writeFileSync(
  path.join(root, "manifest.webmanifest"),
  JSON.stringify(
    {
      name: S.name,
      short_name: S.name,
      description,
      lang: "ar",
      dir: "rtl",
      start_url: base,
      scope: base,
      display: "standalone",
      background_color: "#F4E7DD",
      theme_color: "#A65B3E",
      icons: [
        { src: "assets/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "assets/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "assets/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    null,
    2
  ) + "\n"
);

// ---------- 404 ----------
fs.writeFileSync(
  path.join(root, "404.html"),
  `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>الصفحة مش موجودة — ${S.name}</title>
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="${abs("assets/favicon.svg")}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  :root { --sand:#F4E7DD; --cream:#FBF4EC; --ink:#4A3730; --deep:#3B2A24; --clay:#A65B3E; --gold:#B98A4B; --muted:#8A7365; }
  * { box-sizing: border-box; }
  body { margin:0; min-height:100vh; display:grid; place-items:center; background:var(--sand); color:var(--ink);
         font-family:"Readex Pro","Segoe UI",Tahoma,sans-serif; line-height:1.7; padding:24px; text-align:center; }
  .card { background:var(--cream); border:1px solid rgba(74,55,48,.12); border-radius:18px; padding:44px 32px; max-width:520px;
          box-shadow:0 18px 40px rgba(59,42,36,.12); }
  .logo { font-size:26px; font-weight:700; color:var(--gold); }
  .latin { font-size:10px; letter-spacing:5px; color:var(--muted); margin-top:2px; }
  .code { font-size:64px; font-weight:700; color:var(--deep); line-height:1.1; margin:18px 0 4px; }
  h1 { font-size:19px; margin:0 0 8px; color:var(--deep); }
  p { margin:0 0 22px; font-size:14.5px; color:var(--muted); }
  .btns { display:flex; gap:10px; justify-content:center; flex-wrap:wrap; }
  a.btn { display:inline-block; padding:11px 22px; border-radius:999px; font-size:14px; font-weight:600; text-decoration:none; }
  a.solid { background:var(--clay); color:#fff; }
  a.outline { border:1px solid rgba(74,55,48,.25); color:var(--ink); }
</style>
</head>
<body>
  <div class="card">
    <div class="logo">${S.name}</div>
    <div class="latin">${S.nameLatin}</div>
    <div class="code">404</div>
    <h1>الصفحة اللي بتدور عليها مش موجودة</h1>
    <p>يمكن اللينك قديم أو فيه غلطة في الحروف.</p>
    <div class="btns">
      <a class="btn solid" href="${base}">الرئيسية</a>
      <a class="btn outline" href="${base}#cats">الأقسام</a>
    </div>
  </div>
</body>
</html>
`
);

console.log("تم: head + JSON-LD + sitemap.xml + robots.txt + manifest.webmanifest + 404.html");
console.log(`عنوان الصفحة: ${title}`);
console.log(`عدد المنتجات في JSON-LD: ${PRODUCTS.length}`);
