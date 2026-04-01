"use client"

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts"
import { formatCurrency } from "@/components/shared/data-table-toolbar"

export default function AdminRevenueChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.4} />
            <stop offset="50%" stopColor="var(--chart-5)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.4} />
          </linearGradient>
          <linearGradient id="strokeRevenue" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" />
            <stop offset="50%" stopColor="var(--chart-5)" />
            <stop offset="100%" stopColor="var(--chart-2)" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.3} />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--muted-foreground)' }}
          dy={10}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--muted-foreground)' }}
          tickFormatter={(val) => `৳${val > 1000 ? (val / 1000).toFixed(0) + 'k' : val}`}
        />
        <Tooltip
          cursor={{ stroke: 'var(--chart-5)', strokeWidth: 2, strokeDasharray: '5 5' }}
          contentStyle={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--border)',
            borderRadius: '16px',
            fontWeight: 'bold',
            fontSize: '12px',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
            borderWidth: '1px'
          }}
          formatter={(value: any) => [formatCurrency(value), 'Revenue']}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="url(#strokeRevenue)"
          strokeWidth={5}
          fillOpacity={1}
          fill="url(#colorRevenue)"
          animationDuration={2000}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
