/**
 * Hiệu ứng chuyển động khi cuộn (GSAP + ScrollTrigger).
 * Hiệu ứng chỉ là chuyển tiếp: khi chạy xong, mọi chữ và ảnh nằm đúng vị trí thiết kế.
 *   [data-lines]   khối chữ: từng dòng trồi lên lần lượt
 *   [data-script]  chữ viết tay: hiện ra như đang được viết
 *   .pic[data-reveal="up|down|left|right"]  ảnh mở ra như tấm rèm
 * Người dùng bật "giảm chuyển động" trong máy → tắt hết hiệu ứng.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel)) as T[];

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Trang chủ có hai bản (mobile .cv và máy tính .dv), một bản luôn bị ẩn: chỉ gắn hiệu ứng cho phần đang hiện
const shown = (el: Element) => el.getClientRects().length > 0;
const hero = document.querySelector<HTMLElement>(".s-hero")!;
const sections = $<HTMLElement>(".sec");

/* ---------- Bộ đếm 01 / 11 và thanh tiến trình ---------- */

const roll = document.querySelector<HTMLElement>(".counter__roll");
if (roll) {
  sections.forEach((sec, i) => {
    ScrollTrigger.create({
      trigger: sec,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: (self) => {
        if (self.isActive)
          gsap.to(roll, { yPercent: (-100 * i) / sections.length, duration: reduce ? 0 : 0.9, ease: "expo.out" });
      },
    });
  });
}

gsap.to(".progress span", {
  scaleX: 1,
  ease: "none",
  scrollTrigger: { trigger: ".page", start: "top top", end: "bottom bottom", scrub: 0.4 },
});

if (reduce) {
  document.querySelector(".intro")?.remove();
} else {
  run();
}

function run() {
  const CLIP_HIDE = "inset(0% -10% 100% -10%)";
  const CLIP_SHOW = "inset(-60% -10% -60% -10%)";

  /* Khối chữ: từng dòng trồi lên sau một tấm che */
  const linesIn = (block: HTMLElement, vars: gsap.TweenVars = {}) => {
    const lns = $<HTMLElement>(".ln", block);
    const inner = lns.map((l) => l.firstElementChild as HTMLElement);
    const tl = gsap.timeline({ paused: true, onComplete: () => gsap.set(lns, { clearProps: "clipPath" }) });
    tl.fromTo(lns, { clipPath: CLIP_HIDE }, { clipPath: CLIP_SHOW, duration: 1.3, ease: "expo.out", stagger: 0.08 }, 0).fromTo(
      inner,
      { yPercent: 70 },
      { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.08, clearProps: "transform" },
      0,
    );
    if (vars.delay) tl.delay(vars.delay as number);
    return tl;
  };

  /* Chữ viết tay: lộ dần từ trái sang phải như đang viết */
  const WRITE_HIDE = "inset(-40% 100% -50% -10%)";
  const WRITE_SHOW = "inset(-40% -10% -50% -10%)";
  const writeIn = (el: HTMLElement) =>
    gsap.fromTo(el, { clipPath: WRITE_HIDE }, { clipPath: WRITE_SHOW, duration: 1.8, ease: "power2.inOut", paused: true });

  const onEnter = (el: Element, tween: gsap.core.Animation, start = "top 88%") =>
    ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => tween.play() });

  /* ---------- Màn mở đầu + trang 01 ---------- */
  const intro = document.querySelector<HTMLElement>(".intro");
  const html = document.documentElement;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  html.style.overflow = "hidden";

  const heroBlocks = $<HTMLElement>("[data-lines]", hero).filter(shown);
  const heroGlyphs = $<HTMLElement>("[data-script]", hero).filter(shown);
  const heroTweens = heroBlocks.map((b) => linesIn(b));
  const heroWrites = heroGlyphs.map((g) => writeIn(g));
  heroTweens.forEach((t) => t.progress(0));

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  if (intro) {
    tl.from(".intro__logo span", { yPercent: 110, duration: 1, stagger: 0.12 })
      .from(".intro__line", { scaleX: 0, duration: 0.9, ease: "power3.inOut" }, 0.25)
      .to(".intro__logo, .intro__line", { autoAlpha: 0, y: -12, duration: 0.5, ease: "power2.in" }, 1.15)
      .to(intro, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, 1.35)
      .add(() => intro.remove());
  }
  const t0 = intro ? 1.75 : 0;
  const heroBg = hero.querySelectorAll(".bg img, .dbg img");
  if (heroBg.length) tl.fromTo(heroBg, { scale: 1.3 }, { scale: 1, duration: 2.6, ease: "expo.out" }, t0 - 0.5);
  tl.add(() => {
    html.style.overflow = "";
  }, t0 + 0.2);
  // Tiêu đề trước, rồi các dòng nhỏ, rồi chữ viết tay
  heroTweens.forEach((tw, i) => tl.add(() => tw.play(), t0 + (heroBlocks[i].classList.contains("hero__title") ? 0 : 0.5 + i * 0.08)));
  heroWrites.forEach((w, i) => tl.add(() => w.play(), t0 + 0.9 + i * 0.2));
  tl.from(".scroll-hint", { autoAlpha: 0, duration: 1 }, t0 + 1.4);

  /* ---------- Các trang còn lại ---------- */
  const rest = (sel: string) => $<HTMLElement>(sel).filter((el) => !hero.contains(el) && shown(el));

  rest("[data-lines]").forEach((el) => {
    const tw = linesIn(el);
    tw.progress(0);
    // bản máy tính: chữ nằm sát đáy slide → bắt đầu sớm hơn
    onEnter(el, tw, el.closest(".dv") ? "top 98%" : "top 88%");
  });
  rest("[data-script]").forEach((el) => onEnter(el, writeIn(el), el.closest(".dv") ? "top 96%" : "top 86%"));

  // Ảnh: mở như tấm rèm, ảnh bên trong thu nhỏ dần về đúng khung
  const from: Record<string, string> = {
    up: "inset(100% 0% 0% 0%)",
    down: "inset(0% 0% 100% 0%)",
    left: "inset(0% 100% 0% 0%)",
    right: "inset(0% 0% 0% 100%)",
  };
  $<HTMLElement>(".pic").filter(shown).forEach((pic) => {
    const img = pic.querySelector("img");
    const dir = pic.dataset.reveal ?? "up";
    if (!img || dir === "none" || !from[dir]) return;
    const t = gsap.timeline({ scrollTrigger: { trigger: pic, start: "top 88%", once: true } });
    t.fromTo(pic, { clipPath: from[dir] }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }).fromTo(
      img,
      { scale: 1.35 },
      { scale: 1, duration: 2.2, ease: "expo.out" },
      0.15,
    );
  });

  // Nền mờ: trôi chậm hơn nội dung (chiều sâu)
  sections.forEach((sec) => {
    const bg = sec.querySelector(".bg");
    if (!bg || sec === hero) return;
    gsap.fromTo(
      bg,
      { yPercent: -9 },
      { yPercent: 9, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });
  // Trang 01: nền đứng lại, nội dung trôi lên và mờ đi khi cuộn qua
  gsap.to(hero.querySelectorAll(".cv, .dv > :not(.dbg)"), {
    yPercent: -8,
    autoAlpha: 0.25,
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(hero.querySelector(".bg"), {
    yPercent: 14,
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  });

  /* ---------- Hiệu ứng riêng (đi qua đúng vị trí thiết kế khi trang ở giữa màn hình) ---------- */
  const drift = (sel: string, from: gsap.TweenVars, to: gsap.TweenVars, trigger: string) =>
    gsap.fromTo(sel, from, {
      ...to,
      ease: "none",
      scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: 0.6 },
    });

  // 02: đôi tay lơ lửng trên mặt biển
  drift(".p2-hands", { yPercent: 10, rotate: -1.5 }, { yPercent: -10, rotate: 1.5 }, ".s-welcome");

  // 05 + 07: hai ảnh trượt ngược chiều nhau khi cuộn (gặp nhau ở đúng vị trí thiết kế)
  //   05: đôi tay nặn đất + bát 3 tầng · 07: ly thuỷ tinh + bát gốm
  //   (độ trượt tính theo chiều cao ảnh, để trang dài hay ngắn thì ảnh cũng lệch nhau như nhau)
  const pair = (secSel: string, aSel: string, bSel: string) => {
    const sec = document.querySelector<HTMLElement>(secSel);
    const img = document.querySelector<HTMLElement>(aSel);
    if (!sec || !img) return;
    const shift = () => img.offsetHeight * 0.3;
    const opts = { ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } };
    gsap.fromTo(aSel, { y: () => shift() }, { y: () => -shift(), ...opts });
    gsap.fromTo(bSel, { y: () => -shift() }, { y: () => shift(), ...opts });
  };
  pair(".s-clay", ".p5-hands", ".p5-bowls");
  pair(".s-roots", ".p7-cups", ".p7-bowls");

  // 06: vòng tròn nở ra từ tâm (bản mobile .p6-circle, bản máy tính .d6-circle)
  [
    [".p6-circle", ".p6-circle"],
    [".d6-circle", ".s-less .dv"],
  ].forEach(([el, trigger]) => {
    const e = document.querySelector(el);
    if (!e || !shown(e)) return;
    const st = { trigger, start: "top 95%", end: "center 55%", scrub: 0.8 };
    gsap.fromTo(el, { clipPath: "circle(8% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", ease: "power1.out", scrollTrigger: st });
    gsap.fromTo(`${el} img`, { rotate: -12, scale: 1.15 }, { rotate: 0, scale: 1, ease: "power1.out", scrollTrigger: { ...st } });
  });

  // 08: ảnh lùi xa dần như đang thở ra
  drift(".p8-img picture", { scale: 1.2 }, { scale: 1 }, ".s-philo");
  drift(".d8-img picture", { scale: 1.2 }, { scale: 1 }, ".s-philo");

  // Ảnh lười tải (lazy) có thể đổi chiều cao → tính lại vị trí
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
