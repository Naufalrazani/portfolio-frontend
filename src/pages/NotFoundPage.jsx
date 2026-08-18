import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col items-start justify-center px-6 py-20 lg:min-h-dvh lg:px-10">
      <h1 className="text-5xl font-bold text-foreground sm:text-6xl lg:text-7xl">
        404
      </h1>
      <p className="mt-4 text-lg text-muted">Page not found.</p>
      <Link
        to="/"
        className="mt-8 text-sm text-muted transition-colors hover:text-foreground"
      >
        &larr; Back to home
      </Link>
    </div>
  );
}
