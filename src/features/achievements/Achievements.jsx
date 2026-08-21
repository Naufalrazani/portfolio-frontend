import { useCallback, useEffect, useState } from "react";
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

  const openLightbox = useCallback((achievement) => {
    setLightbox({
      imageUrl: achievement.imageUrl,
      title: achievement.title,
      subtitle: achievement.organization,
      date: achievement.date ? formatDateRange(null, achievement.date) : null,
      description: achievement.description,
      linkUrl: achievement.url,
      linkLabel: "View achievement",
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getAchievements({
      signal: controller.signal,
    })
      .then((data) => {
        setAchievements(data);
        setLoading(false);
      })
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }

        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, []);

  if (loading) {
    return <AchievementsSkeleton />;
  }

  if (!achievements || achievements.length === 0) {
    return null;
  }

  return (
    <Section id="achievements" padding="compact">
      <h2 className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Trophy
          size={14}
          className="shrink-0 text-muted/50"
          aria-hidden="true"
        />

        <span>Achievements</span>
      </h2>

      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{
          once: true,
          margin: "-80px",
        }}
      >
        <ShowMore limit={4} label="achievements">
          {achievements.map((achievement) => (
            <AchievementItem
              key={
                achievement.id ??
                `${achievement.title}-${achievement.date ?? ""}`
              }
              achievement={achievement}
              onOpen={openLightbox}
            />
          ))}
        </ShowMore>
      </motion.ul>

      <ImageLightbox
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        {...lightbox}
      />
    </Section>
  );
}

function AchievementItem({ achievement, onOpen }) {
  const { title, organization, date, description, imageUrl, url } = achievement;

  const hasImage = Boolean(imageUrl);

  const handleClick = () => {
    if (!hasImage) {
      return;
    }

    onOpen(achievement);
  };

  const handleKeyDown = (event) => {
    if (!hasImage) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen(achievement);
    }
  };

  return (
    <motion.li
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      onClick={hasImage ? handleClick : undefined}
      onKeyDown={hasImage ? handleKeyDown : undefined}
      tabIndex={hasImage ? 0 : undefined}
      role={hasImage ? "button" : undefined}
      className={`border-t border-border py-4 first:border-t-0 p-5 ${
        hasImage
          ? "cursor-pointer rounded-sm transition-colors hover:bg-foreground/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium text-foreground">{title}</h3>

          {(organization || date) && (
            <p className="mt-0.5 text-xs text-muted">
              {organization}

              {organization && date && (
                <span aria-hidden="true" className="text-muted/40">
                  {" "}
                  ·{" "}
                </span>
              )}

              {date && (
                <time dateTime={date}>{formatDateRange(null, date)}</time>
              )}
            </p>
          )}

          {description && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/70">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-20 w-28 shrink-0 rounded-sm bg-foreground/[0.03] object-contain sm:h-24 sm:w-32"
            />
          )}

          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => {
                event.stopPropagation();
              }}
              className="group mt-0.5 shrink-0 text-muted transition-colors hover:text-primary"
              aria-label={`View ${title}`}
            >
              <ArrowUpRight
                size={14}
                aria-hidden="true"
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          )}
        </div>
      </div>
    </motion.li>
  );
}

function AchievementsSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading achievements"
    >
      <div className="mb-6 h-3 w-24 animate-pulse rounded-sm bg-border" />

      <div className="space-y-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className={index > 0 ? "border-t border-border pt-4" : ""}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="h-4 w-48 max-w-full animate-pulse rounded-sm bg-border" />

                <div className="mt-2 h-3 w-40 max-w-full animate-pulse rounded-sm bg-border" />

                <div className="mt-3 space-y-2">
                  <div className="h-3 w-full max-w-2xl animate-pulse rounded-sm bg-border" />
                  <div className="h-3 w-3/4 max-w-xl animate-pulse rounded-sm bg-border" />
                </div>
              </div>

              <div className="h-14 w-14 shrink-0 animate-pulse rounded-sm bg-border sm:h-16 sm:w-16" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
