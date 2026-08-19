import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { GraduationCap } from "lucide-react";
import { getEducation } from "../../services/api/education.api";
import { staggerContainer, fadeInUp } from "../../lib/motion";
import { formatDateRange } from "../../utils/date";
import Section from "../../components/ui/Section";

export default function Education() {
  const [records, setRecords] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getEducation({ signal: controller.signal })
      .then((data) => {
        setRecords(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) return <EducationSkeleton />;

  if (!records || records.length === 0) return null;

  return (
    <Section id="education" padding="compact">
      <h2 className="mb-8 flex items-center gap-2 text-xs text-muted">
        <GraduationCap size={14} className="shrink-0 text-muted/50" aria-hidden="true" />
        Education
      </h2>
      <motion.div
        className="grid gap-6 sm:grid-cols-2"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {records.map((edu) => (
          <motion.div
            key={`${edu.institution}-${edu.startDate ?? "entry"}`}
            className="border-t border-border pt-5"
            variants={fadeInUp}
          >
            <h3 className="text-base font-medium text-foreground">
              {edu.institution}
            </h3>
            {(edu.degree || edu.fieldOfStudy) && (
              <p className="mt-1 text-sm text-muted">
                {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" · ")}
              </p>
            )}
            {(edu.startDate || edu.endDate) && (
              <p className="mt-1 text-xs text-muted/70">
                <time>{formatDateRange(edu.startDate, edu.endDate)}</time>
              </p>
            )}
            {edu.description && (
              <p className="mt-3 text-sm leading-relaxed text-foreground/70">
                {edu.description}
              </p>
            )}
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
}

function EducationSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading education"
    >
      <div className="mb-8 h-3 w-20 rounded-sm bg-border animate-pulse" />
      <div className="grid gap-6 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="border-t border-border pt-5">
            <div className="h-4 w-48 rounded-sm bg-border animate-pulse" />
            <div className="mt-2 h-3 w-36 rounded-sm bg-border animate-pulse" />
            <div className="mt-1 h-3 w-24 rounded-sm bg-border animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  );
}
