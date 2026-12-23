/**
 * Hai ngôn ngữ của web:
 *  - Tiếng Hàn (ko): bản chính, ở địa chỉ gốc —  /, /menu/, /contact/
 *  - Tiếng Anh (en): ở /en/  —  /en/, /en/menu/, /en/contact/
 *  - Tiếng Việt (vi): ở /vi/  —  /vi/, /vi/menu/, /vi/contact/
 * Thêm ngôn ngữ mới (vd. tiếng Việt): thêm vào LANGS + NAMES, tạo thư mục src/pages/<mã>/ như src/pages/en/,
 * rồi thêm chữ cho ngôn ngữ đó trong src/data/*.json.
 */
export const LANGS = ["ko", "en", "vi"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT: Lang = "ko";

/** Tên hiển thị trong ô chọn ngôn ngữ */
export const NAMES: Record<Lang, { short: string; long: string }> = {
  ko: { short: "KO", long: "한국어" },
  en: { short: "EN", long: "English" },
  vi: { short: "VI", long: "Tiếng Việt" },
};
export const LOCALE: Record<Lang, string> = { ko: "ko_KR", en: "en_US", vi: "vi_VN" };

export const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");

/** Đường dẫn tới một trang ("" = trang chủ, "menu/", "contact/") theo ngôn ngữ */
export const href = (lang: Lang, page = "") => BASE + (lang === DEFAULT ? "" : `${lang}/`) + page.replace(/^\//, "");

/** Ngôn ngữ + trang hiện tại, đọc từ địa chỉ */
export function where(url: URL): { lang: Lang; page: string } {
  let rest = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) : url.pathname.replace(/^\//, "");
  const first = rest.split("/")[0] as Lang;
  if (first !== DEFAULT && (LANGS as readonly string[]).includes(first)) {
    return { lang: first, page: rest.slice(first.length + 1) };
  }
  return { lang: DEFAULT, page: rest };
}

/** Chọn chữ theo ngôn ngữ: { ko: "...", en: "..." } → chữ; chuỗi thường giữ nguyên */
export function pick<T>(v: T | Partial<Record<Lang, T>>, lang: Lang): T {
  if (v && typeof v === "object" && !Array.isArray(v) && (lang in (v as object) || DEFAULT in (v as object))) {
    const o = v as Partial<Record<Lang, T>>;
    return (o[lang] ?? o.en ?? o[DEFAULT]) as T;
  }
  return v as T;
}
