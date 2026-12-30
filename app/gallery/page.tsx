import type { Metadata } from "next";
import GalleryGrid from "@/components/GalleryGrid";
import { projects } from "@/lib/data";

export const metadata: Metadata = { title: "Gallery" };
const shots = [...new Map(projects.flatMap((p) => p.gallery).map((s) => [s.src, s])).values()];

export default function Gallery() {
  return (
    <section className="wrap section gallery-page">
      <h1>Gallery</h1>
      <p className="intro">Every address, inside and out.</p>
      <GalleryGrid shots={shots} />
    </section>
  );
}
