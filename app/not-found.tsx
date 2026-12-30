import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap section gallery-page">
      <h1>No one lives here.</h1>
      <p className="intro">This page does not exist, or it has moved.</p>
      <div className="actions"><Link className="btn" href="/projects">See our projects <span aria-hidden>→</span></Link><Link className="btn line" href="/">Back to home</Link></div>
    </section>
  );
}
