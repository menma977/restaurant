import { useState } from "react"
import { Banknote, Coins, Receipt, TrendingUp, Wallet } from "lucide-react"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { formatCurrency, TAX_RATE } from "@/entities/customers/cart"
import { getFinanceReport } from "@/entities/admin/finance"
import { menuAddOns } from "@/entities/customers/add-ons"
import { menuProducts } from "@/entities/customers/products"
import type { DashboardPeriod } from "@/entities/admin/dashboard"

const trendChartConfig = {
  menuRevenue: { label: "Produk", color: "var(--chart-2)" },
  addOnRevenue: { label: "Add-on", color: "var(--chart-4)" },
} satisfies ChartConfig

const compositionChartConfig = {
  menuRevenue: { label: "Produk", color: "var(--chart-2)" },
  addOnRevenue: { label: "Add-on", color: "var(--chart-4)" },
} satisfies ChartConfig

const productNames = new Map(menuProducts.map((product) => [product.id, product.name]))
const addOnNames = new Map(menuAddOns.map((addOn) => [addOn.id, addOn.name]))
const transactionDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

function FinanceStat({ label, value, detail, icon: Icon, accent }: { label: string; value: string; detail: string; icon: typeof Coins; accent: string }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-xl font-bold tabular-nums">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <div className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="size-4" />
        </div>
      </CardContent>
    </Card>
  )
}

function getTransactionDescription(items: { productId: number; quantity: number; addOns: { addOnId: number; quantity: number }[] }[]) {
  return items
    .map((item) => {
      const productName = productNames.get(item.productId) ?? "Produk"
      const addOnNamesForItem = item.addOns.map((addOn) => `${addOn.quantity}× ${addOnNames.get(addOn.addOnId) ?? "Add-on"}`)
      return `${item.quantity}× ${productName}${addOnNamesForItem.length ? ` (+ ${addOnNamesForItem.join(", ")})` : ""}`
    })
    .join(" · ")
}

export function AdminFinancePage() {
  const [period, setPeriod] = useState<DashboardPeriod>("month")
  const report = getFinanceReport(period)
  const periodLabel = period === "month" ? "Bulan berjalan" : "Tahun berjalan"
  const composition = [
    { name: "menuRevenue", amount: report.menuRevenue, fill: "var(--color-menuRevenue)" },
    { name: "addOnRevenue", amount: report.addOnRevenue, fill: "var(--color-addOnRevenue)" },
  ]

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Laporan keuangan</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Finance</h1>
          <p className="mt-1 text-sm text-muted-foreground">Omzet, pajak, dan kontribusi penjualan produk serta add-on.</p>
        </div>
        <div className="flex items-center gap-1 self-start rounded-xl border bg-card p-1 sm:self-auto">
          <Button variant={period === "month" ? "default" : "ghost"} size="sm" aria-pressed={period === "month"} onClick={() => setPeriod("month")}>
            Bulan ini
          </Button>
          <Button variant={period === "year" ? "default" : "ghost"} size="sm" aria-pressed={period === "year"} onClick={() => setPeriod("year")}>
            Tahun ini
          </Button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <FinanceStat label="Omzet sebelum pajak" value={formatCurrency(report.grossRevenue)} detail={periodLabel} icon={TrendingUp} accent="bg-blue-500/10 text-blue-600" />
        <FinanceStat
          label={`Pajak (${TAX_RATE * 100}%)`}
          value={formatCurrency(report.taxCollected)}
          detail="Dihitung per transaksi"
          icon={Coins}
          accent="bg-amber-500/10 text-amber-600"
        />
        <FinanceStat label="Total tagihan" value={formatCurrency(report.totalBilled)} detail="Omzet ditambah pajak" icon={Banknote} accent="bg-primary/10 text-primary" />
        <FinanceStat
          label="Jumlah transaksi"
          value={report.transactions.length.toLocaleString("id-ID")}
          detail={periodLabel}
          icon={Receipt}
          accent="bg-emerald-500/10 text-emerald-600"
        />
        <FinanceStat label="Rata-rata transaksi" value={formatCurrency(report.averageTransaction)} detail="Termasuk pajak" icon={Wallet} accent="bg-cyan-500/10 text-cyan-600" />
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tren omzet</CardTitle>
          <CardDescription>
            Pendapatan produk dan add-on {period === "month" ? "per hari" : "per bulan"} · {periodLabel.toLocaleLowerCase("id-ID")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={trendChartConfig} className="aspect-auto h-[300px] w-full">
            <BarChart data={report.trend} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
              <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value: number) => `Rp${Math.round(value / 1000)}k`} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={(value) => String(value ?? "")} formatter={(value) => formatCurrency(Number(value))} />} />
              <Bar dataKey="menuRevenue" stackId="revenue" fill="var(--color-menuRevenue)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="addOnRevenue" stackId="revenue" fill="var(--color-addOnRevenue)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Komposisi omzet</CardTitle>
            <CardDescription>Perbandingan pendapatan produk dan add-on, sebelum pajak.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <ChartContainer config={compositionChartConfig} className="aspect-auto h-[260px] w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="name" formatter={(value) => formatCurrency(Number(value))} />} />
                  <Pie data={composition} dataKey="amount" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>
                    {composition.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs text-muted-foreground">Omzet</span>
                <span className="max-w-36 truncate text-sm font-bold tabular-nums">{formatCurrency(report.grossRevenue)}</span>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {composition.map((entry) => (
                <div key={entry.name} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <span className="flex items-center gap-2 text-sm">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: entry.fill }} />
                    {entry.name === "menuRevenue" ? "Produk" : "Add-on"}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatCurrency(entry.amount)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add-on dengan pendapatan tertinggi</CardTitle>
            <CardDescription>Diurutkan berdasarkan pendapatan pada {periodLabel.toLocaleLowerCase("id-ID")}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {report.topAddOns.map((addOn, index) => {
              const maxRevenue = report.topAddOns[0]?.revenue ?? 1
              const width = `${(addOn.revenue / maxRevenue) * 100}%`

              return (
                <div key={addOn.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium">
                      <span className="mr-2 text-muted-foreground">#{index + 1}</span>
                      {addOn.name}
                      <span className="ml-2 text-xs font-normal text-muted-foreground">×{addOn.quantity}</span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">{formatCurrency(addOn.revenue)}</span>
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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaksi terbaru</CardTitle>
          <CardDescription>Rincian subtotal, pajak, dan total tagihan dari data demo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {report.recentTransactions.map((transaction) => (
            <div key={transaction.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="font-semibold">{transaction.id}</p>
                  <p className="text-xs text-muted-foreground">{transactionDateFormatter.format(transaction.date)}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{getTransactionDescription(transaction.items)}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-right text-xs sm:min-w-[21rem]">
                <div>
                  <p className="text-muted-foreground">Subtotal</p>
                  <p className="mt-1 font-medium tabular-nums">{formatCurrency(transaction.subtotal)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pajak</p>
                  <p className="mt-1 font-medium tabular-nums">{formatCurrency(transaction.tax)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total</p>
                  <p className="mt-1 font-bold tabular-nums">{formatCurrency(transaction.total)}</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">Data transaksi simulasi untuk prototype. Omzet belum dikurangi biaya operasional.</p>
    </div>
  )
}
