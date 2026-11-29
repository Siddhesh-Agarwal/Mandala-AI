import { createFileRoute } from "@tanstack/react-router";
import { Features } from "@/components/Features";
import { Hero } from "@/components/Hero";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
  return (
    <main className="min-h-[100dvh]">
      <Hero />
      <Features />
    </main>
  );
}
