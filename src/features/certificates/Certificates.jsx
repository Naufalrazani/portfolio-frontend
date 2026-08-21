import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Award } from "lucide-react";
import { motion } from "motion/react";

import { getCertificates } from "../../services/api/certificates.api";
import { staggerContainer, fadeInUp } from "../../lib/motion";
import { formatDateRange } from "../../utils/date";

import Section from "../../components/ui/Section";
import ImageLightbox from "../../components/ui/ImageLightbox";
import ShowMore from "../../components/ui/ShowMore";

export default function Certificates() {
  const [certificates, setCertificates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const openLightbox = useCallback((certificate) => {
    setLightbox({
      imageUrl: certificate.imageUrl,
      title: certificate.name,
      subtitle: certificate.issuer,
      date: certificate.issueDate
        ? formatDateRange(null, certificate.issueDate)
        : null,
      description: certificate.description,
      linkUrl: certificate.credentialUrl,
      linkLabel: "Verify credential",
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getCertificates({
      signal: controller.signal,
    })
      .then((data) => {
        setCertificates(data);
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
    return <CertificatesSkeleton />;
  }

  if (!certificates || certificates.length === 0) {
    return null;
  }

  return (
    <Section id="certificates" padding="compact">
      <h2 className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Award
          size={14}
          className="shrink-0 text-muted/50"
          aria-hidden="true"
        />

        <span>Certificates</span>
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
        <ShowMore limit={4} label="certificates">
          {certificates.map((certificate) => (
            <CertificateItem
              key={
                certificate.id ??
                `${certificate.name}-${certificate.issueDate ?? ""}`
              }
              certificate={certificate}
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

function CertificateItem({ certificate, onOpen }) {
  const { name, issuer, issueDate, credentialUrl, imageUrl } = certificate;

  const hasImage = Boolean(imageUrl);

  const handleClick = () => {
    if (!hasImage) {
      return;
    }

    onOpen(certificate);
  };

  const handleKeyDown = (event) => {
    if (!hasImage) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen(certificate);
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
      className={`border-t border-border p-5 py-4 first:border-t-0 ${
        hasImage
          ? "cursor-pointer rounded-sm transition-colors hover:bg-foreground/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          : ""
      }`}
    >
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium text-foreground">{name}</h3>

          <p className="mt-0.5 text-xs text-muted">
            {issuer}

            {issueDate && (
              <>
                <span aria-hidden="true" className="text-muted/40">
                  {" "}
                  ·{" "}
                </span>

                <time dateTime={issueDate}>
                  {formatDateRange(null, issueDate)}
                </time>
              </>
            )}
          </p>

          {credentialUrl && (
            <a
              href={credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => {
                event.stopPropagation();
              }}
              className="group mt-1 inline-flex items-center gap-1 text-xs text-primary transition-colors hover:text-primary-dark"
            >
              <span>Verify</span>

              <ArrowUpRight
                size={10}
                aria-hidden="true"
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          )}
        </div>

        {imageUrl && (
          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-20 w-28 shrink-0 rounded-sm bg-foreground/[0.03] object-contain sm:h-24 sm:w-32"
          />
        )}
      </div>
    </motion.li>
  );
}

function CertificatesSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading certificates"
    >
      <div className="mb-6 h-3 w-20 animate-pulse rounded-sm bg-border" />

      <div className="space-y-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className={index > 0 ? "border-t border-border pt-4" : ""}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="h-4 w-56 max-w-full animate-pulse rounded-sm bg-border" />

                <div className="mt-2 h-3 w-40 max-w-full animate-pulse rounded-sm bg-border" />

                <div className="mt-2 h-3 w-16 animate-pulse rounded-sm bg-border" />
              </div>

              <div className="h-14 w-14 shrink-0 animate-pulse rounded-sm bg-border sm:h-16 sm:w-16" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
