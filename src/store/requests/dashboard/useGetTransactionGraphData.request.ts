import { useSearchParams } from "react-router";
import { z } from "zod";

import { useQueryErrorToast } from "@/hooks/useQueryErrorToast.hook";
import { handleInitialRangeDate } from "@/screens/Home/components/BalanceChart/utils/handleInitialDate.utils";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useTransactionsGraphQuery } from "@/store/services/dashboard/dashboard.service";
import { calendarDateString } from "@/utils/installments.utils";

const { from, to } = handleInitialRangeDate();
const defaultFrom = calendarDateString(from);
const defaultTo = calendarDateString(to);
const calendarRange = z.tuple([z.iso.date(), z.iso.date()]);

export function useGetTransactionGraphData() {
  const [params] = useSearchParams();

  const { data: dates } = calendarRange.safeParse(
    params.get("graphDate")?.split("_")
  );
  const [startDate, endDate] = dates ?? [defaultFrom, defaultTo];

  const {
    data: graphData,
    isLoading,
    error
  } = useTransactionsGraphQuery(useSessionQueryArgs({ startDate, endDate }));

  useQueryErrorToast(
    error,
    "Houve um erro ao buscar os dados do gráfico, tente novamente mais tarde!"
  );

  return {
    rangeDate: {
      from: new Date(`${startDate}T00:00:00`),
      to: new Date(`${endDate}T00:00:00`)
    },
    graphData,
    isLoading
  };
}
