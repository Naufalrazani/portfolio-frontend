const PADDING = {
  compact: "px-6 py-12 lg:px-10 lg:py-16",
  default: "px-6 py-16 lg:px-10 lg:py-24",
  generous: "px-6 py-20 lg:px-10 lg:py-32",
};

export default function Section({ id, label, padding = "default", children }) {
  const paddingClass = PADDING[padding] || PADDING.default;

  return (
    <section
      id={id}
      className={`scroll-mt-14 lg:scroll-mt-0 border-t border-border whitespace-pre-line ${paddingClass}`}
      aria-labelledby={label ? `${id}-heading` : undefined}
    >
      {children}
    </section>
  );
}
