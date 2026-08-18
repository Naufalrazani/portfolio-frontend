import { Outlet, NavLink, Link } from "react-router";
import { useState, useRef, useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  LayoutDashboard,
  UserRound,
  Link2,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderKanban,
  Award,
  Trophy,
  Mail,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../features/admin/auth/useAuth";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/profile", label: "Profile", icon: UserRound },
  { to: "/admin/skills", label: "Skills", icon: Wrench },
  { to: "/admin/experience", label: "Experience", icon: Briefcase },
  { to: "/admin/education", label: "Education", icon: GraduationCap },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/certificates", label: "Certificates", icon: Award },
  { to: "/admin/achievements", label: "Achievements", icon: Trophy },
  { to: "/admin/social-links", label: "Social Links", icon: Link2 },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const buttonRef = useRef(null);

  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") closeMenu();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, closeMenu]);

  return (
    <div className="flex min-h-dvh bg-background text-foreground lg:flex-row">
      <aside
        className="fixed top-0 left-0 z-30 hidden h-dvh w-[200px] flex-col border-r border-border bg-background lg:flex"
        aria-label="Admin sidebar"
      >
        <div className="flex h-full flex-col px-6 py-8">
          <div className="mb-10">
            <Link
              to="/admin"
              className="block text-xs font-bold tracking-tight text-foreground"
            >
              Portfolio
            </Link>
            <span className="mt-0.5 block text-[10px] text-muted/50">Admin</span>
          </div>

          <nav className="flex-1" aria-label="Admin navigation">
            <ul className="flex flex-col">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
                        isActive
                          ? "text-foreground"
                          : "text-muted/60 hover:text-foreground"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`block w-px self-stretch transition-colors ${
                            isActive
                              ? "bg-primary"
                              : "bg-transparent group-hover:bg-border"
                          }`}
                          aria-hidden="true"
                        />
                        <item.icon size={14} aria-hidden="true" />
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto">
            <div className="mb-4 h-px w-full bg-border" aria-hidden="true" />
            <ul className="flex flex-col">
              <li>
                <Link
                  to="/"
                  className="flex items-center gap-3 py-2.5 text-xs font-semibold tracking-wide text-muted/60 transition-colors hover:text-foreground"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  <span>Back to portfolio</span>
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-3 py-2.5 text-xs font-semibold tracking-wide text-muted/60 transition-colors hover:text-foreground"
                >
                  <LogOut size={14} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-1 flex-col pt-14 lg:ml-[200px] lg:pt-0">
        <header
          className="fixed top-0 left-0 right-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm lg:hidden"
          aria-label="Admin header"
        >
          <div className="flex h-14 items-center justify-between px-6">
            <Link
              to="/admin"
              onClick={closeMenu}
              className="flex items-baseline gap-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-foreground transition-colors hover:text-primary"
            >
              Portfolio
              <span className="text-muted/50">/</span>
              <span className="text-muted/50">Admin</span>
            </Link>

            <button
              ref={buttonRef}
              type="button"
              className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-muted transition-colors hover:text-foreground"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              <span className="hidden sm:inline">Menu</span>
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {mobileOpen && (
              <motion.nav
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="border-t border-border bg-background"
                aria-label="Admin navigation"
              >
                <ul className="px-6 pb-6 pt-4">
                  {navItems.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={closeMenu}
                        className={({ isActive }) =>
                          `flex items-center gap-3 py-3 text-xs font-semibold tracking-wide transition-colors ${
                            isActive
                              ? "text-foreground"
                              : "text-muted hover:text-foreground"
                          }`
                        }
                      >
                        <item.icon size={14} aria-hidden="true" />
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  ))}
                  <li>
                    <div className="my-2 h-px w-full bg-border" aria-hidden="true" />
                  </li>
                  <li>
                    <Link
                      to="/"
                      onClick={closeMenu}
                      className="flex items-center gap-3 py-3 text-xs font-semibold tracking-wide text-muted transition-colors hover:text-foreground"
                    >
                      <ExternalLink size={14} aria-hidden="true" />
                      <span>Back to portfolio</span>
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        logout();
                      }}
                      className="flex w-full items-center gap-3 py-3 text-xs font-semibold tracking-wide text-muted transition-colors hover:text-foreground"
                    >
                      <LogOut size={14} aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </li>
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main className="flex-1 p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
