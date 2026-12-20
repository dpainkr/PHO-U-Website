/**
 * Trang MENU: chuyển động khi cuộn (GSAP + ScrollTrigger).
 *  - Mỗi món hiện ra bằng một vòng tròn mở từ tâm ảnh (kèm một vòng sóng loang ra),
 *    tên món trồi lên, các chấm vị chạy tới đúng mức.
 *  - Nền mờ phía sau và số món ở góc phải đổi theo món đang xem.
 * Hiệu ứng chỉ là chuyển tiếp: chạy xong, mọi thứ nằm đúng vị trí trong CSS.
 * Không có JavaScript / bật "giảm chuyển động": nội dung hiện sẵn, không hiệu ứng.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel)) as T[];

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stages = $<HTMLElement>("[data-stage]");
const layers = $<HTMLElement>(".mbg__layer");
const head = document.querySelector<HTMLElement>(".mhead");
const now = document.querySelector<HTMLElement>(".mhead__now");
const total = $(".dish").length;

/* ---------- Món đang xem: nền mờ + số món ---------- */

let current = -1;
const show = (i: number) => {
  if (i === current) return;
  current = i;
  layers.forEach((l, k) => l.classList.toggle("is-on", k === i));
  // Số món chỉ hiện khi đang ở một món (ẩn ở màn mở đầu và màn cuối)
  if (head) {
    if (i >= 1 && i <= total) head.removeAttribute("data-hidden");
    else head.setAttribute("data-hidden", "");
  }
  if (now && i >= 1 && i <= total) {
    const txt = String(i).padStart(2, "0");
    if (reduce) now.textContent = txt;
    else
      gsap
        .timeline()
        .to(now, { yPercent: -60, autoAlpha: 0, duration: 0.25, ease: "power2.in" })
        .call(() => {
          now.textContent = txt;
        })
        .fromTo(now, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "expo.out" });
  }
};
show(0);

stages.forEach((sec) => {
  const i = Number(sec.dataset.stage);
  ScrollTrigger.create({
    trigger: sec,
    start: "top 55%",
    end: "bottom 55%",
    onToggle: (self) => self.isActive && show(i),
  });
});

if (!reduce) run();

function run() {
  const HIDE = "inset(0% 0% 100% 0%)";
  const SHOW = "inset(-20% -10% -20% -10%)";

  /* Màn mở đầu: chạy ngay khi tải trang */
  const intro = document.querySelector<HTMLElement>(".mintro");
  if (intro) {
    const img = intro.querySelector(".mintro__bg img");
    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.1 });
    if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 2.6, ease: "power3.out" }, 0);
    tl.fromTo(".mintro .mkick", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.3)
      .fromTo(".mintro__script", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.4, ease: "power2.inOut" }, 0.45)
      .fromTo(".mintro__title .mline > span", { yPercent: 110 }, { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0.6)
      .fromTo(".mintro__hint, .mintro__cue", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.2);
  }

  /* Từng món */
  $<HTMLElement>(".dish").forEach((dish) => {
    const q = <T extends Element = HTMLElement>(s: string) => $<T>(s, dish);
    const img = q(".dish__img img");
    const knobs = q(".taste__knob");

    const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
    tl.fromTo(q(".dish__img"), { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", duration: 1.5, ease: "expo.inOut" }, 0)
      .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 2.2, ease: "power3.out" }, 0)
      .fromTo(q(".dish__halo"), { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6 }, 0.15)
      .fromTo(q(".dish__ring"), { scale: 0.7, autoAlpha: 0.9 }, { scale: 1.55, autoAlpha: 0, duration: 2, ease: "power2.out" }, 0.35)
      .fromTo(q(".dish__num"), { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.1, ease: "power2.inOut" }, 0.55)
      .fromTo(q(".dish__name"), { clipPath: HIDE, y: 30 }, { clipPath: SHOW, y: 0, duration: 1.2 }, 0.6)
      .fromTo(q(".dish__sub"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.75)
      .fromTo(q(".dish__rule"), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "expo.inOut" }, 0.7)
      .fromTo(q(".mkick, .dish__list li, .taste__label"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.035 }, 0.85)
      .fromTo(q(".taste__line"), { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 0.08, ease: "power3.inOut" }, 0.95)
      .fromTo(q(".taste__tick"), { scale: 0 }, { scale: 1, duration: 0.5, stagger: 0.02, ease: "back.out(3)" }, 1.05)
      // Chấm lớn: chạy từ "a little less" tới đúng mức
      .fromTo(knobs, { left: "0%", scale: 0 }, { left: (k: number) => `${Number(knobs[k].parentElement!.parentElement!.style.getPropertyValue("--v")) * 100}%`, scale: 1, duration: 1.3, stagger: 0.1, ease: "power3.out" }, 1.15)
      .fromTo(q(".taste__ends"), { autoAlpha: 0 }, { autoAlpha: 0.85, duration: 1 }, 1.4)
      .fromTo(q(".dish__foot > *"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 1.2);

    ScrollTrigger.create({
      trigger: dish,
      start: "top 62%",
      onEnter: () => tl.timeScale(1).play(),
      onLeaveBack: () => tl.timeScale(2.2).reverse(),
    });
    // Mở trang thẳng vào giữa (vd. /menu/#bun-cha): món đã qua hiện sẵn
    if (dish.getBoundingClientRect().top < window.innerHeight * 0.62) tl.progress(1);
  });

  /* Cuối trang */
  const end = document.querySelector<HTMLElement>(".mend");
  if (end) {
    const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
    tl.fromTo(".mend__script", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.2, ease: "power2.inOut" }, 0)
      .fromTo(".mend__title .mline > span", { yPercent: 110 }, { yPercent: 0, duration: 1.3 }, 0.25)
      .fromTo(".mend__text span, .mbtn, .mend__links, .mend__back", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.5);
    ScrollTrigger.create({ trigger: end, start: "top 60%", onEnter: () => tl.play() });
    if (end.getBoundingClientRect().top < window.innerHeight * 0.6) tl.progress(1);
  }
}
