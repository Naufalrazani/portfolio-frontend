import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { MapPin } from "lucide-react";
import { useProfile } from "./useProfile";

export default function About() {
  const { profile, loading } = useProfile();

  if (loading) return <AboutSkeleton />;

  const { bio, location } = profile ?? {};

  if (!bio) return null;

  const words = bio.split(/\s+/);

  return (
    <section
      id="about"
      className="scroll-mt-14 border-t border-border px-6 py-32 lg:scroll-mt-0 lg:px-10 lg:py-48"
      aria-labelledby="about-heading"
    >
      <h2 id="about-heading" className="sr-only">
        About
      </h2>

      <div className="mx-auto max-w-2xl">
        <ScrollRevealText words={words} />

        {location && (
          <LocationReveal location={location} />
        )}
      </div>
    </section>
  );
}

function ScrollRevealText({ words }) {
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.9", "end 0.1"],
  });

  return (
    <p
      ref={sectionRef}
      className="text-xl leading-[1.85] tracking-wide text-foreground/80 lg:text-2xl"
      aria-label={words.join(" ")}
    >
      {words.map((word, i) => (
        <Word
          key={`${word}-${i}`}
          word={word}
          index={i}
          total={words.length}
          scrollProgress={scrollYProgress}
        />
      ))}
    </p>
  );
}

function Word({ word, index, total, scrollProgress }) {
  const start = index / total;
  const end = Math.min((index + 3) / total, 1);

  const opacity = useTransform(scrollProgress, [start, end], [0.15, 1]);
  const y = useTransform(scrollProgress, [start, end], [6, 0]);

  return (
    <motion.span
      className="inline-block"
      style={{ opacity, y }}
    >
      {word}
      {index < total - 1 && "\u00A0"}
    </motion.span>
  );
}

function LocationReveal({ location }) {
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "end 0.1"],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [10, 0]);

  return (
    <motion.p
      ref={ref}
      style={{ opacity, y }}
      className="mt-12 flex items-center justify-center gap-1.5 text-sm text-muted"
    >
      <MapPin size={14} className="shrink-0 text-muted/50" aria-hidden="true" />
      {location}
    </motion.p>
  );
}

function AboutSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-32 lg:px-10 lg:py-48"
      aria-busy="true"
      aria-label="Loading about"
    >
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-5 w-full rounded-sm bg-border animate-pulse" />
        <div className="h-5 w-full rounded-sm bg-border animate-pulse" />
        <div className="h-5 w-3/4 rounded-sm bg-border animate-pulse" />
      </div>
    </section>
  );
}
