import { useEffect } from "react";
import { useLocation } from "react-router";

function scrollToElement(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }
  return false;
}

export default function useScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (pathname !== "/") {
      window.scrollTo({ top: 0 });
      return;
    }

    if (!hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const id = hash.slice(1);

    let attempts = 0;
    let timerId;
    function tryScroll() {
      if (scrollToElement(id)) return;
      if (attempts < 10) {
        attempts++;
        requestAnimationFrame(tryScroll);
      } else if (attempts < 20) {
        attempts++;
        timerId = setTimeout(tryScroll, 100);
      }
    }

    const raf = requestAnimationFrame(tryScroll);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timerId);
    };
  }, [pathname, hash]);
}
