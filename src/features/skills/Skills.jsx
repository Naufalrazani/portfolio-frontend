import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { getSkills } from "../../services/api/skills.api";
import { fadeInLeft } from "../../lib/motion";
import { getTechIcon } from "../../lib/icons";
import Section from "../../components/ui/Section";

function SkillItem({ name }) {
  const icon = getTechIcon(name);
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-foreground/80">
      {icon && <span className="shrink-0 text-muted/60">{icon}</span>}
      <span>{name}</span>
    </span>
  );
}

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
          className="space-y-5"
          variants={fadeInLeft}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <h2 className="mb-2 text-xs text-muted">{category}</h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                {items.map((skill, i) => (
                  <SkillItem key={skill.name || i} name={skill.name} />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </Section>
    );
  }

  return (
    <Section id="skills" padding="compact">
      <motion.div
        className="flex flex-wrap items-center gap-x-3 gap-y-1.5"
        variants={fadeInLeft}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {skills.map((skill, i) => (
          <SkillItem key={skill.name || i} name={skill.name} />
        ))}
      </motion.div>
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
