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
    function tryScroll() {
      if (scrollToElement(id)) return;
      if (attempts < 10) {
        attempts++;
        requestAnimationFrame(tryScroll);
      }
    }

    const raf = requestAnimationFrame(tryScroll);
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);
}
