import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa";

import { getProjectBySlug } from "../services/api/projects.api";
import { formatDateRange } from "../utils/date";
import { fadeIn, staggerContainer } from "../lib/motion";
import TechMarks from "../components/ui/TechMarks";

export default function ProjectDetailPage() {
  const { slug } = useParams();

  return <ProjectDetailContent key={slug} slug={slug} />;
}

function ProjectDetailContent({ slug }) {
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    getProjectBySlug(slug, {
      signal: controller.signal,
    })
      .then((data) => {
        setProject(data);
        setStatus("success");
      })
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }

        if (error.status === 404) {
          setStatus("not-found");
          return;
        }

        setStatus("error");
      });

    return () => {
      controller.abort();
    };
  }, [slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (status === "loading") {
    return <ProjectDetailSkeleton />;
  }

  if (status === "not-found") {
    return (
      <ProjectState
        title="Project not found"
        description="The project you are looking for does not exist or is no longer available."
      />
    );
  }

  if (status === "error" || !project) {
    return (
      <ProjectState
        title="Something went wrong"
        description="Project information is currently unavailable."
      />
    );
  }

  return <ProjectDetail project={project} />;
}

function ProjectDetail({ project }) {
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

  const heroImage = images?.[0] ?? null;
  const galleryImages = images?.slice(1) ?? [];

  return (
    <main className="px-6 py-12 lg:px-10 lg:py-16">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-4xl"
      >
        <ProjectBackLink />

        {heroImage && <ProjectHero image={heroImage} title={title} />}

        <ProjectHeader
          title={title}
          shortDescription={shortDescription}
          category={category}
          technologies={technologies}
          status={status}
          startDate={startDate}
          endDate={endDate}
        />

        {description && <ProjectDescription description={description} />}

        {galleryImages.length > 0 && (
          <ProjectGallery images={galleryImages} title={title} />
        )}

        {(demoUrl || repositoryUrl) && (
          <ProjectLinks demoUrl={demoUrl} repositoryUrl={repositoryUrl} />
        )}
      </motion.div>
    </main>
  );
}

function ProjectBackLink() {
  return (
    <motion.div variants={fadeIn}>
      <Link
        to="/#work"
        className="group mb-10 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft
          size={14}
          aria-hidden="true"
          className="transition-transform group-hover:-translate-x-0.5"
        />

        <span>Back to Projects</span>
      </Link>
    </motion.div>
  );
}

function ProjectHero({ image, title }) {
  return (
    <motion.figure
      variants={fadeIn}
      className="mb-10 overflow-hidden rounded-sm"
    >
      <img
        src={image.url}
        alt={image.altText || title}
        loading="eager"
        decoding="async"
        className="w-full object-cover"
      />
    </motion.figure>
  );
}

function ProjectHeader({
  title,
  shortDescription,
  category,
  technologies,
  status,
  startDate,
  endDate,
}) {
  return (
    <motion.header variants={fadeIn}>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
        {title}
      </h1>

      {shortDescription && (
        <p className="mt-4 whitespace-pre-line text-justify text-base leading-relaxed text-muted lg:text-lg">
          {shortDescription}
        </p>
      )}

      <ProjectMeta
        category={category}
        technologies={technologies}
        status={status}
        startDate={startDate}
        endDate={endDate}
      />
    </motion.header>
  );
}

function ProjectMeta({ category, technologies, status, startDate, endDate }) {
  const items = [];

  if (category) {
    items.push({
      key: "category",
      content: category,
    });
  }

  if (technologies?.length > 0) {
    items.push({
      key: "technologies",
      content: <TechMarks items={technologies} max={10} />,
    });
  }

  if (status && status !== "COMPLETED") {
    items.push({
      key: "status",
      content: (
        <span className="text-primary/70">{formatProjectStatus(status)}</span>
      ),
    });
  }

  if (startDate) {
    items.push({
      key: "date",
      content: (
        <time dateTime={startDate}>{formatDateRange(startDate, endDate)}</time>
      ),
    });
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
      {items.map((item, index) => (
        <div key={item.key} className="flex items-center gap-3">
          {index > 0 && (
            <span aria-hidden="true" className="text-border">
              ·
            </span>
          )}

          {item.content}
        </div>
      ))}
    </div>
  );
}

function formatProjectStatus(status) {
  const statusLabels = {
    IN_PROGRESS: "In progress",
    PLANNED: "Planned",
    ON_HOLD: "On hold",
    CANCELLED: "Cancelled",
  };

  if (statusLabels[status]) {
    return statusLabels[status];
  }

  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function ProjectDescription({ description }) {
  return (
    <motion.section variants={fadeIn} className="mt-10">
      <p className="whitespace-pre-line text-base text-justify leading-relaxed text-foreground/80 lg:text-lg">
        {description}
      </p>
    </motion.section>
  );
}

function ProjectGallery({ images, title }) {
  return (
    <motion.section
      variants={fadeIn}
      className="mt-12 space-y-6"
      aria-label={`${title} project images`}
    >
      {images.map((image, index) => (
        <figure
          key={image.id ?? image.url ?? index}
          className="overflow-hidden rounded-sm"
        >
          <img
            src={image.url}
            alt={image.altText || `${title} screenshot ${index + 2}`}
            loading="lazy"
            decoding="async"
            className="w-full object-cover"
          />
        </figure>
      ))}
    </motion.section>
  );
}

function ProjectLinks({ demoUrl, repositoryUrl }) {
  return (
    <motion.nav
      variants={fadeIn}
      aria-label="Project links"
      className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-6"
    >
      {demoUrl && (
        <a
          href={demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 text-sm text-primary transition-colors hover:text-primary-dark"
        >
          <ExternalLink size={14} aria-hidden="true" />

          <span>Live demo</span>

          <ArrowUpRight
            size={13}
            aria-hidden="true"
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
          <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />

          <span>Source code</span>

          <ArrowUpRight
            size={13}
            aria-hidden="true"
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      )}
    </motion.nav>
  );
}

function ProjectState({ title, description }) {
  return (
    <main className="px-6 py-20 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-4xl">
        <ProjectBackLink />

        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-muted">
            {description}
          </p>
        </div>
      </div>
    </main>
  );
}

function ProjectDetailSkeleton() {
  return (
    <main
      className="px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading project"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 h-4 w-28 animate-pulse rounded-sm bg-border" />

        <div className="w-full animate-pulse rounded-sm bg-border" />

        <div className="mt-10 h-10 w-3/4 max-w-2xl animate-pulse rounded-sm bg-border sm:h-12" />

        <div className="mt-4 space-y-2">
          <div className="h-4 w-full animate-pulse rounded-sm bg-border" />
          <div className="h-4 w-4/5 animate-pulse rounded-sm bg-border" />
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="h-4 w-20 animate-pulse rounded-sm bg-border" />
          <div className="h-4 w-32 animate-pulse rounded-sm bg-border" />
          <div className="h-4 w-24 animate-pulse rounded-sm bg-border" />
        </div>

        <div className="mt-10 space-y-3">
          <div className="h-4 w-full animate-pulse rounded-sm bg-border" />
          <div className="h-4 w-full animate-pulse rounded-sm bg-border" />
          <div className="h-4 w-11/12 animate-pulse rounded-sm bg-border" />
          <div className="h-4 w-3/4 animate-pulse rounded-sm bg-border" />
        </div>

        <div className="mt-12 space-y-6">
          <div className="w-full animate-pulse rounded-sm bg-border" />
          <div className="w-full animate-pulse rounded-sm bg-border" />
        </div>

        <div className="mt-12 flex gap-6 border-t border-border pt-6">
          <div className="h-4 w-24 animate-pulse rounded-sm bg-border" />
          <div className="h-4 w-28 animate-pulse rounded-sm bg-border" />
        </div>
      </div>
    </main>
  );
}
