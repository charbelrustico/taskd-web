import type { Metadata } from "next";
import {
  ActionBanner,
  ChallengeStrip,
  Hero,
  Partners,
  ProfessionalsSection,
  Testimonials,
  WhyTaskD,
} from "@/features/home";

export const metadata: Metadata = {
  title: { absolute: "TaskD · Déléguez facilement vos tâches" },
  description: "Déléguez facilement les tâches n'importe quand et n'importe où, et gagnez en temps et en productivité.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Partners />
      <WhyTaskD />
      <ActionBanner />
      <ProfessionalsSection />
      <ChallengeStrip />
      <Testimonials />
    </>
  );
}
