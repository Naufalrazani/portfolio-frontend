import { useState, useEffect, useCallback } from "react";
import { ArrowUpRight, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { getAchievements } from "../../services/api/achievements.api";
import { staggerContainer, fadeInUp } from "../../lib/motion";
import { formatDateRange } from "../../utils/date";
import Section from "../../components/ui/Section";
import ImageLightbox from "../../components/ui/ImageLightbox";
import ShowMore from "../../components/ui/ShowMore";

export default function Achievements() {
  const [achievements, setAchievements] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const openLightbox = useCallback((ach) => {
    setLightbox({
      imageUrl: ach.imageUrl,
      title: ach.title,
      subtitle: ach.organization,
      date: ach.date ? formatDateRange(null, ach.date) : null,
      description: ach.description,
      linkUrl: ach.url,
      linkLabel: "View achievement",
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getAchievements({ signal: controller.signal })
      .then((data) => {
        setAchievements(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) return <AchievementsSkeleton />;

  if (!achievements || achievements.length === 0) return null;

  return (
    <Section id="achievements" padding="compact">
      <h2 className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Trophy size={14} className="shrink-0 text-muted/50" aria-hidden="true" />
        Achievements
      </h2>
      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        <ShowMore limit={4} label="achievements">
          {achievements.map((ach) => (
          <motion.li
            key={ach.title}
            onClick={ach.imageUrl ? () => openLightbox(ach) : undefined}
            onKeyDown={ach.imageUrl ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(ach); } } : undefined}
            tabIndex={ach.imageUrl ? 0 : undefined}
            role={ach.imageUrl ? "button" : undefined}
            className={`border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0 ${
              ach.imageUrl ? "cursor-pointer transition-colors hover:bg-foreground/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm" : ""
            }`}
            variants={fadeInUp}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground">
                  {ach.title}
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  {ach.organization}
                  {ach.organization && ach.date && (
                    <span className="text-muted/40"> · </span>
                  )}
                  {ach.date && (
                    <time>{formatDateRange(null, ach.date)}</time>
                  )}
                </p>
                {ach.description && (
                  <p className="mt-2 max-w-2xl text-base leading-relaxed text-foreground/70">
                    {ach.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {ach.imageUrl && (
                  <img
                    src={ach.imageUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-14 object-cover rounded-sm sm:h-16 sm:w-16"
                  />
                )}
                {ach.url && (
                  <a
                    href={ach.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="group mt-0.5 shrink-0 text-muted transition-colors hover:text-primary"
                    aria-label={`View ${ach.title}`}
                  >
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                )}
                </div>
            </div>
          </motion.li>
          ))}
        </ShowMore>
      </motion.ul>
      <ImageLightbox
        open={!!lightbox}
        onClose={() => setLightbox(null)}
        {...lightbox}
      />
    </Section>
  );
}

function AchievementsSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading achievements"
    >
      <div className="mb-6 h-3 w-24 rounded-sm bg-border animate-pulse" />
      <div className="space-y-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className={i > 0 ? "border-t border-border pt-4" : ""}
          >
            <div className="h-4 w-48 rounded-sm bg-border animate-pulse" />
            <div className="mt-2 h-3 w-40 rounded-sm bg-border animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  );
}
