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
    <div className="flex aspect-[3/4] w-full items-center justify-center bg-border/40">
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
    <figure className="w-full">
      {show ? (
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          onError={() => setErrored(true)}
          className="aspect-[3/4] w-full object-cover"
        />
      ) : (
        <Placeholder alt={alt} />
      )}
    </figure>
  );
}
