"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = (lenis.current = new Lenis({ lerp: 0.09, anchors: true, autoRaf: true }));
    return () => { l.destroy(); lenis.current = null; };
  }, []);

  useEffect(() => {
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    lenis.current?.resize();
    lenis.current?.scrollTo(target ?? 0, { immediate: true, force: true });
  }, [path]);

  return null;
}
