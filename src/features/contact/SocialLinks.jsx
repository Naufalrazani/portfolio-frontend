import { useState, useEffect } from "react";
import { getSocialLinks } from "../../services/api/social-links.api";

function formatLabel(link) {
  if (link.label) return link.label;
  if (!link.platform) return "Link";
  return link.platform.charAt(0).toUpperCase() + link.platform.slice(1);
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

        return (
          <li key={link.platform || link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted transition-colors hover:text-foreground"
              aria-label={label}
            >
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
