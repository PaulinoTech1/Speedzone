"use client";

import { useEffect, useRef } from "react";

/** Progressive enhancement: nothing is hidden while waiting for hydration. */
export function ScrollMotion() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const main = anchor.current?.closest("main");
    if (!main || !("IntersectionObserver" in window)) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = Array.from(main.querySelectorAll("[data-scroll-reveal]"));
    let observer: IntersectionObserver | undefined;

    const configure = () => {
      observer?.disconnect();
      if (motion.matches) return;

      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("scroll-motion-entered");
          observer?.unobserve(entry.target);
        }
      }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });

      for (const target of targets) {
        if (!target.classList.contains("scroll-motion-entered")) observer.observe(target);
      }
    };

    configure();
    motion.addEventListener("change", configure);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", configure);
      for (const target of targets) target.classList.remove("scroll-motion-entered");
    };
  }, []);

  return <span ref={anchor} hidden aria-hidden="true" />;
}
