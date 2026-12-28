import { useAppSelector } from "@/store";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindUserByIdQuery } from "@/store/services/user/user.service";

export function useProfileScreen() {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const { data: user, isLoading } = useFindUserByIdQuery(
    useSessionQueryArgs({ id: userId ?? 0 })
  );

  return {
    hasAuthenticatedUser: userId !== undefined,
    isLoading,
    user
  };
}
