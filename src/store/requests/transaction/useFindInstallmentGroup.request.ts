import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindInstallmentGroupQuery } from "@/store/services/transaction/transaction.service";

export function useFindInstallmentGroup(groupId: number, page: number) {
  return useFindInstallmentGroupQuery(
    useSessionQueryArgs({ groupId, page, limit: 12 }),
    { skip: !Number.isInteger(groupId) || groupId < 1 }
  );
}
