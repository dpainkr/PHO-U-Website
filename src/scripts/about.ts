/**
 * Trang ABOUT US (PHO U Journal): hiệu ứng khi cuộn (GSAP + ScrollTrigger).
 *  - Bìa: ảnh thu nhỏ dần, tên tạp chí và tiêu đề trồi lên. Thanh tiến độ đọc trên cùng.
 *  - Tiêu đề mọi trang: dòng chữ lớn trồi lên, chữ viết tay "vẽ" ra.
 *  - Ảnh: tấm che kéo mở, trôi nhẹ (parallax).
 *  - Chiếc bát (.anat, ảnh thật 3 tầng): cảnh dính màn hình — cuộn để bát tách 3 tầng, từng tầng sáng lên kèm chữ,
 *    cuối cùng hơi nóng thoát qua vết khuyết.
 *  - Playlist: đĩa than trượt ra, bấm ▶ để quay.
 * Không có JS / bật "giảm chuyển động": mọi thứ hiện sẵn, bát tách sẵn.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const one = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

/* ---------- Playlist: nút phát (đĩa quay + sóng nhạc) ---------- */
const player = one(".aplayer");
const btn = one<HTMLButtonElement>(".aplayer__btn");
if (player && btn) {
  const first = one(".atrack", player);
  btn.addEventListener("click", () => {
    const on = player.dataset.playing !== "true";
    player.dataset.playing = String(on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", (on ? btn.dataset.pause : btn.dataset.play) || "");
    first?.classList.toggle("is-now", on);
  });
}

if (!reduce) run();

function run() {
  /* Thanh tiến độ */
  gsap.to(".aprog i", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* Bìa: chạy ngay khi mở */
  const head = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.1 });
  head
    .fromTo(".jcover__pic img", { "--zs": 1.16 }, { "--zs": 1, duration: 2.8, ease: "power3.out" }, 0)
    .fromTo(".jcover__name span", { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.6, stagger: 0.12 }, 0.2)
    .fromTo(".jcover__row", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 0.6)
    .fromTo(".jcover__vert", { autoAlpha: 0, y: -20 }, { autoAlpha: 0.85, y: 0, duration: 1.4 }, 0.8)
    .fromTo(".jcover__lines .mkick", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.7)
    .fromTo(".jcover__title .mline > span", { yPercent: 110 }, { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0.8)
    .fromTo(".jcover__lines li, .jcover__open", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07 }, 1.1);
  // ảnh bìa lùi chậm hơn khi cuộn đi
  gsap.to(".jcover__pic", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".jcover", start: "top top", end: "bottom top", scrub: true } });

  /* Chữ lớn của các trang: trồi lên khi cuộn tới */
  $(".mline").forEach((m) => {
    if (m.closest(".jcover")) return;
    gsap.fromTo(one(":scope > span", m), { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: m, start: "top 90%", once: true } });
  });
  $(".ahead__script").forEach((g) =>
    gsap.fromTo(
      g,
      { clipPath: "inset(-20% 100% -20% 0%)" },
      { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.3, ease: "power2.inOut", scrollTrigger: { trigger: g, start: "top 90%", once: true } },
    ),
  );
  /* Chữ "Hands / Time / Fire" trôi chậm hơn trang một chút */
  $(".jchap__word").forEach((w) =>
    gsap.fromTo(w, { y: 30 }, { y: -30, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: true } }),
  );

  /* Các khối còn lại: hiện dần */
  const rest = $("[data-rv]");
  gsap.set(rest, { autoAlpha: 0 });
  ScrollTrigger.batch(rest, {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: "expo.out" }),
  });
  $(".crule").forEach((r) =>
    gsap.fromTo(r, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: r, start: "top 90%", once: true } }),
  );

  /* Ảnh trôi nhẹ khi cuộn */
  $("[data-par]").forEach((box) => {
    const img = one("img", box);
    if (!img) return;
    gsap.set(img, { "--zs": 1.14 });
    gsap.fromTo(img, { "--py": "-5%" }, { "--py": "5%", ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* Ảnh đồ dùng: tấm che kéo lên / sang khi cuộn tới */
  $("[data-wipe]").forEach((box) => {
    const fromRight = !!box.closest(".apiece--r, .jfig--c, .jport__fig--3");
    const fromBottom = !!box.closest(".jfig--a, .jport__fig--1, .jport__fig--2");
    gsap.fromTo(
      box,
      { clipPath: fromBottom ? "inset(100% 0% 0% 0%)" : fromRight ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: box, start: "top 82%", once: true } },
    );
  });

  anatomy();
  vinyl();

  /* Cuối trang */
  const end = one(".cend__script");
  if (end)
    gsap.fromTo(
      end,
      { clipPath: "inset(-20% 100% -20% 0%)" },
      { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.5, ease: "power2.inOut", scrollTrigger: { trigger: end, start: "top 88%", once: true } },
    );

  // ảnh tải xong làm đổi chiều cao trang → tính lại vị trí các cảnh
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

/* ---------- Chiếc bát tách tầng ---------- */
function anatomy() {
  const sec = one(".anat");
  const bowl = sec && one(".bowl", sec);
  if (!sec || !bowl) return;
  sec.classList.add("is-live");
  const items = $(".anat__item", sec);
  const dots = $(".anat__dots li", sec);
  const hint = one(".anat__hint", sec);
  const t1 = one(".bowl__tier--1", bowl);
  const t2 = one(".bowl__tier--2", bowl);

  // 0 → 0.14: tách ra · 0.14–0.78: từng tầng sáng lên · cuối: hơi thoát qua vết khuyết
  const cuts = [0.14, 0.36, 0.58, 0.78];
  let now = -2;
  const show = (step: number) => {
    if (step === now) return;
    now = step;
    items.forEach((el, i) => el.classList.toggle("is-on", i === step));
    dots.forEach((el, i) => el.classList.toggle("is-on", i === step));
    hint?.classList.toggle("is-gone", step >= 0);
    if (step >= 0 && step < 3) bowl.dataset.focus = String(step + 1);
    else delete bowl.dataset.focus;
    bowl.classList.toggle("is-steam", step === 3);
  };
  show(-1);

  // Lúc đầu các tầng xếp sát nhau (khoảng cách còn một nửa), cuộn thì tách ra (xem about.css → .bowl__tier)
  const near = { t1: 27, t2: 10 };
  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        const p = self.progress;
        show(p < cuts[0] ? -1 : p < cuts[1] ? 0 : p < cuts[2] ? 1 : p < cuts[3] ? 2 : 3);
      },
    },
  });
  tl.fromTo(t1, { yPercent: near.t1 }, { yPercent: 0, duration: 0.14 }, 0)
    .fromTo(t2, { yPercent: near.t2 }, { yPercent: 0, duration: 0.14 }, 0.02)
    .fromTo(bowl, { scale: 0.95, transformOrigin: "50% 80%" }, { scale: 1, duration: 0.16 }, 0)
    .to(bowl, { scale: 1.03, duration: 0.12 }, 0.78)
    .to({}, { duration: 0.1 }, 0.9);
}

/* ---------- Đĩa than trượt ra khỏi bìa ---------- */
function vinyl() {
  const disc = one(".avinyl__disc");
  if (!disc) return;
  disc.style.setProperty("--out", "0%");
  ScrollTrigger.create({ trigger: disc, start: "top 80%", once: true, onEnter: () => disc.style.removeProperty("--out") });
}
