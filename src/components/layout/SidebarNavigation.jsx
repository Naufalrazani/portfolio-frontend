import { NavLink } from "react-router";
import { useProfile } from "../../features/profile/useProfile";
import SidebarSocialLinks from "./SidebarSocialLinks";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/#work", label: "Work" },
  { to: "/#about", label: "About" },
  { to: "/#experience", label: "Experience" },
  { to: "/#education", label: "Education" },
  { to: "/#contact", label: "Contact" },
];

export default function SidebarNavigation() {
  const { profile } = useProfile();
  const name = profile?.name;
  const headline = profile?.headline;
  const location = profile?.location;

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
          {location && (
            <span className="mt-1 block text-xs text-muted/60">
              {location}
            </span>
          )}
        </div>

        <nav className="flex-1" aria-label="Main navigation">
          <ul className="flex flex-col">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive: active }) =>
                    `block py-1.5 text-sm transition-colors ${
                      active
                        ? "text-primary font-medium"
                        : "text-muted hover:text-foreground"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto space-y-4">
          <SidebarSocialLinks />
          <span className="block text-xs text-muted/40">&copy; {new Date().getFullYear()}</span>
        </div>
      </div>
    </aside>
  );
}
