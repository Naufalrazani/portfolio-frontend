import { Children, useState } from "react";

const DEFAULT_LIMIT = 4;

export default function ShowMore({
  children,
  limit = DEFAULT_LIMIT,
  label = "items",
}) {
  const [expanded, setExpanded] = useState(false);

  const items = Children.toArray(children);

  if (items.length <= limit) {
    return <>{items}</>;
  }

  const visibleItems = expanded ? items : items.slice(0, limit);

  const remainingCount = items.length - limit;

  return (
    <>
      {visibleItems}

      <li className="border-t-0 py-2 text-center">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="text-xs text-muted transition-colors hover:text-foreground"
        >
          {expanded ? "Show less" : `Show ${remainingCount} more ${label}`}
        </button>
      </li>
    </>
  );
}
