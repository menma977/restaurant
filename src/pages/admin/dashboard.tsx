import { useState } from "react"
import { Activity, ArrowDownRight, ArrowUpRight, Clock3, Coins, Receipt, UsersRound } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { formatCurrency } from "@/entities/customers/cart"
import { getDashboardMetrics, type DashboardPeriod } from "@/entities/admin/dashboard"

const purchaseChartConfig = {
  orders: { label: "Pesanan", color: "var(--chart-2)" },
} satisfies ChartConfig

const popularChartConfig = {
  orders: { label: "Dipesan", color: "var(--chart-4)" },
} satisfies ChartConfig

const waitChartConfig = {
  minutes: { label: "Menit", color: "var(--chart-1)" },
} satisfies ChartConfig

const statusLabels = {
  queued: "Menunggu",
  preparing: "Diproses",
  ready: "Siap",
  delivered: "Selesai",
} as const

function DashboardStat({ label, value, detail, icon: Icon, accent }: { label: string; value: string; detail: string; icon: typeof Receipt; accent: string }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold tabular-nums">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  )
}

function truncateLabel(label: string) {
  return label.length > 19 ? `${label.slice(0, 17)}…` : label
}

export function AdminDashboardPage() {
  const [period, setPeriod] = useState<DashboardPeriod>("month")
  const metrics = getDashboardMetrics(period)
  const periodLabel = period === "month" ? "30 hari terakhir" : "12 bulan terakhir"

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Ringkasan operasional</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pantau pembelian, menu, waktu tunggu, dan aktivitas meja.</p>
        </div>
        <div className="flex items-center gap-1 self-start rounded-xl border bg-card p-1 sm:self-auto">
          <Button variant={period === "month" ? "default" : "ghost"} size="sm" aria-pressed={period === "month"} onClick={() => setPeriod("month")}>
            1 bulan
          </Button>
          <Button variant={period === "year" ? "default" : "ghost"} size="sm" aria-pressed={period === "year"} onClick={() => setPeriod("year")}>
            1 tahun
          </Button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStat label="Total pesanan" value={metrics.orders.length.toLocaleString("id-ID")} detail={periodLabel} icon={Receipt} accent="bg-blue-500/10 text-blue-600" />
        <DashboardStat
          label="Total pembelian"
          value={formatCurrency(metrics.totalRevenue)}
          detail="Termasuk add-on"
          icon={Coins}
          accent="bg-emerald-500/10 text-emerald-600"
        />
        <DashboardStat
          label="Rata-rata waktu tunggu"
          value={`${metrics.averageWaitMinutes} menit`}
          detail="Rata-rata per item pesanan"
          icon={Clock3}
          accent="bg-amber-500/10 text-amber-600"
        />
        <DashboardStat label="Meja aktif" value={metrics.activeTables.length.toString()} detail="Pesanan belum selesai" icon={Activity} accent="bg-primary/10 text-primary" />
      </section>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base">Pembelian</CardTitle>
            <CardDescription className="mt-1">
              Jumlah pesanan {period === "month" ? "per hari" : "per bulan"} · {periodLabel}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
            <Receipt className="size-4" />
            {metrics.orders.length.toLocaleString("id-ID")} pesanan
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={purchaseChartConfig} className="aspect-auto h-[280px] w-full">
            <BarChart data={metrics.purchaseTrend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval={period === "month" ? 4 : 0} minTickGap={period === "month" ? 0 : 12} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="orders" fill="var(--color-orders)" radius={[5, 5, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ArrowUpRight className="size-4 text-emerald-600" />
              Menu paling sering dipesan
            </CardTitle>
            <CardDescription>5 menu teratas berdasarkan jumlah item · {periodLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={popularChartConfig} className="aspect-auto h-[260px] w-full">
              <BarChart data={metrics.popularProducts} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 4 }}>
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} hide />
                <YAxis type="category" dataKey="name" width={130} tickLine={false} axisLine={false} tickFormatter={truncateLabel} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="orders" fill="var(--color-orders)" radius={[0, 5, 5, 0]} maxBarSize={27} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ArrowDownRight className="size-4 text-amber-600" />
              Waktu tunggu terlama
            </CardTitle>
            <CardDescription>5 menu dengan rata-rata waktu tunggu tertinggi · {periodLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={waitChartConfig} className="aspect-auto h-[260px] w-full">
              <BarChart data={metrics.longestWaitProducts} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 4 }}>
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" unit=" mnt" hide />
                <YAxis type="category" dataKey="name" width={130} tickLine={false} axisLine={false} tickFormatter={truncateLabel} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="minutes" fill="var(--color-minutes)" radius={[0, 5, 5, 0]} maxBarSize={27} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UsersRound className="size-4 text-primary" />
              Meja aktif
            </CardTitle>
            <CardDescription>Pesanan berjalan dari data kitchen saat ini</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.activeTables.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {metrics.activeTables.map((table) => (
                  <div key={table.tableId} className="flex items-center justify-between gap-2 rounded-xl border p-3">
                    <div>
                      <p className="font-semibold">Meja {table.tableId}</p>
                      <p className="text-xs text-muted-foreground">{table.orderCount} pesanan</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">{statusLabels[table.status]}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Belum ada meja aktif.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Meja paling aktif</CardTitle>
            <CardDescription>Jumlah pesanan per meja · {periodLabel}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {metrics.busiestTables.map((table, index) => {
              const maxOrders = metrics.busiestTables[0]?.orders ?? 1
              const width = `${(table.orders / maxOrders) * 100}%`

              return (
                <div key={table.tableId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      <span className="mr-2 text-muted-foreground">#{index + 1}</span>Meja {table.tableId}
                    </span>
                    <span className="text-muted-foreground tabular-nums">{table.orders} pesanan</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width }} />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
