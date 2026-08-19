import { useState, useEffect, useRef, useCallback } from "react";

const SECTION_IDS = [
  "about",
  "skills",
  "experience",
  "education",
  "work",
  "certificates",
  "achievements",
  "contact",
];

export default function useActiveSection() {
  const [activeId, setActiveId] = useState(null);
  const observerRef = useRef(null);
  const observedRef = useRef(new Set());
  const intersectingRef = useRef(new Set());

  const observeSections = useCallback(() => {
    if (!observerRef.current) return;

    for (const id of SECTION_IDS) {
      if (observedRef.current.has(id)) continue;
      const el = document.getElementById(id);
      if (el) {
        observerRef.current.observe(el);
        observedRef.current.add(id);
      }
    }
  }, []);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            intersectingRef.current.add(entry.target.id);
          } else {
            intersectingRef.current.delete(entry.target.id);
          }
        }

        const top = SECTION_IDS.find((id) => intersectingRef.current.has(id));
        setActiveId(top ?? null);
      },
      {
        rootMargin: "-10% 0px -70% 0px",
        threshold: 0,
      },
    );

    observeSections();

    const retry = setTimeout(observeSections, 500);

    const observed = observedRef.current;
    const intersecting = intersectingRef.current;
    const observer = observerRef.current;

    return () => {
      clearTimeout(retry);
      observer?.disconnect();
      observed.clear();
      intersecting.clear();
    };
  }, [observeSections]);

  return activeId;
}
