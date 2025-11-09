import { useState, useEffect } from "react"
import { Form, useActionData, useLoaderData, useNavigation } from "react-router"
import {
  IconAlertTriangle,
  IconCheck,
  IconX,
  IconChevronDown,
  IconChevronUp,
  IconTrendingUp,
  IconTrendingDown,
} from "@tabler/icons-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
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
import { Input } from "~/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { cn } from "~/lib/utils"

// TypeScript Interfaces
interface Asset {
  id: string
  name: string
  type: string
  currentRiskScore: number
  corrosionRate: number
  criticality: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  lastInspection: string
  operatingConditions: string
}

interface DeferralRequest {
  assetId: string
  currentDueDate: string
  proposedDeferralDate: string
  reason: string
}

interface ContributingFactor {
  name: string
  weight: number
  value: number
  color: string
}

interface AlternativeScenario {
  condition: string
  outcome: "APPROVED" | "REJECTED"
  description: string
}

interface EvaluationResult {
  decision: "APPROVED" | "REJECTED"
  confidence: number
  contributingFactors: ContributingFactor[]
  explanation: {
    primary: string
    secondary: string[]
    riskSummary: string
  }
  alternativeScenarios: AlternativeScenario[]
  predictedRiskScore: number
  riskChange: number
}

// Mock data for loader
export async function loader() {
  const mockAssets: Asset[] = [
    {
      id: "PUMP-A101",
      name: "Pump A101",
      type: "Centrifugal Pump",
      currentRiskScore: 8.2,
      corrosionRate: 2.5,
      criticality: "CRITICAL",
      lastInspection: "2024-06-15",
      operatingConditions: "Severe",
    },
    {
      id: "TANK-B203",
      name: "Tank B203",
      type: "Storage Tank",
      currentRiskScore: 7.8,
      corrosionRate: 1.9,
      criticality: "HIGH",
      lastInspection: "2024-07-20",
      operatingConditions: "Moderate",
    },
    {
      id: "PIPE-C305",
      name: "Pipe C305",
      type: "Pipeline",
      currentRiskScore: 6.5,
      corrosionRate: 1.2,
      criticality: "HIGH",
      lastInspection: "2024-08-10",
      operatingConditions: "Moderate",
    },
    {
      id: "VALVE-D407",
      name: "Valve D407",
      type: "Control Valve",
      currentRiskScore: 5.3,
      corrosionRate: 0.8,
      criticality: "MEDIUM",
      lastInspection: "2024-09-05",
      operatingConditions: "Normal",
    },
    {
      id: "REACTOR-E509",
      name: "Reactor E509",
      type: "Pressure Vessel",
      currentRiskScore: 7.1,
      corrosionRate: 1.5,
      criticality: "CRITICAL",
      lastInspection: "2024-05-28",
      operatingConditions: "Severe",
    },
    {
      id: "HEAT-F611",
      name: "Heat Exchanger F611",
      type: "Heat Exchanger",
      currentRiskScore: 4.8,
      corrosionRate: 0.6,
      criticality: "MEDIUM",
      lastInspection: "2024-10-12",
      operatingConditions: "Normal",
    },
    {
      id: "COMP-G713",
      name: "Compressor G713",
      type: "Compressor",
      currentRiskScore: 5.9,
      corrosionRate: 1.0,
      criticality: "HIGH",
      lastInspection: "2024-07-30",
      operatingConditions: "Moderate",
    },
    {
      id: "TURB-H815",
      name: "Turbine H815",
      type: "Turbine",
      currentRiskScore: 6.2,
      corrosionRate: 1.1,
      criticality: "HIGH",
      lastInspection: "2024-06-22",
      operatingConditions: "Moderate",
    },
    {
      id: "BOIL-I917",
      name: "Boiler I917",
      type: "Boiler",
      currentRiskScore: 4.5,
      corrosionRate: 0.5,
      criticality: "MEDIUM",
      lastInspection: "2024-09-18",
      operatingConditions: "Normal",
    },
    {
      id: "COOL-J019",
      name: "Cooling Tower J019",
      type: "Cooling Tower",
      currentRiskScore: 3.8,
      corrosionRate: 0.4,
      criticality: "LOW",
      lastInspection: "2024-10-01",
      operatingConditions: "Normal",
    },
    {
      id: "MIX-K121",
      name: "Mixer K121",
      type: "Mixer",
      currentRiskScore: 5.5,
      corrosionRate: 0.9,
      criticality: "MEDIUM",
      lastInspection: "2024-08-25",
      operatingConditions: "Moderate",
    },
    {
      id: "FILT-L223",
      name: "Filter L223",
      type: "Filter",
      currentRiskScore: 3.2,
      corrosionRate: 0.3,
      criticality: "LOW",
      lastInspection: "2024-10-15",
      operatingConditions: "Normal",
    },
    {
      id: "SEPAR-M325",
      name: "Separator M325",
      type: "Separator",
      currentRiskScore: 4.1,
      corrosionRate: 0.5,
      criticality: "MEDIUM",
      lastInspection: "2024-09-22",
      operatingConditions: "Normal",
    },
    {
      id: "GAUGE-N427",
      name: "Pressure Gauge N427",
      type: "Gauge",
      currentRiskScore: 2.8,
      corrosionRate: 0.2,
      criticality: "LOW",
      lastInspection: "2024-11-01",
      operatingConditions: "Normal",
    },
    {
      id: "SENSOR-O529",
      name: "Temperature Sensor O529",
      type: "Sensor",
      currentRiskScore: 3.5,
      corrosionRate: 0.3,
      criticality: "LOW",
      lastInspection: "2024-10-20",
      operatingConditions: "Normal",
    },
    {
      id: "METER-P631",
      name: "Flow Meter P631",
      type: "Meter",
      currentRiskScore: 4.0,
      corrosionRate: 0.4,
      criticality: "MEDIUM",
      lastInspection: "2024-09-30",
      operatingConditions: "Normal",
    },
    {
      id: "SWITCH-Q733",
      name: "Pressure Switch Q733",
      type: "Switch",
      currentRiskScore: 3.0,
      corrosionRate: 0.2,
      criticality: "LOW",
      lastInspection: "2024-10-28",
      operatingConditions: "Normal",
    },
    {
      id: "PANEL-R835",
      name: "Control Panel R835",
      type: "Control Panel",
      currentRiskScore: 2.5,
      corrosionRate: 0.1,
      criticality: "LOW",
      lastInspection: "2024-11-05",
      operatingConditions: "Normal",
    },
    {
      id: "CONTROL-S937",
      name: "Controller S937",
      type: "Controller",
      currentRiskScore: 3.3,
      corrosionRate: 0.3,
      criticality: "LOW",
      lastInspection: "2024-10-18",
      operatingConditions: "Normal",
    },
    {
      id: "MOTOR-T039",
      name: "Motor T039",
      type: "Electric Motor",
      currentRiskScore: 4.7,
      corrosionRate: 0.6,
      criticality: "MEDIUM",
      lastInspection: "2024-09-12",
      operatingConditions: "Normal",
    },
  ]

  return { assets: mockAssets }
}

// Action function for form submission
export async function action({ request }: { request: Request }) {
  const formData = await request.formData()
  const assetId = formData.get("assetId") as string
  const currentDueDate = formData.get("currentDueDate") as string
  const proposedDeferralDate = formData.get("proposedDeferralDate") as string
  const reason = formData.get("reason") as string

  // Validation
  if (!assetId || !currentDueDate || !proposedDeferralDate || !reason) {
    return {
      error: "All fields are required",
    }
  }

  if (reason.length < 20) {
    return {
      error: "Reason must be at least 20 characters",
    }
  }

  // Get asset data (in real app, would fetch from database)
  const loaderData = await loader()
  const asset = loaderData.assets.find((a) => a.id === assetId)

  if (!asset) {
    return { error: "Asset not found" }
  }

  // Calculate deferral duration in months
  const current = new Date(currentDueDate)
  const proposed = new Date(proposedDeferralDate)
  const deferralMonths =
    (proposed.getTime() - current.getTime()) / (1000 * 60 * 60 * 24 * 30)

  // Evaluation Logic
  let decision: "APPROVED" | "REJECTED" = "APPROVED"
  let confidence = 85
  const reasons: string[] = []

  // Rule 1: Reject if deferral > 6 months
  if (deferralMonths > 6) {
    decision = "REJECTED"
    confidence = 92
    reasons.push(
      `Deferral period of ${deferralMonths.toFixed(1)} months exceeds maximum allowable period of 6 months`
    )
  }

  // Rule 2: Reject if current risk score > 7
  if (asset.currentRiskScore > 7) {
    decision = "REJECTED"
    confidence = 88
    reasons.push(
      `Asset risk score of ${asset.currentRiskScore} exceeds acceptable threshold of 7.0 for deferral`
    )
  }

  // Rule 3: Reject if criticality is CRITICAL and deferral > 3 months
  if (asset.criticality === "CRITICAL" && deferralMonths > 3) {
    decision = "REJECTED"
    confidence = 90
    reasons.push(
      `Critical asset cannot be deferred beyond 3 months (requested: ${deferralMonths.toFixed(1)} months)`
    )
  }

  // Rule 4: Reject if corrosion rate is high
  if (asset.corrosionRate > 2.0) {
    decision = "REJECTED"
    confidence = 87
    reasons.push(
      `High corrosion rate of ${asset.corrosionRate} mm/year poses significant risk during deferral period`
    )
  }

  // Calculate predicted risk score
  const riskIncreaseFactor = deferralMonths * asset.corrosionRate * 0.1
  const predictedRiskScore = Math.min(
    10,
    asset.currentRiskScore + riskIncreaseFactor
  )
  const riskChange = predictedRiskScore - asset.currentRiskScore

  // Contributing factors
  const contributingFactors: ContributingFactor[] = [
    {
      name: "Corrosion Rate Trend",
      weight: 45,
      value: Math.min(100, (asset.corrosionRate / 3) * 100),
      color: asset.corrosionRate > 2 ? "#ef4444" : "#22c55e",
    },
    {
      name: "Asset Criticality",
      weight: 30,
      value:
        asset.criticality === "CRITICAL"
          ? 100
          : asset.criticality === "HIGH"
            ? 75
            : asset.criticality === "MEDIUM"
              ? 50
              : 25,
      color:
        asset.criticality === "CRITICAL" || asset.criticality === "HIGH"
          ? "#ef4444"
          : "#eab308",
    },
    {
      name: "Time Since Last Inspection",
      weight: 15,
      value: Math.min(
        100,
        ((new Date().getTime() - new Date(asset.lastInspection).getTime()) /
          (1000 * 60 * 60 * 24 * 365)) *
          100
      ),
      color: "#3b82f6",
    },
    {
      name: "Operating Conditions",
      weight: 10,
      value:
        asset.operatingConditions === "Severe"
          ? 100
          : asset.operatingConditions === "Moderate"
            ? 60
            : 30,
      color:
        asset.operatingConditions === "Severe"
          ? "#ef4444"
          : asset.operatingConditions === "Moderate"
            ? "#eab308"
            : "#22c55e",
    },
  ]

  // Explanation
  const explanation = {
    primary:
      decision === "REJECTED"
        ? reasons[0] || "Multiple risk factors exceed acceptable thresholds"
        : `Asset risk profile and deferral period of ${deferralMonths.toFixed(1)} months are within acceptable parameters`,
    secondary:
      decision === "REJECTED"
        ? reasons.slice(1)
        : [
            `Current risk score (${asset.currentRiskScore}) is below critical threshold`,
            `Corrosion rate (${asset.corrosionRate} mm/year) is manageable for requested deferral period`,
            `Asset criticality level (${asset.criticality}) permits temporary deferral`,
          ],
    riskSummary:
      decision === "REJECTED"
        ? `Predicted risk score would increase to ${predictedRiskScore.toFixed(1)} (+${riskChange.toFixed(1)}), exceeding safe operational limits`
        : `Predicted risk score of ${predictedRiskScore.toFixed(1)} (${riskChange >= 0 ? "+" : ""}${riskChange.toFixed(1)}) remains within acceptable range`,
  }

  // Alternative scenarios
  const alternativeScenarios: AlternativeScenario[] = []

  if (decision === "REJECTED") {
    if (deferralMonths > 6) {
      alternativeScenarios.push({
        condition: "Deferral period reduced to 3 months",
        outcome: "APPROVED",
        description: "Shorter deferral period would reduce risk exposure",
      })
    }
    if (asset.corrosionRate > 2.0) {
      alternativeScenarios.push({
        condition: "Corrosion rate reduced to 1.5 mm/year or lower",
        outcome: "APPROVED",
        description:
          "Lower corrosion rate through mitigation would enable safe deferral",
      })
    }
    if (asset.currentRiskScore > 7) {
      alternativeScenarios.push({
        condition: "Risk score reduced below 7.0",
        outcome: "APPROVED",
        description:
          "Addressing current risk factors before requesting deferral",
      })
    }
  } else {
    alternativeScenarios.push({
      condition: "Deferral period extended beyond 6 months",
      outcome: "REJECTED",
      description: "Extended deferral would exceed maximum allowable period",
    })
    alternativeScenarios.push({
      condition: "Asset criticality upgraded to CRITICAL",
      outcome: "REJECTED",
      description: "Critical assets require more frequent inspections",
    })
  }

  const result: EvaluationResult = {
    decision,
    confidence,
    contributingFactors,
    explanation,
    alternativeScenarios,
    predictedRiskScore,
    riskChange,
  }

  return { result, asset }
}

export default function DeferralRequest() {
  const { assets } = useLoaderData<typeof loader>()
  const actionData = useActionData<typeof action>()
  const navigation = useNavigation()

  const [selectedAssetId, setSelectedAssetId] = useState<string>("")
  const [currentDueDate, setCurrentDueDate] = useState<string>("")
  const [proposedDeferralDate, setProposedDeferralDate] = useState<string>("")
  const [reason, setReason] = useState<string>("")
  const [expandedScenarios, setExpandedScenarios] = useState<Set<number>>(
    new Set()
  )

  const selectedAsset = assets.find((a) => a.id === selectedAssetId)
  const isSubmitting = navigation.state === "submitting"

  // Set default current due date to 30 days from now
  useEffect(() => {
    const defaultDate = new Date()
    defaultDate.setDate(defaultDate.getDate() + 30)
    setCurrentDueDate(defaultDate.toISOString().split("T")[0])
  }, [])

  // Calculate real-time metrics
  const deferralDuration =
    currentDueDate && proposedDeferralDate
      ? Math.round(
          (new Date(proposedDeferralDate).getTime() -
            new Date(currentDueDate).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0

  const deferralMonths = deferralDuration / 30

  const predictedRisk =
    selectedAsset && deferralMonths > 0
      ? Math.min(
          10,
          selectedAsset.currentRiskScore +
            deferralMonths * selectedAsset.corrosionRate * 0.1
        )
      : selectedAsset?.currentRiskScore || 0

  const riskChange = selectedAsset
    ? predictedRisk - selectedAsset.currentRiskScore
    : 0

  const toggleScenario = (index: number) => {
    const newExpanded = new Set(expandedScenarios)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedScenarios(newExpanded)
  }

  const getRiskColor = (score: number) => {
    if (score >= 7) return "text-red-600 dark:text-red-400"
    if (score >= 5) return "text-yellow-600 dark:text-yellow-400"
    return "text-green-600 dark:text-green-400"
  }

  const getRiskBadgeVariant = (score: number) => {
    if (score >= 7) return "destructive"
    if (score >= 5) return "default"
    return "secondary"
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
                <div className="mb-6">
                  <h1 className="text-3xl font-bold">
                    AI Deferral Evaluation
                  </h1>
                  <p className="text-muted-foreground mt-2">
                    Submit inspection deferral requests for AI-powered risk
                    assessment and approval decision
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  {/* LEFT COLUMN - Form */}
                  <div>
                    <Card>
                      <CardHeader>
                        <CardTitle>Deferral Request Form</CardTitle>
                        <CardDescription>
                          Complete all fields to evaluate your deferral request
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Form method="post" className="space-y-6">
                          {/* Asset Selection */}
                          <div className="space-y-2">
                            <Label htmlFor="assetId">Select Asset</Label>
                            <Select
                              name="assetId"
                              value={selectedAssetId}
                              onValueChange={setSelectedAssetId}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Choose an asset..." />
                              </SelectTrigger>
                              <SelectContent>
                                {assets.map((asset) => (
                                  <SelectItem key={asset.id} value={asset.id}>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">
                                        {asset.name}
                                      </span>
                                      <span className="text-muted-foreground text-xs">
                                        {asset.type}
                                      </span>
                                      <Badge
                                        variant={getRiskBadgeVariant(
                                          asset.currentRiskScore
                                        )}
                                        className="ml-auto"
                                      >
                                        Risk: {asset.currentRiskScore}
                                      </Badge>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {selectedAsset && (
                              <div className="text-muted-foreground mt-2 rounded-md border bg-muted/50 p-3 text-sm">
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <span className="font-medium">Type:</span>{" "}
                                    {selectedAsset.type}
                                  </div>
                                  <div>
                                    <span className="font-medium">
                                      Criticality:
                                    </span>{" "}
                                    {selectedAsset.criticality}
                                  </div>
                                  <div>
                                    <span className="font-medium">
                                      Corrosion Rate:
                                    </span>{" "}
                                    {selectedAsset.corrosionRate} mm/yr
                                  </div>
                                  <div>
                                    <span className="font-medium">
                                      Last Inspection:
                                    </span>{" "}
                                    {new Date(
                                      selectedAsset.lastInspection
                                    ).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Current Due Date */}
                          <div className="space-y-2">
                            <Label htmlFor="currentDueDate">
                              Current Inspection Due Date
                            </Label>
                            <Input
                              type="date"
                              id="currentDueDate"
                              name="currentDueDate"
                              value={currentDueDate}
                              onChange={(e) => setCurrentDueDate(e.target.value)}
                              required
                            />
                          </div>

                          {/* Proposed Deferral Date */}
                          <div className="space-y-2">
                            <Label htmlFor="proposedDeferralDate">
                              Proposed Deferral Date
                            </Label>
                            <Input
                              type="date"
                              id="proposedDeferralDate"
                              name="proposedDeferralDate"
                              value={proposedDeferralDate}
                              onChange={(e) =>
                                setProposedDeferralDate(e.target.value)
                              }
                              min={currentDueDate}
                              required
                            />
                            {proposedDeferralDate &&
                              currentDueDate &&
                              new Date(proposedDeferralDate) <=
                                new Date(currentDueDate) && (
                                <p className="text-destructive text-sm">
                                  Proposed date must be after current due date
                                </p>
                              )}
                          </div>

                          {/* Deferral Duration Display */}
                          {deferralDuration > 0 && (
                            <div className="rounded-md border bg-blue-50 p-3 dark:bg-blue-950/30">
                              <div className="text-sm font-medium">
                                Deferral Duration
                              </div>
                              <div className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {deferralDuration} days ({deferralMonths.toFixed(1)}{" "}
                                months)
                              </div>
                            </div>
                          )}

                          {/* Reason */}
                          <div className="space-y-2">
                            <Label htmlFor="reason">
                              Reason for Deferral
                            </Label>
                            <textarea
                              id="reason"
                              name="reason"
                              value={reason}
                              onChange={(e) => setReason(e.target.value)}
                              placeholder="Explain why this inspection should be deferred..."
                              className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[120px] w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              required
                            />
                            <p className="text-muted-foreground text-xs">
                              Minimum 20 characters ({reason.length}/20)
                            </p>
                          </div>

                          {/* Real-time Risk Indicator */}
                          {selectedAsset && deferralDuration > 0 && (
                            <div className="rounded-lg border bg-muted/50 p-4">
                              <h3 className="mb-3 font-semibold">
                                Risk Assessment Preview
                              </h3>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <div className="text-muted-foreground mb-1 text-xs">
                                    Current Risk Score
                                  </div>
                                  <Badge
                                    variant={getRiskBadgeVariant(
                                      selectedAsset.currentRiskScore
                                    )}
                                    className="text-lg"
                                  >
                                    {selectedAsset.currentRiskScore.toFixed(1)}
                                  </Badge>
                                </div>
                                <div>
                                  <div className="text-muted-foreground mb-1 text-xs">
                                    Predicted Risk Score
                                  </div>
                                  <Badge
                                    variant={getRiskBadgeVariant(predictedRisk)}
                                    className="text-lg"
                                  >
                                    {predictedRisk.toFixed(1)}
                                  </Badge>
                                </div>
                              </div>
                              <div className="mt-3 flex items-center gap-2">
                                {riskChange >= 0 ? (
                                  <IconTrendingUp className="size-5 text-red-500" />
                                ) : (
                                  <IconTrendingDown className="size-5 text-green-500" />
                                )}
                                <span
                                  className={cn(
                                    "font-semibold",
                                    riskChange >= 0
                                      ? "text-red-600 dark:text-red-400"
                                      : "text-green-600 dark:text-green-400"
                                  )}
                                >
                                  {riskChange >= 0 ? "+" : ""}
                                  {riskChange.toFixed(2)} Risk Change
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Error Message */}
                          {actionData && "error" in actionData && (
                            <div className="text-destructive rounded-md border border-red-200 bg-red-50 p-3 text-sm dark:border-red-900 dark:bg-red-950/30">
                              {actionData.error}
                            </div>
                          )}

                          {/* Submit Button */}
                          <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            disabled={
                              isSubmitting ||
                              !selectedAssetId ||
                              !currentDueDate ||
                              !proposedDeferralDate ||
                              reason.length < 20
                            }
                          >
                            {isSubmitting
                              ? "Evaluating..."
                              : "Evaluate Deferral Request"}
                          </Button>
                        </Form>
                      </CardContent>
                    </Card>
                  </div>

                  {/* RIGHT COLUMN - Results */}
                  <div>
                    {actionData && "result" in actionData && actionData.result && (
                      <div className="space-y-6">
                        {/* Decision Card */}
                        <Card>
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle>Evaluation Result</CardTitle>
                                <CardDescription>
                                  AI-powered decision analysis
                                </CardDescription>
                              </div>
                              <Badge
                                variant={
                                  actionData.result.decision === "APPROVED"
                                    ? "default"
                                    : "destructive"
                                }
                                className="text-lg px-4 py-2"
                              >
                                {actionData.result.decision === "APPROVED" ? (
                                  <IconCheck className="mr-2 size-5" />
                                ) : (
                                  <IconX className="mr-2 size-5" />
                                )}
                                {actionData.result.decision}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              <div>
                                <div className="mb-2 flex items-center justify-between text-sm">
                                  <span className="font-medium">
                                    Confidence Score
                                  </span>
                                  <span className="font-bold">
                                    {actionData.result.confidence}%
                                  </span>
                                </div>
                                <div className="bg-secondary h-2 w-full overflow-hidden rounded-full">
                                  <div
                                    className={cn(
                                      "h-full transition-all",
                                      actionData.result.decision === "APPROVED"
                                        ? "bg-green-500"
                                        : "bg-red-500"
                                    )}
                                    style={{
                                      width: `${actionData.result.confidence}%`,
                                    }}
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4 rounded-md border bg-muted/50 p-3">
                                <div>
                                  <div className="text-muted-foreground text-xs">
                                    Asset
                                  </div>
                                  <div className="font-semibold">
                                    {actionData.asset?.name}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground text-xs">
                                    Risk Change
                                  </div>
                                  <div
                                    className={cn(
                                      "font-semibold",
                                      actionData.result.riskChange >= 0
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-green-600 dark:text-green-400"
                                    )}
                                  >
                                    {actionData.result.riskChange >= 0 ? "+" : ""}
                                    {actionData.result.riskChange.toFixed(2)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Contributing Factors */}
                        <Card>
                          <CardHeader>
                            <CardTitle>Contributing Factors</CardTitle>
                            <CardDescription>
                              Weight of each factor in the decision
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                              <BarChart
                                data={actionData.result.contributingFactors}
                                layout="vertical"
                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" domain={[0, 100]} />
                                <YAxis
                                  type="category"
                                  dataKey="name"
                                  width={150}
                                  tick={{ fontSize: 12 }}
                                />
                                <Tooltip
                                  content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                      return (
                                        <div className="rounded-lg border bg-background p-2 shadow-sm">
                                          <div className="font-semibold">
                                            {payload[0].payload.name}
                                          </div>
                                          <div className="text-sm">
                                            Weight: {payload[0].payload.weight}%
                                          </div>
                                          <div className="text-sm">
                                            Impact: {payload[0].value}%
                                          </div>
                                        </div>
                                      )
                                    }
                                    return null
                                  }}
                                />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                  {actionData.result.contributingFactors.map(
                                    (entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.color} />
                                    )
                                  )}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </CardContent>
                        </Card>

                        {/* Explanation */}
                        <Card>
                          <CardHeader>
                            <CardTitle>Why This Decision Was Made</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              <div>
                                <div className="mb-2 flex items-center gap-2">
                                  <div className="bg-primary size-2 rounded-full" />
                                  <span className="text-sm font-semibold">
                                    Primary Reason
                                  </span>
                                </div>
                                <p className="text-muted-foreground text-sm">
                                  {actionData.result.explanation.primary}
                                </p>
                              </div>

                              <div>
                                <div className="mb-2 flex items-center gap-2">
                                  <div className="bg-primary size-2 rounded-full" />
                                  <span className="text-sm font-semibold">
                                    Additional Considerations
                                  </span>
                                </div>
                                <ul className="text-muted-foreground space-y-1 text-sm">
                                  {actionData.result.explanation.secondary.map(
                                    (item, idx) => (
                                      <li key={idx} className="flex gap-2">
                                        <span>•</span>
                                        <span>{item}</span>
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>

                              <div className="rounded-md border bg-muted/50 p-3">
                                <div className="mb-1 text-sm font-semibold">
                                  Risk Analysis Summary
                                </div>
                                <p className="text-muted-foreground text-sm">
                                  {actionData.result.explanation.riskSummary}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Alternative Scenarios */}
                        <Card>
                          <CardHeader>
                            <CardTitle>Alternative Scenarios</CardTitle>
                            <CardDescription>
                              What would change the decision?
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {actionData.result.alternativeScenarios.map(
                                (scenario, index) => (
                                  <div
                                    key={index}
                                    className="rounded-md border bg-muted/30"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => toggleScenario(index)}
                                      className="flex w-full items-center justify-between p-3 text-left transition-colors hover:bg-muted/50"
                                    >
                                      <div className="flex items-center gap-3">
                                        <Badge
                                          variant={
                                            scenario.outcome === "APPROVED"
                                              ? "default"
                                              : "destructive"
                                          }
                                        >
                                          {scenario.outcome}
                                        </Badge>
                                        <span className="text-sm font-medium">
                                          {scenario.condition}
                                        </span>
                                      </div>
                                      {expandedScenarios.has(index) ? (
                                        <IconChevronUp className="text-muted-foreground size-4" />
                                      ) : (
                                        <IconChevronDown className="text-muted-foreground size-4" />
                                      )}
                                    </button>
                                    {expandedScenarios.has(index) && (
                                      <div className="border-t bg-background p-3">
                                        <p className="text-muted-foreground text-sm">
                                          {scenario.description}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}

                    {!actionData && (
                      <Card className="flex min-h-[400px] items-center justify-center">
                        <CardContent className="text-center">
                          <IconAlertTriangle className="text-muted-foreground mx-auto mb-4 size-12" />
                          <p className="text-muted-foreground">
                            Submit a deferral request to see the AI evaluation
                            results here
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
