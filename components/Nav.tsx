"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { brand, projects } from "@/lib/data";

export default function Nav() {
  const path = usePathname();
  const [clear, setClear] = useState(path === "/");
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setOpen(false); setMenu(false);
    const check = () => {
      const hero = path === "/" ? document.querySelector("[data-hero]") : null;
      setClear(!!hero && hero.getBoundingClientRect().bottom > innerHeight * 0.98);
    };
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, [path]);

  const onKey = (e: React.KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMenu(false); } };
  const close = () => { setOpen(false); setMenu(false); };

  return (
    <header className={`nav ${clear && !open ? "clear" : ""} ${open ? "open" : ""}`} onKeyDown={onKey}>
      <Link className="logo" href="/" onClick={close}>{brand.name}</Link>
      <button className="burger" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="site-nav">
        <Link href="/" onClick={close}>Home</Link>
        <Link href="/about" onClick={close}>About</Link>
        <div className="drop" onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)}>
          <button aria-expanded={menu} aria-controls="project-menu" onClick={(e) => { if (e.detail === 0 || matchMedia("(hover: none)").matches) setMenu(!menu); }}>Projects <span aria-hidden>▾</span></button>
          <div id="project-menu" className={menu ? "drop-panel show" : "drop-panel"}>
            {projects.map((p) => <Link key={p.slug} href={`/projects/${p.slug}`} onClick={close}><span>{p.name}</span><span className="pill">{p.status}</span></Link>)}
            <Link className="muted" href="/projects" onClick={close}>View all projects</Link>
          </div>
        </div>
        <Link href="/gallery" onClick={close}>Gallery</Link>
        <Link href="/contact" onClick={close}>Contact</Link>
        <Link className="btn small" href="/#discover" onClick={close}>Book now</Link>
      </nav>
    </header>
  );
}
