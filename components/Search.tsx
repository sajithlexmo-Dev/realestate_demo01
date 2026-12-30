"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { projects } from "@/lib/data";

export default function Search() {
  const [q, setQ] = useState("");
  const router = useRouter();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = projects.filter((p) => { const t = `${p.name} ${p.area} ${p.status} ${p.beds.map((b) => `${b} bed`).join(" ")}`.toLowerCase(); return words.every((w) => t.includes(w)); });
  return (
    <div className="search-wrap">
      <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); if (hits[0]) router.push(`/projects/${hits[0].slug}`); }}>
        <input aria-label="Search projects" placeholder="Try Linden Park, or 2 bed" value={q} onChange={(e) => setQ(e.target.value)} />
        <button>Search</button>
      </form>
      {q.trim() && (
        <div className="hits" aria-live="polite">
          {hits.map((p) => <Link key={p.slug} href={`/projects/${p.slug}`}><strong>{p.name}</strong><span className="muted">{p.area}</span></Link>)}
          {!hits.length && <p>Nothing matches that. Try a project name, an area, or “3 bed”.</p>}
        </div>
      )}
    </div>
  );
}
