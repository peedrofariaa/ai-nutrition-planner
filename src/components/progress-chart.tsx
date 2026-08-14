"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { TooltipContentProps } from "recharts";
import type {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent";

import { ProgressHistoryItem } from "@/utils/progress-history";

type ProgressChartProps = {
  data: ProgressHistoryItem[];
};

const chartColors = {
  text: "hsl(var(--foreground))",
  muted: "hsl(var(--muted-foreground))",
  border: "hsl(var(--border))",
  weight: "#5eead4",
  adherence: "#93c5fd",
  tooltipBackground: "hsl(var(--card))",
};

type CustomTooltipProps = TooltipContentProps<ValueType, NameType> & {
  unit: string;
  labelName: string;
};

function ChartTooltip({
  active,
  payload,
  label,
  unit,
  labelName,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const rawValue = payload[0]?.value;

  const value = Array.isArray(rawValue)
    ? rawValue.join(", ")
    : String(rawValue ?? "");

  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-xl">
      <p className="text-xs font-medium text-foreground">
        {String(label ?? "")}
      </p>

      <p className="mt-1 text-sm font-semibold text-foreground">
        {labelName}: {value}
        {unit}
      </p>
    </div>
  );
}

export function ProgressChart({ data }: ProgressChartProps) {
  return (
    <section className="mt-6 grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">
            Evolução de peso
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Peso em kg nos últimos 7 dias.
          </p>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 12,
                right: 12,
                left: 4,
                bottom: 4,
              }}
            >
              <CartesianGrid
                stroke={chartColors.border}
                strokeOpacity={0.3}
                vertical={false}
              />

              <XAxis
                dataKey="day"
                tick={{
                  fill: chartColors.muted,
                  fontSize: 12,
                }}
                axisLine={{
                  stroke: chartColors.border,
                  strokeOpacity: 0.7,
                }}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fill: chartColors.muted,
                  fontSize: 12,
                }}
                axisLine={{
                  stroke: chartColors.border,
                  strokeOpacity: 0.7,
                }}
                tickLine={false}
                domain={["dataMin - 0.5", "dataMax + 0.5"]}
                tickFormatter={(value) => `${Number(value).toFixed(1)}`}
              />

              <Tooltip
                cursor={{
                  stroke: chartColors.weight,
                  strokeOpacity: 0.25,
                }}
                content={(props) => (
                  <ChartTooltip
                    {...props}
                    unit=" kg"
                    labelName="Peso"
                  />
                )}
              />

              <Line
                type="monotone"
                dataKey="weight"
                name="Peso"
                stroke={chartColors.weight}
                strokeWidth={3}
                dot={{
                  r: 4,
                  fill: chartColors.weight,
                  stroke: chartColors.tooltipBackground,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: chartColors.weight,
                  stroke: chartColors.tooltipBackground,
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">
            Adesão diária
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Consistência ao longo dos últimos 7 dias.
          </p>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 12,
                right: 12,
                left: 4,
                bottom: 4,
              }}
            >
              <CartesianGrid
                stroke={chartColors.border}
                strokeOpacity={0.3}
                vertical={false}
              />

              <XAxis
                dataKey="day"
                tick={{
                  fill: chartColors.muted,
                  fontSize: 12,
                }}
                axisLine={{
                  stroke: chartColors.border,
                  strokeOpacity: 0.7,
                }}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fill: chartColors.muted,
                  fontSize: 12,
                }}
                axisLine={{
                  stroke: chartColors.border,
                  strokeOpacity: 0.7,
                }}
                tickLine={false}
                domain={[0, 100]}
                tickFormatter={(value) => `${Number(value)}%`}
              />

              <Tooltip
                cursor={{
                  fill: chartColors.adherence,
                  fillOpacity: 0.08,
                }}
                content={(props) => (
                  <ChartTooltip
                    {...props}
                    unit="%"
                    labelName="Adesão"
                  />
                )}
              />

              <Bar
                dataKey="adherence"
                name="Adesão"
                radius={[8, 8, 0, 0]}
                fill={chartColors.adherence}
                fillOpacity={1}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}