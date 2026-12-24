import { useEffect } from "react";

// Wheel tuning is intentionally local and dependency-free. Increasing the
// multiplier moves the page farther; increasing responseMs lengthens the glide.
export const scrollTuning = { wheelMultiplier: 2.2, responseMs: 145 };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function hasNativeScrollTarget(event, root) {
  for (const node of event.composedPath()) {
    if (!(node instanceof Element)) continue;
    if (node === root) break;
    if (node.matches("input,textarea,select,option,[contenteditable]:not([contenteditable='false']),[data-native-scroll],.ecc-pop,video")) return true;
    if (node.scrollHeight > node.clientHeight + 1 &&
        /^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
}

export function useInertialScroll(ref, route) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !window.requestAnimationFrame) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = window.scrollY, position = target, written = target, previous = 0;
    let nativeGestureUntil = 0;

    const maxScroll = () => {
      const doc = document.scrollingElement || document.documentElement;
      return Math.max(0, doc.scrollHeight - doc.clientHeight);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      position = target = written = window.scrollY;
      previous = 0;
    };
    const tick = now => {
      frame = 0;
      // A scrollbar drag, keyboard navigation or programmatic scroll takes
      // precedence. Never fight the browser or the user's other input.
      if (reduced.matches || Math.abs(window.scrollY - written) > 2) {
        stop();
        return;
      }
      const max = maxScroll();
      target = clamp(target, 0, max);
      position = clamp(position, 0, max);
      const dt = previous ? clamp(now - previous, 1, 50) : 1000 / 60;
      previous = now;
      const fraction = 1 - Math.exp(-dt / scrollTuning.responseMs);
      position += (target - position) * fraction;
      if (Math.abs(target - position) < 0.7) position = target;

      // Use the real document's scroll position rather than moving a wrapper.
      // This preserves focus, anchors, sticky content and reveal observers.
      window.scrollTo({ top: position, left: window.scrollX, behavior: "instant" });
      written = window.scrollY;
      if (position !== target) frame = requestAnimationFrame(tick);
      else previous = 0;
    };
    const onWheel = event => {
      const element = event.target;
      const inPage = root.contains(element) || element === document.body || element === document.documentElement;
      if (!inPage) { stop(); return; }
      if (event.defaultPrevented || !event.cancelable || reduced.matches ||
          event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
          Math.abs(event.deltaX) > 0.5 || hasNativeScrollTarget(event, root)) {
        stop();
        return;
      }
      // Modern touchpads supply small/fractional pixel deltas, often followed
      // by their own momentum. Leave those gestures native to avoid two
      // overlapping inertia engines. Mouse wheel notches are typically coarse.
      const mode = event.deltaMode;
      const raw = event.deltaY;
      if (!raw) return;
      const now = performance.now();
      const fine = mode === 0 && (Math.abs(raw) < 40 || !Number.isInteger(raw));
      if (fine) nativeGestureUntil = now + 180;
      if (fine || (mode === 0 && now < nativeGestureUntil)) {
        stop();
        return;
      }
      const distance = mode === 1 ? raw * 16 : mode === 2 ? raw * window.innerHeight : raw;
      const max = maxScroll();
      if (!max || (window.scrollY <= 0 && distance < 0) ||
          (window.scrollY >= max - 1 && distance > 0)) {
        stop();
        return;
      }
      event.preventDefault();
      if (!frame || Math.abs(window.scrollY - written) > 2) stop();
      // A reversed wheel direction cancels any remaining travel immediately.
      if (Math.sign(target - position) !== Math.sign(distance)) target = position;
      const multiplier = mode === 2 ? 1 : scrollTuning.wheelMultiplier;
      // Large wheel deltas remain bounded per event, while rapid successive
      // notches can still add travel. No forced section snapping.
      const boost = Math.sign(distance) * Math.min(Math.abs(distance) * multiplier, window.innerHeight * 0.95);
      target = clamp(target + boost, 0, max);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (frame && Math.abs(window.scrollY - written) > 2) stop();
    };
    const onVisibility = () => { if (document.hidden) stop(); };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", stop, { passive: true, capture: true });
    window.addEventListener("touchstart", stop, { passive: true, capture: true });
    window.addEventListener("keydown", stop, true);
    window.addEventListener("resize", stop, { passive: true });
    reduced.addEventListener("change", stop);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", stop, true);
      window.removeEventListener("touchstart", stop, true);
      window.removeEventListener("keydown", stop, true);
      window.removeEventListener("resize", stop);
      reduced.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref, route]);
}
