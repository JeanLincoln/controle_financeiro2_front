import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAppSearchParams } from "@/hooks/useAppSearchParams.hook";
import { useGetTransactionGraphData } from "@/store/requests/dashboard/useGetTransactionGraphData.request";
import { calendarDateString } from "@/utils/installments.utils";

import {
  balanceChartSchema,
  type BalanceChartSchema
} from "../BalanceChart.schema";

export function useBalanceChart() {
  const { handleAddKey } = useAppSearchParams();
  const { graphData, isLoading, rangeDate } = useGetTransactionGraphData();

  const form = useForm<BalanceChartSchema>({
    resolver: zodResolver(balanceChartSchema),
    values: { rangeDate }
  });

  const onSubmit = (data: BalanceChartSchema) => {
    const startDate = calendarDateString(data.rangeDate.from);
    const endDate = calendarDateString(data.rangeDate.to);

    handleAddKey({ key: "graphDate", value: `${startDate}_${endDate}` });
  };

  const isEmpty = !isLoading && graphData && !graphData.data.length;
  const isLoaded = !isLoading && graphData && !!graphData.data.length;

  const getYAxisDomain = (): [number | "auto", number | "auto"] => {
    if (!isLoaded || !graphData) return ["auto", "auto"];

    const allValues = graphData.data.flatMap((item) => [
      item.income || 0,
      item.expense || 0,
      item.balance || 0
    ]);

    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);

    const padding = (maxValue - minValue) * 0.1 || maxValue * 0.1 || 100;

    return [Math.floor(minValue - padding), Math.ceil(maxValue + padding)];
  };

  const formatDateRange = (from?: Date, to?: Date) => {
    if (!from || !to) return "";

    const fromDate = new Date(from).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short"
    });
    const toDate = new Date(to).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    return `${fromDate} - ${toDate}`;
  };

  const dateRangeLabel = formatDateRange(
    form.watch("rangeDate.from"),
    form.watch("rangeDate.to")
  );

  return {
    form,
    submitRange: form.handleSubmit(onSubmit),
    graphData,
    isLoading,
    isEmpty,
    isLoaded,
    dateRangeLabel,
    yAxisDomain: getYAxisDomain()
  };
}
