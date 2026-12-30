"use client";
import Link from "next/link";
import { useState } from "react";
import { projects } from "@/lib/data";
import FloorPlan from "./FloorPlan";

const all = projects.flatMap((p) => p.plans.map((plan) => ({ ...plan, slug: p.slug, project: p.name })));

export default function PlanBrowser() {
  const [slug, setSlug] = useState("");
  const shown = all.filter((p) => !slug || p.slug === slug);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter by project">
        <button aria-pressed={!slug} onClick={() => setSlug("")}>All projects</button>
        {projects.map((p) => <button key={p.slug} aria-pressed={slug === p.slug} onClick={() => setSlug(p.slug)}>{p.name}</button>)}
      </div>
      <div className="plans">
        {shown.map((p) => (
          <figure className="plan" key={p.slug + p.name}>
            <figcaption><strong>{p.name}</strong><span>{p.size}</span></figcaption>
            <FloorPlan id={p.id} label={`${p.name} at ${p.project}`} />
            <Link className="plan-link" href={`/projects/${p.slug}#enquire`}><span>{p.project}</span><span>Ask about this home →</span></Link>
          </figure>
        ))}
      </div>
    </>
  );
}
