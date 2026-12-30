import type { Metadata, Viewport } from "next";
import { Archivo, Libre_Caslon_Display } from "next/font/google";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const display = Libre_Caslon_Display({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Marren Dwellings", template: "%s · Marren Dwellings" },
  description: "Apartments designed around light, quiet and the people next door.",
};
export const viewport: Viewport = { themeColor: "#f4f2ed" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <noscript><style>{`.reveal{opacity:1!important;filter:none!important;transform:none!important}`}</style></noscript>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
