"use client";
import { useEffect, useRef } from "react";

export default function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div className="reveal" ref={ref} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
