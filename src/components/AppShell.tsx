import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { Boxes, Factory, FileText, LayoutDashboard, Package, HardHat } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

export const AppShell = () => {
  const { t, dir } = useI18n();
  const location = useLocation();

  const navItems = [
    { to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard, end: true },
    { to: "/materials", labelKey: "nav.materials", icon: Package },
    { to: "/suppliers", labelKey: "nav.suppliers", icon: Factory },
    { to: "/offers", labelKey: "nav.offers", icon: Boxes },
    { to: "/quotations", labelKey: "nav.quotations", icon: FileText },
  ];

  const currentLabel = navItems.find((n) =>
    n.end ? location.pathname === n.to : location.pathname.startsWith(n.to),
  )?.labelKey;

  return (
    <div className="min-h-screen flex bg-background" dir={dir}>
      {/* Sidebar */}
      <aside className="no-print w-64 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col border-e border-sidebar-border relative">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <Link to="/" className="px-5 py-6 border-b border-sidebar-border group">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
                <HardHat className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/50 font-medium">
                {t("brand.tag")}
              </div>
              <div className="text-base font-display font-semibold text-white truncate">
                {t("brand.name")}
              </div>
            </div>
          </div>
        </Link>

        <nav className="flex-1 px-3 py-5 space-y-0.5">
          {navItems.map(({ to, labelKey, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all relative group",
                  isActive
                    ? "bg-sidebar-accent text-white"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-white",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute start-0 top-1.5 bottom-1.5 w-1 rounded-e-full bg-primary" />
                  )}
                  <Icon className={cn("h-4 w-4 shrink-0 transition-colors", isActive && "text-primary")} />
                  <span>{t(labelKey)}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-5 py-4 text-[10px] uppercase tracking-wider text-sidebar-foreground/40 border-t border-sidebar-border font-mono">
          {t("nav.footer")}
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 h-14 px-6 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground font-mono text-xs uppercase tracking-wider">
              {t("brand.name")}
            </span>
            <span className="text-border">/</span>
            <span className="font-medium text-foreground">
              {currentLabel ? t(currentLabel) : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </header>

        <main className="flex-1 min-w-0 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
