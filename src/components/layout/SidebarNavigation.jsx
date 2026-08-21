import { useNavigate, useLocation } from "react-router";
import { useProfile } from "../../features/profile/useProfile";
import SidebarSocialLinks from "./SidebarSocialLinks";
import useActiveSection from "../../hooks/useActiveSection";

const navItems = [
  { id: null, label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "work", label: "Projects" },
  { id: "certificates", label: "Certificates" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

export default function SidebarNavigation() {
  const { profile } = useProfile();
  const navigate = useNavigate();
  const location = useLocation();
  const activeId = useActiveSection();
  const name = profile?.name;
  const headline = profile?.headline;

  const isHome = location.pathname === "/";

  function handleClick(e, id) {
    e.preventDefault();
    if (!id) {
      if (isHome) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        navigate("/");
      }
      return;
    }
    if (isHome) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    navigate(`/#${id}`);
  }

  return (
    <aside
      className="pointer-events-auto fixed top-0 left-0 z-30 hidden h-dvh w-[200px] flex-col border-r border-border bg-background lg:flex"
      aria-label="Sidebar navigation"
    >
      <div className="flex h-full flex-col px-6 py-8">
        <div className="mb-8">
          {name ? (
            <span className="block text-sm font-semibold text-foreground leading-tight">
              {name}
            </span>
          ) : (
            <span className="block text-sm font-semibold text-foreground">
              Portfolio
            </span>
          )}
          {headline && (
            <span className="mt-1 block text-xs text-muted leading-snug">
              {headline}
            </span>
          )}
        </div>

        <nav className="flex-1" aria-label="Main navigation">
          <ul className="flex flex-col">
            {navItems.map((item) => {
              const isActive = item.id
                ? isHome && activeId === item.id
                : isHome && !activeId;

              return (
                <li key={item.id ?? "home"}>
                  <a
                    href={item.id ? `/#${item.id}` : "/"}
                    onClick={(e) => handleClick(e, item.id)}
                    className={`group relative block py-1.5 pl-3 text-sm transition-colors ${
                      isActive
                        ? "text-foreground font-medium"
                        : "text-muted hover:text-foreground"
                    }`}
                    aria-current={isActive ? "true" : undefined}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-0.5 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                    )}
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto space-y-4">
          <SidebarSocialLinks />
          <span className="block text-xs text-muted/80">
            &copy; {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </aside>
  );
}
