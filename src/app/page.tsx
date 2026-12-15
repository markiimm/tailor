import { ConverterProvider } from "@/components/converter/ConverterProvider";
import { Workspace } from "@/components/converter/Workspace";
import { Background } from "@/components/background/Background";
import { CursorSpotlight } from "@/components/background/CursorSpotlight";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Examples } from "@/components/sections/Examples";
import { BeforeAfter } from "@/components/sections/BeforeAfter";
import { HistorySection } from "@/components/sections/HistorySection";
import { WhatConverts } from "@/components/sections/WhatConverts";
import { HowItWorks } from "@/components/sections/HowItWorks";

export default function Home() {
  return (
    <ConverterProvider>
      <Background />
      <CursorSpotlight />
      <Header />
      <main className="relative">
        <Workspace />
        <Examples />
        <BeforeAfter />
        <HistorySection />
        <WhatConverts />
        <HowItWorks />
      </main>
      <Footer />
    </ConverterProvider>
  );
}
