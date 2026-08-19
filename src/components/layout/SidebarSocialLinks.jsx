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
  if (key === "email") return <Mail size={14} />;
  if (key === "website") return <Globe size={14} />;
  return <ExternalLink size={14} />;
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
    <ul className="flex items-center gap-3">
      {links.map((link) => {
        const label = formatLabel(link);
        const icon = getSocialIcon(link.platform);

        return (
          <li key={link.platform || link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center text-muted/50 transition-all hover:-translate-y-0.5 hover:text-foreground"
              aria-label={label}
              title={label}
            >
              {icon || <SocialFallbackIcon platform={link.platform} />}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
