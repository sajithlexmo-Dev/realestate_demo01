import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Accordion from "@/components/Accordion";
import BookingBar from "@/components/BookingBar";
import EnquiryForm from "@/components/EnquiryForm";
import FloorPlan from "@/components/FloorPlan";
import FrameHero from "@/components/FrameHero";
import GalleryGrid from "@/components/GalleryGrid";
import HighlightsDeck from "@/components/HighlightsDeck";
import LocationMap from "@/components/LocationMap";
import Reveal from "@/components/Reveal";
import SubNav from "@/components/SubNav";
import { amenities, projects } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
const find = async (params: Props["params"]) => { const { slug } = await params; return projects.find((p) => p.slug === slug); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return { title: p?.name, description: p?.line };
}

export default async function ProjectPage({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  return (
    <>
      <FrameHero {...p.frames} tags={[p.area, p.facts[0][1]]}>
        <span className="pill">{p.status}</span>
        <h1 className="big">{p.name}</h1>
        <p className="lede">{p.line}</p>
        <div className="actions">
          <a className="btn" href="#plans">View floor plans <span aria-hidden>→</span></a>
          <a className="btn ghost" href="#enquire">Enquire</a>
        </div>
        <BookingBar project={p.slug} />
      </FrameHero>
      <SubNav />

      <section className="wrap section overview" id="overview">
        <Reveal><div className="overview-img"><Image src={p.wide} alt={`${p.name} seen from above`} fill sizes="(max-width: 900px) 90vw, 50vw" /></div></Reveal>
        <Reveal delay={120}>
          <h2>Overview</h2>
          <p className="intro">{p.summary}</p>
          <dl className="facts">{p.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </Reveal>
      </section>

      <section className="wrap section" id="highlights">
        <Reveal><h2>Highlights</h2></Reveal>
        <Reveal delay={100}><HighlightsDeck items={p.highlights} /></Reveal>
      </section>

      <section className="wrap section" id="specifications">
        <Reveal><h2>Specifications</h2></Reveal>
        <dl className="specs">{p.specs.map(([k, v], i) => <Reveal key={k} delay={i * 80}><div className="spec"><dt>{k}</dt><dd>{v}</dd></div></Reveal>)}</dl>
      </section>

      <section className="wrap section" id="plans">
        <Reveal><h2>Floor plans</h2></Reveal>
        <div className="plans">
          {p.plans.map((f, i) => (
            <Reveal key={f.name} delay={i * 110}><figure className="plan"><figcaption><strong>{f.name}</strong><span>{f.size}</span></figcaption><FloorPlan id={f.id} label={`${f.name} floor plan`} /></figure></Reveal>
          ))}
        </div>
      </section>

      <section className="wrap section" id="amenities">
        <Reveal><h2>Clubhouse &amp; amenities</h2></Reveal>
        <Reveal delay={100}><Accordion items={amenities} /></Reveal>
      </section>

      <section className="wrap section" id="gallery">
        <Reveal><h2>Gallery</h2></Reveal>
        <Reveal delay={100}><GalleryGrid shots={p.gallery} /></Reveal>
      </section>

      <section className="wrap section location" id="location">
        <Reveal>
          <h2>Location</h2>
          <dl className="travel">{p.travel.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </Reveal>
        <Reveal delay={120}><LocationMap pin={p.pin} name={p.name} /></Reveal>
      </section>

      <section className="wrap section enquire" id="enquire">
        <Reveal><h2>Come and stand<br />in the living room.</h2><p className="intro">Tell us when suits you and which home you have in mind.</p></Reveal>
        <Reveal delay={120}><EnquiryForm project={p.name} beds={p.beds} /></Reveal>
      </section>
    </>
  );
}
