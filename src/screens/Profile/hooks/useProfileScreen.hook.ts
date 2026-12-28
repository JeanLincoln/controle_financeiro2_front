import { useAppSelector } from "@/store";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindUserByIdQuery } from "@/store/services/user/user.service";
import {
  selectCanReadOwnProfile,
  selectCanUpdateOwnProfile
} from "@/store/slices/auth/auth.slice";

export function useProfileScreen() {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const canReadProfile = useAppSelector(selectCanReadOwnProfile);
  const canUpdateProfile = useAppSelector(selectCanUpdateOwnProfile);
  const { currentData: user, isLoading } = useFindUserByIdQuery(
    useSessionQueryArgs({ id: userId ?? 0 }),
    { skip: !canReadProfile }
  );

  return {
    canReadProfile,
    canUpdateProfile,
    isLoading,
    user
  };
}
