// ============================================================
// دخول اللوحة: إيميل + باسورد.
// الباسورد مش بيتخزن — بيتحول مفتاح (PBKDF2) بيفك تشفير توكن GitHub
// المتخزن مشفّر في admin/auth.json. باسورد غلط = فك التشفير يفشل.
// ============================================================
const AUTH_PATH = "admin/auth.json";
const ITER = 250000;

function toB64(buf) {
  const bytes = new Uint8Array(buf);
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s);
}

function fromB64(str) {
  const bin = atob(String(str || "").replace(/\s/g, ""));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function deriveKey(password, salt, iter) {
  const base = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// بيعمل ملف الإعداد: الإيميل + توكن مشفّر بالباسورد
export async function makeAuth(email, password, token) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, ITER);
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(token)
  );
  return {
    version: 1,
    email: String(email || "").trim(),
    kdf: { algo: "PBKDF2-SHA256", iter: ITER, salt: toB64(salt) },
    token: { iv: toB64(iv), ct: toB64(ct) },
  };
}

// بيرجّع التوكن لو الباسورد صح، وبيرمي error لو غلط
export async function decryptToken(auth, password) {
  const salt = fromB64(auth.kdf.salt);
  const iv = fromB64(auth.token.iv);
  const key = await deriveKey(password, salt, auth.kdf.iter || ITER);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    fromB64(auth.token.ct)
  );
  return new TextDecoder().decode(plain);
}

export async function readAuth() {
  const res = await fetch(`${AUTH_PATH.split("/").pop()}?t=${Date.now()}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`auth.json: ${res.status}`);
  return res.json();
}

export { AUTH_PATH };
