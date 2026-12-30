import { Area, AreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/common/components/ui/chart'
import type { Day } from '../../utils/processingByDay'

// Told apart by color-blind readers too, on both backgrounds.
const CONFIG = {
  ready: { label: 'Ready', theme: { light: 'var(--color-green-600)', dark: '#00b84a' } },
  failed: { label: 'Failed', theme: { light: 'var(--color-red-700)', dark: 'var(--color-red-600)' } },
} satisfies ChartConfig

// Not stacked: a failed line on top of the ready one would color every peak red.
const SERIES = ['ready', 'failed'] as const

const dayFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
const formatDay = (date: unknown): string => dayFormat.format(new Date(String(date)))

export function ProcessingChart({ days }: { days: Day[] }) {
  return (
    <ChartContainer config={CONFIG} className="aspect-auto h-[250px] w-full">
      <AreaChart data={days} margin={{ top: 8, right: 8 }}>
        <defs>
          {SERIES.map((name) => (
            <linearGradient key={name} id={`fill-${name}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={`var(--color-${name})`} stopOpacity={0.8} />
              <stop offset="95%" stopColor={`var(--color-${name})`} stopOpacity={0.1} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
          tickFormatter={formatDay}
        />
        <YAxis width={28} tickLine={false} axisLine={false} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, [item]) => formatDay(item?.payload.date)} />} />
        {SERIES.map((name) => (
          <Area
            key={name}
            dataKey={name}
            type="monotone"
            fill={`url(#fill-${name})`}
            stroke={`var(--color-${name})`}
            strokeWidth={2}
          />
        ))}
        {/* Covers the zero line, where a red line would look like a failure on every day. */}
        <ReferenceLine y={0} stroke="var(--border)" strokeWidth={3} />
      </AreaChart>
    </ChartContainer>
  )
}
