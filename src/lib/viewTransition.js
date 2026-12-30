import { flushSync } from "react-dom";

export let transitionSeq = 0,
  activeViewTransition = null,
  fallbackAnimation = null;
export function transitionView(e, t, i, n) {
  if (e === t) return void n();
  let o = ++transitionSeq;
  if (i?.transition === "none" || typeof document === "undefined") {
    (activeViewTransition?.skipTransition?.(),
      (activeViewTransition = null),
      fallbackAnimation?.cancel(),
      (fallbackAnimation = null),
      typeof document !== "undefined" && delete document.documentElement.dataset.screenTransition,
      n());
    return;
  }
  let r = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    a = document;
  if (r) {
    (activeViewTransition?.skipTransition?.(),
      (activeViewTransition = null),
      fallbackAnimation?.cancel(),
      (fallbackAnimation = null),
      delete document.documentElement.dataset.screenTransition,
      n());
    return;
  }
  (activeViewTransition?.skipTransition?.(),
    (activeViewTransition = null),
    fallbackAnimation?.cancel(),
    (fallbackAnimation = null));
  let s =
      "menu" === t
        ? "menu-in"
        : "menu" === e
          ? "menu-out"
          : "home" === t || "login" === t
            ? "back"
            : "forward",
    l = document.documentElement;
  l.dataset.screenTransition = s;
  let d = () => {
    o === transitionSeq &&
      (delete l.dataset.screenTransition, (activeViewTransition = null), (fallbackAnimation = null));
  };
  if (!a.startViewTransition) {
    (n(),
      requestAnimationFrame(() => {
        if (o !== transitionSeq) return;
        let e = document.querySelector(".app-shell");
        if (!e) return void d();
        let t =
            "back" === s || "menu-in" === s
              ? "translateX(-100%)"
              : "menu-out" === s
                ? "translateX(16%)"
                : "translateX(100%)",
          i = e.animate(
            [
              {
                transform: t,
              },
              {
                transform: "translateX(0)",
              },
            ],
            {
              duration: s.startsWith("menu") ? 494 : 546,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            },
          );
        ((fallbackAnimation = i), i.finished.then(d, d));
      }));
    return;
  }
  let c = false;
  try {
    let e = a.startViewTransition(() => {
      flushSync(() => {
        (n(), (c = true));
      });
    });
    ((activeViewTransition = e), e.finished.then(d, d));
  } catch {
    (d(), c || n());
  }
}
