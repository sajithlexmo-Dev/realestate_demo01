"use client";
import { useEffect, useRef, useState } from "react";

const links = [["overview", "Overview"], ["highlights", "Highlights"], ["specifications", "Specifications"], ["plans", "Floor plans"], ["amenities", "Amenities"], ["gallery", "Gallery"], ["location", "Location"], ["enquire", "Enquire"]];

export default function SubNav() {
  const [on, setOn] = useState("overview");
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id); }), { rootMargin: "-30% 0px -65% 0px" });
    links.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const b = bar.current!, a = b.querySelector<HTMLElement>(".on");
    if (a) b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
  }, [on]);
  return <nav className="subnav" aria-label="On this page" ref={bar}>{links.map(([id, t]) => <a key={id} href={`#${id}`} className={on === id ? "on" : ""} aria-current={on === id ? "true" : undefined}>{t}</a>)}</nav>;
}
