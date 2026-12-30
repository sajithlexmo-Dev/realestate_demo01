import type { Metadata } from "next";
import EnquiryForm from "@/components/EnquiryForm";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { brand } from "@/lib/data";

export const metadata: Metadata = { title: "Contact", description: "Arrange a viewing or ask a question." };

const faqs = [
  ["Can I see the actual apartment?", "Yes. Every home listed as ready can be visited, including the one you would buy."],
  ["How long does a viewing take?", "Allow about an hour. That covers the apartment, the shared rooms and a walk around the block."],
  ["What does it cost to reserve?", "A refundable holding fee, set out in writing before you pay anything."],
  ["Can I change the finishes?", "On homes that are not yet complete, yes. Finished homes are sold as you see them."],
];

export default function Contact() {
  return (
    <>
      <PageHead title={<>Come and see<br />for yourself.</>} intro="Tell us which address interests you and when you are free. We are around on weekends too." />
      <section className="wrap section tight enquire">
        <dl className="contact-list">
          <div><dt>Visit</dt><dd>{brand.address.join(", ")}</dd></div>
          <div><dt>Call</dt><dd>{brand.phone}</dd></div>
          <div><dt>Write</dt><dd>{brand.email}</dd></div>
          <div><dt>Hours</dt><dd>Monday to Saturday, 9 to 6<br />Sunday, 11 to 4</dd></div>
        </dl>
        <EnquiryForm />
      </section>
      <section className="wrap section">
        <Reveal><h2>Before you visit</h2></Reveal>
        <div className="faqs">{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
    </>
  );
}
