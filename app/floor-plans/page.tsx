import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import PlanBrowser from "@/components/PlanBrowser";

export const metadata: Metadata = { title: "Floor plans", description: "Compare every layout across our three addresses." };

export default function FloorPlans() {
  return (
    <>
      <PageHead title="Floor plans" intro="Every layout we offer, side by side. Sizes are internal and do not include the balcony." />
      <section className="wrap section tight"><PlanBrowser /></section>
    </>
  );
}
