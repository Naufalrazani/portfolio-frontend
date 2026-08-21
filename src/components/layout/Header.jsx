import { Link, useNavigate, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useProfile } from "../../features/profile/useProfile";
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

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useProfile();
  const name = profile?.name;
  const isHome = location.pathname === "/";
  const activeId = useActiveSection();

  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") closeMenu();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, closeMenu]);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    function onChange(e) {
      if (e.matches) setMobileOpen(false);
    }
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  function handleNavClick(e, id) {
    e.preventDefault();
    closeMenu();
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
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
        return;
      }
    }
    navigate(`/#${id}`);
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm lg:hidden"
      aria-label="Mobile header"
    >
      <div className="flex h-14 items-center justify-between px-6">
        <Link
          to="/"
          onClick={closeMenu}
          className="text-sm font-semibold text-foreground transition-colors hover:text-primary"
        >
          {name || "Portfolio"}
        </Link>

        <button
          ref={buttonRef}
          type="button"
          className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          <span className="hidden sm:inline">Menu</span>
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 top-14 z-40 bg-foreground/20 lg:hidden"
              onClick={closeMenu}
              aria-hidden="true"
            />
            <motion.nav
              ref={panelRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="relative z-50 border-t border-border bg-background"
              aria-label="Mobile navigation"
            >
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1 px-6 pb-6 pt-4 sm:grid-cols-2">
                {navItems.map((item) => {
                  const isActive = item.id
                    ? isHome && activeId === item.id
                    : isHome && !activeId;
                  return (
                    <li key={item.id ?? "home"}>
                      <a
                        href={item.id ? `/#${item.id}` : "/"}
                        onClick={(e) => handleNavClick(e, item.id)}
                        className={`relative block py-2.5 text-sm transition-colors ${
                          isActive
                            ? "text-foreground font-medium"
                            : "text-muted hover:text-foreground"
                        }`}
                        aria-current={isActive ? "true" : undefined}
                      >
                        {isActive && (
                          <span
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-3 w-0.5 rounded-full bg-primary"
                            aria-hidden="true"
                          />
                        )}
                        <span className="pl-2">{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
