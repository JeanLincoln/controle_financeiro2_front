import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/Card/Card.component";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent
} from "@/components/Chart/Chart.component";
import { RangeDatePicker } from "@/components/DatesPicker/RangeDatePicker/RangeDatePicker.component";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage
} from "@/components/Form/Form.component";

import { BalanceChartEmptyState } from "./BalanceChart.empty-state";
import { BalanceChartSkeleton } from "./BalanceChart.skeleton";
import { TRANSACTION_CHART_CONFIG } from "./constants/chartConfig.constant";
import { useBalanceChart } from "./hooks/useBalanceChart.hook";

export function BalanceChart() {
  const {
    form,
    submitRange,
    graphData,
    isLoading,
    isEmpty,
    isLoaded,
    dateRangeLabel,
    yAxisDomain
  } = useBalanceChart();

  return (
    <>
      {isLoading && <BalanceChartSkeleton />}
      {!isLoading && (
        <Card className="overflow-hidden">
          <CardHeader className="space-y-0 border-b pb-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <div className="bg-primary/10 rounded-lg p-1.5">
                    <svg
                      className="text-primary h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                      />
                    </svg>
                  </div>
                  Gráfico de transações
                </CardTitle>
                <div className="flex flex-col gap-1">
                  <CardDescription className="text-xs">
                    Visualize entradas, saídas e saldo ao longo do tempo
                  </CardDescription>
                  {dateRangeLabel && (
                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <svg
                        className="h-3 w-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span className="font-medium">{dateRangeLabel}</span>
                    </div>
                  )}
                </div>
              </div>
              <Form {...form}>
                <FormField
                  control={form.control}
                  name="rangeDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RangeDatePicker
                          rangeDate={field.value}
                          onSelectDate={(value) => {
                            field.onChange(value);
                            void submitRange();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Form>
            </div>
          </CardHeader>
          {isEmpty && <BalanceChartEmptyState />}
          {isLoaded && (
            <CardContent className="px-2 pt-6 sm:px-6">
              {!!graphData?.data.length && (
                <ChartContainer
                  config={TRANSACTION_CHART_CONFIG}
                  className="aspect-auto h-[300px] w-full"
                >
                  <LineChart
                    accessibilityLayer
                    data={graphData?.data}
                    margin={{
                      left: 20,
                      right: 20,
                      top: 20,
                      bottom: 20
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="incomeGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--color-income)"
                          stopOpacity={0.1}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--color-income)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="expenseGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--color-expense)"
                          stopOpacity={0.1}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--color-expense)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="balanceGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--color-balance)"
                          stopOpacity={0.1}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--color-balance)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      horizontal={true}
                      strokeDasharray="3 3"
                      stroke="var(--foreground)"
                      opacity={0.2}
                    />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={20}
                      tickFormatter={(value) => {
                        const date = new Date(value);
                        return date.toLocaleDateString("pt-BR", {
                          timeZone: "UTC",
                          day: "2-digit",
                          month: "short"
                        });
                      }}
                      tick={{
                        fontSize: 12,
                        fill: "hsl(var(--muted-foreground))"
                      }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickMargin={10}
                      domain={yAxisDomain}
                      tick={{
                        fontSize: 12,
                        width: 70,
                        fill: "hsl(var(--muted-foreground))"
                      }}
                      tickFormatter={handleYAxisTickFormatter}
                    />
                    <ChartTooltip
                      cursor={{
                        stroke: "hsl(var(--primary))",
                        strokeWidth: 1,
                        strokeDasharray: "4 4"
                      }}
                      content={<ChartTooltipContent />}
                    />
                    <Line
                      dataKey="income"
                      type="monotone"
                      stroke="var(--color-income)"
                      strokeWidth={3}
                      dot={{
                        fill: "var(--color-income)",
                        strokeWidth: 2,
                        r: 4,
                        fillOpacity: 1
                      }}
                      activeDot={{
                        r: 7,
                        fill: "var(--color-income)",
                        strokeWidth: 2,
                        stroke: "hsl(var(--background))"
                      }}
                    />
                    <Line
                      dataKey="expense"
                      type="monotone"
                      stroke="var(--color-expense)"
                      strokeWidth={3}
                      dot={{
                        fill: "var(--color-expense)",
                        strokeWidth: 2,
                        r: 4,
                        fillOpacity: 1
                      }}
                      activeDot={{
                        r: 7,
                        fill: "var(--color-expense)",
                        strokeWidth: 2,
                        stroke: "hsl(var(--background))"
                      }}
                    />
                    <Line
                      dataKey="balance"
                      type="monotone"
                      stroke="var(--color-balance)"
                      strokeWidth={3}
                      dot={{
                        fill: "var(--color-balance)",
                        strokeWidth: 2,
                        r: 4,
                        fillOpacity: 1
                      }}
                      activeDot={{
                        r: 7,
                        fill: "var(--color-balance)",
                        strokeWidth: 2,
                        stroke: "hsl(var(--background))"
                      }}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                  </LineChart>
                </ChartContainer>
              )}
            </CardContent>
          )}
        </Card>
      )}
    </>
  );
}

const handleYAxisTickFormatter = (value: number) => {
  if (value >= 1000000 || value <= -1000000) {
    return `R$ ${(value / 1000000).toFixed(1)} Milhões`;
  }
  if (value >= 1000 || value <= -1000) {
    return `R$ ${(value / 1000).toFixed(1)} Mil`;
  }
  return `R$ ${value}`;
};
