/**
 * Hiệu ứng chuyển động khi cuộn (GSAP + ScrollTrigger + SplitText).
 * Thuộc tính trong HTML quyết định hiệu ứng của từng phần tử:
 *   data-split   chữ hiện ra theo từng dòng
 *   data-script  chữ viết tay hiện ra như đang được viết
 *   data-fade    hiện mờ dần
 *   .pic[data-reveal="up|down|left|right"]  ảnh mở ra như tấm rèm
 * Người dùng bật "giảm chuyển động" trong máy → tắt hết hiệu ứng.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel)) as T[];

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
          gsap.to(roll, {
            yPercent: (-100 * i) / sections.length,
            duration: reduce ? 0 : 0.9,
            ease: "expo.out",
          });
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
  /* ---------- Chữ theo dòng ---------- */
  const splitLines = (el: HTMLElement, vars: gsap.TweenVars = {}, trigger = true) =>
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 110,
          rotate: 2,
          transformOrigin: "0% 0%",
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.085,
          ...(trigger ? { scrollTrigger: { trigger: el, start: "top 88%", once: true } } : {}),
          ...vars,
        });
      },
    });

  /* ---------- Chữ viết tay ---------- */
  const writeIn = (el: HTMLElement, vars: gsap.TweenVars = {}) =>
    gsap.fromTo(
      el,
      { clipPath: "inset(-40% 100% -50% -10%)", x: -6 },
      {
        clipPath: "inset(-40% -10% -50% -10%)",
        x: 0,
        duration: 1.9,
        ease: "power2.inOut",
        ...vars,
      },
    );

  const fadeIn = (el: Element | Element[], vars: gsap.TweenVars = {}) =>
    gsap.from(el, { autoAlpha: 0, y: 18, duration: 1.1, ease: "power3.out", ...vars });

  /* ---------- Màn mở đầu + trang 01 ---------- */
  const intro = document.querySelector<HTMLElement>(".intro");
  const html = document.documentElement;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  html.style.overflow = "hidden";

  const heroTitle = hero.querySelector<HTMLElement>(".hero__title")!;
  const heroBg = hero.querySelector(".bg img");
  gsap.set(hero.querySelectorAll("[data-fade], .hero__kicker span"), { autoAlpha: 0 });
  gsap.set(hero.querySelectorAll("[data-script]"), { clipPath: "inset(-40% 100% -50% -10%)" });

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  if (intro) {
    tl.from(".intro__logo span", { yPercent: 110, duration: 1, stagger: 0.12 })
      .from(".intro__line", { scaleX: 0, duration: 0.9, ease: "power3.inOut" }, 0.25)
      .to(".intro__logo, .intro__line", { autoAlpha: 0, y: -12, duration: 0.5, ease: "power2.in" }, 1.15)
      .to(intro, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, 1.35)
      .add(() => intro.remove());
  }
  const t0 = intro ? 1.75 : 0;
  if (heroBg) tl.fromTo(heroBg, { scale: 1.3 }, { scale: 1, duration: 2.6, ease: "expo.out" }, t0 - 0.5);
  tl.add(() => {
    html.style.overflow = "";
  }, t0 + 0.2);
  tl.add(() => {
    splitLines(heroTitle, { duration: 1.6, stagger: 0.14 }, false);
  }, t0);
  tl.to(hero.querySelectorAll(".hero__kicker span"), { autoAlpha: 1, duration: 1, stagger: 0.1 }, t0 + 0.5)
    .to(hero.querySelectorAll("[data-fade]"), { autoAlpha: 1, duration: 1.2, stagger: 0.08 }, t0 + 0.7)
    .to(
      hero.querySelectorAll("[data-script]"),
      { clipPath: "inset(-40% -10% -50% -10%)", duration: 1.6, ease: "power2.inOut", stagger: 0.2 },
      t0 + 0.9,
    )
    .from(".scroll-hint", { autoAlpha: 0, duration: 1 }, t0 + 1.4);

  /* ---------- Các trang còn lại ---------- */
  const rest = (sel: string) => $<HTMLElement>(sel).filter((el) => !hero.contains(el));

  rest("[data-split]").forEach((el) => splitLines(el));

  rest("[data-script]").forEach((el) =>
    writeIn(el, { scrollTrigger: { trigger: el, start: "top 86%", once: true } }),
  );

  rest("[data-fade]").forEach((el) =>
    fadeIn(el, { scrollTrigger: { trigger: el, start: "top 92%", once: true } }),
  );

  // Ảnh: mở như tấm rèm, ảnh bên trong thu nhỏ dần rồi trôi nhẹ khi cuộn
  const from: Record<string, string> = {
    up: "inset(100% 0% 0% 0%)",
    down: "inset(0% 0% 100% 0%)",
    left: "inset(0% 100% 0% 0%)",
    right: "inset(0% 0% 0% 100%)",
  };
  $<HTMLElement>(".pic").forEach((pic) => {
    const img = pic.querySelector("img");
    const dir = pic.dataset.reveal ?? "up";
    if (!img) return;
    if (dir !== "none" && from[dir]) {
      const t = gsap.timeline({ scrollTrigger: { trigger: pic, start: "top 85%", once: true } });
      t.fromTo(pic, { clipPath: from[dir] }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }).fromTo(
        img,
        { scale: 1.45 },
        { scale: 1.12, duration: 2.2, ease: "expo.out" },
        0.15,
      );
    } else {
      gsap.set(img, { scale: 1.12 });
    }
    gsap.fromTo(
      img,
      { yPercent: -5 },
      {
        yPercent: 5,
        ease: "none",
        scrollTrigger: { trigger: pic, start: "top bottom", end: "bottom top", scrub: true },
      },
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
  // Trang 01: nền đứng lại, chữ trôi lên và mờ đi khi cuộn qua
  gsap.to(hero.querySelector(".sec__inner"), {
    yPercent: -12,
    autoAlpha: 0.2,
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(hero.querySelector(".bg"), {
    yPercent: 14,
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  });

  /* ---------- Hiệu ứng riêng từng trang ---------- */

  // 02: đôi tay lơ lửng trên mặt biển
  gsap.fromTo(
    ".welcome__hands",
    { yPercent: 28, rotate: -2 },
    {
      yPercent: -22,
      rotate: 1.5,
      ease: "none",
      scrollTrigger: { trigger: ".welcome__media", start: "top bottom", end: "bottom top", scrub: 0.6 },
    },
  );

  // 05: vòng tròn nở ra từ tâm
  const circleImg = document.querySelector<HTMLElement>(".less__circle-img");
  if (circleImg) {
    gsap.fromTo(
      circleImg,
      { clipPath: "circle(6% at 50% 50%)", rotate: -14 },
      {
        clipPath: "circle(50% at 50% 50%)",
        rotate: 0,
        ease: "power1.out",
        scrollTrigger: { trigger: ".less__circle", start: "top 92%", end: "center 52%", scrub: 0.8 },
      },
    );
  }

  // 06: cốc và bát trượt ngược chiều nhau
  gsap.fromTo(".roots__cups", { y: 40 }, {
    y: -40,
    ease: "none",
    scrollTrigger: { trigger: ".roots__media", start: "top bottom", end: "bottom top", scrub: true },
  });
  gsap.fromTo(".roots__bowls", { y: -30 }, {
    y: 50,
    ease: "none",
    scrollTrigger: { trigger: ".roots__media", start: "top bottom", end: "bottom top", scrub: true },
  });

  // 07: ảnh lùi xa dần như đang thở ra
  gsap.fromTo(".philo__img picture", { scale: 1.25 }, {
    scale: 1,
    ease: "none",
    scrollTrigger: { trigger: ".philo__media", start: "top bottom", end: "bottom top", scrub: true },
  });

  // 08: số viết tay và dòng chữ lần lượt xuất hiện
  $(".between__list li").forEach((li) => {
    gsap.from(li, {
      x: 24,
      duration: 1.4,
      ease: "expo.out",
      scrollTrigger: { trigger: li, start: "top 88%", once: true },
    });
  });

  // Ảnh lười tải (lazy) có thể đổi chiều cao → tính lại vị trí
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
