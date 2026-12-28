import type { ReactNode } from "react";

import { Button } from "@/components/Button/Button.component";
import { LoadingSpinner } from "@/components/LoadingSpinner/LoadingSpinner.component";
import { useAppSelector } from "@/store";
import { useCurrentSessionQuery } from "@/store/services/auth/auth.service";

interface SessionGateProps {
  children: ReactNode;
}

export function SessionGate({ children }: SessionGateProps) {
  const { sessionChecked, sessionVersion, user } = useAppSelector(
    (state) => state.auth
  );
  const { isError, isFetching, refetch } = useCurrentSessionQuery(
    sessionVersion,
    {
      skip: sessionChecked && user === null,
      refetchOnFocus: true,
      refetchOnReconnect: true
    }
  );

  if (sessionChecked) return children;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      {isError && !isFetching ? (
        <>
          <p role="alert">Não foi possível verificar sua sessão.</p>
          <Button onClick={refetch}>Tentar novamente</Button>
        </>
      ) : (
        <div role="status" className="space-y-2">
          <LoadingSpinner variant="orbit" size="lg" />
          <p>Verificando sua sessão...</p>
        </div>
      )}
    </div>
  );
}
