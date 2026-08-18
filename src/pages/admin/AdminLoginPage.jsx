import { useState, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../features/admin/auth/useAuth";
import { ApiError } from "../../services/api/client";

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const intendedDestination = location.state?.from || "/admin";

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError(null);

      const trimmedUsername = username.trim();
      const trimmedPassword = password.trim();

      if (!trimmedUsername) {
        setError("Username is required.");
        return;
      }

      if (!trimmedPassword) {
        setError("Password is required.");
        return;
      }

      setIsSubmitting(true);

      try {
        await login({ username: trimmedUsername, password: trimmedPassword });
        navigate(intendedDestination, { replace: true });
      } catch (err) {
        if (err instanceof ApiError) {
          switch (err.status) {
            case 401:
              setError("Invalid username or password.");
              break;
            case 429:
              setError(
                "Too many login attempts. Please try again later.",
              );
              break;
            default:
              setError(
                "Unable to sign in right now. Please try again.",
              );
          }
        } else {
          setError("Unable to sign in right now. Please try again.");
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [username, password, login, navigate, intendedDestination],
  );

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm">
        <div className="mb-10">
          <Link
            to="/"
            className="text-xs font-bold tracking-tight text-foreground transition-colors hover:text-primary"
          >
            Portfolio
          </Link>
        </div>

        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Admin Access
        </h1>
        <p className="mb-8 text-sm text-muted/70">
          Sign in to manage your portfolio.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label
              htmlFor="username"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isSubmitting}
              className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
              placeholder=""
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
              placeholder=""
            />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 text-xs text-error"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full border border-foreground bg-foreground px-4 py-2.5 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary disabled:opacity-50"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-8">
          <Link
            to="/"
            className="text-xs text-muted/60 transition-colors hover:text-foreground"
          >
            &larr; Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
