import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { projects } from "@/lib/data";

export const metadata: Metadata = { title: "About", description: "How Marren Dwellings plans, builds and looks after its homes." };

const steps = [
  ["Listen to the site", "We measure sun, wind and traffic noise for a full season before anything is drawn."],
  ["Draw the living room first", "It gets the best light and the longest view. Everything else is arranged around it."],
  ["Build one home early", "A complete apartment goes up ahead of the rest, so mistakes are found once and not ninety times."],
  ["Stay after handover", "The people who built your home answer the phone for the first two years."],
];

export default function About() {
  return (
    <>
      <PageHead title={<>We build fewer homes,<br />and stay longer.</>} intro="Marren Dwellings is a small developer with its own architects, site team and aftercare desk. Everyone who shapes a building is there when you move in." image={{ src: "/images/projects/ashgrove-wide.webp", alt: "Ashgrove Gardens from the air" }} />

      <section className="wrap section split">
        <Reveal><div className="split-img"><Image src="/images/stair.jpg" alt="Glazed stair hall beside a terrace" fill sizes="(max-width: 900px) 90vw, 45vw" /></div></Reveal>
        <Reveal delay={120}>
          <h2>Quiet is something<br />you can plan for.</h2>
          <p className="intro">Most noise problems are decided on the first drawing: where the lift goes, which room faces the road, how thick the party wall is. We settle those before we talk about finishes.</p>
          <p className="intro">The same goes for light. Blocks are turned until every living room gets direct sun, even when that means fewer apartments on the site.</p>
        </Reveal>
      </section>

      <section className="dark">
        <div className="wrap section">
          <Reveal><h2 className="on-dark">How a building happens</h2></Reveal>
          <ol className="steps">
            {steps.map(([t, d], i) => <li key={t}><Reveal delay={i * 90}><span className="step-n">{i + 1}</span><strong>{t}</strong><p>{d}</p></Reveal></li>)}
          </ol>
        </div>
      </section>

      <section className="wrap section">
        <Reveal><h2>What we have built</h2></Reveal>
        <ul className="built">
          {projects.map((p) => (
            <li key={p.slug}><Link href={`/projects/${p.slug}`}><strong>{p.name}</strong><span>{p.area}</span><span>{p.facts[1][1]}</span><span className="pill">{p.status}</span></Link></li>
          ))}
        </ul>
        <Reveal><div className="closing"><p>The easiest way to judge us is to stand in one of the apartments.</p><Link className="btn" href="/contact">Arrange a visit <span aria-hidden>→</span></Link></div></Reveal>
      </section>
    </>
  );
}
