import type { LoaderFunctionArgs } from "react-router"
import { useLoaderData } from "react-router"
import { useState } from "react"
import {
  IconListCheck,
  IconShieldCheck,
  IconCurrencyDollar,
  IconCircleCheck,
  IconArrowUp,
  IconArrowDown,
  IconAlertTriangle,
  IconCalendar,
  IconTimeline,
  IconChartBar,
  IconEye,
  IconX,
  IconCheck,
  IconUserPlus,
  IconFilter,
} from "@tabler/icons-react"
import {
  format,
  addDays,
  addWeeks,
  addMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
} from "date-fns"

import { AppSidebar } from "~/components/app-sidebar"
import { SiteHeader } from "~/components/site-header"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "~/components/ui/tabs"
import { Separator } from "~/components/ui/separator"

// TypeScript Interfaces
interface ScheduleMetrics {
  pendingInspections: number
  pendingTrend: string
  highRiskCount: number
  criticalCount: number
  highCount: number
  optimizedSavings: number
  deferredJobs: number
  scheduleCompliance: number
  complianceTarget: number
}

interface InspectionJob {
  id: string
  assetId: string
  assetType: "Pipe" | "Tank" | "Valve" | "Pump" | "Heat Exchanger"
  riskScore: number
  riskLevel: "Critical" | "High" | "Medium" | "Low"
  recommendedDate: string
  status: "Pending" | "Scheduled" | "In Progress" | "Completed"
  assignedTeam: string | null
  estimatedCost: number
  reason: string
  location: string
}

interface AIRecommendation {
  id: string
  type: "HIGH_PRIORITY" | "DEFERRAL" | "CONFLICT"
  title: string
  description: string
  impact: string
  icon: "up" | "down" | "warning"
  color: "red" | "green" | "orange"
}

interface CalendarEvent {
  id: string
  assetId: string
  date: Date
  riskLevel: "Critical" | "High" | "Medium" | "Low"
  team: string
  reason: string
}

interface ScheduleData {
  metrics: ScheduleMetrics
  inspectionJobs: InspectionJob[]
  aiRecommendations: AIRecommendation[]
  calendarEvents: CalendarEvent[]
}

// Loader function
export async function loader({ request }: LoaderFunctionArgs) {
  // Mock data - in production, fetch from API
  const data: ScheduleData = {
    metrics: {
      pendingInspections: 48,
      pendingTrend: "+5 from last week",
      highRiskCount: 12,
      criticalCount: 3,
      highCount: 9,
      optimizedSavings: 1200000,
      deferredJobs: 22,
      scheduleCompliance: 92,
      complianceTarget: 95,
    },
    inspectionJobs: [
      {
        id: "INS-001",
        assetId: "Pipe-C305",
        assetType: "Pipe",
        riskScore: 7.8,
        riskLevel: "High",
        recommendedDate: new Date(2025, 10, 18).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 12000,
        reason: "Accelerated corrosion detected",
        location: "Unit 3, Section C",
      },
      {
        id: "INS-002",
        assetId: "Tank-B203",
        assetType: "Tank",
        riskScore: 7.5,
        riskLevel: "High",
        recommendedDate: new Date(2025, 10, 20).toISOString(),
        status: "Scheduled",
        assignedTeam: "UT Team A",
        estimatedCost: 25000,
        reason: "Scheduled maintenance - critical asset",
        location: "Tank Farm B",
      },
      {
        id: "INS-003",
        assetId: "Valve-V809",
        assetType: "Valve",
        riskScore: 8.5,
        riskLevel: "Critical",
        recommendedDate: new Date(2025, 10, 15).toISOString(),
        status: "Scheduled",
        assignedTeam: "UT Team A",
        estimatedCost: 8000,
        reason: "Emergency inspection - leak detected",
        location: "Unit 8",
      },
      {
        id: "INS-004",
        assetId: "Pump-A101",
        assetType: "Pump",
        riskScore: 4.2,
        riskLevel: "Medium",
        recommendedDate: new Date(2025, 11, 5).toISOString(),
        status: "Scheduled",
        assignedTeam: "Vib. Team",
        estimatedCost: 3000,
        reason: "Routine vibration analysis",
        location: "Unit 1",
      },
      {
        id: "INS-005",
        assetId: "Tank-D407",
        assetType: "Tank",
        riskScore: 2.1,
        riskLevel: "Low",
        recommendedDate: new Date(2026, 1, 10).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 1500,
        reason: "Annual inspection - stable condition",
        location: "Tank Farm D",
      },
      {
        id: "INS-006",
        assetId: "Pipe-A205",
        assetType: "Pipe",
        riskScore: 6.8,
        riskLevel: "High",
        recommendedDate: new Date(2025, 10, 22).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 9500,
        reason: "Elevated corrosion rate trend",
        location: "Unit 2, Section A",
      },
      {
        id: "INS-007",
        assetId: "HX-401",
        assetType: "Heat Exchanger",
        riskScore: 8.2,
        riskLevel: "Critical",
        recommendedDate: new Date(2025, 10, 16).toISOString(),
        status: "In Progress",
        assignedTeam: "UT Team B",
        estimatedCost: 18000,
        reason: "High-risk corrosion area detected",
        location: "Unit 4",
      },
      {
        id: "INS-008",
        assetId: "Valve-C102",
        assetType: "Valve",
        riskScore: 3.5,
        riskLevel: "Medium",
        recommendedDate: new Date(2025, 11, 10).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 2500,
        reason: "Quarterly inspection",
        location: "Unit 1",
      },
      {
        id: "INS-009",
        assetId: "Tank-F501",
        assetType: "Tank",
        riskScore: 7.2,
        riskLevel: "High",
        recommendedDate: new Date(2025, 10, 25).toISOString(),
        status: "Scheduled",
        assignedTeam: "UT Team C",
        estimatedCost: 22000,
        reason: "Wall thinning observed",
        location: "Tank Farm F",
      },
      {
        id: "INS-010",
        assetId: "Pump-B304",
        assetType: "Pump",
        riskScore: 5.6,
        riskLevel: "Medium",
        recommendedDate: new Date(2025, 11, 8).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 4200,
        reason: "Scheduled vibration check",
        location: "Unit 3",
      },
      {
        id: "INS-011",
        assetId: "Pipe-E701",
        assetType: "Pipe",
        riskScore: 9.1,
        riskLevel: "Critical",
        recommendedDate: new Date(2025, 10, 14).toISOString(),
        status: "Scheduled",
        assignedTeam: "UT Team A",
        estimatedCost: 15000,
        reason: "Severe corrosion - immediate inspection",
        location: "Unit 7",
      },
      {
        id: "INS-012",
        assetId: "Valve-D203",
        assetType: "Valve",
        riskScore: 2.8,
        riskLevel: "Low",
        recommendedDate: new Date(2026, 0, 15).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 1800,
        reason: "Annual inspection",
        location: "Unit 2",
      },
      {
        id: "INS-013",
        assetId: "HX-203",
        assetType: "Heat Exchanger",
        riskScore: 6.3,
        riskLevel: "High",
        recommendedDate: new Date(2025, 10, 28).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 16500,
        reason: "Increased corrosion activity",
        location: "Unit 2",
      },
      {
        id: "INS-014",
        assetId: "Tank-A105",
        assetType: "Tank",
        riskScore: 4.5,
        riskLevel: "Medium",
        recommendedDate: new Date(2025, 11, 12).toISOString(),
        status: "Scheduled",
        assignedTeam: "UT Team C",
        estimatedCost: 19000,
        reason: "Routine inspection",
        location: "Tank Farm A",
      },
      {
        id: "INS-015",
        assetId: "Pump-F602",
        assetType: "Pump",
        riskScore: 3.2,
        riskLevel: "Medium",
        recommendedDate: new Date(2025, 11, 18).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 3500,
        reason: "Quarterly vibration analysis",
        location: "Unit 6",
      },
      {
        id: "INS-016",
        assetId: "Pipe-B408",
        assetType: "Pipe",
        riskScore: 1.9,
        riskLevel: "Low",
        recommendedDate: new Date(2026, 1, 20).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 8500,
        reason: "Annual inspection - good condition",
        location: "Unit 4",
      },
      {
        id: "INS-017",
        assetId: "Valve-E305",
        assetType: "Valve",
        riskScore: 7.9,
        riskLevel: "High",
        recommendedDate: new Date(2025, 10, 19).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 7200,
        reason: "Risk model suggests early inspection",
        location: "Unit 3",
      },
      {
        id: "INS-018",
        assetId: "HX-505",
        assetType: "Heat Exchanger",
        riskScore: 5.8,
        riskLevel: "Medium",
        recommendedDate: new Date(2025, 11, 15).toISOString(),
        status: "Scheduled",
        assignedTeam: "UT Team B",
        estimatedCost: 14000,
        reason: "Scheduled maintenance",
        location: "Unit 5",
      },
      {
        id: "INS-019",
        assetId: "Tank-C208",
        assetType: "Tank",
        riskScore: 2.5,
        riskLevel: "Low",
        recommendedDate: new Date(2026, 0, 25).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 17000,
        reason: "Annual inspection",
        location: "Tank Farm C",
      },
      {
        id: "INS-020",
        assetId: "Pump-D701",
        assetType: "Pump",
        riskScore: 6.5,
        riskLevel: "High",
        recommendedDate: new Date(2025, 10, 26).toISOString(),
        status: "Pending",
        assignedTeam: null,
        estimatedCost: 4800,
        reason: "Abnormal vibration detected",
        location: "Unit 7",
      },
    ],
    aiRecommendations: [
      {
        id: "REC-001",
        type: "HIGH_PRIORITY",
        title: "Reschedule Pipe-C305 to 2 weeks sooner",
        description: "30% increase in corrosion rate detected",
        impact: "Prevents potential failure - saves $500K in downtime",
        icon: "up",
        color: "red",
      },
      {
        id: "REC-002",
        type: "DEFERRAL",
        title: "Defer Tank-D407 inspection by 3 months",
        description: "Low risk, stable condition",
        impact: "Saves $8,000 in inspection costs",
        icon: "down",
        color: "green",
      },
      {
        id: "REC-003",
        type: "CONFLICT",
        title: "Team 'UT Team A' is double-booked on Nov 15th",
        description: "Valve-V809 and Pipe-E701 scheduled same day",
        impact: "Requires schedule adjustment",
        icon: "warning",
        color: "orange",
      },
      {
        id: "REC-004",
        type: "HIGH_PRIORITY",
        title: "Prioritize HX-401 inspection",
        description: "Risk score increased from 6.5 to 8.2 in past month",
        impact: "Critical asset - high failure consequence",
        icon: "up",
        color: "red",
      },
    ],
    calendarEvents: [
      {
        id: "EVT-001",
        assetId: "Valve-V809",
        date: new Date(2025, 10, 15),
        riskLevel: "Critical",
        team: "UT Team A",
        reason: "Emergency inspection - leak detected",
      },
      {
        id: "EVT-002",
        assetId: "HX-401",
        date: new Date(2025, 10, 16),
        riskLevel: "Critical",
        team: "UT Team B",
        reason: "High-risk corrosion area detected",
      },
      {
        id: "EVT-003",
        assetId: "Pipe-C305",
        date: new Date(2025, 10, 18),
        riskLevel: "High",
        team: "Unassigned",
        reason: "Accelerated corrosion detected",
      },
      {
        id: "EVT-004",
        assetId: "Tank-B203",
        date: new Date(2025, 10, 20),
        riskLevel: "High",
        team: "UT Team A",
        reason: "Scheduled maintenance - critical asset",
      },
      {
        id: "EVT-005",
        assetId: "Pipe-A205",
        date: new Date(2025, 10, 22),
        riskLevel: "High",
        team: "Unassigned",
        reason: "Elevated corrosion rate trend",
      },
      {
        id: "EVT-006",
        assetId: "Tank-F501",
        date: new Date(2025, 10, 25),
        riskLevel: "High",
        team: "UT Team C",
        reason: "Wall thinning observed",
      },
    ],
  }

  return data
}

// Helper functions
function formatCurrency(amount: number): string {
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}K`
  }
  return `$${amount.toLocaleString()}`
}

function getRiskColor(riskLevel: string) {
  switch (riskLevel) {
    case "Critical":
      return "bg-red-500"
    case "High":
      return "bg-orange-500"
    case "Medium":
      return "bg-yellow-500"
    case "Low":
      return "bg-green-500"
    default:
      return "bg-gray-500"
  }
}

function getRiskBadgeVariant(riskLevel: string): "destructive" | "default" | "secondary" {
  switch (riskLevel) {
    case "Critical":
    case "High":
      return "destructive"
    case "Medium":
      return "default"
    case "Low":
      return "secondary"
    default:
      return "default"
  }
}

export default function SchedulePage() {
  const data = useLoaderData<typeof loader>()
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [riskFilter, setRiskFilter] = useState<string>("All")
  const [assetTypeFilter, setAssetTypeFilter] = useState<string>("All")
  const [statusFilter, setStatusFilter] = useState<string>("All")
  const [currentMonth, setCurrentMonth] = useState(new Date(2025, 10, 1)) // November 2025

  // Filter inspection jobs
  const filteredJobs = data.inspectionJobs.filter((job) => {
    if (riskFilter !== "All" && job.riskLevel !== riskFilter) return false
    if (assetTypeFilter !== "All" && job.assetType !== assetTypeFilter) return false
    if (statusFilter !== "All" && job.status !== statusFilter) return false
    return true
  })

  // Calendar days
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    return data.calendarEvents.filter((event) => isSameDay(event.date, date))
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
            <div className="flex flex-col gap-6 p-4 lg:p-6">
              {/* Page Header */}
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">
                  AI-Powered Inspection Scheduler
                </h1>
                <p className="text-muted-foreground">
                  View, manage, and optimize inspection schedules based on AI recommendations
                </p>
              </div>

              {/* Top Section - Overview Cards */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Card 1 - Pending Inspections */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Inspections</CardTitle>
                    <IconListCheck className="text-orange-500 size-4" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{data.metrics.pendingInspections}</div>
                    <p className="text-muted-foreground text-xs">awaiting review & assignment</p>
                    <p className="text-orange-600 mt-1 text-xs font-medium">
                      {data.metrics.pendingTrend}
                    </p>
                  </CardContent>
                </Card>

                {/* Card 2 - High-Risk Focus */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">High-Risk Focus</CardTitle>
                    <IconShieldCheck className="text-red-500 size-4" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{data.metrics.highRiskCount}</div>
                    <p className="text-muted-foreground text-xs">high-risk assets on schedule</p>
                    <p className="text-red-600 mt-1 text-xs font-medium">
                      {data.metrics.criticalCount} critical, {data.metrics.highCount} high
                    </p>
                  </CardContent>
                </Card>

                {/* Card 3 - Schedule Optimization */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Schedule Optimization</CardTitle>
                    <IconCurrencyDollar className="text-green-500 size-4" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatCurrency(data.metrics.optimizedSavings)}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      in optimized savings (this month)
                    </p>
                    <p className="text-green-600 mt-1 text-xs font-medium">
                      from deferring {data.metrics.deferredJobs} low-risk jobs
                    </p>
                  </CardContent>
                </Card>

                {/* Card 4 - Schedule Compliance */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Schedule Compliance</CardTitle>
                    <IconCircleCheck className="text-blue-500 size-4" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{data.metrics.scheduleCompliance}%</div>
                    <p className="text-muted-foreground text-xs">
                      of inspections completed on time
                    </p>
                    <p className="text-blue-600 mt-1 text-xs font-medium">
                      Target: {data.metrics.complianceTarget}%
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Middle Section - Main Scheduler */}
              <div className="grid gap-6 lg:grid-cols-3">
                {/* LEFT COLUMN - Schedule View */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Inspection Schedule</CardTitle>
                      <CardDescription>View and manage upcoming inspections</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="calendar">
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="calendar">
                            <IconCalendar className="mr-2 size-4" />
                            Calendar
                          </TabsTrigger>
                          <TabsTrigger value="gantt">
                            <IconChartBar className="mr-2 size-4" />
                            Gantt View
                          </TabsTrigger>
                          <TabsTrigger value="timeline">
                            <IconTimeline className="mr-2 size-4" />
                            Timeline
                          </TabsTrigger>
                        </TabsList>

                        {/* Calendar Tab */}
                        <TabsContent value="calendar" className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">
                              {format(currentMonth, "MMMM yyyy")}
                            </h3>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
                              >
                                Previous
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                              >
                                Next
                              </Button>
                            </div>
                          </div>

                          {/* Calendar Grid */}
                          <div className="grid grid-cols-7 gap-2">
                            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                              <div
                                key={day}
                                className="text-muted-foreground text-center text-sm font-medium"
                              >
                                {day}
                              </div>
                            ))}
                            {calendarDays.map((day: Date, idx: number) => {
                              const events = getEventsForDate(day)
                              const isSelected = selectedDate && isSameDay(day, selectedDate)
                              const dayIsToday = isToday(day)

                              return (
                                <div
                                  key={idx}
                                  className={`border-muted relative min-h-20 cursor-pointer rounded-lg border p-2 transition-colors hover:bg-muted/50 ${
                                    isSelected ? "bg-muted" : ""
                                  } ${dayIsToday ? "border-primary" : ""}`}
                                  onClick={() => setSelectedDate(day)}
                                >
                                  <div
                                    className={`text-sm font-medium ${
                                      dayIsToday ? "text-primary" : ""
                                    }`}
                                  >
                                    {format(day, "d")}
                                  </div>
                                  <div className="mt-1 space-y-1">
                                    {events.slice(0, 2).map((event) => (
                                      <div
                                        key={event.id}
                                        className={`${getRiskColor(event.riskLevel)} truncate rounded px-1 text-xs text-white`}
                                        title={event.assetId}
                                      >
                                        {event.assetId}
                                      </div>
                                    ))}
                                    {events.length > 2 && (
                                      <div className="text-muted-foreground text-xs">
                                        +{events.length - 2} more
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )
                            })}
                          </div>

                          {/* Selected Date Details */}
                          {selectedDate && (
                            <Card className="bg-muted/50">
                              <CardHeader>
                                <CardTitle className="text-base">
                                  Inspections on {format(selectedDate, "MMMM d, yyyy")}
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                {getEventsForDate(selectedDate).length === 0 ? (
                                  <p className="text-muted-foreground text-sm">
                                    No inspections scheduled
                                  </p>
                                ) : (
                                  <div className="space-y-3">
                                    {getEventsForDate(selectedDate).map((event) => (
                                      <div
                                        key={event.id}
                                        className="flex items-start gap-3 rounded-lg border p-3"
                                      >
                                        <div
                                          className={`${getRiskColor(event.riskLevel)} mt-1 size-3 shrink-0 rounded-full`}
                                        />
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium">{event.assetId}</span>
                                            <Badge variant={getRiskBadgeVariant(event.riskLevel)}>
                                              {event.riskLevel}
                                            </Badge>
                                          </div>
                                          <p className="text-muted-foreground mt-1 text-sm">
                                            {event.reason}
                                          </p>
                                          <p className="text-muted-foreground mt-1 text-xs">
                                            Team: {event.team}
                                          </p>
                                        </div>
                                        <Button variant="outline" size="sm">
                                          View Asset
                                        </Button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          )}
                        </TabsContent>

                        {/* Gantt View Tab */}
                        <TabsContent value="gantt" className="space-y-4">
                          <p className="text-muted-foreground text-sm">
                            Gantt chart view showing inspection durations over the next 3 months
                          </p>
                          <div className="space-y-2">
                            {data.inspectionJobs.slice(0, 10).map((job) => (
                              <div key={job.id} className="flex items-center gap-3">
                                <div className="w-32 truncate text-sm font-medium">
                                  {job.assetId}
                                </div>
                                <div className="flex-1">
                                  <div
                                    className={`${getRiskColor(job.riskLevel)} h-8 rounded px-2 text-sm text-white flex items-center`}
                                    style={{
                                      width: `${Math.random() * 60 + 20}%`,
                                      marginLeft: `${Math.random() * 20}%`,
                                    }}
                                  >
                                    {format(new Date(job.recommendedDate), "MMM d")}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TabsContent>

                        {/* Timeline Tab */}
                        <TabsContent value="timeline" className="space-y-4">
                          <p className="text-muted-foreground text-sm">
                            Timeline view of all scheduled inspections
                          </p>
                          <div className="space-y-3">
                            {data.inspectionJobs
                              .filter((job) => job.status === "Scheduled")
                              .slice(0, 8)
                              .map((job) => (
                                <div key={job.id} className="flex gap-4">
                                  <div className="flex flex-col items-center">
                                    <div
                                      className={`${getRiskColor(job.riskLevel)} size-3 rounded-full`}
                                    />
                                    <div className="bg-muted h-full w-0.5" />
                                  </div>
                                  <div className="flex-1 pb-4">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{job.assetId}</span>
                                      <Badge variant={getRiskBadgeVariant(job.riskLevel)}>
                                        {job.riskLevel}
                                      </Badge>
                                    </div>
                                    <p className="text-muted-foreground mt-1 text-sm">
                                      {format(new Date(job.recommendedDate), "MMMM d, yyyy")} •{" "}
                                      {job.assignedTeam}
                                    </p>
                                    <p className="text-muted-foreground mt-1 text-xs">
                                      {job.reason}
                                    </p>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                </div>

                {/* RIGHT COLUMN - Filters & AI Recommendations */}
                <div className="space-y-6">
                  {/* Filter Panel */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <IconFilter className="size-4" />
                        Filter Schedule
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="risk-filter">Risk Level</Label>
                        <Select value={riskFilter} onValueChange={setRiskFilter}>
                          <SelectTrigger id="risk-filter">
                            <SelectValue placeholder="All" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="All">All</SelectItem>
                            <SelectItem value="Critical">Critical</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="Low">Low</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="asset-filter">Asset Type</Label>
                        <Select value={assetTypeFilter} onValueChange={setAssetTypeFilter}>
                          <SelectTrigger id="asset-filter">
                            <SelectValue placeholder="All" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="All">All</SelectItem>
                            <SelectItem value="Pipe">Pipe</SelectItem>
                            <SelectItem value="Tank">Tank</SelectItem>
                            <SelectItem value="Valve">Valve</SelectItem>
                            <SelectItem value="Pump">Pump</SelectItem>
                            <SelectItem value="Heat Exchanger">Heat Exchanger</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="status-filter">Status</Label>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                          <SelectTrigger id="status-filter">
                            <SelectValue placeholder="All" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="All">All</SelectItem>
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="Scheduled">Scheduled</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          setRiskFilter("All")
                          setAssetTypeFilter("All")
                          setStatusFilter("All")
                        }}
                      >
                        Clear Filters
                      </Button>
                    </CardContent>
                  </Card>

                  {/* AI Recommendations */}
                  <Card>
                    <CardHeader>
                      <CardTitle>AI-Recommended Actions</CardTitle>
                      <CardDescription>Optimize your schedule with AI insights</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Button className="w-full">
                        <IconCheck className="mr-2 size-4" />
                        Auto-Optimize Full Schedule
                      </Button>

                      <Separator />

                      <div className="space-y-3">
                        {data.aiRecommendations.map((rec) => (
                          <div
                            key={rec.id}
                            className={`rounded-lg border-l-4 p-3 ${
                              rec.color === "red"
                                ? "border-red-500 bg-red-50 dark:bg-red-950/20"
                                : rec.color === "green"
                                  ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                                  : "border-orange-500 bg-orange-50 dark:bg-orange-950/20"
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {rec.icon === "up" && (
                                <IconArrowUp className="text-red-500 mt-0.5 size-4 shrink-0" />
                              )}
                              {rec.icon === "down" && (
                                <IconArrowDown className="text-green-500 mt-0.5 size-4 shrink-0" />
                              )}
                              {rec.icon === "warning" && (
                                <IconAlertTriangle className="text-orange-500 mt-0.5 size-4 shrink-0" />
                              )}
                              <div className="flex-1">
                                <div className="text-xs font-semibold uppercase">
                                  {rec.type.replace("_", " ")}
                                </div>
                                <div className="mt-1 font-medium">{rec.title}</div>
                                <p className="text-muted-foreground mt-1 text-xs">
                                  {rec.description}
                                </p>
                                <p className="mt-1 text-xs font-medium">{rec.impact}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Bottom Section - Prioritized Inspection List */}
              <Card>
                <CardHeader>
                  <CardTitle>Full Inspection Job List</CardTitle>
                  <CardDescription>
                    All scheduled and pending inspections ({filteredJobs.length} of{" "}
                    {data.inspectionJobs.length})
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Asset ID</TableHead>
                          <TableHead>Risk Score</TableHead>
                          <TableHead>Recommended Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Assigned Team</TableHead>
                          <TableHead className="text-right">Est. Cost</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredJobs.map((job) => (
                          <TableRow key={job.id}>
                            <TableCell className="font-medium">{job.assetId}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{job.riskScore}</span>
                                <Badge variant={getRiskBadgeVariant(job.riskLevel)}>
                                  {job.riskLevel}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell>
                              {format(new Date(job.recommendedDate), "MMM d, yyyy")}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  job.status === "Scheduled" ? "default" : "secondary"
                                }
                              >
                                {job.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {job.assignedTeam || (
                                <span className="text-muted-foreground">Unassigned</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(job.estimatedCost)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                {job.status === "Pending" ? (
                                  <>
                                    <Button variant="outline" size="sm">
                                      <IconCheck className="size-3" />
                                    </Button>
                                    <Button variant="outline" size="sm">
                                      <IconArrowDown className="size-3" />
                                    </Button>
                                    <Button variant="outline" size="sm">
                                      <IconUserPlus className="size-3" />
                                    </Button>
                                  </>
                                ) : (
                                  <>
                                    <Button variant="outline" size="sm">
                                      <IconEye className="size-3" />
                                    </Button>
                                    <Button variant="outline" size="sm">
                                      <IconX className="size-3" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

// Label component (simple implementation)
function Label({ htmlFor, children, className }: { htmlFor?: string; children: React.ReactNode; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={`text-sm font-medium ${className || ""}`}>
      {children}
    </label>
  )
}
