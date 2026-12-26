/**
 * Trang ABOUT US: hiệu ứng khi cuộn (GSAP + ScrollTrigger).
 *  - Nền mờ đổi theo phần đang xem, thanh tiến độ mảnh trên cùng.
 *  - Tiêu đề: chữ viết tay "vẽ" ra, dòng chữ lớn trồi lên.
 *  - Chiếc bát (.anat): cảnh dính màn hình — cuộn để bát tách 3 tầng, từng tầng sáng lên kèm chữ,
 *    rồi ghép lại và hơi nóng thoát qua vết khuyết.
 *  - From clay (.aclay): cuộn dọc = 5 bước trượt ngang, thanh "Clay → Table" chạy theo.
 *  - Ảnh: mở màn (che dần), trôi nhẹ (parallax). Playlist: đĩa than trượt ra, bấm ▶ để quay.
 * Không có JS / bật "giảm chuyển động": mọi thứ hiện sẵn, bát tách sẵn, các bước làm bát vuốt ngang.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const one = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

/* ---------- Nền đổi theo phần đang xem ---------- */
const layers = $(".mbg__layer");
$<HTMLElement>("[data-bg]").forEach((sec) => {
  const i = Number(sec.dataset.bg);
  ScrollTrigger.create({
    trigger: sec,
    start: "top 55%",
    end: "bottom 55%",
    onToggle: (self) => self.isActive && layers.forEach((l, k) => l.classList.toggle("is-on", k === i)),
  });
});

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

  /* Tiêu đề trang: chạy ngay khi mở */
  const head = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
  head
    .fromTo(".ahub > .mkick", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1 }, 0)
    .fromTo(".ahub .ahead__script", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.4, ease: "power2.inOut" }, 0.15)
    .fromTo(".ahub .ahead__title .mline > span", { yPercent: 110 }, { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0.3)
    .fromTo(".ahub .aintro", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.7)
    .fromTo(".ahub .aidx__row", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.8)
    .fromTo(".ahub__photo", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.4 }, 0.95)
    .fromTo(".ahub__photo img", { "--zs": 1.18 }, { "--zs": 1, duration: 2.4, ease: "power3.out" }, 0.95);

  /* Tiêu đề các phần: hiện khi cuộn tới */
  $(".ahead").forEach((h) => {
    if (h.closest(".ahub")) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
    tl.fromTo(one(".ahead__script", h), { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.3, ease: "power2.inOut" }, 0).fromTo(
      $(".mline > span", h),
      { yPercent: 110 },
      { yPercent: 0, duration: 1.3, stagger: 0.1 },
      0.2,
    );
  });

  /* Các khối còn lại: hiện dần */
  const rest = $("[data-rv]").filter((el) => !el.closest(".ahub"));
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
    const fromRight = !!box.closest(".apiece--r");
    gsap.fromTo(
      box,
      { clipPath: fromRight ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: box, start: "top 82%", once: true } },
    );
  });

  anatomy();
  clay();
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
  const svg = sec && one<SVGSVGElement>(".bowl", sec);
  if (!sec || !svg) return;
  sec.classList.add("is-live");
  const items = $(".anat__item", sec);
  const dots = $(".anat__dots li", sec);
  const hint = one(".anat__hint", sec);
  const t1 = one(".bowl__tier--1", svg);
  const t2 = one(".bowl__tier--2", svg);

  // 0 → 0.14: tách ra · 0.14–0.78: từng tầng · 0.78 → 0.9: ghép lại · cuối: hơi thoát qua vết khuyết
  const cuts = [0.14, 0.36, 0.58, 0.78];
  let now = -2;
  const show = (step: number) => {
    if (step === now) return;
    now = step;
    items.forEach((el, i) => el.classList.toggle("is-on", i === step));
    dots.forEach((el, i) => el.classList.toggle("is-on", i === step));
    hint?.classList.toggle("is-gone", step >= 0);
    if (step >= 0 && step < 3) svg.dataset.focus = String(step + 1);
    else delete svg.dataset.focus;
    svg.classList.toggle("is-steam", step === 3);
    svg.classList.toggle("is-steam-top", step === 3);
  };
  show(-1);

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
  tl.to(t1, { y: -96, duration: 0.14 }, 0)
    .to(t2, { y: -50, duration: 0.14 }, 0.02)
    .fromTo(svg, { scale: 0.9, transformOrigin: "50% 70%" }, { scale: 1, duration: 0.16 }, 0)
    .to(t1, { y: 0, duration: 0.12 }, 0.78)
    .to(t2, { y: 0, duration: 0.12 }, 0.79)
    .to(svg, { scale: 1.04, duration: 0.12 }, 0.78)
    .to({}, { duration: 0.1 }, 0.9);
}

/* ---------- From clay to the table: trượt ngang ---------- */
function clay() {
  const sec = one(".aclay");
  const view = sec && one(".aclay__view", sec);
  const track = sec && one(".aclay__track", sec);
  const bar = sec && one(".aclay__bar b", sec);
  if (!sec || !view || !track) return;
  sec.classList.add("is-live");
  const dist = () => Math.max(0, track.scrollWidth - view.clientWidth);
  const size = () => sec.style.setProperty("--h", `calc(100svh + ${Math.round(dist() * 1.15)}px)`);
  size();
  ScrollTrigger.addEventListener("refreshInit", size);

  gsap.to(track, {
    x: () => -dist(),
    ease: "none",
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate: (self) => bar?.style.setProperty("--p", self.progress.toFixed(4)),
    },
  });
  // ảnh trong từng bước hơi phóng to khi trượt qua
  $(".astep__pic img", sec).forEach((img) => gsap.set(img, { scale: 1.08 }));
}

/* ---------- Đĩa than trượt ra khỏi bìa ---------- */
function vinyl() {
  const disc = one(".avinyl__disc");
  if (!disc) return;
  disc.style.setProperty("--out", "0%");
  ScrollTrigger.create({ trigger: disc, start: "top 80%", once: true, onEnter: () => disc.style.removeProperty("--out") });
}
