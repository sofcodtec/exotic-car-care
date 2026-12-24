import { useEffect } from "react";
import "./motion.css";

// All public pages share this lightweight reveal controller. No external script.
// Granular grid items are observed instead of hiding entire sections.
const revealTargets = [
  "section.af-wrap:not(.af-split):not(.af-auth):not(.local-cars) > :is(sup,h2,h3,p,.af-line)",
  ".af-features > div", ".af-cards > a", ".af-cards > button",
  ".af-steps > article", ".af-plans > article", ".ecc-grid > article",
  ".af-split > :not(.af-contacts)", ".af-contacts > article",
  ".af-pair > :is(div,button)", ".af-banner > .af-btn",
  ".local-cars > img", ".local-cars > div",
  ".driver-stories .af-wrap > .af-line", ".review-window",
  ".af-auth > div", ".af-cta .af-line > *",
  ".sd-facts-inner > div", ".sd-overview > div",
  ".sd-process .af-wrap > :is(.sd-section-label,h2)", ".sd-steps > article",
  ".sd-book-inner > *", ".sd-related-heading", ".sd-related-grid > a",
  ".sd-missing > *", ".af-foot > div", "footer .af-wrap > .af-line",
].join(",");

export function useWebsiteMotion(ref, route) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer, changes, frame = 0;
    const attr = "data-ecc-reveal";
    const clear = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      observer?.disconnect();
      changes?.disconnect();
      observer = changes = undefined;
      root.querySelectorAll("[" + attr + "]").forEach(el => {
        el.removeAttribute(attr);
        el.style.removeProperty("--ecc-reveal-delay");
      });
    };
    const reveal = (el, immediate = false) => {
      observer?.unobserve(el);
      if (immediate) {
        el.style.setProperty("--ecc-reveal-delay", "0ms");
        el.setAttribute(attr, "visible");
      } else el.setAttribute(attr, "shown");
    };
    const scan = () => {
      frame = 0;
      if (!observer) return;
      for (const el of root.querySelectorAll(revealTargets)) {
        if (el.hasAttribute(attr)) continue;
        // Skip nested targets, e.g. the headings inside an already observed
        // service card or photo/text pair. Each item animates just once.
        if (el.parentElement?.closest("[" + attr + "]")) continue;
        const index = Array.from(el.parentElement.children).indexOf(el);
        el.style.setProperty("--ecc-reveal-delay", Math.min(index, 4) * 60 + "ms");
        el.setAttribute(attr, "pending");
        observer.observe(el);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(scan); };
    const configure = () => {
      clear();
      if (reduced.matches) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target.getAttribute(attr) !== "pending") continue;
          if (entry.isIntersecting) reveal(entry.target);
          else if (entry.boundingClientRect.bottom <= 0) reveal(entry.target, true);
        }
      }, { rootMargin: "0px 0px -12px 0px", threshold: 0 });
      // CMS content and gallery filters can add new items after first render.
      changes = new MutationObserver(records => {
        if (records.some(r => r.addedNodes.length || r.removedNodes.length)) schedule();
        // Release removed nodes instead of keeping them in the observer.
        for (const record of records) for (const node of record.removedNodes) {
          if (node.nodeType !== 1 || root.contains(node)) continue;
          observer?.unobserve(node);
          node.querySelectorAll("[" + attr + "]").forEach(el => observer?.unobserve(el));
        }
      });
      changes.observe(root, { childList:true, subtree:true });
      schedule();
    };
    const onFocus = event => {
      // Keyboard navigation must never land on invisible controls.
      const el = event.target.closest("[" + attr + "]");
      if (el && (el.getAttribute(attr) === "pending" || event.target.matches(":focus-visible"))) reveal(el, true);
    };
    configure();
    reduced.addEventListener("change", configure);
    root.addEventListener("focusin", onFocus);
    return () => {
      clear();
      reduced.removeEventListener("change", configure);
      root.removeEventListener("focusin", onFocus);
    };
  }, [ref, route]);
}
