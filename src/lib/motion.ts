/**
 * Small motion helpers. Every one is safe to call with reduced motion on:
 * the end state is reached at once and nothing moves.
 * Only transform, opacity, filter and clip-path animate, so phones stay smooth.
 */
export const calm = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export const OUT = "cubic-bezier(.16,1,.3,1)";

/** Input clear: the letters come apart, then the box is empty. The value clears at once. */
export function dissolve(input: HTMLInputElement): void {
  const text = input.value;
  if (!text || calm()) return;
  const r = input.getBoundingClientRect(), cs = getComputedStyle(input), g = document.createElement("div");
  g.setAttribute("aria-hidden", "true");
  g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;padding:0 ${cs.paddingRight} 0 ${cs.paddingLeft};display:flex;align-items:center;overflow:hidden;pointer-events:none;white-space:pre;font:${cs.font};letter-spacing:${cs.letterSpacing};color:${cs.color};z-index:2147483000`;
  [...text.slice(0, 40)].forEach((ch, i) => {
    const s = document.createElement("fx-c"); s.textContent = ch; s.style.display = "inline-block"; g.append(s);
    s.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: `translate(${(i % 3) * 3 + 2}px,${i % 2 ? 7 : -7}px)`, filter: "blur(4px)" }],
      { duration: 200, delay: i * 9, easing: "ease-out", fill: "both" });
  });
  document.body.append(g);
  setTimeout(() => g.remove(), 260 + Math.min(text.length, 40) * 9);
}

/** A colour spreads out from a point, the change happens under it, and it lifts off again. */
export function flood(x: number, y: number, color: string, change: () => void): void {
  if (calm()) { change(); return; }
  const el = document.createElement("div"), r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:fixed;inset:0;background:${color};pointer-events:none;z-index:2147483000;clip-path:circle(0 at ${x}px ${y}px)`;
  document.body.append(el);
  const grow = el.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 300, easing: OUT, fill: "forwards" });
  let done = false;
  const lift = () => {
    if (done) return;
    done = true;
    change();
    const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 60, easing: "ease-out", fill: "forwards" });
    fade.onfinish = () => el.remove();
    setTimeout(() => el.remove(), 700);
  };
  grow.onfinish = lift;
  setTimeout(lift, 600); // a tab in the background never finishes the animation
}

/** 3D tilt that follows a finger or a mouse, and settles when it leaves. Returns a cleanup. */
export function tilt(el: HTMLElement, max = 7): () => void {
  let frame = 0;
  const move = (e: PointerEvent) => {
    if (calm()) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = "transform 100ms linear";
      el.style.transform = `perspective(800px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    });
  };
  const rest = () => { cancelAnimationFrame(frame); el.style.transition = `transform 300ms ${OUT}`; el.style.transform = ""; };
  el.addEventListener("pointermove", move); el.addEventListener("pointerleave", rest); el.addEventListener("pointercancel", rest); el.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") rest(); });
  return () => { rest(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", rest); el.removeEventListener("pointercancel", rest); };
}
