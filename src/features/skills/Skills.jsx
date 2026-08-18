import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { getSkills } from "../../services/api/skills.api";
import { fadeIn } from "../../lib/motion";
import Section from "../../components/ui/Section";

export default function Skills() {
  const [skills, setSkills] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getSkills({ signal: controller.signal })
      .then((data) => {
        setSkills(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) return <SkillsSkeleton />;

  if (!skills || skills.length === 0) return null;

  const hasCategories = skills.some((s) => s.category);

  if (hasCategories) {
    const grouped = skills.reduce((acc, skill) => {
      const key = skill.category || "Other";
      if (!acc[key]) acc[key] = [];
      acc[key].push(skill);
      return acc;
    }, {});

    return (
      <Section id="skills" padding="compact">
        <motion.div
          className="space-y-6"
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <h2 className="mb-1.5 text-xs text-muted">{category}</h2>
              <p className="text-sm text-foreground leading-relaxed">
                {items.map((skill, i) => (
                  <span key={skill.name}>
                    {skill.name}
                    {i < items.length - 1 && (
                      <span className="text-muted/40" aria-hidden="true"> / </span>
                    )}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </motion.div>
      </Section>
    );
  }

  return (
    <Section id="skills" padding="compact">
      <motion.p
        className="text-sm text-foreground leading-relaxed"
        variants={fadeIn}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {skills.map((skill, i) => (
          <span key={skill.name}>
            {skill.name}
            {i < skills.length - 1 && (
              <span className="text-muted/40" aria-hidden="true"> / </span>
            )}
          </span>
        ))}
      </motion.p>
    </Section>
  );
}

function SkillsSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading skills"
    >
      <div className="space-y-6">
        <div>
          <div className="mb-2 h-3 w-24 rounded-sm bg-border animate-pulse" />
          <div className="h-4 w-full max-w-2xl rounded-sm bg-border animate-pulse" />
        </div>
        <div>
          <div className="mb-2 h-3 w-20 rounded-sm bg-border animate-pulse" />
          <div className="h-4 w-3/4 max-w-xl rounded-sm bg-border animate-pulse" />
        </div>
      </div>
    </section>
  );
}
