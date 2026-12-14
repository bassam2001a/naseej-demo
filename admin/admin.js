// ============================================================
// لوحة الإدارة: منتجات + عروض، والحفظ كوميت على GitHub مباشرة
// ============================================================
import {
  verifyAccess,
  readJson,
  writeFile,
  writeBinary,
  setToken,
  readSessionToken,
  clearToken,
  repoInfo,
} from "./github.js?v=4";
import { fileToWebp, blobToBase64, blobToDataUrl } from "./image.js?v=4";
import { makeAuth, decryptToken, readAuth, AUTH_PATH } from "./auth.js?v=4";

const CATALOG_PATH = "data/catalog.json";
const PROMOS_PATH = "data/promotions.json";

const state = {
  catalog: null,
  promos: { promotions: [] },
  editingProduct: null,
  editingPromo: null,
  newImageFile: null,
};

const $ = (id) => document.getElementById(id);

/* ---------------- أدوات صغيرة ---------------- */
let toastTimer = null;
function toast(text, ms = 2600) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), ms);
}

function setMsg(id, text, kind = "") {
  const el = $(id);
  el.textContent = text || "";
  el.className = `msg ${kind}`;
}

function splitList(value) {
  return String(value || "")
    .split(/[,،]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function catName(id) {
  const cat = (state.catalog?.categories || []).find((c) => c.id === id);
  return cat ? cat.name : id;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/* ---------------- الدخول: إيميل + باسورد ---------------- */
let currentAuth = null;

function showOnly(id) {
  ["setup", "login", "app"].forEach((key) => {
    $(key).hidden = key !== id;
  });
}

async function boot() {
  try {
    currentAuth = await readAuth();
  } catch (e) {
    currentAuth = null;
  }
  if (currentAuth && readSessionToken()) {
    try {
      await enterApp();
      return;
    } catch (e) {
      clearToken();
    }
  }
  if (!currentAuth) {
    showOnly("setup");
    return;
  }
  $("loginEmail").value = currentAuth.email || "";
  showOnly("login");
  $("loginPass").focus();
}

// إعداد أول مرة: الإيميل والباسورد اللي بسام بيختارهم بنفسه + التوكن مرة واحدة
$("setupBtn").addEventListener("click", async () => {
  const email = $("s_email").value.trim();
  const pass = $("s_pass").value;
  const pass2 = $("s_pass2").value;
  const token = $("s_token").value.trim();
  if (!email || !email.includes("@")) return setMsg("setupMsg", "اكتب إيميل صحيح", "err");
  if (pass.length < 8) return setMsg("setupMsg", "الباسورد ٨ حروف على الأقل", "err");
  if (pass !== pass2) return setMsg("setupMsg", "الباسورد مش متطابق", "err");
  if (!token) return setMsg("setupMsg", "الصق توكن GitHub (مرة واحدة بس وقت الإعداد)", "err");
  $("setupBtn").disabled = true;
  setMsg("setupMsg", "بيتحقق…");
  try {
    setToken(token, true);
    await verifyAccess();
    const auth = await makeAuth(email, pass, token);
    await writeFile(AUTH_PATH, JSON.stringify(auth, null, 2) + "\n", "إعداد دخول اللوحة");
    currentAuth = auth;
    $("s_token").value = "";
    $("s_pass").value = "";
    $("s_pass2").value = "";
    setMsg("setupMsg", "");
    await enterApp();
  } catch (e) {
    clearToken();
    setMsg("setupMsg", "التوكن مش شغال أو مفيهوش صلاحية كتابة على الريبو", "err");
  } finally {
    $("setupBtn").disabled = false;
  }
});

$("loginBtn").addEventListener("click", async () => {
  const email = $("loginEmail").value.trim();
  const pass = $("loginPass").value;
  if (!email || !pass) return setMsg("loginMsg", "اكتب الإيميل والباسورد", "err");
  $("loginBtn").disabled = true;
  setMsg("loginMsg", "بيدخل…");
  try {
    if (!currentAuth) currentAuth = await readAuth();
    if (!currentAuth) throw new Error("no-auth");
    if (String(currentAuth.email || "").toLowerCase() !== email.toLowerCase())
      throw new Error("bad-email");
    const token = await decryptToken(currentAuth, pass);
    setToken(token, true);
    await verifyAccess();
    $("loginPass").value = "";
    setMsg("loginMsg", "");
    await enterApp();
  } catch (e) {
    clearToken();
    setMsg("loginMsg", "الإيميل أو الباسورد غلط", "err");
  } finally {
    $("loginBtn").disabled = false;
  }
});

// دخول احتياطي بالتوكن (لو الباسورد اتنسي)
$("fallbackBtn").addEventListener("click", () => {
  $("fallbackWrap").hidden = !$("fallbackWrap").hidden;
});

$("fallbackGo").addEventListener("click", async () => {
  const token = $("fallbackToken").value.trim();
  if (!token) return setMsg("loginMsg", "الصق التوكن", "err");
  setToken(token, true);
  try {
    await enterApp();
    $("fallbackToken").value = "";
    setMsg("loginMsg", "");
  } catch (e) {
    clearToken();
    setMsg("loginMsg", "التوكن مش شغال", "err");
  }
});

$("logoutBtn").addEventListener("click", () => {
  clearToken();
  location.reload();
});

/* ---------------- تغيير الباسورد ---------------- */
$("passBtn").addEventListener("click", () => {
  $("passForm").hidden = !$("passForm").hidden;
  setMsg("passMsg", "");
});

$("passCancel").addEventListener("click", () => {
  $("passForm").hidden = true;
});

$("passSave").addEventListener("click", async () => {
  const p1 = $("np1").value;
  const p2 = $("np2").value;
  if (p1.length < 8) return setMsg("passMsg", "الباسورد ٨ حروف على الأقل", "err");
  if (p1 !== p2) return setMsg("passMsg", "الباسورد مش متطابق", "err");
  $("passSave").disabled = true;
  setMsg("passMsg", "بيحفظ…");
  try {
    const token = readSessionToken();
    const email = currentAuth ? currentAuth.email : "";
    const auth = await makeAuth(email, p1, token);
    await writeFile(AUTH_PATH, JSON.stringify(auth, null, 2) + "\n", "تغيير باسورد اللوحة");
    currentAuth = auth;
    $("np1").value = "";
    $("np2").value = "";
    setMsg("passMsg", "اتغير ✓", "ok");
    toast("الباسورد اتغير ✓");
    setTimeout(() => ($("passForm").hidden = true), 1400);
  } catch (e) {
    setMsg("passMsg", "مشكلة في الحفظ: " + e.message, "err");
  } finally {
    $("passSave").disabled = false;
  }
});

async function enterApp() {
  await verifyAccess();
  await loadData();
  showOnly("app");
  renderProducts();
  renderPromos();
}

async function loadData() {
  const catalog = await readJson(CATALOG_PATH);
  if (!catalog) throw new Error("data/catalog.json مش موجود في الريبو");
  const promos = await readJson(PROMOS_PATH);
  state.catalog = catalog.data;
  state.catalog.categories = state.catalog.categories || [];
  state.catalog.products = state.catalog.products || [];
  state.catalog.slides = state.catalog.slides || [];
  state.promos = promos ? promos.data : { promotions: [] };
  state.promos.promotions = state.promos.promotions || [];
}

/* ---------------- التابات ---------------- */
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t === tab));
    $("productsView").hidden = tab.dataset.tab !== "products";
    $("promosView").hidden = tab.dataset.tab !== "promos";
  });
});

/* ---------------- المنتجات ---------------- */
function renderProducts() {
  const list = $("productList");
  const products = state.catalog.products;
  $("productsCount").textContent = `${products.length} منتج`;

  list.innerHTML = products
    .map((p) => {
      const price = Number(p.price) || 0;
      const old = Number(p.old) || 0;
      return `
      <div class="row">
        <img src="../assets/${p.img}.webp" alt="" loading="lazy">
        <div>
          <div class="name">${p.name}</div>
          <div class="meta">${catName(p.cat)} · ${(p.sizes || []).join(" / ") || "بدون مقاسات"}</div>
          <div class="price">${price.toLocaleString("en-US")} ج.م${
            old > price ? ` <span class="muted"><s>${old.toLocaleString("en-US")}</s></span>` : ""
          }<span class="pill${p.available === false ? " off" : ""}">${
            p.available === false ? "غير متوفر" : "متوفر"
          }</span></div>
        </div>
        <div class="row-actions"><button data-edit="${p.id}">تعديل</button></div>
      </div>`;
    })
    .join("");

  list.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => openProductForm(btn.dataset.edit));
  });
}

$("addProductBtn").addEventListener("click", () => openProductForm(null));
$("productCancel").addEventListener("click", closeProductForm);

function openProductForm(id) {
  const form = $("productForm");
  const product = id ? state.catalog.products.find((p) => p.id === id) : null;
  state.editingProduct = product;
  state.newImageFile = null;

  $("productFormTitle").textContent = product ? `تعديل: ${product.name}` : "منتج جديد";
  $("p_id").value = product ? product.id : "";
  $("p_name").value = product ? product.name : "";
  $("p_price").value = product ? product.price : "";
  $("p_old").value = product && product.old ? product.old : "";
  $("p_sizes").value = product ? (product.sizes || []).join(", ") : "S, M, L, XL";
  $("p_colors").value = product ? (product.colors || []).join(", ") : "";
  $("p_desc").value = product ? product.desc || "" : "";
  $("p_available").checked = product ? product.available !== false : true;
  $("p_image").value = "";
  $("p_preview").src = product ? `../assets/${product.img}.webp` : "";
  $("productDelete").hidden = !product;
  setMsg("productMsg", "");

  const select = $("p_cat");
  select.innerHTML = state.catalog.categories
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join("");
  if (product) select.value = product.cat;

  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeProductForm() {
  $("productForm").hidden = true;
  state.editingProduct = null;
  state.newImageFile = null;
}

$("p_image").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  state.newImageFile = file;
  try {
    const blob = await fileToWebp(file);
    $("p_preview").src = await blobToDataUrl(blob);
  } catch (err) {
    setMsg("productMsg", "الصورة مش مفهومة — جرّب صورة تانية", "err");
  }
});

$("productForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button[type=submit]");
  const name = $("p_name").value.trim();
  const price = Number($("p_price").value);
  if (!name) return setMsg("productMsg", "اكتب اسم المنتج", "err");
  if (!(price > 0)) return setMsg("productMsg", "السعر لازم يكون أكبر من صفر", "err");

  const old = Number($("p_old").value) || 0;
  if (old && old < price) return setMsg("productMsg", "السعر قبل الخصم لازم يكون أكبر من السعر", "err");

  btn.disabled = true;
  setMsg("productMsg", "بيحفظ…");

  try {
    const product = state.editingProduct
      ? { ...state.editingProduct }
      : { id: `p${Date.now().toString(36)}`, img: "", colors: [], sizes: [] };

    product.name = name;
    product.cat = $("p_cat").value;
    product.price = price;
    if (old) product.old = old;
    else delete product.old;
    product.sizes = splitList($("p_sizes").value);
    product.colors = splitList($("p_colors").value);
    product.desc = $("p_desc").value.trim();
    product.available = $("p_available").checked;

    // صورة جديدة؟ تتحول webp وتترفع الأول
    if (state.newImageFile) {
      const blob = await fileToWebp(state.newImageFile);
      const base64 = await blobToBase64(blob);
      const imgName = product.img || product.id;
      product.img = imgName;
      await writeBinary(`assets/${imgName}.webp`, base64, `صورة منتج: ${product.name}`);
    }
    if (!product.img) product.img = product.id;

    if (state.editingProduct) {
      const index = state.catalog.products.findIndex((p) => p.id === product.id);
      state.catalog.products[index] = product;
    } else {
      state.catalog.products.unshift(product);
    }

    await saveCatalog(
      state.editingProduct ? `تعديل منتج: ${product.name}` : `منتج جديد: ${product.name}`
    );

    setMsg("productMsg", "اتحفظ ✓ — الموقع هيتحدث خلال دقيقة", "ok");
    toast("اتحفظ ✓");
    closeProductForm();
    renderProducts();
  } catch (err) {
    console.error(err);
    setMsg("productMsg", `مشكلة في الحفظ: ${err.message}`, "err");
  } finally {
    btn.disabled = false;
  }
});

$("productDelete").addEventListener("click", async () => {
  const product = state.editingProduct;
  if (!product) return;
  if (!confirm(`تحذف «${product.name}»؟ مش هيرجع إلا لو رجعته بإيدك.`)) return;
  try {
    state.catalog.products = state.catalog.products.filter((p) => p.id !== product.id);
    await saveCatalog(`حذف منتج: ${product.name}`);
    toast("اتحذف ✓");
    closeProductForm();
    renderProducts();
  } catch (err) {
    setMsg("productMsg", `مشكلة في الحذف: ${err.message}`, "err");
  }
});

async function saveCatalog(message) {
  await writeFile(CATALOG_PATH, JSON.stringify(state.catalog, null, 2) + "\n", message);
  await loadData();
}

/* ---------------- العروض ---------------- */
function promoScopeText(promo) {
  if (promo.scope === "all") return "كل المنتجات";
  if (promo.scope === "category") return `قسم ${catName(promo.target)}`;
  const product = state.catalog.products.find((p) => p.id === promo.target);
  return product ? product.name : "منتج";
}

function promoValueText(promo) {
  return promo.kind === "amount"
    ? `${Number(promo.value).toLocaleString("en-US")} ج.م`
    : `${promo.value}%`;
}

function promoState(promo) {
  if (promo.active === false) return { text: "متوقف", off: true };
  const now = Date.now();
  const start = promo.startsAt ? Date.parse(promo.startsAt) : null;
  const end = promo.endsAt ? Date.parse(`${promo.endsAt}T23:59:59`) : null;
  if (start && now < start) return { text: "لسه مبدأش", off: true };
  if (end && now > end) return { text: "خلص", off: true };
  return { text: "شغال", off: false };
}

function renderPromos() {
  const list = $("promoList");
  const promos = state.promos.promotions;
  $("promosCount").textContent = `${promos.length} عرض`;

  if (!promos.length) {
    list.innerHTML = '<p class="muted">مفيش عروض. اعمل عرض وهتلاقيه ظهر في الرئيسية وقت ما يشتغل.</p>';
    return;
  }

  list.innerHTML = promos
    .map((promo) => {
      const st = promoState(promo);
      return `
      <div class="row">
        <div class="thumb" style="width:52px;height:52px;display:grid;place-items:center;font-weight:700;color:#fff;background:var(--clay)">%</div>
        <div>
          <div class="name">${promo.name || "عرض"} — خصم ${promoValueText(promo)}</div>
          <div class="meta">${promoScopeText(promo)} · ${
            promo.startsAt || promo.endsAt
              ? `من ${promo.startsAt || "النهاردة"} لحد ${promo.endsAt || "مفتوح"}`
              : "من غير تاريخ"
          }${promo.banner && promo.banner.text ? ` · بانر: ${promo.banner.text}` : ""}</div>
          <span class="pill${st.off ? " off" : ""}">${st.text}</span>
        </div>
        <div class="row-actions"><button data-edit-promo="${promo.id}">تعديل</button></div>
      </div>`;
    })
    .join("");

  list.querySelectorAll("[data-edit-promo]").forEach((btn) => {
    btn.addEventListener("click", () => openPromoForm(btn.dataset.editPromo));
  });
}

$("addPromoBtn").addEventListener("click", () => openPromoForm(null));
$("promoCancel").addEventListener("click", () => ($("promoForm").hidden = true));

function fillTargets(scope, selected) {
  const wrap = $("r_targetWrap");
  const select = $("r_target");
  if (scope === "all") {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  const options =
    scope === "category"
      ? state.catalog.categories.map((c) => ({ id: c.id, name: c.name }))
      : state.catalog.products.map((p) => ({ id: p.id, name: p.name }));
  select.innerHTML = options.map((o) => `<option value="${o.id}">${o.name}</option>`).join("");
  if (selected) select.value = selected;
}

$("r_scope").addEventListener("change", () => fillTargets($("r_scope").value));

function openPromoForm(id) {
  const promo = id ? state.promos.promotions.find((p) => p.id === id) : null;
  state.editingPromo = promo;
  const form = $("promoForm");

  $("promoFormTitle").textContent = promo ? `تعديل: ${promo.name || "عرض"}` : "عرض جديد";
  $("r_id").value = promo ? promo.id : "";
  $("r_name").value = promo ? promo.name || "" : "";
  $("r_label").value = promo ? promo.label || "" : "عرض";
  $("r_scope").value = promo ? promo.scope || "all" : "all";
  $("r_kind").value = promo ? promo.kind || "percent" : "percent";
  $("r_value").value = promo ? promo.value : 10;
  $("r_start").value = promo ? promo.startsAt || "" : todayISO();
  $("r_end").value = promo ? promo.endsAt || "" : "";
  $("r_active").checked = promo ? promo.active !== false : true;
  $("r_bannerText").value = promo && promo.banner ? promo.banner.text || "" : "";
  $("r_bannerCta").value = promo && promo.banner ? promo.banner.cta || "" : "";
  $("r_bannerHref").value = promo && promo.banner ? promo.banner.href || "" : "";
  $("r_bannerTheme").value = promo && promo.banner ? promo.banner.theme || "" : "";
  $("promoDelete").hidden = !promo;
  setMsg("promoMsg", "");

  fillTargets($("r_scope").value, promo ? promo.target : null);

  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

$("promoForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button[type=submit]");
  const value = Number($("r_value").value);
  const scope = $("r_scope").value;
  if (!(value > 0)) return setMsg("promoMsg", "قيمة الخصم لازم تكون أكبر من صفر", "err");
  if ($("r_kind").value === "percent" && value > 90)
    return setMsg("promoMsg", "نسبة الخصم كبيرة أوي — خليها 90% أو أقل", "err");

  btn.disabled = true;
  setMsg("promoMsg", "بيحفظ…");

  try {
    const promo = state.editingPromo ? { ...state.editingPromo } : { id: `o${Date.now().toString(36)}` };
    promo.name = $("r_name").value.trim() || "عرض";
    promo.label = $("r_label").value.trim();
    promo.scope = scope;
    promo.target = scope === "all" ? "" : $("r_target").value;
    promo.kind = $("r_kind").value;
    promo.value = value;
    promo.startsAt = $("r_start").value || "";
    promo.endsAt = $("r_end").value || "";
    promo.active = $("r_active").checked;
    promo.banner = {
      text: $("r_bannerText").value.trim(),
      cta: $("r_bannerCta").value.trim(),
      href: $("r_bannerHref").value.trim(),
      theme: $("r_bannerTheme").value,
    };

    if (state.editingPromo) {
      const index = state.promos.promotions.findIndex((p) => p.id === promo.id);
      state.promos.promotions[index] = promo;
    } else {
      state.promos.promotions.unshift(promo);
    }

    await savePromos(state.editingPromo ? `تعديل عرض: ${promo.name}` : `عرض جديد: ${promo.name}`);

    setMsg("promoMsg", "اتحفظ ✓ — الموقع هيتحدث خلال دقيقة", "ok");
    toast("اتحفظ ✓");
    $("promoForm").hidden = true;
    renderPromos();
  } catch (err) {
    console.error(err);
    setMsg("promoMsg", `مشكلة في الحفظ: ${err.message}`, "err");
  } finally {
    btn.disabled = false;
  }
});

$("promoDelete").addEventListener("click", async () => {
  const promo = state.editingPromo;
  if (!promo) return;
  if (!confirm(`تحذف العرض «${promo.name}»؟`)) return;
  try {
    state.promos.promotions = state.promos.promotions.filter((p) => p.id !== promo.id);
    await savePromos(`حذف عرض: ${promo.name}`);
    toast("اتحذف ✓");
    $("promoForm").hidden = true;
    renderPromos();
  } catch (err) {
    setMsg("promoMsg", `مشكلة في الحذف: ${err.message}`, "err");
  }
});

async function savePromos(message) {
  await writeFile(PROMOS_PATH, JSON.stringify(state.promos, null, 2) + "\n", message);
  await loadData();
}

boot();
