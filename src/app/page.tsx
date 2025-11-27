import Hero from "@/components/Hero";
import Scene from "@/components/Scene";
import Navbar from "@/components/Navbar";
import Portfolio from "@/components/sections/Portfolio";
import Prices from "@/components/sections/Prices";
import Process from "@/components/sections/Process";
import Reviews from "@/components/sections/Reviews";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import LandingIntro from "@/components/LandingIntro";
import { getLiveProjects } from "@/lib/data/getLiveProjects";

export default async function Home() {
  const liveProjects = await getLiveProjects(12);
  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground relative">
      <LandingIntro />
      <div className="noise-overlay" />
      <Scene />
      <Navbar />
      <Hero />
      <div className="flex flex-col gap-20 relative z-10">
        <Portfolio initialProjects={liveProjects} />
        <Process />
        <Prices />
        <Reviews />
        <Contact />
      </div>
      <Footer />
    </main>
  );
}
