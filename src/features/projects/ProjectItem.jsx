import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { formatDateRange } from "../../utils/date";
import TechMarks from "../../components/ui/TechMarks";

export default function ProjectItem({
  project,
  variant = "compact",
  index = 0,
}) {
  const {
    title,
    slug,
    shortDescription,
    technologies,
    category,
    status,
    repositoryUrl,
    demoUrl,
    startDate,
    endDate,
    images,
  } = project;
  const image = images?.[0];

  if (variant === "featured") {
    const imageOnLeft = index % 2 === 0;

    return (
      <Link
        to={`/projects/${slug}`}
        className="group block focus-visible:outline-none cursor-pointer"
      >
        <div
          className={`flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10 ${
            imageOnLeft ? "" : "sm:flex-row-reverse"
          }`}
        >
          {image ? (
            <div className="shrink-0 overflow-hidden sm:w-[45%]">
              <img
                src={image.url}
                alt={image.altText || title}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
          ) : (
            <div
              className="shrink-0 aspect-[16/10] w-full bg-border/30 sm:w-[45%]"
              aria-hidden="true"
            />
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2">
              <h3 className="text-xl font-semibold text-foreground transition-colors group-hover:text-primary sm:text-2xl">
                {title}
              </h3>
              <ArrowUpRight
                size={16}
                className="mt-1 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </div>

            {shortDescription && (
              <p className="mt-2 max-w-lg text-base leading-relaxed text-muted text-justify">
                {shortDescription}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              {category && <span>{category}</span>}
              {technologies?.length > 0 && (
                <>
                  {category && (
                    <span aria-hidden="true" className="text-border">
                      ·
                    </span>
                  )}
                  <TechMarks items={technologies} max={10} />
                </>
              )}
              {status && status !== "COMPLETED" && (
                <span className="text-primary/70">
                  {status === "IN_PROGRESS"
                    ? "In progress"
                    : status.toLowerCase()}
                </span>
              )}
            </div>

            {(repositoryUrl || demoUrl) && (
              <div className="mt-3 flex flex-wrap gap-4">
                {demoUrl && (
                  <span className="text-xs text-primary transition-colors group-hover:text-primary-dark">
                    Live demo →
                  </span>
                )}
                {repositoryUrl && (
                  <span className="text-xs text-muted transition-colors group-hover:text-foreground">
                    Source code →
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    );
  }

  const imageOnRight = index % 2 === 0;

  return (
    <Link
      to={`/projects/${slug}`}
      className="group block border-t border-border py-8 first:border-t-0 first:pt-0 last:pb-0 focus-visible:outline-none sm:py-10"
    >
      <div
        className={`flex flex-col gap-5 sm:flex-row items-center sm:gap-8 ${
          imageOnRight ? "" : "sm:flex-row-reverse"
        }`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2">
            <h3 className="text-lg font-medium text-foreground transition-colors group-hover:text-primary sm:text-xl">
              {title}
            </h3>
            <ArrowUpRight
              size={14}
              className="mt-0.5 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </div>

          {shortDescription && (
            <p className="mt-2 max-w-lg text-base leading-relaxed text-muted">
              {shortDescription}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            {technologies?.length > 0 && (
              <TechMarks items={technologies} max={10} />
            )}
            {startDate && (
              <>
                {technologies?.length > 0 && (
                  <span aria-hidden="true" className="text-border">
                    ·
                  </span>
                )}
                <time>{formatDateRange(startDate, endDate)}</time>
              </>
            )}
          </div>
        </div>

        {image ? (
          <div className="shrink-0 overflow-hidden sm:w-52">
            <img
              src={image.url}
              alt={image.altText || title}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <div className="shrink-0 overflow-hidden sm:w-52" aria-hidden="true">
            <div className="aspect-[4/3] w-full bg-border/30" />
          </div>
        )}
      </div>
    </Link>
  );
}
