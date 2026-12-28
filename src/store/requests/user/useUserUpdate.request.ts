import { toast } from "sonner";

import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useUpdateUserMutation } from "@/store/services/user/user.service";
import type { UpdateUserParams } from "@/store/services/user/userService.types";

interface UseUserUpdateProps {
  successCallback?: (userData: Omit<UpdateUserParams, "password">) => void;
}

export function useUserUpdate({ successCallback }: UseUserUpdateProps = {}) {
  const runSessionRequest = useSessionRequest();
  const [updateUser, { isLoading }] = useUpdateUserMutation();

  async function handleUpdateUser(userData: UpdateUserParams) {
    return runSessionRequest(
      () => updateUser(userData),
      ([error]) => {
        if (error) {
          toast.error("Houve um erro ao atualizar o perfil. Tente novamente.");
          return;
        }

        toast.success("Perfil atualizado com sucesso!");
        const { password: _password, ...safeUserData } = userData;
        successCallback?.(safeUserData);
      }
    );
  }

  return { handleUpdateUser, isLoading };
}
