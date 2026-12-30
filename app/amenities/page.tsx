import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Accordion from "@/components/Accordion";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { amenities } from "@/lib/data";

export const metadata: Metadata = { title: "Amenities", description: "The shared rooms at every Marren address." };

const hours = [["Pool terrace", "6 am to 10 pm"], ["Bathhouse", "8 am to 9 pm"], ["Cinema", "By booking"], ["Lounge", "Always open"], ["Library", "Always open"], ["Gym", "Always open"]];

export default function Amenities() {
  return (
    <>
      <PageHead title={<>Shared rooms,<br />properly looked after.</>} intro="Six places come with every home, at every address. There is no membership and nothing extra to pay." />
      <section className="wrap section tight"><Accordion items={amenities} /></section>
      <section className="wrap section split">
        <Reveal>
          <h2>Opening hours</h2>
          <dl className="travel">{hours.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="actions"><Link className="btn" href="/contact">See them in person <span aria-hidden>→</span></Link></div>
        </Reveal>
        <Reveal delay={120}><div className="split-img"><Image src="/images/pool.jpg" alt="Pool and clubhouse at dusk" fill sizes="(max-width: 900px) 90vw, 45vw" /></div></Reveal>
      </section>
    </>
  );
}
