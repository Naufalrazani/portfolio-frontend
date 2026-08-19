import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Folder } from "lucide-react";
import { getProjects } from "../../services/api/projects.api";
import { fadeIn } from "../../lib/motion";
import Section from "../../components/ui/Section";
import ProjectItem from "./ProjectItem";

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getProjects({ signal: controller.signal })
      .then((data) => {
        setProjects(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) return <ProjectsSkeleton />;

  if (!projects || projects.length === 0) return null;

  const featured = projects.filter((p) => p.featured);
  const supporting = projects.filter((p) => !p.featured);

  return (
    <Section id="work" padding="default">
      <h2 className="mb-8 flex items-center gap-2 text-xs text-muted">
        <Folder size={14} className="shrink-0 text-muted/50" aria-hidden="true" />
        Projects
      </h2>

      <motion.div
        className="space-y-16"
        variants={fadeIn}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {featured.map((project) => (
          <ProjectItem key={project.slug} project={project} variant="featured" />
        ))}

        {supporting.length > 0 && (
          <div>
            {supporting.map((project, index) => (
              <ProjectItem
                key={project.slug}
                project={project}
                variant="compact"
                index={index}
              />
            ))}
          </div>
        )}
      </motion.div>
    </Section>
  );
}

function ProjectsSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-16 lg:px-10 lg:py-24"
      aria-busy="true"
      aria-label="Loading projects"
    >
      <div className="mb-8 h-3 w-12 rounded-sm bg-border animate-pulse" />
      <div className="space-y-16">
        <div>
          <div className="aspect-video w-full rounded-sm bg-border animate-pulse" />
          <div className="mt-4 h-6 w-56 rounded-sm bg-border animate-pulse" />
          <div className="mt-2 h-4 w-72 max-w-full rounded-sm bg-border animate-pulse" />
        </div>
        <div className="space-y-10">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className={i > 0 ? "border-t border-border pt-10" : ""}
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
                <div className="flex-1">
                  <div className="h-5 w-48 rounded-sm bg-border animate-pulse" />
                  <div className="mt-2 h-4 w-64 max-w-full rounded-sm bg-border animate-pulse" />
                </div>
                <div className="shrink-0 lg:w-52">
                  <div className="aspect-[4/3] w-full rounded-sm bg-border animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
