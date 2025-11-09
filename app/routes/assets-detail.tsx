import { useState } from "react"
import { useLoaderData } from "react-router"
import type { LoaderFunctionArgs } from "react-router"
import {
  IconAlertTriangle,
  IconCalendar,
  IconFileExport,
  IconRefresh,
} from "@tabler/icons-react"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts"
import { AppSidebar } from "~/components/app-sidebar"
import { SiteHeader } from "~/components/site-header"
import { SidebarInset, SidebarProvider } from "~/components/ui/sidebar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Label } from "~/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "~/components/ui/tabs"
import { cn } from "~/lib/utils"

// TypeScript Interfaces
interface Asset {
  id: string
  name: string
  type: string
  location: string
  criticality: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  status: "Operational" | "Under Inspection" | "Maintenance" | "Decommissioned"
  material: string
  diameter: string
  wallThickness: number
  designThickness: number
  installationDate: string
  age: number
  operatingPressure: number
  operatingTemperature: number
}

interface Inspection {
  id: string
  date: string
  type: "Visual" | "UT" | "MFL" | "Radiography" | "Eddy Current"
  thickness: number
  corrosionRate: number
  inspector: string
  status: "Pass" | "Fail" | "Requires Attention"
  notes?: string
}

interface RiskAssessment {
  probabilityOfFailure: number
  consequenceOfFailure: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  overallRiskScore: number
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  nextInspectionDue: string
}

interface RecommendedAction {
  id: string
  action: string
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  dueDate?: string
}

interface TrendAlert {
  type: "warning" | "danger" | "info"
  message: string
}

interface AssetData {
  asset: Asset
  inspections: Inspection[]
  riskAssessment: RiskAssessment
  recommendedActions: RecommendedAction[]
  trendAlerts: TrendAlert[]
}

// Loader function
export async function loader({ params }: LoaderFunctionArgs) {
  const assetId = params.id

  if (!assetId) {
    throw new Error("Asset ID is required")
  }

  // Mock detailed asset data
  const mockAsset: Asset = {
    id: assetId,
    name: "Crude Oil Pipeline XYZ-123",
    type: "Pipeline",
    location: "Platform A - Sector 3",
    criticality: "HIGH",
    status: "Operational",
    material: "Carbon Steel A106",
    diameter: "24 inches",
    wallThickness: 8.2,
    designThickness: 12.0,
    installationDate: "2015-03-15",
    age: 9.8,
    operatingPressure: 850,
    operatingTemperature: 180,
  }

  // Mock inspection history (15 records showing degradation trend)
  const mockInspections: Inspection[] = [
    {
      id: "INS-015",
      date: "2024-11-01",
      type: "UT",
      thickness: 8.2,
      corrosionRate: 0.8,
      inspector: "John Martinez",
      status: "Requires Attention",
      notes: "Accelerated corrosion detected",
    },
    {
      id: "INS-014",
      date: "2024-05-15",
      type: "MFL",
      thickness: 8.6,
      corrosionRate: 0.7,
      inspector: "Sarah Chen",
      status: "Requires Attention",
    },
    {
      id: "INS-013",
      date: "2023-11-20",
      type: "UT",
      thickness: 9.0,
      corrosionRate: 0.5,
      inspector: "John Martinez",
      status: "Pass",
    },
    {
      id: "INS-012",
      date: "2023-05-10",
      type: "Visual",
      thickness: 9.3,
      corrosionRate: 0.4,
      inspector: "Mike Johnson",
      status: "Pass",
    },
    {
      id: "INS-011",
      date: "2022-11-05",
      type: "UT",
      thickness: 9.5,
      corrosionRate: 0.3,
      inspector: "Sarah Chen",
      status: "Pass",
    },
    {
      id: "INS-010",
      date: "2022-05-18",
      type: "MFL",
      thickness: 9.7,
      corrosionRate: 0.3,
      inspector: "John Martinez",
      status: "Pass",
    },
    {
      id: "INS-009",
      date: "2021-11-12",
      type: "UT",
      thickness: 9.9,
      corrosionRate: 0.2,
      inspector: "Mike Johnson",
      status: "Pass",
    },
    {
      id: "INS-008",
      date: "2021-05-25",
      type: "Visual",
      thickness: 10.0,
      corrosionRate: 0.2,
      inspector: "Sarah Chen",
      status: "Pass",
    },
    {
      id: "INS-007",
      date: "2020-11-30",
      type: "UT",
      thickness: 10.2,
      corrosionRate: 0.2,
      inspector: "John Martinez",
      status: "Pass",
    },
    {
      id: "INS-006",
      date: "2020-05-15",
      type: "MFL",
      thickness: 10.4,
      corrosionRate: 0.2,
      inspector: "Mike Johnson",
      status: "Pass",
    },
    {
      id: "INS-005",
      date: "2019-11-08",
      type: "UT",
      thickness: 10.6,
      corrosionRate: 0.2,
      inspector: "Sarah Chen",
      status: "Pass",
    },
    {
      id: "INS-004",
      date: "2019-05-20",
      type: "Visual",
      thickness: 10.8,
      corrosionRate: 0.2,
      inspector: "John Martinez",
      status: "Pass",
    },
    {
      id: "INS-003",
      date: "2018-11-15",
      type: "UT",
      thickness: 11.0,
      corrosionRate: 0.2,
      inspector: "Mike Johnson",
      status: "Pass",
    },
    {
      id: "INS-002",
      date: "2018-05-10",
      type: "MFL",
      thickness: 11.2,
      corrosionRate: 0.2,
      inspector: "Sarah Chen",
      status: "Pass",
    },
    {
      id: "INS-001",
      date: "2017-11-05",
      type: "UT",
      thickness: 11.4,
      corrosionRate: 0.2,
      inspector: "John Martinez",
      status: "Pass",
    },
  ]

  const mockRiskAssessment: RiskAssessment = {
    probabilityOfFailure: 23,
    consequenceOfFailure: "HIGH",
    overallRiskScore: 7.2,
    riskLevel: "HIGH",
    nextInspectionDue: "2026-01-15",
  }

  const mockRecommendedActions: RecommendedAction[] = [
    {
      id: "ACT-001",
      action: "Schedule inspection within 8 months",
      priority: "HIGH",
      dueDate: "2025-07-01",
    },
    {
      id: "ACT-002",
      action: "Monitor corrosion rate quarterly",
      priority: "MEDIUM",
    },
    {
      id: "ACT-003",
      action: "Consider repair within 18 months",
      priority: "MEDIUM",
      dueDate: "2026-05-01",
    },
    {
      id: "ACT-004",
      action: "Evaluate cathodic protection effectiveness",
      priority: "LOW",
    },
  ]

  const mockTrendAlerts: TrendAlert[] = [
    {
      type: "danger",
      message:
        "⚠️ Corrosion rate is accelerating. Was 0.2mm/yr, now 0.8mm/yr",
    },
    {
      type: "warning",
      message:
        "Wall thickness approaching minimum acceptable level (8.0mm)",
    },
  ]

  const assetData: AssetData = {
    asset: mockAsset,
    inspections: mockInspections,
    riskAssessment: mockRiskAssessment,
    recommendedActions: mockRecommendedActions,
    trendAlerts: mockTrendAlerts,
  }

  return assetData
}

export default function AssetDetails() {
  const { asset, inspections, riskAssessment, recommendedActions, trendAlerts } =
    useLoaderData<typeof loader>()

  // What-If Simulator state
  const [inspectionInterval, setInspectionInterval] = useState(12)
  const [corrosionMultiplier, setCorrosionMultiplier] = useState(1.0)
  const [pressureAdjustment, setPressureAdjustment] = useState(0)

  // Calculate simulated risk
  const simulatedRisk = calculateSimulatedRisk(
    riskAssessment.overallRiskScore,
    inspectionInterval,
    corrosionMultiplier,
    pressureAdjustment
  )

  const resetSimulator = () => {
    setInspectionInterval(12)
    setCorrosionMultiplier(1.0)
    setPressureAdjustment(0)
  }

  const getCriticalityColor = (
    level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  ) => {
    switch (level) {
      case "CRITICAL":
        return "destructive"
      case "HIGH":
        return "destructive"
      case "MEDIUM":
        return "default"
      case "LOW":
        return "secondary"
    }
  }

  const getStatusColor = (status: Asset["status"]) => {
    switch (status) {
      case "Operational":
        return "default"
      case "Under Inspection":
        return "default"
      case "Maintenance":
        return "secondary"
      case "Decommissioned":
        return "secondary"
    }
  }

  const getInspectionStatusColor = (status: Inspection["status"]) => {
    switch (status) {
      case "Pass":
        return "default"
      case "Fail":
        return "destructive"
      case "Requires Attention":
        return "default"
    }
  }

  // Prepare chart data
  const thicknessChartData = inspections
    .slice()
    .reverse()
    .map((insp) => ({
      date: new Date(insp.date).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      }),
      thickness: insp.thickness,
      minThickness: 8.0,
    }))

  const corrosionRateChartData = inspections
    .slice()
    .reverse()
    .map((insp) => ({
      date: new Date(insp.date).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      }),
      rate: insp.corrosionRate,
    }))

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
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                {/* Top Section - Asset Header */}
                <Card className="mb-6">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="mb-4 text-3xl">
                          {asset.name}
                        </CardTitle>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">{asset.type}</Badge>
                          <Badge variant="outline">{asset.location}</Badge>
                          <Badge variant={getCriticalityColor(asset.criticality)}>
                            {asset.criticality} CRITICALITY
                          </Badge>
                          <Badge variant={getStatusColor(asset.status)}>
                            {asset.status}
                          </Badge>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <IconFileExport className="mr-2 size-4" />
                        Export PDF
                      </Button>
                    </div>
                  </CardHeader>
                </Card>

                {/* Tabs Section */}
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="history">
                      Inspection History
                    </TabsTrigger>
                    <TabsTrigger value="trends">Trends & Analytics</TabsTrigger>
                    <TabsTrigger value="simulator">What-If Simulator</TabsTrigger>
                  </TabsList>

                  {/* TAB 1: Overview */}
                  <TabsContent value="overview" className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      {/* Left - Risk Assessment */}
                      <Card>
                        <CardHeader>
                          <CardTitle>Risk Assessment</CardTitle>
                          <CardDescription>
                            Current risk evaluation and metrics
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="font-medium">
                                Probability of Failure (PoF)
                              </span>
                              <span className="font-bold">
                                {riskAssessment.probabilityOfFailure}%
                              </span>
                            </div>
                            <div className="bg-secondary h-2 w-full overflow-hidden rounded-full">
                              <div
                                className="h-full bg-red-500 transition-all"
                                style={{
                                  width: `${riskAssessment.probabilityOfFailure}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              Consequence of Failure (CoF)
                            </span>
                            <Badge
                              variant={getCriticalityColor(
                                riskAssessment.consequenceOfFailure
                              )}
                            >
                              {riskAssessment.consequenceOfFailure}
                            </Badge>
                          </div>

                          <div className="rounded-lg border bg-muted/50 p-4 text-center">
                            <div className="text-muted-foreground mb-2 text-sm">
                              Overall Risk Score
                            </div>
                            <div
                              className={cn(
                                "text-5xl font-bold",
                                riskAssessment.overallRiskScore >= 7
                                  ? "text-red-600 dark:text-red-400"
                                  : riskAssessment.overallRiskScore >= 5
                                    ? "text-yellow-600 dark:text-yellow-400"
                                    : "text-green-600 dark:text-green-400"
                              )}
                            >
                              {riskAssessment.overallRiskScore.toFixed(1)}
                              <span className="text-muted-foreground text-2xl">
                                /10
                              </span>
                            </div>
                            <Badge
                              variant={getCriticalityColor(
                                riskAssessment.riskLevel
                              )}
                              className="mt-3"
                            >
                              {riskAssessment.riskLevel} RISK
                            </Badge>
                          </div>

                          <div className="flex items-center gap-2 rounded-md border bg-blue-50 p-3 dark:bg-blue-950/30">
                            <IconCalendar className="size-5 text-blue-600 dark:text-blue-400" />
                            <div>
                              <div className="text-xs text-blue-600 dark:text-blue-400">
                                Next Inspection Due
                              </div>
                              <div className="font-semibold">
                                {new Date(
                                  riskAssessment.nextInspectionDue
                                ).toLocaleDateString("en-US", {
                                  month: "long",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Right - Asset Specifications */}
                      <Card>
                        <CardHeader>
                          <CardTitle>Asset Specifications</CardTitle>
                          <CardDescription>
                            Technical details and operating parameters
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex justify-between border-b pb-2">
                              <span className="text-muted-foreground text-sm">
                                Material
                              </span>
                              <span className="font-medium">
                                {asset.material}
                              </span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                              <span className="text-muted-foreground text-sm">
                                Diameter
                              </span>
                              <span className="font-medium">
                                {asset.diameter}
                              </span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                              <span className="text-muted-foreground text-sm">
                                Wall Thickness
                              </span>
                              <span className="font-medium">
                                {asset.wallThickness}mm
                                <span className="text-muted-foreground ml-1 text-xs">
                                  (Design: {asset.designThickness}mm)
                                </span>
                              </span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                              <span className="text-muted-foreground text-sm">
                                Installation Date
                              </span>
                              <span className="font-medium">
                                {new Date(
                                  asset.installationDate
                                ).toLocaleDateString("en-US", {
                                  month: "long",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                              <span className="text-muted-foreground text-sm">
                                Age
                              </span>
                              <span className="font-medium">
                                {asset.age} years
                              </span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                              <span className="text-muted-foreground text-sm">
                                Operating Pressure
                              </span>
                              <span className="font-medium">
                                {asset.operatingPressure} PSI
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground text-sm">
                                Operating Temperature
                              </span>
                              <span className="font-medium">
                                {asset.operatingTemperature}°F
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Bottom - Recommended Actions */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Recommended Actions</CardTitle>
                        <CardDescription>
                          Prioritized actions based on current risk assessment
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {recommendedActions.map((action) => (
                            <div
                              key={action.id}
                              className="flex items-center justify-between rounded-lg border p-3"
                            >
                              <div className="flex items-center gap-3">
                                <Badge
                                  variant={getCriticalityColor(action.priority)}
                                >
                                  {action.priority}
                                </Badge>
                                <span className="font-medium">
                                  {action.action}
                                </span>
                              </div>
                              {action.dueDate && (
                                <span className="text-muted-foreground text-sm">
                                  Due:{" "}
                                  {new Date(action.dueDate).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* TAB 2: Inspection History */}
                  <TabsContent value="history" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Inspection History</CardTitle>
                        <CardDescription>
                          Complete record of all inspections performed on this
                          asset
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead className="text-right">
                                  Thickness (mm)
                                </TableHead>
                                <TableHead className="text-right">
                                  Corrosion Rate (mm/yr)
                                </TableHead>
                                <TableHead>Inspector</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {inspections.map((inspection) => (
                                <TableRow
                                  key={inspection.id}
                                  className="cursor-pointer hover:bg-muted/50"
                                >
                                  <TableCell className="font-medium">
                                    {new Date(
                                      inspection.date
                                    ).toLocaleDateString()}
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline">
                                      {inspection.type}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right font-mono">
                                    {inspection.thickness.toFixed(1)}
                                  </TableCell>
                                  <TableCell className="text-right font-mono">
                                    {inspection.corrosionRate.toFixed(1)}
                                  </TableCell>
                                  <TableCell>{inspection.inspector}</TableCell>
                                  <TableCell>
                                    <Badge
                                      variant={getInspectionStatusColor(
                                        inspection.status
                                      )}
                                    >
                                      {inspection.status}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* TAB 3: Trends & Analytics */}
                  <TabsContent value="trends" className="space-y-6">
                    {/* Wall Thickness Over Time */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Wall Thickness Over Time</CardTitle>
                        <CardDescription>
                          Historical thickness measurements showing degradation
                          trend
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <LineChart data={thicknessChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="date"
                              tick={{ fontSize: 12 }}
                              angle={-45}
                              textAnchor="end"
                              height={80}
                            />
                            <YAxis
                              domain={[7, 12]}
                              tick={{ fontSize: 12 }}
                              label={{
                                value: "Thickness (mm)",
                                angle: -90,
                                position: "insideLeft",
                              }}
                            />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="rounded-lg border bg-background p-2 shadow-sm">
                                      <div className="text-sm font-semibold">
                                        {payload[0].payload.date}
                                      </div>
                                      <div className="text-sm">
                                        Thickness: {payload[0].value}mm
                                      </div>
                                    </div>
                                  )
                                }
                                return null
                              }}
                            />
                            <Legend />
                            <ReferenceLine
                              y={8.0}
                              stroke="#ef4444"
                              strokeDasharray="3 3"
                              label={{
                                value: "Min Acceptable",
                                position: "right",
                                fill: "#ef4444",
                                fontSize: 12,
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="thickness"
                              stroke="#3b82f6"
                              strokeWidth={2}
                              dot={{ r: 4 }}
                              activeDot={{ r: 6 }}
                              name="Wall Thickness"
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {/* Corrosion Rate Progression */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Corrosion Rate Progression</CardTitle>
                        <CardDescription>
                          Corrosion rate trends indicating acceleration or
                          stability
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <AreaChart data={corrosionRateChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="date"
                              tick={{ fontSize: 12 }}
                              angle={-45}
                              textAnchor="end"
                              height={80}
                            />
                            <YAxis
                              tick={{ fontSize: 12 }}
                              label={{
                                value: "Corrosion Rate (mm/yr)",
                                angle: -90,
                                position: "insideLeft",
                              }}
                            />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="rounded-lg border bg-background p-2 shadow-sm">
                                      <div className="text-sm font-semibold">
                                        {payload[0].payload.date}
                                      </div>
                                      <div className="text-sm">
                                        Rate: {payload[0].value} mm/yr
                                      </div>
                                    </div>
                                  )
                                }
                                return null
                              }}
                            />
                            <Legend />
                            <Area
                              type="monotone"
                              dataKey="rate"
                              stroke="#f97316"
                              fill="#f97316"
                              fillOpacity={0.3}
                              strokeWidth={2}
                              name="Corrosion Rate"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {/* Trend Alerts */}
                    {trendAlerts.map((alert, index) => (
                      <div
                        key={index}
                        className={cn(
                          "flex items-start gap-3 rounded-lg border p-4",
                          alert.type === "danger" &&
                            "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30",
                          alert.type === "warning" &&
                            "border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/30",
                          alert.type === "info" &&
                            "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30"
                        )}
                      >
                        <IconAlertTriangle
                          className={cn(
                            "size-5 shrink-0",
                            alert.type === "danger" &&
                              "text-red-600 dark:text-red-400",
                            alert.type === "warning" &&
                              "text-yellow-600 dark:text-yellow-400",
                            alert.type === "info" &&
                              "text-blue-600 dark:text-blue-400"
                          )}
                        />
                        <p
                          className={cn(
                            "text-sm font-medium",
                            alert.type === "danger" &&
                              "text-red-900 dark:text-red-200",
                            alert.type === "warning" &&
                              "text-yellow-900 dark:text-yellow-200",
                            alert.type === "info" &&
                              "text-blue-900 dark:text-blue-200"
                          )}
                        >
                          {alert.message}
                        </p>
                      </div>
                    ))}
                  </TabsContent>

                  {/* TAB 4: What-If Simulator */}
                  <TabsContent value="simulator" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>What-If Scenario Simulator</CardTitle>
                        <CardDescription>
                          Adjust parameters to see how they affect risk assessment
                          and inspection scheduling
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Inspection Interval Slider */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label>Inspection Interval</Label>
                            <span className="text-sm font-medium">
                              {inspectionInterval} months
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="24"
                            step="1"
                            value={inspectionInterval}
                            onChange={(e) =>
                              setInspectionInterval(Number(e.target.value))
                            }
                            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 dark:bg-gray-700 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600"
                          />
                          <p className="text-muted-foreground text-xs">
                            Adjust the time between inspections
                          </p>
                        </div>

                        {/* Corrosion Rate Multiplier Slider */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label>Corrosion Rate Multiplier</Label>
                            <span className="text-sm font-medium">
                              {corrosionMultiplier.toFixed(1)}x
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0.5"
                            max="2.0"
                            step="0.1"
                            value={corrosionMultiplier}
                            onChange={(e) =>
                              setCorrosionMultiplier(Number(e.target.value))
                            }
                            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 dark:bg-gray-700 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600"
                          />
                          <p className="text-muted-foreground text-xs">
                            Simulate changes in corrosion environment
                          </p>
                        </div>

                        {/* Operating Pressure Adjustment Slider */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label>Operating Pressure Adjustment</Label>
                            <span className="text-sm font-medium">
                              {pressureAdjustment >= 0 ? "+" : ""}
                              {pressureAdjustment}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="-20"
                            max="20"
                            step="1"
                            value={pressureAdjustment}
                            onChange={(e) =>
                              setPressureAdjustment(Number(e.target.value))
                            }
                            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 dark:bg-gray-700 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600"
                          />
                          <p className="text-muted-foreground text-xs">
                            Simulate pressure variations
                          </p>
                        </div>

                        <Button
                          variant="outline"
                          onClick={resetSimulator}
                          className="w-full"
                        >
                          <IconRefresh className="mr-2 size-4" />
                          Reset to Current Values
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Simulated Results */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Simulated Risk Assessment</CardTitle>
                        <CardDescription>
                          Predicted outcomes based on adjusted parameters
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div className="rounded-lg border bg-muted/50 p-4 text-center">
                            <div className="text-muted-foreground mb-2 text-sm">
                              Updated Risk Score
                            </div>
                            <div
                              className={cn(
                                "text-5xl font-bold",
                                simulatedRisk.score >= 7
                                  ? "text-red-600 dark:text-red-400"
                                  : simulatedRisk.score >= 5
                                    ? "text-yellow-600 dark:text-yellow-400"
                                    : "text-green-600 dark:text-green-400"
                              )}
                            >
                              {simulatedRisk.score.toFixed(1)}
                              <span className="text-muted-foreground text-2xl">
                                /10
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-center gap-2">
                              <span className="text-muted-foreground text-sm">
                                Change:
                              </span>
                              <span
                                className={cn(
                                  "font-semibold",
                                  simulatedRisk.change >= 0
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-green-600 dark:text-green-400"
                                )}
                              >
                                {simulatedRisk.change >= 0 ? "+" : ""}
                                {simulatedRisk.change.toFixed(1)}
                              </span>
                            </div>
                          </div>

                          <div>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="font-medium">
                                Updated Failure Probability
                              </span>
                              <span className="font-bold">
                                {simulatedRisk.probability}%
                              </span>
                            </div>
                            <div className="bg-secondary h-2 w-full overflow-hidden rounded-full">
                              <div
                                className={cn(
                                  "h-full transition-all",
                                  simulatedRisk.probability >= 30
                                    ? "bg-red-500"
                                    : simulatedRisk.probability >= 20
                                      ? "bg-yellow-500"
                                      : "bg-green-500"
                                )}
                                style={{
                                  width: `${simulatedRisk.probability}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-2 rounded-md border bg-blue-50 p-3 dark:bg-blue-950/30">
                            <IconCalendar className="size-5 text-blue-600 dark:text-blue-400" />
                            <div>
                              <div className="text-xs text-blue-600 dark:text-blue-400">
                                Recommended Next Inspection
                              </div>
                              <div className="font-semibold">
                                {simulatedRisk.nextInspectionDate}
                              </div>
                            </div>
                          </div>

                          {simulatedRisk.warning && (
                            <div className="flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-950/30">
                              <IconAlertTriangle className="size-5 shrink-0 text-yellow-600 dark:text-yellow-400" />
                              <p className="text-sm font-medium text-yellow-900 dark:text-yellow-200">
                                {simulatedRisk.warning}
                              </p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

// Helper function to calculate simulated risk
function calculateSimulatedRisk(
  baseScore: number,
  interval: number,
  corrosionMult: number,
  pressureAdj: number
) {
  // Risk increases with longer intervals
  const intervalFactor = interval > 12 ? (interval - 12) * 0.15 : 0

  // Risk increases with higher corrosion
  const corrosionFactor = (corrosionMult - 1.0) * 2

  // Risk increases/decreases with pressure changes
  const pressureFactor = pressureAdj * 0.05

  const newScore = Math.max(
    1,
    Math.min(10, baseScore + intervalFactor + corrosionFactor + pressureFactor)
  )
  const change = newScore - baseScore

  // Calculate updated probability
  const baseProbability = 23
  const newProbability = Math.max(
    5,
    Math.min(
      95,
      baseProbability +
        intervalFactor * 3 +
        corrosionFactor * 5 +
        pressureFactor * 2
    )
  )

  // Calculate next inspection date
  const today = new Date()
  const nextDate = new Date(today)
  nextDate.setMonth(today.getMonth() + Math.min(24, Math.max(3, interval)))

  let warning = null
  if (newScore > 8) {
    warning =
      "⚠️ Simulated risk score exceeds critical threshold. Consider shorter inspection intervals or mitigation measures."
  } else if (interval > 18) {
    warning =
      "⚠️ Extended inspection interval may not comply with regulatory requirements."
  }

  return {
    score: newScore,
    change,
    probability: Math.round(newProbability),
    nextInspectionDate: nextDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    warning,
  }
}
