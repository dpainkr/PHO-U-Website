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
import { Observer } from "gsap/Observer";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, Observer, ScrollToPlugin);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel)) as T[];

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stages = $<HTMLElement>("[data-stage]");
const layers = $<HTMLElement>(".mbg__layer");
const head = document.querySelector<HTMLElement>(".mhead");
const now = document.querySelector<HTMLElement>(".mhead__now");
const jump = document.querySelector<HTMLAnchorElement>(".mjump");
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
  // Nút "xuống cuối" ẩn khi đã ở màn cuối
  if (jump) {
    if (i > total) jump.setAttribute("data-hidden", "");
    else jump.removeAttribute("data-hidden");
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

if (!reduce) {
  run();
  paging();
}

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

/**
 * Lật từng màn: một lần vuốt (dù ngắn) hoặc một lần lăn chuột = sang món kế tiếp, trang tự trượt êm tới đúng món.
 * Trang không cuộn tự do nên không còn cảnh "khựng rồi mới nhảy".
 * Màn nào cao hơn màn hình (máy rất thấp) thì đi từng đoạn bằng một màn hình để không bỏ sót chữ.
 */
function paging() {
  const root = document.documentElement;
  root.classList.add("is-paged");

  let stops: number[] = [];
  const measure = () => {
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    stops = [];
    stages.forEach((sec) => {
      const top = sec.offsetTop;
      const last = top + sec.offsetHeight - vh;
      stops.push(top);
      for (let y = top + vh; y < last - 8; y += vh) stops.push(y);
      if (last > top + 8) stops.push(last);
    });
    stops = [...new Set(stops.map((y) => Math.round(Math.min(Math.max(y, 0), max))))].sort((a, b) => a - b);
  };
  const nearest = () => {
    const y = window.scrollY;
    let best = 0;
    stops.forEach((s, k) => {
      if (Math.abs(s - y) < Math.abs(stops[best] - y)) best = k;
    });
    return best;
  };
  measure();
  let idx = nearest();

  // Lăn chuột cảm ứng (trackpad) còn "trôi" sau khi nhấc tay: chờ êm hẳn rồi mới nhận lần lăn tiếp theo
  let busy = false;
  let lastWheel = 0;
  window.addEventListener("wheel", () => (lastWheel = performance.now()), { passive: true });
  const release = () => {
    if (performance.now() - lastWheel < 180) setTimeout(release, 60);
    else busy = false;
  };

  const goTo = (k: number) => {
    k = Math.max(0, Math.min(stops.length - 1, k));
    if (k === idx || busy) return;
    busy = true;
    idx = k;
    gsap.to(window, {
      scrollTo: { y: stops[k], autoKill: false },
      duration: 1,
      ease: "power3.inOut",
      overwrite: true,
      onComplete: release,
    });
  };

  const menuOpen = () => document.querySelector(".burger")?.getAttribute("aria-expanded") === "true";

  Observer.create({
    target: window,
    type: "wheel,touch",
    wheelSpeed: -1,
    tolerance: 12,
    preventDefault: true,
    ignore: ".menu",
    onUp: () => !menuOpen() && goTo(idx + 1),
    onDown: () => !menuOpen() && goTo(idx - 1),
  });

  window.addEventListener("keydown", (e) => {
    if (menuOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea, select, [contenteditable]")) return;
    const map: Record<string, number> = { ArrowDown: 1, PageDown: 1, " ": e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 };
    if (e.key in map) {
      e.preventDefault();
      goTo(idx + map[e.key]);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      goTo(e.key === "Home" ? 0 : stops.length - 1);
    }
  });

  // Trang bị cuộn bằng cách khác (Tab tới một liên kết, mở link có #món): cập nhật lại vị trí
  window.addEventListener("scroll", () => {
    if (!busy) idx = nearest();
  }, { passive: true });

  // Xoay máy / đổi cỡ cửa sổ: đo lại và đứng đúng món đang xem
  ScrollTrigger.addEventListener("refresh", () => {
    if (busy) return;
    measure();
    idx = Math.min(idx, stops.length - 1);
    window.scrollTo(0, stops[idx]);
  });

  // Nút "xuống cuối": mờ đi, nhảy thẳng xuống, hiện lại (không lướt qua cả 7 món)
  jump?.addEventListener("click", (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    const stage = document.querySelector(".mstage");
    const last = stops.length - 1;
    gsap
      .timeline({ onComplete: () => (busy = false) })
      .to(stage, { autoAlpha: 0, y: -24, duration: 0.35, ease: "power2.in" })
      .call(() => {
        idx = last;
        window.scrollTo(0, stops[last]);
        ScrollTrigger.update();
      })
      .fromTo(stage, { y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" });
  });
}
