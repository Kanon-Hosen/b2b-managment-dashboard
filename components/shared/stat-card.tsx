import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  ShoppingCart,
  Store,
  ArrowDownToLine,
} from "lucide-react"

const ICON_MAP: Record<string, React.ElementType> = {
  DollarSign,
  ShoppingCart,
  Store,
  ArrowDownToLine,
}

interface StatCardProps {
  title: string
  value: string
  change: number
  icon: string
  onClick?: () => void
  isActive?: boolean
}

export function StatCard({ title, value, change, icon, onClick, isActive }: StatCardProps) {
  const isPositive = change >= 0
  const IconComponent = ICON_MAP[icon] ?? DollarSign

  return (
    <Card
      onClick={onClick}
      className={cn(
        "gap-0 py-0 overflow-hidden border-border/60 transition-all duration-200",
        onClick && "cursor-pointer hover:border-primary/50 hover:shadow-md",
        isActive && "border-primary bg-primary/5 ring-1 ring-primary/20"
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              {value}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
            <IconComponent className="size-5 text-primary" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium",
              isPositive
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive"
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {Math.abs(change)}%
          </span>
          <span className="text-xs text-muted-foreground">from last month</span>
        </div>
      </CardContent>
    </Card>
  )
}
