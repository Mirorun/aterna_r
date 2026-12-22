export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const storage = {
  get(key, fallback = null) {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};
let toastTimer;
export function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("visible"), 4200);
}
export function openDialog(el) {
  if (!el.open) {
    el.showModal();
    document.body.classList.add("dialog-open");
  }
}
export function initDialogs() {
  $$("dialog").forEach((d) => {
    d.addEventListener("close", () =>
      document.body.classList.remove("dialog-open"),
    );
    d.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) d.close();
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          d.close();
      }
    });
  });
}
export function setPortrait(img, meta, name, { personal = false } = {}) {
  clearTimeout(img._fallbackTimer);
  img.onerror = null;
  img.onload = null;
  img.alt = name + " " + (personal ? "개인 설정 초상화" : "원본 초상화");
  const local = new URL("./" + meta.image, document.baseURI).href;
  const saved = personal
    ? storage.get("aeterna_fixed_portrait_v2_" + meta.id)
    : null;
  let fallback = false;
  const useLocal = () => {
    if (fallback) return;
    fallback = true;
    clearTimeout(img._fallbackTimer);
    img.src = local;
  };
  img.onerror = () => {
    if (!fallback) {
      useLocal();
    } else {
      img.onerror = null;
      toast(
        name + " 초상화를 불러오지 못했습니다. 원본 파일 경로를 확인해 주세요.",
      );
    }
  };
  img.onload = () => {
    clearTimeout(img._fallbackTimer);
  };
  img.src = saved || local;
  if (img.src !== local) img._fallbackTimer = setTimeout(useLocal, 4000);
  else fallback = true;
}
export function bindPortraits(root, data, catalog) {
  $$("img[data-portrait]", root).forEach((img) => {
    const id = img.dataset.portrait;
    const m=catalog[id];
    if(m.thumb){img.onerror=()=>{img.onerror=null;setPortrait(img,{...m,id},data[id].koreanName)};img.src=new URL("./"+m.thumb,document.baseURI).href;img.alt=data[id].koreanName+" 초상화";}else setPortrait(img,{...m,id},data[id].koreanName);
  });
}
