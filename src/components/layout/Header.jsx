import { Link, NavLink } from "react-router";
import { Menu, X } from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useProfile } from "../../features/profile/useProfile";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/#work", label: "Work" },
  { to: "/#about", label: "About" },
  { to: "/#experience", label: "Experience" },
  { to: "/#education", label: "Education" },
  { to: "/#contact", label: "Contact" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const buttonRef = useRef(null);
  const { profile } = useProfile();
  const name = profile?.name;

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
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="border-t border-border bg-background"
            aria-label="Mobile navigation"
          >
            <ul className="px-6 pb-6 pt-4">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    onClick={closeMenu}
                    className={({ isActive: active }) =>
                      `block py-3 text-sm transition-colors ${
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
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
