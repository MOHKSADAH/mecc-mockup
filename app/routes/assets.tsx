import { Link, useLoaderData } from "react-router"
import { IconArrowRight, IconSearch } from "@tabler/icons-react"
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
import { Input } from "~/components/ui/input"
import { useState } from "react"
import { cn } from "~/lib/utils"

// TypeScript Interface
interface Asset {
  id: string
  name: string
  type: string
  location: string
  criticality: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  status: "Operational" | "Under Inspection" | "Maintenance" | "Decommissioned"
  riskScore: number
  lastInspection: string
}

// Loader function with all assets
export async function loader() {
  const mockAssets: Asset[] = [
    {
      id: "asset-123",
      name: "Crude Oil Pipeline XYZ-123",
      type: "Pipeline",
      location: "Platform A - Sector 3",
      criticality: "HIGH",
      status: "Operational",
      riskScore: 7.2,
      lastInspection: "2024-11-01",
    },
    {
      id: "PUMP-A101",
      name: "Pump A101",
      type: "Centrifugal Pump",
      location: "Platform A - Sector 1",
      criticality: "CRITICAL",
      status: "Operational",
      riskScore: 8.2,
      lastInspection: "2024-06-15",
    },
    {
      id: "TANK-B203",
      name: "Tank B203",
      type: "Storage Tank",
      location: "Platform B - Sector 2",
      criticality: "HIGH",
      status: "Operational",
      riskScore: 7.8,
      lastInspection: "2024-07-20",
    },
    {
      id: "PIPE-C305",
      name: "Pipe C305",
      type: "Pipeline",
      location: "Platform C - Sector 3",
      criticality: "HIGH",
      status: "Operational",
      riskScore: 6.5,
      lastInspection: "2024-08-10",
    },
    {
      id: "VALVE-D407",
      name: "Valve D407",
      type: "Control Valve",
      location: "Platform D - Sector 4",
      criticality: "MEDIUM",
      status: "Operational",
      riskScore: 5.3,
      lastInspection: "2024-09-05",
    },
    {
      id: "REACTOR-E509",
      name: "Reactor E509",
      type: "Pressure Vessel",
      location: "Platform E - Sector 5",
      criticality: "CRITICAL",
      status: "Under Inspection",
      riskScore: 7.1,
      lastInspection: "2024-05-28",
    },
    {
      id: "HEAT-F611",
      name: "Heat Exchanger F611",
      type: "Heat Exchanger",
      location: "Platform F - Sector 6",
      criticality: "MEDIUM",
      status: "Operational",
      riskScore: 4.8,
      lastInspection: "2024-10-12",
    },
    {
      id: "COMP-G713",
      name: "Compressor G713",
      type: "Compressor",
      location: "Platform G - Sector 7",
      criticality: "HIGH",
      status: "Operational",
      riskScore: 5.9,
      lastInspection: "2024-07-30",
    },
    {
      id: "TURB-H815",
      name: "Turbine H815",
      type: "Turbine",
      location: "Platform H - Sector 8",
      criticality: "HIGH",
      status: "Operational",
      riskScore: 6.2,
      lastInspection: "2024-06-22",
    },
    {
      id: "BOIL-I917",
      name: "Boiler I917",
      type: "Boiler",
      location: "Platform I - Sector 9",
      criticality: "MEDIUM",
      status: "Operational",
      riskScore: 4.5,
      lastInspection: "2024-09-18",
    },
    {
      id: "COOL-J019",
      name: "Cooling Tower J019",
      type: "Cooling Tower",
      location: "Platform J - Sector 10",
      criticality: "LOW",
      status: "Operational",
      riskScore: 3.8,
      lastInspection: "2024-10-01",
    },
    {
      id: "MIX-K121",
      name: "Mixer K121",
      type: "Mixer",
      location: "Platform K - Sector 11",
      criticality: "MEDIUM",
      status: "Operational",
      riskScore: 5.5,
      lastInspection: "2024-08-25",
    },
    {
      id: "FILT-L223",
      name: "Filter L223",
      type: "Filter",
      location: "Platform L - Sector 12",
      criticality: "LOW",
      status: "Operational",
      riskScore: 3.2,
      lastInspection: "2024-10-15",
    },
    {
      id: "SEPAR-M325",
      name: "Separator M325",
      type: "Separator",
      location: "Platform M - Sector 13",
      criticality: "MEDIUM",
      status: "Operational",
      riskScore: 4.1,
      lastInspection: "2024-09-22",
    },
    {
      id: "GAUGE-N427",
      name: "Pressure Gauge N427",
      type: "Gauge",
      location: "Platform N - Sector 14",
      criticality: "LOW",
      status: "Operational",
      riskScore: 2.8,
      lastInspection: "2024-11-01",
    },
    {
      id: "SENSOR-O529",
      name: "Temperature Sensor O529",
      type: "Sensor",
      location: "Platform O - Sector 15",
      criticality: "LOW",
      status: "Operational",
      riskScore: 3.5,
      lastInspection: "2024-10-20",
    },
    {
      id: "METER-P631",
      name: "Flow Meter P631",
      type: "Meter",
      location: "Platform P - Sector 16",
      criticality: "MEDIUM",
      status: "Operational",
      riskScore: 4.0,
      lastInspection: "2024-09-30",
    },
    {
      id: "SWITCH-Q733",
      name: "Pressure Switch Q733",
      type: "Switch",
      location: "Platform Q - Sector 17",
      criticality: "LOW",
      status: "Operational",
      riskScore: 3.0,
      lastInspection: "2024-10-28",
    },
    {
      id: "PANEL-R835",
      name: "Control Panel R835",
      type: "Control Panel",
      location: "Platform R - Sector 18",
      criticality: "LOW",
      status: "Operational",
      riskScore: 2.5,
      lastInspection: "2024-11-05",
    },
    {
      id: "CONTROL-S937",
      name: "Controller S937",
      type: "Controller",
      location: "Platform S - Sector 19",
      criticality: "LOW",
      status: "Operational",
      riskScore: 3.3,
      lastInspection: "2024-10-18",
    },
  ]

  return { assets: mockAssets }
}

export default function AssetsList() {
  const { assets } = useLoaderData<typeof loader>()
  const [searchQuery, setSearchQuery] = useState("")

  // Filter assets based on search query
  const filteredAssets = assets.filter(
    (asset) =>
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.id.toLowerCase().includes(searchQuery.toLowerCase())
  )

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

  const getRiskColor = (score: number) => {
    if (score >= 7) return "text-red-600 dark:text-red-400"
    if (score >= 5) return "text-yellow-600 dark:text-yellow-400"
    return "text-green-600 dark:text-green-400"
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
                  <h1 className="text-3xl font-bold">Asset Inventory</h1>
                  <p className="text-muted-foreground mt-2">
                    Browse and manage all assets in the inspection system
                  </p>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                  <div className="relative">
                    <IconSearch className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                    <Input
                      type="text"
                      placeholder="Search by name, type, location, or ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Showing {filteredAssets.length} of {assets.length} assets
                  </p>
                </div>

                {/* Assets Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredAssets.map((asset) => (
                    <Link
                      key={asset.id}
                      to={`/assets/${asset.id}`}
                      className="group"
                    >
                      <Card className="transition-all hover:shadow-lg hover:border-primary">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="group-hover:text-primary line-clamp-1 text-lg transition-colors">
                                {asset.name}
                              </CardTitle>
                              <CardDescription className="mt-1">
                                {asset.type}
                              </CardDescription>
                            </div>
                            <IconArrowRight className="text-muted-foreground group-hover:text-primary size-5 transition-colors" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {/* Location */}
                            <div className="text-muted-foreground text-sm">
                              <span className="font-medium">Location:</span>{" "}
                              {asset.location}
                            </div>

                            {/* Badges Row */}
                            <div className="flex flex-wrap gap-2">
                              <Badge
                                variant={getCriticalityColor(asset.criticality)}
                              >
                                {asset.criticality}
                              </Badge>
                              <Badge variant={getStatusColor(asset.status)}>
                                {asset.status}
                              </Badge>
                            </div>

                            {/* Risk Score */}
                            <div className="flex items-center justify-between rounded-md border bg-muted/50 p-2">
                              <span className="text-sm font-medium">
                                Risk Score
                              </span>
                              <span
                                className={cn(
                                  "text-xl font-bold",
                                  getRiskColor(asset.riskScore)
                                )}
                              >
                                {asset.riskScore.toFixed(1)}
                              </span>
                            </div>

                            {/* Last Inspection */}
                            <div className="text-muted-foreground text-xs">
                              Last inspected:{" "}
                              {new Date(asset.lastInspection).toLocaleDateString()}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>

                {/* No Results */}
                {filteredAssets.length === 0 && (
                  <Card className="mt-6">
                    <CardContent className="flex min-h-[200px] items-center justify-center">
                      <div className="text-center">
                        <IconSearch className="text-muted-foreground mx-auto mb-4 size-12" />
                        <p className="text-muted-foreground">
                          No assets found matching "{searchQuery}"
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
