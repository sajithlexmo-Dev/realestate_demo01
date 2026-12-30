"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { projects } from "@/lib/data";

export default function BookingBar({ project = "" }: { project?: string }) {
  const router = useRouter();
  const [beds, setBeds] = useState("");
  const [slug, setSlug] = useState(project);
  const area = projects.find((p) => p.slug === slug)?.area ?? "";
  const fits = projects.filter((p) => !beds || p.beds.includes(+beds));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const to = slug || fits[0].slug;
    if (to === project) document.getElementById("enquire")?.scrollIntoView();
    else router.push(`/projects/${to}#enquire`);
  };
  const pickBeds = (v: string) => { setBeds(v); if (v && slug && !projects.find((p) => p.slug === slug)!.beds.includes(+v)) setSlug(""); };

  return (
    <form className="booking" onSubmit={submit}>
      <label>Bedrooms<select value={beds} onChange={(e) => pickBeds(e.target.value)}><option value="">Any size</option>{[1, 2, 3].map((n) => <option key={n} value={n}>{n} bed</option>)}</select></label>
      <label>Project<select value={slug} onChange={(e) => setSlug(e.target.value)}><option value="">All projects</option>{fits.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>
      <label>Location<select value={area} onChange={(e) => setSlug(projects.find((p) => p.area === e.target.value)?.slug ?? "")}><option value="">Any location</option>{fits.map((p) => <option key={p.area}>{p.area}</option>)}</select></label>
      <button className="btn">Book your home <span aria-hidden>→</span></button>
    </form>
  );
}
