import { Link } from "react-router";
import { useAuth } from "../../features/admin/auth/useAuth";

export default function AdminDashboardPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
        Dashboard
      </h1>
      <p className="mb-10 text-sm text-muted/70">
        {isAuthenticated ? "Welcome back." : "Welcome."}
      </p>

      <div className="mb-12">
        <h2 className="mb-4 text-xs font-semibold tracking-widest uppercase text-muted">
          Portfolio
        </h2>
        <p className="mb-6 text-sm text-muted/70">
          Manage the content displayed on your public portfolio.
        </p>

        <div className="flex flex-col gap-4">
          <Link
            to="/admin/profile"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Profile
              </h3>
              <p className="text-xs text-muted/70">
                Edit your public profile.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/skills"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Skills
              </h3>
              <p className="text-xs text-muted/70">
                Manage your technical skills.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/experience"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Experience
              </h3>
              <p className="text-xs text-muted/70">
                Manage your work experience.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/education"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Education
              </h3>
              <p className="text-xs text-muted/70">
                Manage your education history.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/projects"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Projects
              </h3>
              <p className="text-xs text-muted/70">
                Manage your projects and their images.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/certificates"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Certificates
              </h3>
              <p className="text-xs text-muted/70">
                Manage your certifications and credentials.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/achievements"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Achievements
              </h3>
              <p className="text-xs text-muted/70">
                Manage awards and recognitions.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/social-links"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Social Links
              </h3>
              <p className="text-xs text-muted/70">
                Manage your social links.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
          <Link
            to="/admin/messages"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                Messages
              </h3>
              <p className="text-xs text-muted/70">
                Review incoming contact messages.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-xs font-semibold tracking-widest uppercase text-muted">
          Quick Actions
        </h2>
        <div className="flex flex-col gap-4">
          <Link
            to="/"
            className="group flex items-start gap-4 border-t border-border py-5 transition-colors hover:bg-surface"
          >
            <div className="flex-1">
              <h3 className="mb-1 text-sm font-medium text-foreground">
                View Public Portfolio
              </h3>
              <p className="text-xs text-muted/70">
                See how your portfolio appears to visitors.
              </p>
            </div>
            <span className="mt-0.5 text-xs text-primary transition-colors group-hover:text-primary-dark">
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
