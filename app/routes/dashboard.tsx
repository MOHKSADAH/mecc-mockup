import { useState } from "react"
import { useLoaderData } from "react-router"
import {
  IconPackage,
  IconAlertTriangle,
  IconTrendingUp,
  IconUpload,
} from "@tabler/icons-react"
import {
  ScatterChart,
  Scatter,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts"
import { AppSidebar } from "~/components/app-sidebar"
import { SiteHeader } from "~/components/site-header"
import { UploadModal } from "~/components/UploadModal"
import {
  SidebarInset,
  SidebarProvider,
} from "~/components/ui/sidebar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"

export async function loader() {
  // Mock data for the dashboard
  const mockData = {
    stats: {
      totalAssets: 487,
      criticalAlerts: 12,
      annualSavings: "$4.2M",
    },
    riskHeatmap: [
      { x: 2, y: 7, risk: "high", name: "Pump-A101" },
      { x: 8, y: 9, risk: "high", name: "Tank-B203" },
      { x: 7, y: 8, risk: "high", name: "Pipe-C305" },
      { x: 9, y: 7, risk: "high", name: "Valve-D407" },
      { x: 3, y: 8, risk: "high", name: "Reactor-E509" },
      { x: 5, y: 5, risk: "medium", name: "Heat-F611" },
      { x: 6, y: 4, risk: "medium", name: "Comp-G713" },
      { x: 4, y: 6, risk: "medium", name: "Turb-H815" },
      { x: 7, y: 5, risk: "medium", name: "Boil-I917" },
      { x: 5, y: 4, risk: "medium", name: "Cool-J019" },
      { x: 6, y: 6, risk: "medium", name: "Mix-K121" },
      { x: 2, y: 3, risk: "low", name: "Filt-L223" },
      { x: 3, y: 2, risk: "low", name: "Separ-M325" },
      { x: 1, y: 4, risk: "low", name: "Gauge-N427" },
      { x: 4, y: 2, risk: "low", name: "Sensor-O529" },
      { x: 2, y: 2, risk: "low", name: "Meter-P631" },
      { x: 3, y: 3, risk: "low", name: "Switch-Q733" },
      { x: 1, y: 3, risk: "low", name: "Panel-R835" },
      { x: 4, y: 3, risk: "low", name: "Control-S937" },
      { x: 2, y: 4, risk: "low", name: "Motor-T039" },
    ],
    recentAlerts: [
      {
        id: 1,
        assetName: "Tank-B203",
        message: "Critical corrosion detected on north wall",
        timestamp: "2 hours ago",
        priority: "critical",
      },
      {
        id: 2,
        assetName: "Pipe-C305",
        message: "Wall thickness below minimum threshold",
        timestamp: "4 hours ago",
        priority: "critical",
      },
      {
        id: 3,
        assetName: "Pump-A101",
        message: "Accelerated corrosion rate observed",
        timestamp: "6 hours ago",
        priority: "high",
      },
      {
        id: 4,
        assetName: "Valve-D407",
        message: "Pitting corrosion in valve seat area",
        timestamp: "8 hours ago",
        priority: "high",
      },
      {
        id: 5,
        assetName: "Reactor-E509",
        message: "Stress corrosion cracking indicators present",
        timestamp: "10 hours ago",
        priority: "critical",
      },
    ],
    corrosionTrends: [
      {
        month: "Jan",
        "Tank-B203": 0.5,
        "Pipe-C305": 0.3,
        "Pump-A101": 0.2,
      },
      {
        month: "Feb",
        "Tank-B203": 0.6,
        "Pipe-C305": 0.35,
        "Pump-A101": 0.25,
      },
      {
        month: "Mar",
        "Tank-B203": 0.7,
        "Pipe-C305": 0.4,
        "Pump-A101": 0.3,
      },
      {
        month: "Apr",
        "Tank-B203": 0.85,
        "Pipe-C305": 0.48,
        "Pump-A101": 0.35,
      },
      {
        month: "May",
        "Tank-B203": 1.0,
        "Pipe-C305": 0.55,
        "Pump-A101": 0.42,
      },
      {
        month: "Jun",
        "Tank-B203": 1.2,
        "Pipe-C305": 0.63,
        "Pump-A101": 0.48,
      },
      {
        month: "Jul",
        "Tank-B203": 1.4,
        "Pipe-C305": 0.72,
        "Pump-A101": 0.55,
      },
      {
        month: "Aug",
        "Tank-B203": 1.65,
        "Pipe-C305": 0.82,
        "Pump-A101": 0.63,
      },
      {
        month: "Sep",
        "Tank-B203": 1.9,
        "Pipe-C305": 0.93,
        "Pump-A101": 0.72,
      },
      {
        month: "Oct",
        "Tank-B203": 2.2,
        "Pipe-C305": 1.05,
        "Pump-A101": 0.82,
      },
      {
        month: "Nov",
        "Tank-B203": 2.5,
        "Pipe-C305": 1.18,
        "Pump-A101": 0.93,
      },
      {
        month: "Dec",
        "Tank-B203": 2.8,
        "Pipe-C305": 1.32,
        "Pump-A101": 1.05,
      },
    ],
  }

  return mockData
}

export default function Dashboard() {
  const data = useLoaderData<typeof loader>()
  const [uploadModalOpen, setUploadModalOpen] = useState(false)

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "high":
        return "#ef4444"
      case "medium":
        return "#eab308"
      case "low":
        return "#22c55e"
      default:
        return "#94a3b8"
    }
  }

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case "critical":
        return "destructive" as const
      case "high":
        return "default" as const
      default:
        return "secondary" as const
    }
  }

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
              {/* Upload Button */}
              <div className="flex justify-end px-4 lg:px-6">
                <Button onClick={() => setUploadModalOpen(true)}>
                  <IconUpload className="mr-2 size-4" />
                  Upload New Report
                </Button>
              </div>

              {/* Top Section - Stats Cards */}
              <div className="grid gap-4 px-4 md:grid-cols-3 lg:px-6">
                <Card>
                  <CardHeader>
                    <CardDescription>Total Assets</CardDescription>
                    <CardTitle className="flex items-center gap-2 text-4xl">
                      {data.stats.totalAssets}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-end">
                      <IconPackage className="size-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-red-200 dark:border-red-900/50">
                  <CardHeader>
                    <CardDescription className="text-red-600 dark:text-red-400">
                      Critical Alerts
                    </CardDescription>
                    <CardTitle className="flex items-center gap-2 text-4xl text-red-600 dark:text-red-400">
                      {data.stats.criticalAlerts}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-end">
                      <IconAlertTriangle className="size-8 text-red-600 dark:text-red-400" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-green-200 dark:border-green-900/50">
                  <CardHeader>
                    <CardDescription className="text-green-600 dark:text-green-400">
                      Annual Savings
                    </CardDescription>
                    <CardTitle className="flex items-center gap-2 text-4xl text-green-600 dark:text-green-400">
                      {data.stats.annualSavings}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-end">
                      <IconTrendingUp className="size-8 text-green-600 dark:text-green-400" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Middle Section - Risk Heatmap */}
              <div className="px-4 lg:px-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Risk Assessment Heatmap</CardTitle>
                    <CardDescription>
                      Asset distribution by probability and consequence of failure
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <ScatterChart
                        margin={{
                          top: 20,
                          right: 20,
                          bottom: 20,
                          left: 20,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          type="number"
                          dataKey="x"
                          name="Consequence of Failure"
                          domain={[0, 10]}
                          label={{
                            value: "Consequence of Failure",
                            position: "insideBottom",
                            offset: -10,
                          }}
                        />
                        <YAxis
                          type="number"
                          dataKey="y"
                          name="Probability of Failure"
                          domain={[0, 10]}
                          label={{
                            value: "Probability of Failure",
                            angle: -90,
                            position: "insideLeft",
                          }}
                        />
                        <Tooltip
                          cursor={{ strokeDasharray: "3 3" }}
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="flex flex-col">
                                      <span className="text-[0.70rem] uppercase text-muted-foreground">
                                        Asset
                                      </span>
                                      <span className="font-bold">
                                        {payload[0].payload.name}
                                      </span>
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-[0.70rem] uppercase text-muted-foreground">
                                        Risk Level
                                      </span>
                                      <span className="font-bold capitalize">
                                        {payload[0].payload.risk}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )
                            }
                            return null
                          }}
                        />
                        <Legend />
                        <Scatter name="Assets" data={data.riskHeatmap} fill="#8884d8">
                          {data.riskHeatmap.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getRiskColor(entry.risk)} />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Bottom Section - Two Columns */}
              <div className="grid gap-4 px-4 md:grid-cols-2 lg:px-6">
                {/* Left - Recent Alerts */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Critical Alerts</CardTitle>
                    <CardDescription>Latest high-priority inspection findings</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {data.recentAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className="flex flex-col gap-2 rounded-lg border p-3"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-semibold">{alert.assetName}</div>
                              <div className="text-sm text-muted-foreground">
                                {alert.message}
                              </div>
                            </div>
                            <Badge variant={getPriorityVariant(alert.priority)}>
                              {alert.priority}
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {alert.timestamp}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Right - Corrosion Trends */}
                <Card>
                  <CardHeader>
                    <CardTitle>Corrosion Rate Trends</CardTitle>
                    <CardDescription>
                      Monthly corrosion progression (mm/year)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <LineChart
                        data={data.corrosionTrends}
                        margin={{
                          top: 5,
                          right: 10,
                          left: 10,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis
                          tick={{ fontSize: 12 }}
                          label={{
                            value: "Rate (mm/year)",
                            angle: -90,
                            position: "insideLeft",
                            style: { fontSize: 12 },
                          }}
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <div className="grid gap-2">
                                    <div className="font-semibold">{label}</div>
                                    {payload.map((entry, index) => (
                                      <div
                                        key={`item-${index}`}
                                        className="flex items-center justify-between gap-4"
                                      >
                                        <span
                                          className="text-sm"
                                          style={{ color: entry.color }}
                                        >
                                          {entry.name}:
                                        </span>
                                        <span className="font-mono text-sm font-bold">
                                          {entry.value} mm/yr
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )
                            }
                            return null
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="Tank-B203"
                          stroke="#ef4444"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="Pipe-C305"
                          stroke="#f97316"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="Pump-A101"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>

      <UploadModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        onUploadComplete={(result) => {
          console.log("Upload complete:", result)
          // In production, this would refresh the dashboard data
        }}
      />
    </SidebarProvider>
  )
}
