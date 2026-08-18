import { useState, useEffect } from "react";
import { getSocialLinks } from "../../services/api/social-links.api";

function formatLabel(link) {
  if (link.label) return link.label;
  if (!link.platform) return "Link";
  return link.platform.charAt(0).toUpperCase() + link.platform.slice(1);
}

export default function SidebarSocialLinks() {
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

  if (loading || !links || links.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {links.map((link) => (
        <li key={link.platform || link.url}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted/60 transition-colors hover:text-foreground"
            aria-label={formatLabel(link)}
          >
            {formatLabel(link)}
          </a>
        </li>
      ))}
    </ul>
  );
}
