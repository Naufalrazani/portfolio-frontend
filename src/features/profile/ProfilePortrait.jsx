import { useState } from "react";

function getInitials(alt) {
  if (!alt) return null;
  const words = alt.trim().split(/\s+/);
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

function Placeholder({ alt }) {
  const initials = getInitials(alt);

  return (
    <div className="flex w-full items-center justify-center rounded-2xl bg-border/20 backdrop-blur-sm border border-border/40">
      {initials ? (
        <span className="text-4xl font-bold text-muted/30 select-none sm:text-5xl lg:text-6xl">
          {initials}
        </span>
      ) : (
        <span className="sr-only">No portrait available</span>
      )}
    </div>
  );
}

export default function ProfilePortrait({ src, alt }) {
  const [errored, setErrored] = useState(false);
  const show = src && !errored;

  return (
    <figure className="relative w-full">
      <div className="group relative w-full rounded-2xl border border-border/60 bg-linear-to-b from-border/30 via-background/10 to-background/80 p-2 shadow-2xl backdrop-blur-md transition-all duration-500 hover:border-primary/40">
        <div
          className="absolute inset-x-8 top-12 bottom-8 -z-10 rounded-full bg-primary/20 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden="true"
        />

        <div className="absolute top-3 left-3 h-2 w-2 border-t-2 border-l-2 border-primary/40" />
        <div className="absolute top-3 right-3 h-2 w-2 border-t-2 border-r-2 border-primary/40" />
        <div className="absolute bottom-3 left-3 h-2 w-2 border-b-2 border-l-2 border-primary/40" />
        <div className="absolute bottom-3 right-3 h-2 w-2 border-b-2 border-r-2 border-primary/40" />

        <div className="relative h-full w-full overflow-hidden rounded-xl bg-background/20">
          {show ? (
            <img
              src={src}
              alt={alt}
              loading="eager"
              decoding="async"
              onError={() => setErrored(true)}
              className="h-full w-full"
            />
          ) : (
            <Placeholder alt={alt} />
          )}
        </div>
      </div>
    </figure>
  );
}
