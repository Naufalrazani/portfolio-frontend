import { useProfile } from "../../features/profile/useProfile";

export default function Footer() {
  const { profile } = useProfile();
  const name = profile?.name;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background">
      <div className="flex items-center justify-between px-6 py-6 lg:px-10">
        <span className="text-sm text-muted/50">
          {name || "Portfolio"}
        </span>
        <span className="text-xs text-muted/40">&copy; {year}</span>
      </div>
    </footer>
  );
}
