import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { motion } from "motion/react";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { getProjectBySlug } from "../services/api/projects.api";
import { formatDateRange } from "../utils/date";
import { staggerContainer, fadeIn } from "../lib/motion";
import TechMarks from "../components/ui/TechMarks";

export default function ProjectDetailPage() {
  const { slug } = useParams();

  return <ProjectDetailContent key={slug} slug={slug} />;
}

function ProjectDetailContent({ slug }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getProjectBySlug(slug, { signal: controller.signal })
      .then((data) => {
        setProject(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(true);
        }
        setLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  if (loading) return <ProjectDetailSkeleton />;

  if (notFound) {
    return (
      <div className="px-6 py-20 lg:px-10">
        <Link
          to="/#work"
          className="group mb-12 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft
            size={14}
            className="transition-transform group-hover:-translate-x-0.5"
          />
          Back to Projects
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          Project not found
        </h1>
        <p className="mt-4 text-muted">
          The project you are looking for does not exist or is no longer
          available.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-20 lg:px-10">
        <Link
          to="/#work"
          className="group mb-12 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft
            size={14}
            className="transition-transform group-hover:-translate-x-0.5"
          />
          Back to Projects
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          Something went wrong
        </h1>
        <p className="mt-4 text-muted">
          Project information is currently unavailable.
        </p>
      </div>
    );
  }

  const {
    title,
    shortDescription,
    description,
    technologies,
    repositoryUrl,
    demoUrl,
    category,
    status,
    startDate,
    endDate,
    images,
  } = project;

  const heroImage = images?.[0];

  return (
    <div className="px-6 py-12 lg:px-10 lg:py-16">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeIn}>
          <Link
            to="/#work"
            className="group mb-10 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft
              size={14}
              className="transition-transform group-hover:-translate-x-0.5"
            />
            Back to Projects
          </Link>
        </motion.div>

        {heroImage && (
          <motion.div
            variants={fadeIn}
            className="mb-10 max-w-3xl overflow-hidden"
          >
            <img
              src={heroImage.url}
              alt={heroImage.altText || title}
              loading="eager"
              decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </motion.div>
        )}

        <motion.header variants={fadeIn}>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {title}
          </h1>

          {shortDescription && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted lg:text-lg">
              {shortDescription}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
            {category && <span>{category}</span>}
            {technologies?.length > 0 && (
              <>
                {category && (
                  <span aria-hidden="true" className="text-border">
                    ·
                  </span>
                )}
                <TechMarks items={technologies} max={6} />
              </>
            )}
            {status && status !== "COMPLETED" && (
              <>
                {(category || technologies?.length > 0) && (
                  <span aria-hidden="true" className="text-border">
                    ·
                  </span>
                )}
                <span className="text-primary/70">
                  {status === "IN_PROGRESS"
                    ? "In progress"
                    : status.toLowerCase()}
                </span>
              </>
            )}
            {startDate && (
              <>
                {(category ||
                  technologies?.length > 0 ||
                  (status && status !== "COMPLETED")) && (
                  <span aria-hidden="true" className="text-border">
                    ·
                  </span>
                )}
                <time>{formatDateRange(startDate, endDate)}</time>
              </>
            )}
          </div>
        </motion.header>

        {description && (
          <motion.div variants={fadeIn} className="mt-10 max-w-3xl">
            <p className="text-base leading-relaxed text-foreground/80 lg:text-lg">
              {description}
            </p>
          </motion.div>
        )}

        {images?.length > 1 && (
          <motion.div variants={fadeIn} className="mt-10 space-y-6">
            {images.slice(1).map((image, i) => (
              <img
                key={i}
                src={image.url}
                alt={image.altText || `${title} screenshot ${i + 2}`}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            ))}
          </motion.div>
        )}

        {(repositoryUrl || demoUrl) && (
          <motion.div variants={fadeIn} className="mt-10 flex flex-wrap gap-5">
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm text-primary transition-colors hover:text-primary-dark"
              >
                Live demo
                <ArrowUpRight
                  size={13}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            )}
            {repositoryUrl && (
              <a
                href={repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
              >
                Source code
                <ArrowUpRight
                  size={13}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function ProjectDetailSkeleton() {
  return (
    <div
      className="px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading project"
    >
      <div className="mb-10 h-3 w-28 rounded-sm bg-border animate-pulse" />

      <div className="aspect-[16/9] w-full rounded-sm bg-border animate-pulse" />

      <div className="mt-10 h-8 w-72 rounded-sm bg-border animate-pulse sm:h-10 lg:h-12" />
      <div className="mt-3 h-4 w-96 max-w-full rounded-sm bg-border animate-pulse" />
      <div className="mt-5 flex gap-3">
        <div className="h-4 w-20 rounded-sm bg-border animate-pulse" />
        <div className="h-4 w-40 rounded-sm bg-border animate-pulse" />
      </div>

      <div className="mt-10 max-w-3xl space-y-3">
        <div className="h-4 w-full rounded-sm bg-border animate-pulse" />
        <div className="h-4 w-full rounded-sm bg-border animate-pulse" />
        <div className="h-4 w-3/4 rounded-sm bg-border animate-pulse" />
      </div>

      <div className="mt-10 flex gap-5">
        <div className="h-4 w-24 rounded-sm bg-border animate-pulse" />
        <div className="h-4 w-20 rounded-sm bg-border animate-pulse" />
      </div>
    </div>
  );
}
