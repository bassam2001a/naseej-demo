// التواصل مع GitHub: قراءة وكتابة ملفات الريبو
const OWNER = "bassam2001a";
const REPO = "naseej-demo";
const BRANCH = "main";
const TOKEN_KEY = "naseej_admin_token";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch (e) {
    return "";
  }
}

export function setToken(token, remember) {
  try {
    if (remember) localStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.setItem(TOKEN_KEY, token);
  } catch (e) {}
}

export function readSessionToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || "";
  } catch (e) {
    return "";
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
}

async function api(pathname, { method = "GET", body } = {}) {
  const token = readSessionToken();
  if (!token) throw new Error("مفيش توكن");
  const res = await fetch(`https://api.github.com${pathname}`, {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const info = await res.json().catch(() => ({}));
    const err = new Error(info.message || `GitHub ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// بيتأكد إن التوكن شغال وعنده صلاحية كتابة على الريبو
export async function verifyAccess() {
  const repo = await api(`/repos/${OWNER}/${REPO}`);
  if (!repo.permissions || !repo.permissions.push) {
    throw new Error("التوكن مفيهوش صلاحية كتابة على الريبو");
  }
  return repo.full_name;
}

function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function decodeBase64(b64) {
  const bin = atob(b64.replace(/\s/g, ""));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

// بيرجع { sha, text } أو null لو الملف مش موجود
export async function readFile(path) {
  try {
    // كاش-باستر: من غير كده القراءة بعد الكتابة ممكن ترجع نسخة قديمة وتضيّع تعديل قبلها
    const data = await api(`/repos/${OWNER}/${REPO}/contents/${path}?ref=${BRANCH}&t=${Date.now()}`);
    return { sha: data.sha, text: decodeBase64(data.content) };
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

export async function readJson(path) {
  const file = await readFile(path);
  return file ? { sha: file.sha, data: JSON.parse(file.text) } : null;
}

// كتابة نصية (JSON) — بيرجع كوميت
export async function writeFile(path, text, message) {
  const existing = await readFile(path);
  const body = {
    message,
    content: encodeBase64(text),
    branch: BRANCH,
    ...(existing ? { sha: existing.sha } : {}),
  };
  return api(`/repos/${OWNER}/${REPO}/contents/${path}`, { method: "PUT", body });
}

// رفع صورة (base64 جاهز) — بيرجع كوميت
export async function writeBinary(path, base64, message) {
  const existing = await readFile(path);
  const body = {
    message,
    content: base64,
    branch: BRANCH,
    ...(existing ? { sha: existing.sha } : {}),
  };
  return api(`/repos/${OWNER}/${REPO}/contents/${path}`, { method: "PUT", body });
}

export const repoInfo = { owner: OWNER, repo: REPO, branch: BRANCH };
