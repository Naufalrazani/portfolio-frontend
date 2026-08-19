import { useState, useEffect } from "react";
import { ArrowUpRight, Award } from "lucide-react";
import { motion } from "motion/react";
import { getCertificates } from "../../services/api/certificates.api";
import { staggerContainer, fadeInUp } from "../../lib/motion";
import { formatDateRange } from "../../utils/date";
import Section from "../../components/ui/Section";

export default function Certificates() {
  const [certificates, setCertificates] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getCertificates({ signal: controller.signal })
      .then((data) => {
        setCertificates(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) return <CertificatesSkeleton />;

  if (!certificates || certificates.length === 0) return null;

  return (
    <Section id="certificates" padding="compact">
      <h2 className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Award size={14} className="shrink-0 text-muted/50" aria-hidden="true" />
        Certificates
      </h2>
      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {certificates.map((cert) => (
          <motion.li
            key={cert.name}
            className="border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0"
            variants={fadeInUp}
          >
            <div className="flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground">
                  {cert.name}
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  {cert.issuer}
                  {cert.issueDate && (
                    <span className="text-muted/40"> · </span>
                  )}
                  {cert.issueDate && (
                    <time>{formatDateRange(null, cert.issueDate)}</time>
                  )}
                </p>
                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-1 inline-flex items-center gap-1 text-xs text-primary transition-colors hover:text-primary-dark"
                  >
                    Verify
                    <ArrowUpRight
                      size={10}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                )}
              </div>
              {cert.imageUrl && (
                <img
                  src={cert.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 shrink-0 object-cover sm:h-12 sm:w-12"
                />
              )}
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}

function CertificatesSkeleton() {
  return (
    <section
      className="border-t border-border px-6 py-12 lg:px-10 lg:py-16"
      aria-busy="true"
      aria-label="Loading certificates"
    >
      <div className="mb-6 h-3 w-20 rounded-sm bg-border animate-pulse" />
      <div className="space-y-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className={i > 0 ? "border-t border-border pt-4" : ""}
          >
            <div className="h-4 w-56 rounded-sm bg-border animate-pulse" />
            <div className="mt-2 h-3 w-40 rounded-sm bg-border animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  );
}
