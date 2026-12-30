"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { projects } from "@/lib/data";

export default function ProjectList() {
  const [beds, setBeds] = useState(0);
  const shown = projects.filter((p) => !beds || p.beds.includes(beds));
  return (
    <>
      <div className="filters" role="group" aria-label="Filter by bedrooms">
        {[0, 1, 2, 3].map((n) => <button key={n} aria-pressed={beds === n} onClick={() => setBeds(n)}>{n ? `${n} bed` : "All homes"}</button>)}
        <span className="muted" aria-live="polite">{shown.length} of {projects.length} addresses</span>
      </div>
      <div className="rows">
        {shown.map((p) => (
          <article className="row" key={p.slug}>
            <Link className="row-img" href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden><Image src={p.wide} alt="" fill sizes="(max-width: 900px) 90vw, 55vw" /></Link>
            <div>
              <span className="pill">{p.status}</span>
              <h2>{p.name}</h2>
              <p className="intro">{p.line}</p>
              <dl className="facts">{p.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <div className="actions"><Link className="btn" href={`/projects/${p.slug}`}>Visit {p.name} <span aria-hidden>→</span></Link><Link className="btn line" href={`/projects/${p.slug}#plans`}>Floor plans</Link></div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
