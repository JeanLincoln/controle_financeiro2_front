import { toast } from "sonner";

import { useAppDispatch } from "@/store";
import {
  LOGOUT_CACHE_KEY,
  useLogoutMutation
} from "@/store/services/auth/auth.service";
import { AuthActions } from "@/store/slices/auth/auth.slice";
import { handleRequest } from "@/utils/handleRequest.utils";

export const useLogout = () => {
  const dispatch = useAppDispatch();
  const [logoutReq, { isLoading }] = useLogoutMutation({
    fixedCacheKey: LOGOUT_CACHE_KEY
  });

  const logout = async () => {
    if (isLoading) return;

    const [error] = await handleRequest(logoutReq().unwrap());

    if (error) {
      toast.error("Houve um erro ao fazer logout. Tente novamente.");
      return;
    }

    dispatch(AuthActions.logout());
    toast.success("Logout realizado com sucesso!");
  };

  return logout;
};
