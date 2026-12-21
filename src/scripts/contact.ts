/**
 * Trang CONTACT: hiệu ứng khi cuộn (GSAP + ScrollTrigger), trạng thái "Open now", nút chép địa chỉ.
 *  - Bản đồ: toà nhà hiện dần, đường phố "vẽ" lan ra từ quán, ghim bát phở rơi xuống rồi
 *    quầng sáng nhấp nháy + sóng tròn loang ra (phần lặp lại nằm trong contact.css).
 *  - Nền đổi từ ảnh gốm sang ảnh xưởng khi cuộn tới phần giờ mở cửa.
 * Không có JS / bật "giảm chuyển động": mọi thứ hiện sẵn, không hiệu ứng.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

/* ---------- Đang mở cửa? (giờ Seoul) ---------- */
const status = document.querySelector<HTMLElement>(".cstatus");
if (status) {
  const mins = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const update = () => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const now = Number(parts.find((p) => p.type === "hour")!.value) * 60 + Number(parts.find((p) => p.type === "minute")!.value);
    const open = mins(status.dataset.open!);
    const close = mins(status.dataset.close!);
    const last = mins(status.dataset.last!);
    const d = status.dataset;
    let state = "closed";
    let text = `${d.tClosed} ${d.open}`;
    if (now >= open && now < last) [state, text] = ["open", d.tOpen!];
    else if (now >= last && now < close) [state, text] = ["closing", d.tClosing!];
    status.dataset.state = state;
    status.querySelector("span")!.textContent = text;
    status.hidden = false;
  };
  update();
  setInterval(update, 60_000);
}

/* ---------- Chép địa chỉ ---------- */
$<HTMLButtonElement>(".ccopy").forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
    } catch {
      const t = document.createElement("textarea");
      t.value = btn.dataset.copy!;
      document.body.append(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    btn.textContent = btn.dataset.done!;
    btn.classList.add("is-done");
    setTimeout(() => {
      btn.textContent = label;
      btn.classList.remove("is-done");
    }, 1800);
  });
});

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

if (!reduce) run();

function run() {
  const show = (els: Element[] | string) => gsap.set(els, { visibility: "visible" });

  /* Tiêu đề: chạy ngay khi mở trang */
  const head = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
  show(".chead__script");
  head
    .fromTo(".cvisit > .mkick", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1 }, 0)
    .fromTo(".chead__script", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.3, ease: "power2.inOut" }, 0.15)
    .fromTo(".chead__title .mline > span", { yPercent: 110 }, { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0.3)
    .fromTo(".cintro", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.7);

  /* Các khối còn lại: hiện dần khi cuộn tới */
  const rest = $("[data-rv]").filter((el) => !el.matches(".cvisit > .mkick, .cintro"));
  ScrollTrigger.batch(rest, {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: "expo.out" }),
  });
  $(".crule").forEach((r) =>
    gsap.fromTo(r, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: r, start: "top 90%", once: true } }),
  );

  /* Bản đồ */
  const map = document.querySelector(".cmap");
  if (map) {
    const q = (s: string) => map.querySelectorAll(s);
    gsap.set(q(".cmap__road, .cmap__rail"), { strokeDasharray: "1 1", strokeDashoffset: 1 });
    gsap.set(q(".cmap__bld, .cmap__walk, .cmap__station, .cmap__name"), { autoAlpha: 0 });
    gsap.set(q(".cmap__spot .cmap__glow, .cmap__wave"), { autoAlpha: 0 });
    gsap.set(q(".cmap__drop"), { y: -90, autoAlpha: 0 });
    gsap.set(q(".cmap__shadow"), { scale: 0.3, autoAlpha: 0, transformOrigin: "50% 50%" });

    const tl = gsap.timeline({ paused: true });
    tl.to(q(".cmap__bld"), { autoAlpha: 1, duration: 1.6, ease: "power1.out" }, 0)
      .to(q(".cmap__road--major"), { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 0.1)
      .to(q(".cmap__road--minor"), { strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut" }, 0.2)
      .to(q(".cmap__walk"), { autoAlpha: 1, duration: 1 }, 1.2)
      .to(q(".cmap__rail"), { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0.7)
      .to(q(".cmap__station"), { autoAlpha: 1, duration: 0.8 }, 1.6)
      // ghim rơi xuống, nảy nhẹ
      .to(q(".cmap__drop"), { y: 0, autoAlpha: 1, duration: 0.9, ease: "bounce.out" }, 1.3)
      .to(q(".cmap__shadow"), { scale: 1, autoAlpha: 1, duration: 0.9, ease: "power2.out" }, 1.3)
      .to(q(".cmap__name"), { autoAlpha: 1, duration: 0.6 }, 2)
      .to(q(".cmap__glow, .cmap__wave"), { autoAlpha: 1, duration: 0.8 }, 2);
    ScrollTrigger.create({ trigger: map, start: "top 80%", once: true, onEnter: () => tl.play() });
  }

  /* Cuối trang */
  const end = document.querySelector(".cend__script");
  if (end)
    gsap.fromTo(
      end,
      { visibility: "visible", clipPath: "inset(-20% 100% -20% 0%)" },
      { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.5, ease: "power2.inOut", scrollTrigger: { trigger: end, start: "top 88%", once: true } },
    );
}
