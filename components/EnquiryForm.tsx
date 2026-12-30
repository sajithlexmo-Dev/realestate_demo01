"use client";
import { useState } from "react";
import { projects } from "@/lib/data";

export default function EnquiryForm({ project, beds = [1, 2, 3] }: { project?: string; beds?: number[] }) {
  const [done, setDone] = useState(false);
  // Demo only: nothing is sent. Connect this to your own endpoint or CRM.
  const submit = (e: React.FormEvent) => { e.preventDefault(); setDone(true); };
  if (done) return <div className="form-done" role="status"><strong>Thanks, that all looks right.</strong><p>This is a demo form, so nothing was sent. Connect it to your inbox to start receiving enquiries{project ? ` about ${project}` : ""}.</p><button className="btn" onClick={() => setDone(false)}>Back to the form</button></div>;
  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input name="name" autoComplete="name" required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>
      {!project && <label>Address<select name="project"><option>Not sure yet</option>{projects.map((p) => <option key={p.slug}>{p.name}</option>)}</select></label>}
      <label className={project ? "" : "full"}>Home size<select name="beds">{beds.map((b) => <option key={b}>{b} bed</option>)}</select></label>
      <label className="full">Anything we should know?<textarea name="note" rows={3} /></label>
      <button className="btn">Request a viewing <span aria-hidden>→</span></button>
    </form>
  );
}
