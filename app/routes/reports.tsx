import { useState } from "react"
import type { LoaderFunctionArgs } from "react-router"
import { useLoaderData } from "react-router"
import {
  IconCurrencyDollar,
  IconTrendingUp,
  IconShield,
  IconBolt,
  IconCheck,
  IconAlertTriangle,
  IconDownload,
  IconShare,
  IconFileSpreadsheet,
} from "@tabler/icons-react"
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
  Legend,
  ResponsiveContainer,
} from "recharts"

import { AppSidebar } from "~/components/app-sidebar"
import { ReportGeneratorModal } from "~/components/ReportGeneratorModal"
import { SiteHeader } from "~/components/site-header"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import type { ChartConfig } from "~/components/ui/chart"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/chart"
import {
  SidebarInset,
  SidebarProvider,
} from "~/components/ui/sidebar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"

// TypeScript Interfaces
interface ROIMetrics {
  annualSavings: number
  annualSavingsTrend: string
  roiPeriodMonths: number
  roiPeriodTrend: string
  preventedFailures: number
  preventedFailuresCost: number
  inspectionEfficiency: number
  inspectionEfficiencyHours: number
}

interface SavingsBreakdownItem {
  category: string
  amount: number
  percentage: number
  color: string
}

interface CostComparisonRow {
  category: string
  traditional: number
  aiOptimized: number
  savings: number
  savingsPercentage: number
}

interface PerformanceMetric {
  label: string
  current: string
  previous: string
  improvement: string
}

interface IndustryBenchmarkItem {
  label: string
  status: "success" | "warning"
  description: string
}

interface ROIProjectionPoint {
  month: number
  year: string
  cumulativeSavings: number
  investment: number
}

interface ReportsData {
  metrics: ROIMetrics
  savingsBreakdown: SavingsBreakdownItem[]
  costComparison: CostComparisonRow[]
  performanceMetrics: PerformanceMetric[]
  industryBenchmarks: IndustryBenchmarkItem[]
  roiProjection: ROIProjectionPoint[]
  npv: number
}

// Loader function
export async function loader({ request }: LoaderFunctionArgs) {
  // Mock data - in production, fetch from API
  const data: ReportsData = {
    metrics: {
      annualSavings: 4200000,
      annualSavingsTrend: "+18% from last year",
      roiPeriodMonths: 14,
      roiPeriodTrend: "3 months faster than projected",
      preventedFailures: 3,
      preventedFailuresCost: 8100000,
      inspectionEfficiency: 40,
      inspectionEfficiencyHours: 1200,
    },
    savingsBreakdown: [
      {
        category: "Reduced Unnecessary Inspections",
        amount: 1800000,
        percentage: 42.9,
        color: "hsl(var(--chart-1))",
      },
      {
        category: "Prevented Failures",
        amount: 2100000,
        percentage: 50.0,
        color: "hsl(var(--chart-2))",
      },
      {
        category: "Optimized Resource Allocation",
        amount: 300000,
        percentage: 7.1,
        color: "hsl(var(--chart-3))",
      },
    ],
    costComparison: [
      {
        category: "Inspection Frequency",
        traditional: 3200000,
        aiOptimized: 1400000,
        savings: 1800000,
        savingsPercentage: 56,
      },
      {
        category: "Failure Response",
        traditional: 2500000,
        aiOptimized: 400000,
        savings: 2100000,
        savingsPercentage: 84,
      },
      {
        category: "Labor Hours",
        traditional: 800000,
        aiOptimized: 500000,
        savings: 300000,
        savingsPercentage: 38,
      },
    ],
    performanceMetrics: [
      {
        label: "Decision Time",
        current: "30 sec",
        previous: "2 hours",
        improvement: "99.7% faster",
      },
      {
        label: "Accuracy",
        current: "99.2%",
        previous: "94%",
        improvement: "5.2% improvement",
      },
      {
        label: "Risk Detection",
        current: "15% better",
        previous: "baseline",
        improvement: "early warning",
      },
      {
        label: "Compliance",
        current: "100%",
        previous: "96.3%",
        improvement: "3.7% improvement",
      },
    ],
    industryBenchmarks: [
      {
        label: "Unnecessary Inspections",
        status: "success",
        description: "23% fewer unnecessary inspections (industry avg: 0%)",
      },
      {
        label: "Risk Detection",
        status: "success",
        description: "15% better risk detection rate",
      },
      {
        label: "Cost Savings",
        status: "success",
        description: "$1.2M above industry average savings",
      },
      {
        label: "Deferral Rejection",
        status: "warning",
        description:
          "5% higher deferral rejection rate (more conservative = safer)",
      },
    ],
    roiProjection: generateROIProjection(),
    npv: 18400000,
  }

  return data
}

// Helper function to generate ROI projection data
function generateROIProjection(): ROIProjectionPoint[] {
  const data: ROIProjectionPoint[] = []
  const monthlyGrowthRate = 1.015 // 1.5% monthly growth
  let cumulativeSavings = 0
  const initialInvestment = -500000

  for (let month = 0; month <= 60; month++) {
    const year = Math.floor(month / 12)
    const monthlySavings = month === 0 ? 0 : 350000 * Math.pow(monthlyGrowthRate, month - 1)
    cumulativeSavings += monthlySavings

    data.push({
      month,
      year: `Year ${year}`,
      cumulativeSavings: cumulativeSavings + initialInvestment,
      investment: initialInvestment,
    })
  }

  return data
}

// Currency formatter
function formatCurrency(amount: number): string {
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}K`
  }
  return `$${amount.toLocaleString()}`
}

function formatCurrencyFull(amount: number): string {
  return `$${amount.toLocaleString()}`
}

// Chart configurations
const savingsChartConfig = {
  inspections: {
    label: "Reduced Inspections",
    color: "hsl(var(--chart-1))",
  },
  failures: {
    label: "Prevented Failures",
    color: "hsl(var(--chart-2))",
  },
  resource: {
    label: "Resource Allocation",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

const roiChartConfig = {
  cumulativeSavings: {
    label: "Cumulative Savings",
    color: "hsl(var(--chart-2))",
  },
  investment: {
    label: "Initial Investment",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig

export default function ReportsPage() {
  const data = useLoaderData<typeof loader>()
  const [reportModalOpen, setReportModalOpen] = useState(false)

  // Calculate totals for cost comparison
  const totals = data.costComparison.reduce(
    (acc, row) => ({
      traditional: acc.traditional + row.traditional,
      aiOptimized: acc.aiOptimized + row.aiOptimized,
      savings: acc.savings + row.savings,
    }),
    { traditional: 0, aiOptimized: 0, savings: 0 }
  )

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-6 p-4 lg:p-6">
              {/* Page Header */}
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">Business Impact & ROI Analysis</h1>
                <p className="text-muted-foreground">
                  Comprehensive financial analysis of AI-driven inspection optimization
                </p>
              </div>

      {/* Top Section - Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Card 1 - Annual Savings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Annual Savings</CardTitle>
            <IconCurrencyDollar className="text-green-500 size-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(data.metrics.annualSavings)}
            </div>
            <p className="text-muted-foreground text-xs">vs traditional scheduling</p>
            <p className="text-green-600 mt-1 text-xs font-medium">
              {data.metrics.annualSavingsTrend}
            </p>
          </CardContent>
        </Card>

        {/* Card 2 - ROI Period */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ROI Period</CardTitle>
            <IconTrendingUp className="text-blue-500 size-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.metrics.roiPeriodMonths} months</div>
            <p className="text-muted-foreground text-xs">payback period</p>
            <p className="text-blue-600 mt-1 text-xs font-medium">
              {data.metrics.roiPeriodTrend}
            </p>
          </CardContent>
        </Card>

        {/* Card 3 - Prevented Failures */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prevented Failures</CardTitle>
            <IconShield className="text-green-500 size-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.metrics.preventedFailures}</div>
            <p className="text-muted-foreground text-xs">potential failures avoided</p>
            <p className="text-green-600 mt-1 text-xs font-medium">
              {formatCurrency(data.metrics.preventedFailuresCost)} in avoided costs
            </p>
          </CardContent>
        </Card>

        {/* Card 4 - Inspection Efficiency */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inspection Efficiency</CardTitle>
            <IconBolt className="text-yellow-500 size-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.metrics.inspectionEfficiency}%</div>
            <p className="text-muted-foreground text-xs">
              reduction in unnecessary inspections
            </p>
            <p className="text-yellow-600 mt-1 text-xs font-medium">
              saved {data.metrics.inspectionEfficiencyHours.toLocaleString()} man-hours
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Middle Section - Detailed Analysis */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-6">
          {/* Savings Breakdown Card */}
          <Card>
            <CardHeader>
              <CardTitle>Annual Savings Breakdown</CardTitle>
              <CardDescription>
                Distribution of {formatCurrency(data.metrics.annualSavings)} in total savings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={savingsChartConfig} className="h-[300px] w-full">
                <BarChart
                  data={data.savingsBreakdown}
                  layout="vertical"
                  margin={{ left: 20, right: 30, top: 5, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickFormatter={(value) => formatCurrency(value)} />
                  <YAxis type="category" dataKey="category" width={150} fontSize={12} />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => formatCurrencyFull(value as number)}
                      />
                    }
                  />
                  <Bar dataKey="amount" radius={[0, 4, 4, 0]} fill="hsl(var(--chart-1))" />
                </BarChart>
              </ChartContainer>
              <div className="mt-4 flex flex-col gap-2">
                {data.savingsBreakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.category}</span>
                    </div>
                    <span className="font-medium">{item.percentage.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Cost Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle>Cost Comparison: Traditional vs AI-Optimized</CardTitle>
              <CardDescription>
                Annual operational costs and savings analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Traditional</TableHead>
                    <TableHead className="text-right">AI-Optimized</TableHead>
                    <TableHead className="text-right">Savings</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.costComparison.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.category}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(row.traditional)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(row.aiOptimized)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        {formatCurrency(row.savings)} ({row.savingsPercentage}%)
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>TOTAL</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totals.traditional)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totals.aiOptimized)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      {formatCurrency(totals.savings)} (
                      {Math.round((totals.savings / totals.traditional) * 100)}%)
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-6">
          {/* Performance Metrics Card */}
          <Card>
            <CardHeader>
              <CardTitle>Operational Impact</CardTitle>
              <CardDescription>Key performance improvements achieved</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {data.performanceMetrics.map((metric, index) => (
                  <div
                    key={index}
                    className="border-muted flex flex-col gap-1 rounded-lg border p-3"
                  >
                    <div className="text-muted-foreground text-xs font-medium">
                      {metric.label}
                    </div>
                    <div className="text-2xl font-bold">{metric.current}</div>
                    <div className="text-muted-foreground text-xs">was: {metric.previous}</div>
                    <div className="text-green-600 mt-1 text-xs font-medium">
                      {metric.improvement}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Industry Benchmark Card */}
          <Card>
            <CardHeader>
              <CardTitle>Your Performance vs Industry Average</CardTitle>
              <CardDescription>Comparative analysis with industry standards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                {data.industryBenchmarks.map((benchmark, index) => (
                  <div key={index} className="flex items-start gap-3">
                    {benchmark.status === "success" ? (
                      <IconCheck className="text-green-500 mt-0.5 size-5 shrink-0" />
                    ) : (
                      <IconAlertTriangle className="text-yellow-500 mt-0.5 size-5 shrink-0" />
                    )}
                    <div className="flex flex-col gap-1">
                      <div className="text-sm font-medium">{benchmark.label}</div>
                      <div className="text-muted-foreground text-xs">
                        {benchmark.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Section - Full Width ROI Projection */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>5-Year ROI Projection</CardTitle>
              <CardDescription>
                Cumulative savings and break-even analysis over 5 years
              </CardDescription>
            </div>
            <div className="flex flex-col gap-1 text-sm">
              <div className="text-muted-foreground">5-Year NPV:</div>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(data.npv)}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={roiChartConfig} className="h-[400px] w-full">
            <ComposedChart
              data={data.roiProjection}
              margin={{ left: 20, right: 20, top: 20, bottom: 20 }}
            >
              <defs>
                <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="hsl(var(--chart-2))"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor="hsl(var(--chart-2))"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickFormatter={(value) => {
                  if (value === 0) return "Start"
                  if (value === 14) return "Break-even (14mo)"
                  if (value % 12 === 0) return `Year ${value / 12}`
                  return ""
                }}
                interval="preserveStartEnd"
              />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => `Month ${value}`}
                    formatter={(value) => formatCurrencyFull(value as number)}
                  />
                }
              />
              <Legend />
              <ReferenceLine
                y={0}
                stroke="hsl(var(--muted-foreground))"
                strokeDasharray="3 3"
              />
              <ReferenceLine
                x={14}
                stroke="hsl(var(--chart-1))"
                strokeDasharray="5 5"
                label={{
                  value: "Break-even",
                  position: "top",
                  fill: "hsl(var(--chart-1))",
                }}
              />
              <Area
                type="monotone"
                dataKey="cumulativeSavings"
                stroke="hsl(var(--chart-2))"
                fill="url(#colorSavings)"
                strokeWidth={2}
                name="Cumulative Savings"
              />
              <Line
                type="monotone"
                dataKey="investment"
                stroke="hsl(var(--chart-5))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Initial Investment"
              />
            </ComposedChart>
          </ChartContainer>
          <div className="text-muted-foreground mt-4 text-center text-sm">
            Break-even point reached at 14 months • Total 5-year projected savings:{" "}
            {formatCurrency(data.npv)}
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Export & Share</CardTitle>
          <CardDescription>Download or share this report</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="default" onClick={() => setReportModalOpen(true)}>
              <IconDownload className="mr-2 size-4" />
              Export Full Report (PDF)
            </Button>
            <Button variant="outline">
              <IconFileSpreadsheet className="mr-2 size-4" />
              Export to Excel
            </Button>
            <Button variant="outline">
              <IconShare className="mr-2 size-4" />
              Share Report
            </Button>
          </div>
        </CardContent>
      </Card>
            </div>
          </div>
        </div>
      </SidebarInset>

      <ReportGeneratorModal
        open={reportModalOpen}
        onOpenChange={setReportModalOpen}
      />
    </SidebarProvider>
  )
}
