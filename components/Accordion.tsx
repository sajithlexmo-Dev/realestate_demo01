"use client";
import Image from "next/image";
import { useState } from "react";

type Item = { name: string; text: string; src: string; alt: string };

export default function Accordion({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="strips">
      {items.map((it, i) => (
        <button key={it.name} className={i === active ? "strip on" : "strip"} aria-expanded={i === active} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
          <Image src={it.src} alt={it.alt} fill sizes="(max-width: 760px) 92vw, 60vw" />
          <span className="strip-name">{it.name}</span>
          <span className="strip-text"><strong>{it.name}</strong>{it.text}</span>
        </button>
      ))}
    </div>
  );
}
