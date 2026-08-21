import { getTechIcon } from "../../lib/icons";

export default function TechMarks({
  items,
  max = 10,
  showIcons = true,
  className = "",
}) {
  if (!items?.length) return null;
  const shown = items.slice(0, max);
  const overflow = items.length > max;
  return (
    <span
      className={`inline-flex flex-wrap gap-x-1.5 gap-y-1 text-xs text-muted ${className}`}
    >
      {shown.map((t) => {
        const icon = showIcons ? getTechIcon(t) : null;
        return (
          <span
            key={t}
            className="inline-flex items-center gap-1 rounded-sm bg-border/40 px-1.5 py-0.5 text-[0.7rem] leading-tight transition-colors hover:bg-border/60"
          >
            {icon && <span className="shrink-0 text-muted/70">{icon}</span>}
            <span>{t}</span>
          </span>
        );
      })}
      {overflow && (
        <span className="px-1 py-0.5 text-[0.7rem] leading-tight text-muted/60">
          +{items.length - max}
        </span>
      )}
    </span>
  );
}
