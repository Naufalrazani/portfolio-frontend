import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { Briefcase } from "lucide-react";
import { getExperiences } from "../../services/api/experience.api";
import { staggerContainer, fadeInUp } from "../../lib/motion";
import { formatDateRange } from "../../utils/date";
import Section from "../../components/ui/Section";
import ImageLightbox from "../../components/ui/ImageLightbox";
import ShowMore from "../../components/ui/ShowMore";

export default function Experience() {
  const [experiences, setExperiences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const openLightbox = useCallback((exp) => {
    setLightbox({
      imageUrl: exp.imageUrl,
      title: exp.role,
      subtitle: [exp.organization, exp.location].filter(Boolean).join(" · "),
      date: formatDateRange(exp.startDate, exp.endDate),
      description: exp.description,
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getExperiences({ signal: controller.signal })
      .then((data) => {
        setExperiences(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) return <ExperienceSkeleton />;

  if (!experiences || experiences.length === 0) return null;

  return (
    <Section id="experience" padding="default">
      <h2 className="mb-8 flex items-center gap-2 text-xs text-muted">
        <Briefcase size={14} className="shrink-0 text-muted/50" aria-hidden="true" />
        Experience
      </h2>
      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        <ShowMore limit={4} label="experiences">
          {experiences.map((exp) => (
            <motion.li
              key={`${exp.organization}-${exp.startDate}`}
              onClick={exp.imageUrl ? () => openLightbox(exp) : undefined}
              onKeyDown={exp.imageUrl ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(exp); } } : undefined}
              tabIndex={exp.imageUrl ? 0 : undefined}
              role={exp.imageUrl ? "button" : undefined}
              className={`border-t border-border py-7 first:border-t-0 first:pt-0 last:pb-0 ${
                exp.imageUrl ? "cursor-pointer transition-colors hover:bg-foreground/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm" : ""
              }`}
              variants={fadeInUp}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-base font-medium text-foreground">
                  {exp.role}
                </h3>
                <time className="text-xs text-muted">
                  {formatDateRange(exp.startDate, exp.endDate)}
                </time>
              </div>
              <p className="mt-1 text-sm text-muted">
                {exp.organization}
                {exp.location && <span> · {exp.location}</span>}
              </p>
              {exp.description && (
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-foreground/70">
                  {exp.description}
                </p>
              )}
              {exp.imageUrl && (
                <img
                  src={exp.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="mt-3 h-14 w-14 object-cover rounded-sm sm:h-16 sm:w-16"
                />
              )}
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

function ExperienceSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-16 lg:px-10 lg:py-24"
      aria-busy="true"
      aria-label="Loading experience"
    >
      <div className="mb-8 h-3 w-24 rounded-sm bg-border animate-pulse" />
      <div className="space-y-10">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className={i > 0 ? "border-t border-border pt-8" : ""}
          >
            <div className="flex justify-between">
              <div className="h-4 w-48 rounded-sm bg-border animate-pulse" />
              <div className="h-3 w-28 rounded-sm bg-border animate-pulse" />
            </div>
            <div className="mt-2 h-3 w-36 rounded-sm bg-border animate-pulse" />
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full max-w-xl rounded-sm bg-border animate-pulse" />
              <div className="h-3 w-3/4 max-w-md rounded-sm bg-border animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
