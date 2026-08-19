import { useState, useEffect } from "react";
import { Mail, Globe, ExternalLink } from "lucide-react";
import { getSocialLinks } from "../../services/api/social-links.api";
import { getSocialIcon } from "../../lib/icons";

function formatLabel(link) {
  if (link.label) return link.label;
  if (!link.platform) return "Link";
  return link.platform.charAt(0).toUpperCase() + link.platform.slice(1);
}

function SocialFallbackIcon({ platform }) {
  const key = (platform || "").toLowerCase();
  if (key === "email") return <Mail size={16} />;
  if (key === "website") return <Globe size={16} />;
  return <ExternalLink size={16} />;
}

export default function SocialLinks() {
  const [links, setLinks] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getSocialLinks({ signal: controller.signal })
      .then((data) => {
        setLinks(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-4" aria-busy="true" aria-label="Loading social links">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-4 w-16 rounded-sm bg-border animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!links || links.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {links.map((link) => {
        const label = formatLabel(link);
        const icon = getSocialIcon(link.platform);

        return (
          <li key={link.platform || link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
              aria-label={label}
            >
              <span className="transition-transform group-hover:-translate-y-0.5">
                {icon || <SocialFallbackIcon platform={link.platform} />}
              </span>
              <span className="group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                {label}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
