"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Item = { text: string; src: string; alt: string };
const HOLD = 3800;

export default function HighlightsDeck({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [running, setRunning] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const n = items.length;
  const go = (i: number) => { if (i !== active) { setPrev(active); setActive(i); } };

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { threshold: 0.4 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => { setPrev(active); setActive((active + 1) % n); }, HOLD);
    return () => clearTimeout(t);
  }, [active, running, n]);

  return (
    <div className="deck-row" ref={ref}>
      <button className="deck" onClick={() => go((active + 1) % n)} aria-label="Show next highlight">
        {items.map((it, i) => {
          const depth = (i - active + n) % n;
          return (
            <span key={it.src} className={i === prev ? "deck-card leaving" : "deck-card"} style={{ "--d": depth, zIndex: n - depth } as React.CSSProperties}>
              <Image src={it.src} alt={depth === 0 ? it.alt : ""} fill sizes="(max-width: 900px) 80vw, 40vw" />
            </span>
          );
        })}
      </button>
      <ol className="deck-list">
        {items.map((it, i) => (
          <li key={it.text}><button className={i === active ? "on" : ""} aria-pressed={i === active} onClick={() => go(i)}>{it.text}{i === active && running && <i key={active} style={{ animationDuration: `${HOLD}ms` }} />}</button></li>
        ))}
      </ol>
    </div>
  );
}
