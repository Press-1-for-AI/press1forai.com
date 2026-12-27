import { PRIVACY_COMPLETE } from "@/app/privacy/facts";
import AppsSection from "./party-line/AppsSection";
import CallSection from "./party-line/CallSection";
import Footer from "./party-line/Footer";
import Hero from "./party-line/Hero";
import Marquee from "./party-line/Marquee";
import Nav from "./party-line/Nav";
import ShieldSection from "./party-line/ShieldSection";
import { BG, INK } from "./party-line/constants";

export default function PartyLine() {
  return (
    <div
      style={{
        background: BG,
        color: INK,
        minHeight: "100%",
        fontFamily: "inherit",
      }}
    >
      <a className="d2-skip" href="#main">
        skip to content
      </a>
      <Nav />
      {/* One "main" area so screen-reader users can jump past the menu. */}
      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        <Hero />
        <Marquee />
        <AppsSection />
        <ShieldSection />
        <CallSection privacyLinked={PRIVACY_COMPLETE} />
      </main>
      <Footer />
    </div>
  );
}
