import { Link } from "react-router";
import { LogOut, User } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { useLogout } from "@/hooks/useLogout.hook";
import { useAppSelector } from "@/store";
import { cn } from "@/utils/cn.utils";

import { asideNavigationItems } from "./constants/asideNavigationItems.constant";

interface AsideProps {
  mobileNavigation?: boolean;
}

export function Aside({ mobileNavigation }: AsideProps) {
  const firstName = useAppSelector((state) => state.auth.user?.firstName);
  const logout = useLogout();

  return (
    <aside
      className={cn(
        "peer group bg-card border-border z-10 flex overflow-hidden transition-all duration-300 ease-in-out",
        mobileNavigation
          ? "motion-reduce:transition-none max-sm:items-center max-sm:border-b max-sm:px-4 max-sm:py-2 sm:fixed sm:min-h-screen sm:w-24 sm:flex-col sm:border-r sm:hover:w-54"
          : "fixed min-h-screen w-24 flex-col border-r hover:w-54"
      )}
    >
      <div
        className={cn(
          "border-border flex items-center justify-center border-b p-6 transition-all duration-300 group-hover:justify-start",
          mobileNavigation && "max-sm:border-0 max-sm:p-0"
        )}
      >
        <Link
          to="/profile"
          aria-label={firstName ? `Perfil de ${firstName}` : "Perfil"}
          className="flex items-center gap-3 transition-opacity hover:opacity-80"
        >
          <div className="bg-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
            <User className="text-primary h-5 w-5" />
          </div>
          {firstName && (
            <span
              className={cn(
                "text-foreground hidden font-medium whitespace-nowrap transition-opacity duration-300",
                mobileNavigation ? "sm:group-hover:block" : "group-hover:block"
              )}
            >
              {firstName}
            </span>
          )}
        </Link>
      </div>

      <nav
        className={cn(
          "flex flex-1 flex-col justify-center space-y-2 px-4",
          mobileNavigation &&
            "max-sm:flex-row max-sm:gap-2 max-sm:space-y-0 max-sm:px-1"
        )}
      >
        {asideNavigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.href}
              aria-label={item.name}
              className={cn(
                "flex items-center justify-center gap-3 rounded-lg px-4 py-3 transition-colors group-hover:justify-start",
                mobileNavigation && "max-sm:p-3",
                "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span
                className={cn(
                  "hidden font-medium whitespace-nowrap transition-opacity duration-300",
                  mobileNavigation
                    ? "sm:group-hover:block"
                    : "group-hover:block"
                )}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      <div
        className={cn(
          "border-border border-t p-4",
          mobileNavigation && "max-sm:border-0 max-sm:p-0"
        )}
      >
        <Button
          onClick={logout}
          aria-label="Logout"
          variant="outline"
          className="w-full justify-center gap-3 transition-all duration-300 group-hover:justify-start"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span
            className={cn(
              "hidden whitespace-nowrap transition-opacity duration-300",
              mobileNavigation ? "sm:group-hover:block" : "group-hover:block"
            )}
          >
            Logout
          </span>
        </Button>
      </div>
    </aside>
  );
}
