import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function ImageLightbox({
  open,
  onClose,
  imageUrl,
  alt,
  title,
  subtitle,
  date,
  description,
  linkUrl,
  linkLabel,
}) {
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement;

    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 text-justify"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Image preview"}
    >
      <button
        type="button"
        className="absolute inset-0 z-0 bg-black/60"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-sm bg-background shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="min-w-0 flex-1">
            {title && (
              <h3 className="truncate text-sm font-medium text-foreground">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-muted white">
                {subtitle}
              </p>
            )}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="ml-3 shrink-0 p-1 text-muted transition-colors hover:text-foreground"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-4">
          <img
            src={imageUrl}
            alt={alt || title || ""}
            className="mx-auto max-h-[60vh] w-auto object-contain"
          />
          {(date || description || linkUrl) && (
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              {date && <p className="text-xs text-muted">{date}</p>}
              {description && (
                <p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">
                  {description}
                </p>
              )}
              {linkUrl && (
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary transition-colors hover:text-primary-dark"
                >
                  {linkLabel || "View"}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
