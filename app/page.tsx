import Image from "next/image";
import Link from "next/link";
import Accordion from "@/components/Accordion";
import BookingBar from "@/components/BookingBar";
import FrameHero from "@/components/FrameHero";
import Reveal from "@/components/Reveal";
import Search from "@/components/Search";
import { amenities, homeFrames, projects } from "@/lib/data";

const stats = [
  ["31 dB", "Quiet by construction", "Sealed glazing and solid party walls keep bedrooms at the level of a library."],
  ["78%", "Rooms with direct sun", "Blocks are turned and spaced so most rooms see the sun every day of the year."],
  ["2 sides", "Open to the air", "Homes run from front to back, so a breeze does the work of a machine."],
];

export default function Home() {
  return (
    <>
      <FrameHero {...homeFrames} tags={["Three addresses", "Homes ready now"]}>
        <h1>Lift the noise off.<br />Live in the quiet.</h1>
        <p className="lede">Apartments shaped by light, air and calm. A small number of homes are open for viewing now.</p>
        <div className="actions">
          <Link className="btn" href="#discover">Find a home <span aria-hidden>→</span></Link>
          <Link className="btn ghost" href="#addresses">See the addresses</Link>
        </div>
        <BookingBar />
      </FrameHero>

      <section className="wrap section" id="addresses">
        <Reveal><h2>Three addresses,<br />one way of building.</h2></Reveal>
        <div className="cards">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 130}>
              <Link className="card" href={`/projects/${p.slug}`}>
                <span className="card-img"><Image src={p.card} alt={`${p.name} exterior`} fill sizes="(max-width: 760px) 90vw, 30vw" /></span>
                <span className="card-row"><strong>{p.name}</strong><span className="pill">{p.status}</span></span>
                <span className="muted">{p.area}, {p.beds[0]} to {p.beds.at(-1)} bedrooms</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <Reveal>
          <h2>Rooms for the rest<br />of your day.</h2>
          <p className="intro">Every address shares the same six places to swim, read, train or do nothing. Open a panel to look inside.</p>
        </Reveal>
        <Reveal delay={120}><Accordion items={amenities} /></Reveal>
      </section>

      <section className="dark" id="about">
        <div className="wrap section">
          <div className="quote">
            <Reveal><blockquote>“We start with where the sun lands and where the noise comes from. The building is what is left.”</blockquote><p className="muted">Placeholder quote, studio director</p></Reveal>
            <Reveal delay={120}><Link className="quote-img" href="/gallery"><Image src="/images/projects/linden-garden.webp" alt="Linden Park seen from its garden" fill sizes="(max-width: 760px) 90vw, 40vw" /><span className="pill">Open the gallery</span></Link></Reveal>
          </div>
          <dl className="stats">
            {stats.map(([n, t, d], i) => (
              <Reveal key={t} delay={i * 110}><div className="stat"><dt><b>{n}</b>{t}</dt><dd>{d}</dd></div></Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap section discover" id="discover">
        <div>
          <Reveal><h2>Find the one<br />that sounds like you.</h2></Reveal>
          <Reveal delay={100}><Search /></Reveal>
          <Reveal delay={180}>
            <ul className="points">
              <li><strong>Papers in order</strong>Title and approvals are ready to read before you reserve.</li>
              <li><strong>See it finished</strong>You walk through the actual home, not a show flat.</li>
              <li><strong>Keys on the day</strong>Completion dates are written into your contract.</li>
            </ul>
          </Reveal>
        </div>
        <Reveal delay={150}>
          <Link className="feature" href="/projects/ashgrove-gardens">
            <Image src="/images/projects/ashgrove-wide.webp" alt="Ashgrove Gardens from the air" fill sizes="(max-width: 900px) 90vw, 38vw" />
            <span><strong>Ashgrove Gardens</strong>1.25 hectares, 92 homes in three blocks</span>
          </Link>
        </Reveal>
      </section>
    </>
  );
}
