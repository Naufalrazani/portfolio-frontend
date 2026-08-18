import { Link } from "react-router";
import { motion } from "motion/react";
import { useProfile } from "./useProfile";
import { staggerContainer, fadeIn } from "../../lib/motion";
import ProfilePortrait from "./ProfilePortrait";

const FALLBACK_PROFILE = {
  name: "Developer",
  headline: "Full-Stack Development",
  bio: "Building thoughtful software with modern technologies.",
  location: null,
  profileImageUrl: null,
};

export default function Hero() {
  const { profile, loading } = useProfile();

  if (loading) return <HeroSkeleton />;

  const { name, headline, bio, profileImageUrl } =
    profile ?? FALLBACK_PROFILE;

  const portraitAlt = name ? `${name}` : "Portrait";

  return (
    <section className="min-h-[calc(100dvh-3.5rem)] lg:min-h-dvh" aria-label="Introduction">
      <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col px-6 pt-20 pb-12 lg:min-h-dvh lg:px-10 lg:pt-0">
        <div className="flex flex-1 flex-col gap-10 lg:flex-row lg:items-end lg:gap-8 xl:gap-14">
          <div className="flex flex-1 flex-col justify-end pt-12 pb-8 lg:pt-0 lg:pb-16">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              <motion.h1
                variants={fadeIn}
                className="break-words text-5xl font-bold leading-[0.9] tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl xl:text-[6.5rem]"
              >
                {name}
              </motion.h1>

              {headline && (
                <motion.p
                  variants={fadeIn}
                  className="mt-4 text-base font-medium text-primary sm:text-lg"
                >
                  {headline}
                </motion.p>
              )}

              {bio && (
                <motion.p
                  variants={fadeIn}
                  className="mt-5 max-w-md text-sm leading-relaxed text-muted lg:text-base"
                >
                  {bio}
                </motion.p>
              )}
            </motion.div>

            <motion.div
              className="mt-10 flex items-center gap-5"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={fadeIn}>
                <Link
                  to="/#work"
                  className="text-sm text-muted underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                >
                  View work
                </Link>
              </motion.div>
              <motion.div variants={fadeIn}>
                <Link
                  to="/#contact"
                  className="text-sm text-muted underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                >
                  Get in touch
                </Link>
              </motion.div>
            </motion.div>
          </div>

          <motion.div
            className="w-full shrink-0 self-end lg:w-64 xl:w-72"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <ProfilePortrait src={profileImageUrl} alt={portraitAlt} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function HeroSkeleton() {
  return (
    <section
      className="min-h-[calc(100dvh-3.5rem)] lg:min-h-dvh"
      aria-busy="true"
      aria-label="Loading introduction"
    >
      <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col justify-end px-6 pt-20 pb-12 lg:min-h-dvh lg:px-10 lg:pt-0">
        <div className="flex flex-1 flex-col gap-10 lg:flex-row lg:items-end lg:gap-8">
          <div className="flex flex-1 flex-col justify-end pt-12 pb-8 lg:pt-0 lg:pb-16">
            <div className="h-16 w-64 rounded-sm bg-border animate-pulse sm:h-20 md:h-24 lg:h-28" />
            <div className="mt-4 h-5 w-48 rounded-sm bg-border animate-pulse" />
            <div className="mt-5 h-4 w-full max-w-md rounded-sm bg-border animate-pulse lg:h-5" />

            <div className="mt-10 flex items-center gap-5">
              <div className="h-4 w-20 rounded-sm bg-border animate-pulse" />
              <div className="h-4 w-24 rounded-sm bg-border animate-pulse" />
            </div>
          </div>

          <div className="w-full shrink-0 lg:w-64">
            <div className="aspect-[3/4] w-full animate-pulse bg-border/40" />
          </div>
        </div>
      </div>
    </section>
  );
}
