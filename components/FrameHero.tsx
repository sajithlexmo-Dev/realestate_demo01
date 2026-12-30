"use client";
import { useEffect, useRef } from "react";

type Props = { folder: string; count: number; tags: string[]; children: React.ReactNode };
const url = (folder: string, i: number) => `${folder}/${String(i).padStart(3, "0")}.webp`;

/** Pinned hero: scroll position scrubs an image sequence drawn to a canvas. */
export default function FrameHero({ folder, count, tags, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = section.current!, cv = canvas.current!, ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames: (HTMLImageElement | undefined)[] = new Array(count);
    let raf = 0, last = 0, current = 0, drawn = -1, alive = true;

    const nearest = (i: number) => {
      for (let d = 0; d < count; d++) { if (frames[i - d]) return i - d; if (frames[i + d]) return i + d; }
      return -1;
    };
    const draw = (force = false) => {
      const i = nearest(Math.round(current));
      if (i < 0 || (i === drawn && !force)) return;
      const im = frames[i]!, k = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight);
      const w = im.naturalWidth * k, h = im.naturalHeight * k;
      ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      cv.dataset.frame = String(i);
      drawn = i;
    };
    const target = () => {
      if (still) return 0;
      const r = el.getBoundingClientRect(), run = r.height - innerHeight;
      // finish at 88% so the last frame holds before the page moves on
      return Math.min(1, Math.max(0, -r.top / Math.max(1, run * 0.88))) * (count - 1);
    };
    const tick = (now: number) => {
      // time-based easing: same feel at 30, 60 or 144 fps
      const t = target(), dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      current += (t - current) * (1 - Math.exp(-dt * 14));
      if (Math.abs(t - current) < 0.3) current = t;
      draw();
      raf = current === t ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const resize = () => {
      const d = Math.min(devicePixelRatio, 1.5);
      cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d;
      ctx.imageSmoothingQuality = "high";
      draw(true);
    };

    // Coarse frames first, so scrubbing works long before everything has loaded.
    const finest = innerWidth < 760 ? 2 : 1, queue: number[] = [], seen = new Set<number>();
    const push = (i: number) => { if (!seen.has(i)) { seen.add(i); queue.push(i); } };
    push(0);
    if (!still) push(count - 1);
    if (!still) { for (let s = 16; s >= finest; s /= 2) for (let i = 0; i < count; i += s) push(i); }
    const next = async () => {
      while (alive && queue.length) {
        const i = queue.shift()!, im = new Image();
        im.src = url(folder, i);
        try { await im.decode(); } catch { continue; }
        frames[i] = im;
        if (alive) { drawn = -1; wake(); }
      }
    };

    current = target();
    resize();
    for (let i = 0; i < 6; i++) next();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", resize);
    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("scroll", wake); removeEventListener("resize", resize); };
  }, [folder, count]);

  return (
    <section className="hero" ref={section} data-hero>
      <div className="hero-pin">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-media" src={url(folder, 0)} alt="" fetchPriority="high" />
        <canvas className="hero-media" ref={canvas} aria-hidden />
        <div className="hero-shade" />
        <ul className="hero-tags">{tags.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="hero-copy">{children}</div>
      </div>
    </section>
  );
}
