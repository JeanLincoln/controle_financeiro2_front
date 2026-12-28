import { Navigate, Outlet, useLocation, useMatches } from "react-router";

import { useAppSelector } from "@/store";
import { selectSessionKey } from "@/store/slices/auth/auth.slice";
import { cn } from "@/utils/cn.utils";

import { Aside } from "./Aside/Aside.component";

function DefaultLayout() {
  const location = useLocation();
  const sessionKey = useAppSelector(selectSessionKey);
  const mobileNavigation = useMatches().some(
    ({ handle }) => handle === "mobileNavigation"
  );

  if (sessionKey === null) return <Navigate to="/auth/login" replace />;

  return (
    <div key={sessionKey} className="bg-background min-h-screen">
      <Aside mobileNavigation={mobileNavigation} />
      <main
        className={cn(
          "min-h-screen w-full transition-all duration-300 ease-in-out",
          mobileNavigation
            ? "motion-reduce:transition-none sm:pl-24 sm:peer-hover:pl-54"
            : "pl-24 peer-hover:pl-54"
        )}
      >
        <div
          key={location.pathname}
          className={cn(
            "animate-in fade-in slide-in-from-bottom-4 duration-500",
            mobileNavigation && "motion-reduce:animate-none"
          )}
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
}
export { DefaultLayout };
