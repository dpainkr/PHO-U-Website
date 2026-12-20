/**
 * Menu burger: ngăn menu (2/3 màn hình) mở ra như một vòng sóng lan từ nút, đóng lại theo chiều ngược.
 * Chạm vào phần tối bên phải để đóng.
 * - Esc để đóng; Tab chỉ chạy trong menu khi đang mở; đóng xong trả focus về nút.
 * - Mục chưa có trang (data-soon): bấm vào hiện chữ "Coming soon".
 */
import { gsap } from "gsap";

const btn = document.querySelector<HTMLButtonElement>(".burger");
const menu = document.querySelector<HTMLElement>("#site-menu");

if (btn && menu) {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const panel = menu.querySelector<HTMLElement>(".menu__panel")!;
  const scrim = menu.querySelector<HTMLElement>(".menu__scrim")!;
  const img = menu.querySelector<HTMLElement>(".menu__bg img");
  const links = [...menu.querySelectorAll<HTMLAnchorElement>("a")];
  let isOpen = false;

  // Tâm vòng tròn = giữa nút burger (tính trong ngăn menu); bán kính đủ phủ góc xa nhất của ngăn
  const origin = () => {
    const r = btn.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const x = r.left + r.width / 2 - p.left;
    const y = r.top + r.height / 2 - p.top;
    const rad = Math.hypot(Math.max(x, p.width - x), Math.max(y, p.height - y)) + 20;
    return { x, y, rad };
  };

  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: "expo.out" },
    onReverseComplete: () => {
      gsap.set(menu, { visibility: "hidden" });
      root.classList.remove("menu-open");
      drift?.pause();
    },
  });

  let drift: gsap.core.Tween | undefined;

  if (reduce) {
    tl.set(menu, { visibility: "visible" })
      .set(scrim, { opacity: 1 })
      .fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "none" });
  } else {
    tl.set(menu, { visibility: "visible" })
      .fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.out" }, 0)
      .fromTo(
        panel,
        { clipPath: () => { const o = origin(); return `circle(0px at ${o.x}px ${o.y}px)`; } },
        { clipPath: () => { const o = origin(); return `circle(${o.rad}px at ${o.x}px ${o.y}px)`; }, duration: 1.05, ease: "expo.inOut" },
        0,
      )
      .fromTo(img, { scale: 1.35 }, { scale: 1.06, duration: 1.9 }, 0)
      .fromTo(".menu__veil", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" }, 0.2)
      .fromTo(".menu__rule", { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.08, ease: "expo.inOut" }, 0.4)
      .fromTo(".menu__label", { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.08 }, 0.5)
      .fromTo(".menu__idx", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.65)
      .fromTo(".menu__ftitle", { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.2 }, 0.78)
      .fromTo(".menu__fline", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "expo.inOut" }, 0.9)
      .fromTo(".menu__fnote", { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.9 }, 1.0)
      .fromTo(".menu__brand, .menu__foot > *", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.07 }, 0.75);

    // Biển trôi rất chậm khi menu đang mở
    if (img) drift = gsap.to(img, { xPercent: -2.5, yPercent: 1.5, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
  }

  const open = () => {
    if (isOpen) return;
    isOpen = true;
    if (!tl.isActive()) tl.invalidate(); // tính lại tâm/bán kính theo kích thước màn hình hiện tại
    root.classList.add("menu-open");
    btn.setAttribute("aria-expanded", "true");
    menu.inert = false;
    drift?.play();
    tl.timeScale(1).play();
    // Đưa focus vào mục đầu tiên khi vòng sóng đã phủ gần hết
    gsap.delayedCall(reduce ? 0 : 0.6, () => isOpen && links[0]?.focus({ preventScroll: true }));
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    btn.setAttribute("aria-expanded", "false");
    menu.inert = true;
    tl.timeScale(reduce ? 1 : 1.7).reverse();
    btn.focus({ preventScroll: true });
  };

  btn.addEventListener("click", () => (isOpen ? close() : open()));
  scrim.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
    // Giữ Tab trong menu (nút đóng + các liên kết)
    if (e.key === "Tab") {
      const f = [btn, ...links];
      const i = f.indexOf(document.activeElement as HTMLAnchorElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });

  // Mục chưa có trang: báo "Coming soon" thay vì đi tới trang trống
  menu.querySelectorAll<HTMLAnchorElement>("a[data-soon]").forEach((a) => {
    const soon = a.querySelector<HTMLElement>(".menu__soon");
    const label = a.querySelector<HTMLElement>(".menu__label");
    let hide: gsap.core.Tween | undefined;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (!soon) return;
      hide?.kill();
      gsap.fromTo(soon, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: "expo.out", overwrite: true });
      if (label && !reduce) gsap.fromTo(label, { x: 0 }, { keyframes: { x: [0, 6, -3, 0] }, duration: 0.5, ease: "power2.out" });
      hide = gsap.delayedCall(1.8, () => gsap.to(soon, { autoAlpha: 0, duration: 0.5, ease: "power2.in" }));
    });
  });

  // Liên kết thật trong menu (khi đã có trang): đóng menu trước khi rời đi
  menu.querySelectorAll<HTMLAnchorElement>("a:not([data-soon])").forEach((a) => {
    if (a.target === "_blank") return;
    a.addEventListener("click", () => close());
  });
}
