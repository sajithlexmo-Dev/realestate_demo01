import Link from "next/link";
import { brand, projects } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top"><p className="footer-name">{brand.name}</p><Link className="btn light" href="/contact">Book a site visit</Link></div>
        <div className="footer-cols">
          <div><h2>Contact</h2>{brand.address.map((l) => <p key={l}>{l}</p>)}<p>{brand.phone}</p><p>{brand.email}</p></div>
          <div><h2>Explore</h2><Link href="/">Home</Link><Link href="/about">About</Link><Link href="/projects">Projects</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Contact</Link></div>
          <div><h2>Your home</h2><Link href="/floor-plans">Floor plans</Link><Link href="/amenities">Amenities</Link></div>
          <div><h2>Our addresses</h2>{projects.map((p) => <Link key={p.slug} href={`/projects/${p.slug}`}>{p.name}</Link>)}</div>
        </div>
        <p className="footer-note">Demo site. The company, homes, figures and contact details are placeholders. Exteriors are computer-generated and interiors are stock photographs.</p>
      </div>
    </footer>
  );
}
