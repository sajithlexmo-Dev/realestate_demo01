import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import ProjectList from "@/components/ProjectList";

export const metadata: Metadata = { title: "Projects", description: "Three finished addresses with homes ready to move into." };

export default function Projects() {
  return (
    <>
      <PageHead title="Our projects" intro="Three finished addresses, each with homes you can walk through this week." />
      <section className="wrap section tight"><ProjectList /></section>
    </>
  );
}
