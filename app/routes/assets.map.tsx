import type { LoaderFunctionArgs } from "react-router"
import { useLoaderData, Link } from "react-router"
import { useState } from "react"
import {
  IconShieldCheck,
  IconAlertTriangle,
  IconCircleCheck,
  IconDatabase,
  IconGasStation,
  IconDroplet,
  IconSettings,
  IconFilter,
} from "@tabler/icons-react"

import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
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
import { Label } from "~/components/ui/label"

// TypeScript Interfaces
interface AssetMapLocation {
  id: string
  name: string
  type: "Pipe" | "Tank" | "Valve" | "Pump"
  lat: number
  lng: number
  riskScore: number
  riskLevel: "Critical" | "High" | "Medium" | "Low"
  status: "Operational" | "Maintenance" | "Critical"
  issue?: string
  location: string
}

interface AssetMapData {
  assets: AssetMapLocation[]
  bounds: {
    minLat: number
    maxLat: number
    minLng: number
    maxLng: number
  }
}

// Loader function
export async function loader({ request }: LoaderFunctionArgs) {
  // Mock data - in production, fetch from API
  // Simulating industrial facility coordinates (centered around a refinery)
  const centerLat = 29.7604 // Houston, TX area
  const centerLng = -95.3698

  const assetTypes: Array<"Pipe" | "Tank" | "Valve" | "Pump"> = ["Pipe", "Tank", "Valve", "Pump"]
  const assets: AssetMapLocation[] = []

  // Generate 100 mock assets
  for (let i = 1; i <= 100; i++) {
    // Random position within ~5km radius
    const offsetLat = (Math.random() - 0.5) * 0.05
    const offsetLng = (Math.random() - 0.5) * 0.05
    
    const riskScore = Math.random() * 10
    let riskLevel: "Critical" | "High" | "Medium" | "Low"
    let status: "Operational" | "Maintenance" | "Critical"
    
    if (riskScore >= 8.5) {
      riskLevel = "Critical"
      status = "Critical"
    } else if (riskScore >= 7.0) {
      riskLevel = "High"
      status = "Maintenance"
    } else if (riskScore >= 4.0) {
      riskLevel = "Medium"
      status = "Operational"
    } else {
      riskLevel = "Low"
      status = "Operational"
    }

    const type = assetTypes[Math.floor(Math.random() * assetTypes.length)]
    const assetPrefix = type === "Pipe" ? "P" : type === "Tank" ? "T" : type === "Valve" ? "V" : "PU"
    
    const issues = [
      "Critical corrosion on north wall",
      "Wall thickness below minimum",
      "Accelerated corrosion detected",
      "Elevated stress levels",
      "Leak detection alert",
      "Pressure anomaly",
      "Temperature fluctuation",
      "Routine inspection pending",
    ]

    assets.push({
      id: `${assetPrefix}-${String(i).padStart(3, "0")}`,
      name: `${type}-${assetPrefix}${String(i).padStart(3, "0")}`,
      type,
      lat: centerLat + offsetLat,
      lng: centerLng + offsetLng,
      riskScore: Number(riskScore.toFixed(1)),
      riskLevel,
      status,
      issue: riskScore > 4.0 ? issues[Math.floor(Math.random() * issues.length)] : undefined,
      location: `Unit ${Math.floor(Math.random() * 8) + 1}, Section ${String.fromCharCode(65 + Math.floor(Math.random() * 4))}`,
    })
  }

  // Calculate bounds
  const lats = assets.map((a) => a.lat)
  const lngs = assets.map((a) => a.lng)

  const data: AssetMapData = {
    assets,
    bounds: {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs),
    },
  }

  return data
}

// Helper functions
function getRiskColor(riskScore: number): string {
  if (riskScore >= 7.0) return "rgb(239, 68, 68)" // red-500
  if (riskScore >= 4.0) return "rgb(249, 115, 22)" // orange-500
  return "rgb(34, 197, 94)" // green-500
}

function getRiskBgColor(riskScore: number): string {
  if (riskScore >= 7.0) return "bg-red-500"
  if (riskScore >= 4.0) return "bg-orange-500"
  return "bg-green-500"
}

function getRiskIcon(riskScore: number) {
  if (riskScore >= 7.0) return IconShieldCheck
  if (riskScore >= 4.0) return IconAlertTriangle
  return IconCircleCheck
}

function getAssetIcon(type: string) {
  switch (type) {
    case "Tank":
      return IconDatabase
    case "Pump":
      return IconDroplet
    case "Valve":
      return IconSettings
    case "Pipe":
    default:
      return IconGasStation
  }
}

function getRiskBadgeVariant(riskLevel: string): "destructive" | "default" | "secondary" {
  if (riskLevel === "Critical" || riskLevel === "High") return "destructive"
  if (riskLevel === "Medium") return "default"
  return "secondary"
}

export default function AssetMapPage() {
  const data = useLoaderData<typeof loader>()
  const [selectedAsset, setSelectedAsset] = useState<AssetMapLocation | null>(null)
  const [typeFilter, setTypeFilter] = useState<string>("All")
  const [riskFilter, setRiskFilter] = useState<string>("All")

  // Filter assets
  const filteredAssets = data.assets.filter((asset) => {
    if (typeFilter !== "All" && asset.type !== typeFilter) return false
    if (riskFilter !== "All" && asset.riskLevel !== riskFilter) return false
    return true
  })

  // Map dimensions and scaling
  const mapWidth = 100 // percentage
  const mapHeight = 100 // percentage
  const padding = 5 // percentage

  // Convert lat/lng to SVG coordinates
  const latToY = (lat: number) => {
    const range = data.bounds.maxLat - data.bounds.minLat
    return ((data.bounds.maxLat - lat) / range) * (100 - 2 * padding) + padding
  }

  const lngToX = (lng: number) => {
    const range = data.bounds.maxLng - data.bounds.minLng
    return ((lng - data.bounds.minLng) / range) * (100 - 2 * padding) + padding
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
      {/* Map Background */}
      <div className="absolute inset-0">
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full"
          style={{ background: "linear-gradient(to bottom, #e0f2fe, #f0f9ff)" }}
        >
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path
                d="M 10 0 L 0 0 0 10"
                fill="none"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="0.1"
              />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#grid)" />

          {/* Facility outlines (decorative) */}
          <rect
            x="20"
            y="20"
            width="25"
            height="30"
            fill="rgba(148, 163, 184, 0.1)"
            stroke="rgba(71, 85, 105, 0.3)"
            strokeWidth="0.3"
            rx="1"
          />
          <rect
            x="55"
            y="35"
            width="30"
            height="25"
            fill="rgba(148, 163, 184, 0.1)"
            stroke="rgba(71, 85, 105, 0.3)"
            strokeWidth="0.3"
            rx="1"
          />
          <rect
            x="25"
            y="60"
            width="40"
            height="20"
            fill="rgba(148, 163, 184, 0.1)"
            stroke="rgba(71, 85, 105, 0.3)"
            strokeWidth="0.3"
            rx="1"
          />

          {/* Asset markers */}
          {filteredAssets.map((asset) => {
            const x = lngToX(asset.lng)
            const y = latToY(asset.lat)
            const color = getRiskColor(asset.riskScore)
            const isSelected = selectedAsset?.id === asset.id

            return (
              <g key={asset.id}>
                {isSelected && (
                  <circle
                    cx={x}
                    cy={y}
                    r="2.5"
                    fill="none"
                    stroke={color}
                    strokeWidth="0.4"
                    opacity="0.5"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r="1.2"
                  fill={color}
                  stroke="white"
                  strokeWidth="0.2"
                  className="cursor-pointer transition-all hover:r-[1.5]"
                  onClick={() => setSelectedAsset(asset)}
                  style={{ cursor: "pointer" }}
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* Floating Filter Card - Top Left */}
      <div className="absolute left-4 top-4 z-10">
        <Card className="w-80 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <IconFilter className="size-4" />
              Asset Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type-filter" className="text-sm">
                Asset Type
              </Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger id="type-filter">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All ({data.assets.length})</SelectItem>
                  <SelectItem value="Pipe">
                    Pipe ({data.assets.filter((a) => a.type === "Pipe").length})
                  </SelectItem>
                  <SelectItem value="Tank">
                    Tank ({data.assets.filter((a) => a.type === "Tank").length})
                  </SelectItem>
                  <SelectItem value="Valve">
                    Valve ({data.assets.filter((a) => a.type === "Valve").length})
                  </SelectItem>
                  <SelectItem value="Pump">
                    Pump ({data.assets.filter((a) => a.type === "Pump").length})
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="risk-filter" className="text-sm">
                Risk Level
              </Label>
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

            <div className="text-muted-foreground pt-2 text-sm">
              Showing {filteredAssets.length} of {data.assets.length} assets
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => {
                setTypeFilter("All")
                setRiskFilter("All")
              }}
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Floating Legend Card - Bottom Right */}
      <div className="absolute bottom-4 right-4 z-10">
        <Card className="w-64 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Risk Level Legend</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="bg-red-500 size-4 rounded-full" />
              <span className="text-sm">Critical / High Risk (≥ 7.0)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-orange-500 size-4 rounded-full" />
              <span className="text-sm">Medium Risk (4.0 - 6.9)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-green-500 size-4 rounded-full" />
              <span className="text-sm">Low Risk (&lt; 4.0)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Asset Details Popup - Center (when selected) */}
      {selectedAsset && (
        <>
          {/* Backdrop */}
          <div
            className="absolute inset-0 z-20 bg-black/20"
            onClick={() => setSelectedAsset(null)}
          />

          {/* Popup Card */}
          <div className="absolute left-1/2 top-1/2 z-30 w-96 -translate-x-1/2 -translate-y-1/2">
            <Card className="shadow-2xl">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const Icon = getAssetIcon(selectedAsset.type)
                      return <Icon className="text-primary size-6" />
                    })()}
                    <div>
                      <CardTitle className="text-lg">{selectedAsset.name}</CardTitle>
                      <p className="text-muted-foreground text-sm">{selectedAsset.type}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedAsset(null)}
                  >
                    ✕
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Risk Score:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold">{selectedAsset.riskScore}</span>
                    <Badge variant={getRiskBadgeVariant(selectedAsset.riskLevel)}>
                      {selectedAsset.riskLevel}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Status:</span>
                  <Badge
                    variant={
                      selectedAsset.status === "Critical"
                        ? "destructive"
                        : selectedAsset.status === "Maintenance"
                          ? "default"
                          : "secondary"
                    }
                  >
                    {selectedAsset.status}
                  </Badge>
                </div>

                <div>
                  <span className="text-sm font-medium">Location:</span>
                  <p className="text-muted-foreground mt-1 text-sm">{selectedAsset.location}</p>
                </div>

                {selectedAsset.issue && (
                  <div
                    className={`rounded-lg p-3 ${
                      selectedAsset.riskScore >= 7.0
                        ? "bg-red-50 dark:bg-red-950/20"
                        : "bg-orange-50 dark:bg-orange-950/20"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {(() => {
                        const Icon = getRiskIcon(selectedAsset.riskScore)
                        return (
                          <Icon
                            className={`mt-0.5 size-4 shrink-0 ${
                              selectedAsset.riskScore >= 7.0 ? "text-red-500" : "text-orange-500"
                            }`}
                          />
                        )
                      })()}
                      <div>
                        <div className="text-sm font-medium">Issue:</div>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {selectedAsset.issue}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button asChild className="flex-1">
                    <Link to={`/assets/${selectedAsset.id.toLowerCase()}`}>
                      View Asset Details
                    </Link>
                  </Button>
                  <Button variant="outline" onClick={() => setSelectedAsset(null)}>
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Page Title Overlay - Top Center */}
      <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2">
        <Card className="shadow-lg">
          <CardContent className="px-6 py-3">
            <h1 className="text-center text-xl font-bold">Asset Map - Digital Twin View</h1>
            <p className="text-muted-foreground text-center text-sm">
              Interactive facility overview with real-time risk indicators
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
