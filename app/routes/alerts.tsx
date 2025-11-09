import { Link, useLoaderData, useSearchParams } from "react-router"
import { useState } from "react"
import type { LoaderFunctionArgs } from "react-router"
import {
  IconAlertTriangle,
  IconInfoCircle,
  IconClock,
  IconSearch,
  IconCheck,
  IconX,
} from "@tabler/icons-react"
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
import { Input } from "~/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { cn } from "~/lib/utils"

// TypeScript Interfaces
type AlertPriority = "critical" | "warning" | "info"

type AlertType =
  | "Corrosion Acceleration"
  | "Overdue Inspection"
  | "High Risk"
  | "Inspection Due"
  | "Corrosion Increase"
  | "Deferral Expiring"
  | "Operating Pressure"
  | "Inspection Completed"
  | "Risk Improved"
  | "New Data"
  | "Thickness Below Threshold"
  | "Equipment Failure Risk"

interface Alert {
  id: string
  priority: AlertPriority
  timestamp: string
  assetId: string
  assetName: string
  message: string
  type: AlertType
  isRead: boolean
}

// Helper function to get relative time
function getRelativeTime(timestamp: string): string {
  const now = new Date()
  const past = new Date(timestamp)
  const diffMs = now.getTime() - past.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? "minute" : "minutes"} ago`
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`
  if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`
  return past.toLocaleDateString()
}

// Loader function
export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url)
  const priorityFilter = url.searchParams.get("priority") || "all"
  const searchQuery = url.searchParams.get("search") || ""
  const sortBy = url.searchParams.get("sort") || "newest"
  const dateRange = url.searchParams.get("date") || "all"

  const mockAlerts: Alert[] = [
    // CRITICAL Alerts
    {
      id: "alert-001",
      priority: "critical",
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), // 2 hours ago
      assetId: "asset-123",
      assetName: "Crude Oil Pipeline XYZ-123",
      message: "Inspection overdue by 45 days. Immediate action required.",
      type: "Overdue Inspection",
      isRead: false,
    },
    {
      id: "alert-002",
      priority: "critical",
      timestamp: new Date(Date.now() - 5 * 3600000).toISOString(), // 5 hours ago
      assetId: "PUMP-A101",
      assetName: "Pump A101",
      message:
        "Corrosion rate accelerating: was 0.2mm/yr, now 0.8mm/yr. Risk of failure increasing.",
      type: "Corrosion Acceleration",
      isRead: false,
    },
    {
      id: "alert-003",
      priority: "critical",
      timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), // 8 hours ago
      assetId: "TANK-B203",
      assetName: "Tank B203",
      message:
        "Wall thickness below minimum threshold (Current: 4.2mm, Minimum: 5.0mm).",
      type: "Thickness Below Threshold",
      isRead: true,
    },
    {
      id: "alert-004",
      priority: "critical",
      timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), // 1 day ago
      assetId: "PIPE-C305",
      assetName: "Pipe C305",
      message: "High risk score detected (9.2/10). Priority inspection recommended.",
      type: "High Risk",
      isRead: false,
    },
    {
      id: "alert-005",
      priority: "critical",
      timestamp: new Date(Date.now() - 2 * 86400000).toISOString(), // 2 days ago
      assetId: "REACTOR-E509",
      assetName: "Reactor E509",
      message:
        "Critical equipment failure risk identified. Operating conditions exceed safe limits.",
      type: "Equipment Failure Risk",
      isRead: true,
    },

    // WARNING Alerts
    {
      id: "alert-006",
      priority: "warning",
      timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), // 3 hours ago
      assetId: "VALVE-D407",
      assetName: "Valve D407",
      message: "Approaching inspection threshold (due in 30 days).",
      type: "Inspection Due",
      isRead: false,
    },
    {
      id: "alert-007",
      priority: "warning",
      timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), // 6 hours ago
      assetId: "HEAT-F611",
      assetName: "Heat Exchanger F611",
      message:
        "Moderate corrosion rate increase detected (0.3mm/yr → 0.5mm/yr).",
      type: "Corrosion Increase",
      isRead: false,
    },
    {
      id: "alert-008",
      priority: "warning",
      timestamp: new Date(Date.now() - 12 * 3600000).toISOString(), // 12 hours ago
      assetId: "COMP-G713",
      assetName: "Compressor G713",
      message: "Deferral request expiring in 15 days. Review required.",
      type: "Deferral Expiring",
      isRead: true,
    },
    {
      id: "alert-009",
      priority: "warning",
      timestamp: new Date(Date.now() - 18 * 3600000).toISOString(), // 18 hours ago
      assetId: "TURB-H815",
      assetName: "Turbine H815",
      message:
        "Operating pressure above recommended (Current: 850 PSI, Recommended: 800 PSI).",
      type: "Operating Pressure",
      isRead: false,
    },
    {
      id: "alert-010",
      priority: "warning",
      timestamp: new Date(Date.now() - 3 * 86400000).toISOString(), // 3 days ago
      assetId: "BOIL-I917",
      assetName: "Boiler I917",
      message: "Inspection due in 45 days. Schedule maintenance soon.",
      type: "Inspection Due",
      isRead: true,
    },
    {
      id: "alert-011",
      priority: "warning",
      timestamp: new Date(Date.now() - 4 * 86400000).toISOString(), // 4 days ago
      assetId: "MIX-K121",
      assetName: "Mixer K121",
      message: "Corrosion rate trending upward. Monitor closely.",
      type: "Corrosion Increase",
      isRead: false,
    },
    {
      id: "alert-012",
      priority: "warning",
      timestamp: new Date(Date.now() - 5 * 86400000).toISOString(), // 5 days ago
      assetId: "SEPAR-M325",
      assetName: "Separator M325",
      message: "Risk score increased from 4.1 to 5.8. Review recommended.",
      type: "High Risk",
      isRead: true,
    },

    // INFO Alerts
    {
      id: "alert-013",
      priority: "info",
      timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), // 1 hour ago
      assetId: "COOL-J019",
      assetName: "Cooling Tower J019",
      message: "Inspection completed successfully. No issues detected.",
      type: "Inspection Completed",
      isRead: false,
    },
    {
      id: "alert-014",
      priority: "info",
      timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), // 4 hours ago
      assetId: "FILT-L223",
      assetName: "Filter L223",
      message: "Risk score improved (7.2 → 5.8) following maintenance.",
      type: "Risk Improved",
      isRead: false,
    },
    {
      id: "alert-015",
      priority: "info",
      timestamp: new Date(Date.now() - 10 * 3600000).toISOString(), // 10 hours ago
      assetId: "GAUGE-N427",
      assetName: "Pressure Gauge N427",
      message: "New inspection data available for review.",
      type: "New Data",
      isRead: true,
    },
    {
      id: "alert-016",
      priority: "info",
      timestamp: new Date(Date.now() - 2 * 86400000).toISOString(), // 2 days ago
      assetId: "SENSOR-O529",
      assetName: "Temperature Sensor O529",
      message: "Inspection completed. All parameters within normal range.",
      type: "Inspection Completed",
      isRead: true,
    },
    {
      id: "alert-017",
      priority: "info",
      timestamp: new Date(Date.now() - 6 * 86400000).toISOString(), // 6 days ago
      assetId: "METER-P631",
      assetName: "Flow Meter P631",
      message: "New data uploaded from recent inspection cycle.",
      type: "New Data",
      isRead: true,
    },
    {
      id: "alert-018",
      priority: "info",
      timestamp: new Date(Date.now() - 7 * 86400000).toISOString(), // 7 days ago
      assetId: "SWITCH-Q733",
      assetName: "Pressure Switch Q733",
      message: "Risk assessment updated. Status: Low risk maintained.",
      type: "Risk Improved",
      isRead: false,
    },
    {
      id: "alert-019",
      priority: "info",
      timestamp: new Date(Date.now() - 10 * 86400000).toISOString(), // 10 days ago
      assetId: "PANEL-R835",
      assetName: "Control Panel R835",
      message: "Scheduled maintenance completed successfully.",
      type: "Inspection Completed",
      isRead: true,
    },
    {
      id: "alert-020",
      priority: "info",
      timestamp: new Date(Date.now() - 14 * 86400000).toISOString(), // 14 days ago
      assetId: "CONTROL-S937",
      assetName: "Controller S937",
      message: "New sensor data integrated into risk model.",
      type: "New Data",
      isRead: true,
    },
  ]

  // Filter by priority
  let filteredAlerts = mockAlerts
  if (priorityFilter !== "all") {
    filteredAlerts = filteredAlerts.filter(
      (alert) => alert.priority === priorityFilter
    )
  }

  // Filter by search query
  if (searchQuery) {
    filteredAlerts = filteredAlerts.filter(
      (alert) =>
        alert.assetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.assetId.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }

  // Filter by date range
  const now = Date.now()
  if (dateRange !== "all") {
    filteredAlerts = filteredAlerts.filter((alert) => {
      const alertTime = new Date(alert.timestamp).getTime()
      const diff = now - alertTime

      switch (dateRange) {
        case "today":
          return diff < 86400000 // 24 hours
        case "week":
          return diff < 7 * 86400000 // 7 days
        case "month":
          return diff < 30 * 86400000 // 30 days
        default:
          return true
      }
    })
  }

  // Sort alerts
  filteredAlerts.sort((a, b) => {
    if (sortBy === "priority") {
      const priorityOrder = { critical: 0, warning: 1, info: 2 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    } else if (sortBy === "oldest") {
      return (
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
    } else {
      // newest (default)
      return (
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
    }
  })

  // Calculate counts
  const counts = {
    all: mockAlerts.length,
    critical: mockAlerts.filter((a) => a.priority === "critical").length,
    warning: mockAlerts.filter((a) => a.priority === "warning").length,
    info: mockAlerts.filter((a) => a.priority === "info").length,
  }

  return { alerts: filteredAlerts, counts, allAlerts: mockAlerts }
}

export default function Alerts() {
  const { alerts, counts } = useLoaderData<typeof loader>()
  const [searchParams, setSearchParams] = useSearchParams()
  const [localSearch, setLocalSearch] = useState(
    searchParams.get("search") || ""
  )

  const currentPriority = searchParams.get("priority") || "all"
  const currentSort = searchParams.get("sort") || "newest"
  const currentDate = searchParams.get("date") || "all"

  const getPriorityColor = (priority: AlertPriority) => {
    switch (priority) {
      case "critical":
        return "border-l-red-500 dark:border-l-red-400"
      case "warning":
        return "border-l-yellow-500 dark:border-l-yellow-400"
      case "info":
        return "border-l-blue-500 dark:border-l-blue-400"
    }
  }

  const getPriorityBadgeVariant = (priority: AlertPriority) => {
    switch (priority) {
      case "critical":
        return "destructive"
      case "warning":
        return "default"
      case "info":
        return "secondary"
    }
  }

  const getPriorityIcon = (priority: AlertPriority) => {
    switch (priority) {
      case "critical":
        return <IconAlertTriangle className="size-4" />
      case "warning":
        return <IconAlertTriangle className="size-4" />
      case "info":
        return <IconInfoCircle className="size-4" />
    }
  }

  const handlePriorityChange = (value: string) => {
    const newParams = new URLSearchParams(searchParams)
    if (value === "all") {
      newParams.delete("priority")
    } else {
      newParams.set("priority", value)
    }
    setSearchParams(newParams)
  }

  const handleSearchChange = (value: string) => {
    setLocalSearch(value)
    const newParams = new URLSearchParams(searchParams)
    if (value) {
      newParams.set("search", value)
    } else {
      newParams.delete("search")
    }
    setSearchParams(newParams)
  }

  const handleSortChange = (value: string) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.set("sort", value)
    setSearchParams(newParams)
  }

  const handleDateChange = (value: string) => {
    const newParams = new URLSearchParams(searchParams)
    if (value === "all") {
      newParams.delete("date")
    } else {
      newParams.set("date", value)
    }
    setSearchParams(newParams)
  }

  const handleDismissAllInfo = () => {
    // This would typically call an action to dismiss all info alerts
    console.log("Dismissing all info alerts")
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
              <div className="px-4 lg:px-6">
                {/* Header */}
                <div className="mb-6">
                  <h1 className="text-3xl font-bold">Alerts</h1>
                  <p className="text-muted-foreground mt-2">
                    Proactive alerts generated by the AI system
                  </p>
                </div>

                {/* Filter Bar */}
                <div className="mb-6 space-y-4">
                  {/* Priority Tabs */}
                  <Tabs value={currentPriority} onValueChange={handlePriorityChange}>
                    <TabsList>
                      <TabsTrigger value="all" className="gap-2">
                        All
                        <Badge variant="secondary" className="ml-1">
                          {counts.all}
                        </Badge>
                      </TabsTrigger>
                      <TabsTrigger value="critical" className="gap-2">
                        Critical
                        <Badge variant="destructive" className="ml-1">
                          {counts.critical}
                        </Badge>
                      </TabsTrigger>
                      <TabsTrigger value="warning" className="gap-2">
                        Warning
                        <Badge variant="default" className="ml-1">
                          {counts.warning}
                        </Badge>
                      </TabsTrigger>
                      <TabsTrigger value="info" className="gap-2">
                        Info
                        <Badge variant="secondary" className="ml-1">
                          {counts.info}
                        </Badge>
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>

                  {/* Search and Filters Row */}
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    {/* Search */}
                    <div className="relative flex-1 md:max-w-md">
                      <IconSearch className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                      <Input
                        type="text"
                        placeholder="Search by asset name or message..."
                        value={localSearch}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="pl-10"
                      />
                    </div>

                    {/* Sort and Date Filters */}
                    <div className="flex gap-2">
                      <Select value={currentSort} onValueChange={handleSortChange}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="newest">Newest First</SelectItem>
                          <SelectItem value="oldest">Oldest First</SelectItem>
                          <SelectItem value="priority">Highest Priority</SelectItem>
                        </SelectContent>
                      </Select>

                      <Select value={currentDate} onValueChange={handleDateChange}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Date range" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Time</SelectItem>
                          <SelectItem value="today">Today</SelectItem>
                          <SelectItem value="week">This Week</SelectItem>
                          <SelectItem value="month">This Month</SelectItem>
                        </SelectContent>
                      </Select>

                      {currentPriority === "info" && (
                        <Button
                          variant="outline"
                          onClick={handleDismissAllInfo}
                          className="whitespace-nowrap"
                        >
                          Dismiss All Info
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Results Count */}
                  <p className="text-muted-foreground text-sm">
                    Showing {alerts.length} alert{alerts.length !== 1 ? "s" : ""}
                  </p>
                </div>

                {/* Alerts List */}
                <div className="space-y-4">
                  {alerts.length === 0 ? (
                    <Card>
                      <CardContent className="flex min-h-[300px] items-center justify-center">
                        <div className="text-center">
                          <IconSearch className="text-muted-foreground mx-auto mb-4 size-12" />
                          <p className="text-muted-foreground text-lg">
                            No alerts found matching your filters
                          </p>
                          <p className="text-muted-foreground mt-2 text-sm">
                            Try adjusting your search or filter criteria
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    alerts.map((alert) => (
                      <Card
                        key={alert.id}
                        className={cn(
                          "border-l-4 transition-all hover:shadow-md",
                          getPriorityColor(alert.priority),
                          !alert.isRead && "bg-accent/5"
                        )}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={getPriorityBadgeVariant(alert.priority)}
                                className="gap-1"
                              >
                                {getPriorityIcon(alert.priority)}
                                {alert.priority.toUpperCase()}
                              </Badge>
                              <Badge variant="outline" className="gap-1">
                                {alert.type}
                              </Badge>
                              {!alert.isRead && (
                                <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 dark:text-blue-300">
                                  Unread
                                </Badge>
                              )}
                            </div>
                            <div className="text-muted-foreground flex items-center gap-1 text-sm">
                              <IconClock className="size-4" />
                              {getRelativeTime(alert.timestamp)}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* Asset Name */}
                          <div>
                            <Link
                              to={`/assets/${alert.assetId}`}
                              className="hover:text-primary text-xl font-bold transition-colors"
                            >
                              {alert.assetName}
                            </Link>
                            <p className="text-muted-foreground text-sm">
                              Asset ID: {alert.assetId}
                            </p>
                          </div>

                          {/* Alert Message */}
                          <p className="text-foreground">{alert.message}</p>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap gap-2">
                            <Link to={`/assets/${alert.assetId}`}>
                              <Button size="sm">View Asset</Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                console.log(`Dismissing alert ${alert.id}`)
                              }
                            >
                              <IconX className="mr-1 size-4" />
                              Dismiss
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                console.log(
                                  `Marking alert ${alert.id} as ${alert.isRead ? "unread" : "read"}`
                                )
                              }
                            >
                              <IconCheck className="mr-1 size-4" />
                              Mark as {alert.isRead ? "Unread" : "Read"}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
