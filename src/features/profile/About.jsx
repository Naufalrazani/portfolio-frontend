import { motion } from "motion/react";
import { useProfile } from "./useProfile";
import { fadeIn } from "../../lib/motion";

export default function About() {
  const { profile, loading } = useProfile();

  if (loading) return <AboutSkeleton />;

  const { bio, location } = profile ?? {};

  if (!bio) return null;

  return (
    <section
      id="about"
      className="scroll-mt-14 border-t border-border px-6 py-20 lg:scroll-mt-0 lg:px-10 lg:py-32"
      aria-labelledby="about-heading"
    >
      <motion.p
        id="about-heading"
        className="mx-auto max-w-xl text-center text-xl leading-relaxed text-foreground/80 lg:text-2xl"
        variants={fadeIn}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {bio}
      </motion.p>
      {location && (
        <motion.p
          className="mt-8 text-center text-sm text-muted"
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {location}
        </motion.p>
      )}
    </section>
  );
}

function AboutSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-20 lg:px-10 lg:py-32"
      aria-busy="true"
      aria-label="Loading about"
    >
      <div className="mx-auto max-w-xl space-y-4">
        <div className="h-5 w-full rounded-sm bg-border animate-pulse" />
        <div className="h-5 w-full rounded-sm bg-border animate-pulse" />
        <div className="h-5 w-3/4 rounded-sm bg-border animate-pulse" />
      </div>
    </section>
  );
}
