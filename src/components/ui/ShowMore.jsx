import { useState } from "react";

const DEFAULT_LIMIT = 4;

export default function ShowMore({ children, limit = DEFAULT_LIMIT, label = "items" }) {
  const [expanded, setExpanded] = useState(false);

  const items = Array.isArray(children) ? children : [children];

  if (items.length <= limit) return <>{children}</>;

  const visible = expanded ? items : items.slice(0, limit);

  return (
    <>
      {visible}
      <li className="border-t-0 py-2 text-center">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="text-xs text-muted transition-colors hover:text-foreground"
        >
          {expanded
            ? `Show less`
            : `Show ${items.length - limit} more ${label}`}
        </button>
      </li>
    </>
  );
}
