import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindInstallmentGroupQuery } from "@/store/services/transaction/transaction.service";

export function useFindInstallmentGroup(
  groupId: number,
  page: number,
  limit = 12
) {
  return useFindInstallmentGroupQuery(
    useSessionQueryArgs({ groupId, page, limit }),
    { skip: !Number.isInteger(groupId) || groupId < 1 }
  );
}
