import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Metrics from "@/components/landing/Metrics";
import WebData from "@/components/landing/WebData";
import BusinessValue from "@/components/landing/BusinessValue";
import AgenticSetup from "@/components/landing/AgenticSetup";
import ApiShowcase from "@/components/landing/ApiShowcase";
import UseCases from "@/components/landing/UseCases";
import Steps from "@/components/landing/Steps";
import Platform from "@/components/landing/Platform";
import Faq from "@/components/landing/Faq";
import CtaBand from "@/components/landing/CtaBand";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Metrics />
      <WebData />
      <BusinessValue />
      <AgenticSetup />
      <ApiShowcase />
      <UseCases />
      <Platform />
      <Steps />
      <Faq />
      <CtaBand />
      <Footer />
    </main>
  );
}
