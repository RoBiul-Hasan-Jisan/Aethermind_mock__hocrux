import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

/**
 * Site-wide scroll reveal. Content below the fold rises in as it enters the viewport,
 * with a short stagger between siblings. Content already on screen is never hidden,
 * and nothing happens when the visitor prefers reduced motion.
 */
const TARGETS = [
  "main section h2",
  "main section h2 + p",
  "main section .grid > *",
  "main section ol > li",
  "main section ul > li",
  "main section figure",
  "main section table",
].join(",");

const CSS = `
.rv { opacity: 0; transform: translateY(26px) scale(.985); }
.rv.rv-in { opacity: 1; transform: none; transition: opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); transition-delay: var(--rv-d, 0ms); }
@keyframes dash-in { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: no-preference) {
  .hospital-dashboard main > * > * { animation: dash-in .45s cubic-bezier(.2,.8,.2,1) both }
  .hospital-dashboard main > * > *:nth-child(2) { animation-delay: 60ms }
  .hospital-dashboard main > * > *:nth-child(3) { animation-delay: 120ms }
  .hospital-dashboard main > * > *:nth-child(4) { animation-delay: 180ms }
  .hospital-dashboard main > * > *:nth-child(5) { animation-delay: 240ms }
  .hospital-dashboard main > * > *:nth-child(n+6) { animation-delay: 300ms }
}
`;

export function ScrollReveal() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (pathname !== "/" && pathname !== "/intelligence") return undefined;
    let io: IntersectionObserver | null = null;
    // Wait briefly so the client-rendered route content is in the DOM.
    const timer = window.setTimeout(() => {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.classList.add("rv-in");
            io?.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      const seen = new Set<Element>();
      document.querySelectorAll(TARGETS).forEach((el) => {
        if (seen.has(el) || el.closest("[data-no-reveal]") || el.parentElement?.closest(".rv"))
          return;
        seen.add(el);
        if (el.getBoundingClientRect().top < window.innerHeight) return; // already visible: leave alone
        const sibs = el.parentElement ? Array.from(el.parentElement.children) : [];
        const i = Math.max(0, sibs.indexOf(el));
        (el as HTMLElement).style.setProperty("--rv-d", `${Math.min(i, 6) * 70}ms`);
        el.classList.add("rv");
        io!.observe(el);
      });
    }, 200);
    return () => {
      window.clearTimeout(timer);
      io?.disconnect();
      // Never leave content hidden if the observer is torn down.
      document.querySelectorAll(".rv:not(.rv-in)").forEach((el) => el.classList.add("rv-in"));
    };
  }, [pathname]);

  return <style>{CSS}</style>;
}
