import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router"
import { Form, redirect, useActionData, useLoaderData, useNavigation } from "react-router"
import { useState, useRef, useEffect } from "react"
import {
  IconCamera,
  IconMapPin,
  IconMicrophone,
  IconCheck,
  IconAlertTriangle,
  IconClock,
  IconChevronDown,
  IconX,
  IconLoader,
  IconWifi,
  IconWifiOff,
} from "@tabler/icons-react"
import { toast } from "sonner"

import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import { Separator } from "~/components/ui/separator"
import { Textarea } from "~/components/ui/textarea"

// TypeScript Interfaces
interface PendingInspection {
  id: string
  assetName: string
  assetType: string
  location: string
  priority: "Critical" | "Normal" | "Low"
  dueDate: string
  description: string
}

interface InspectionPhoto {
  id: string
  dataUrl: string
  file: File
}

interface InspectionSubmission {
  inspectionId: string
  photos: File[]
  wallThickness?: number
  condition: "Good" | "Fair" | "Poor" | "Critical"
  notes: string
  latitude?: number
  longitude?: number
  timestamp: string
}

interface CompletedInspection {
  id: string
  assetName: string
  completedAt: string
}

interface FieldInspectorData {
  pendingCount: number
  completedToday: number
  overdueCount: number
  pendingInspections: PendingInspection[]
  completedInspections: CompletedInspection[]
}

// Loader function
export async function loader({ request }: LoaderFunctionArgs) {
  // Mock data - in production, fetch from API
  const data: FieldInspectorData = {
    pendingCount: 8,
    completedToday: 3,
    overdueCount: 2,
    pendingInspections: [
      {
        id: "INS-001",
        assetName: "Heat Exchanger HX-401",
        assetType: "Heat Exchanger",
        location: "Unit 4, Level 2",
        priority: "Critical",
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
        description: "Annual thickness inspection - priority due to corrosion history",
      },
      {
        id: "INS-002",
        assetName: "Pressure Vessel V-203",
        assetType: "Pressure Vessel",
        location: "Unit 2, Ground Level",
        priority: "Critical",
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), // tomorrow
        description: "Quarterly inspection - check for stress corrosion",
      },
      {
        id: "INS-003",
        assetName: "Storage Tank T-105",
        assetType: "Storage Tank",
        location: "Tank Farm A",
        priority: "Normal",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Routine external inspection",
      },
      {
        id: "INS-004",
        assetName: "Pipeline Section P-801",
        assetType: "Pipeline",
        location: "Between Units 3-4",
        priority: "Normal",
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Monthly visual inspection",
      },
      {
        id: "INS-005",
        assetName: "Reactor R-301",
        assetType: "Reactor",
        location: "Unit 3, Main Floor",
        priority: "Critical",
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days overdue
        description: "Critical safety inspection - vessel integrity check",
      },
      {
        id: "INS-006",
        assetName: "Condenser C-502",
        assetType: "Condenser",
        location: "Unit 5, Roof Level",
        priority: "Low",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Annual inspection",
      },
      {
        id: "INS-007",
        assetName: "Storage Tank T-210",
        assetType: "Storage Tank",
        location: "Tank Farm B",
        priority: "Normal",
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Routine thickness measurement",
      },
      {
        id: "INS-008",
        assetName: "Heat Exchanger HX-105",
        assetType: "Heat Exchanger",
        location: "Unit 1, Level 3",
        priority: "Low",
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Scheduled maintenance inspection",
      },
    ],
    completedInspections: [
      {
        id: "INS-099",
        assetName: "Pump P-401",
        completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "INS-098",
        assetName: "Valve V-501",
        completedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "INS-097",
        assetName: "Pipeline P-202",
        completedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      },
    ],
  }

  return data
}

// Action function for form submission
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData()
  
  // Extract form data
  const inspectionId = formData.get("inspectionId") as string
  const wallThickness = formData.get("wallThickness")
  const condition = formData.get("condition") as string
  const notes = formData.get("notes") as string
  const latitude = formData.get("latitude")
  const longitude = formData.get("longitude")
  
  // Handle multiple photos
  const photos = formData.getAll("photos") as File[]
  
  // In production, upload to API/storage
  console.log("Submitting inspection:", {
    inspectionId,
    wallThickness,
    condition,
    notes,
    photoCount: photos.length,
    latitude,
    longitude,
  })
  
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 1000))
  
  // Return success
  return {
    success: true,
    message: "Inspection submitted successfully!",
    inspectionId,
  }
}

// Helper function to calculate due date status
function getDueDateStatus(dueDate: string) {
  const now = new Date()
  const due = new Date(dueDate)
  const diffTime = due.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    return {
      text: `OVERDUE by ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? "s" : ""}`,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-100 dark:bg-red-950",
    }
  } else if (diffDays === 0) {
    return {
      text: "Due TODAY",
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-100 dark:bg-orange-950",
    }
  } else if (diffDays === 1) {
    return {
      text: "Due tomorrow",
      color: "text-yellow-600 dark:text-yellow-400",
      bgColor: "bg-yellow-100 dark:bg-yellow-950",
    }
  } else if (diffDays <= 3) {
    return {
      text: `Due in ${diffDays} days`,
      color: "text-yellow-600 dark:text-yellow-400",
      bgColor: "bg-yellow-100 dark:bg-yellow-950",
    }
  } else {
    return {
      text: `Due in ${diffDays} days`,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-950",
    }
  }
}

// Helper function to get priority badge color
function getPriorityColor(priority: string) {
  switch (priority) {
    case "Critical":
      return "destructive"
    case "Normal":
      return "default"
    case "Low":
      return "secondary"
    default:
      return "default"
  }
}

export default function FieldInspectorPage() {
  const data = useLoaderData<typeof loader>()
  const actionData = useActionData<typeof action>()
  const navigation = useNavigation()
  const [activeInspection, setActiveInspection] = useState<string | null>(null)
  const [photos, setPhotos] = useState<InspectionPhoto[]>([])
  const [condition, setCondition] = useState<string>("")
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [isOnline, setIsOnline] = useState(true)
  const [isListening, setIsListening] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)

  const isSubmitting = navigation.state === "submitting"

  // Check online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // Show toast on successful submission
  useEffect(() => {
    if (actionData?.success) {
      toast.success(actionData.message)
      setActiveInspection(null)
      setPhotos([])
      setCondition("")
      setLocation(null)
      
      // Haptic feedback if supported
      if ("vibrate" in navigator) {
        navigator.vibrate(200)
      }
    }
  }, [actionData])

  // Handle photo capture
  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const newPhoto: InspectionPhoto = {
          id: `photo-${Date.now()}-${Math.random()}`,
          dataUrl: event.target?.result as string,
          file,
        }
        setPhotos((prev) => [...prev, newPhoto])
      }
      reader.readAsDataURL(file)
    })
  }

  // Remove photo
  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((photo) => photo.id !== id))
  }

  // Get GPS location
  const captureLocation = () => {
    if ("geolocation" in navigator) {
      toast.promise(
        new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setLocation({
                lat: position.coords.latitude,
                lon: position.coords.longitude,
              })
              resolve(position)
            },
            (error) => reject(error)
          )
        }),
        {
          loading: "Getting location...",
          success: "Location captured!",
          error: "Could not get location",
        }
      )
    } else {
      toast.error("Geolocation not supported")
    }
  }

  // Voice-to-text
  const startVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      toast.error("Voice input not supported in this browser")
      return
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = "en-US"

    recognition.onstart = () => {
      setIsListening(true)
      toast.info("Listening...")
    }

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      if (notesRef.current) {
        notesRef.current.value += (notesRef.current.value ? " " : "") + transcript
      }
    }

    recognition.onerror = () => {
      toast.error("Could not recognize speech")
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
  }

  const activeInspectionData = data.pendingInspections.find(
    (inspection) => inspection.id === activeInspection
  )

  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-background">
      {/* Offline Indicator */}
      {!isOnline && (
        <div className="bg-orange-500 text-white flex items-center justify-center gap-2 p-3 text-sm font-medium">
          <IconWifiOff className="size-4" />
          Working Offline - Data will sync when connected
        </div>
      )}

      {/* Online Indicator (subtle) */}
      {isOnline && (
        <div className="bg-green-500 text-white flex items-center justify-center gap-2 p-1 text-xs">
          <IconWifi className="size-3" />
          Online
        </div>
      )}

      <div className="flex flex-col gap-4 p-4">
        {/* Page Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Field Inspector</h1>
          <p className="text-muted-foreground text-sm">Complete your inspections on the go</p>
        </div>

        {/* Quick Stats Bar */}
        <div className="grid grid-cols-3 gap-2">
          <Card className="text-center">
            <CardContent className="p-3">
              <div className="text-2xl font-bold">{data.pendingCount}</div>
              <div className="text-muted-foreground text-xs">Pending</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-3">
              <div className="text-2xl font-bold text-green-600">{data.completedToday}</div>
              <div className="text-muted-foreground text-xs">Completed</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-3">
              <div className="text-2xl font-bold text-red-600">{data.overdueCount}</div>
              <div className="text-muted-foreground text-xs">Overdue</div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Inspections List */}
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Pending Inspections</h2>

          {data.pendingInspections.map((inspection) => {
            const dueDateStatus = getDueDateStatus(inspection.dueDate)
            const isActive = activeInspection === inspection.id

            return (
              <Card key={inspection.id} className="overflow-hidden">
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg leading-tight">
                        {inspection.assetName}
                      </CardTitle>
                      <CardDescription className="mt-1 text-sm">
                        {inspection.assetType} • {inspection.location}
                      </CardDescription>
                    </div>
                    <Badge variant={getPriorityColor(inspection.priority) as any}>
                      {inspection.priority}
                    </Badge>
                  </div>

                  <div className={`flex items-center gap-2 rounded-md p-2 text-sm font-medium ${dueDateStatus.bgColor} ${dueDateStatus.color}`}>
                    <IconClock className="size-4" />
                    {dueDateStatus.text}
                  </div>

                  <p className="text-muted-foreground text-sm">{inspection.description}</p>
                </CardHeader>

                {!isActive ? (
                  <CardContent className="flex flex-col gap-2 pb-4 pt-0">
                    <Button
                      size="lg"
                      className="h-12 w-full text-base"
                      onClick={() => setActiveInspection(inspection.id)}
                    >
                      Start Inspection
                    </Button>
                    <Button variant="outline" size="lg" className="h-12 w-full">
                      View Details
                    </Button>
                  </CardContent>
                ) : (
                  <CardContent className="space-y-4 pb-4 pt-0">
                    <Separator />

                    {/* Inspection Form */}
                    <Form method="post" encType="multipart/form-data" className="space-y-4">
                      <input type="hidden" name="inspectionId" value={inspection.id} />

                      {/* Photo Capture Section */}
                      <div className="space-y-3">
                        <Label className="text-base font-semibold">Photos</Label>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          capture="environment"
                          multiple
                          className="hidden"
                          onChange={handlePhotoCapture}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          className="h-12 w-full"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <IconCamera className="mr-2 size-5" />
                          Take Photo
                        </Button>

                        {photos.length > 0 && (
                          <div className="grid grid-cols-3 gap-2">
                            {photos.map((photo) => (
                              <div key={photo.id} className="relative aspect-square">
                                <img
                                  src={photo.dataUrl}
                                  alt="Inspection"
                                  className="size-full rounded-md object-cover"
                                />
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="absolute right-1 top-1 size-6"
                                  onClick={() => removePhoto(photo.id)}
                                >
                                  <IconX className="size-4" />
                                </Button>
                                <input
                                  type="hidden"
                                  name="photos"
                                  value={photo.dataUrl}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Measurements Section */}
                      <div className="space-y-2">
                        <Label htmlFor="wallThickness" className="text-base font-semibold">
                          Wall Thickness (mm)
                        </Label>
                        <Input
                          id="wallThickness"
                          name="wallThickness"
                          type="number"
                          step="0.1"
                          placeholder="Enter thickness"
                          className="h-12 text-lg"
                          inputMode="decimal"
                        />
                      </div>

                      {/* Condition Assessment */}
                      <div className="space-y-3">
                        <Label className="text-base font-semibold">Condition</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { value: "Good", color: "border-green-500 bg-green-50 dark:bg-green-950", icon: "✓" },
                            { value: "Fair", color: "border-yellow-500 bg-yellow-50 dark:bg-yellow-950", icon: "~" },
                            { value: "Poor", color: "border-orange-500 bg-orange-50 dark:bg-orange-950", icon: "!" },
                            { value: "Critical", color: "border-red-500 bg-red-50 dark:bg-red-950", icon: "✕" },
                          ].map((item) => (
                            <label
                              key={item.value}
                              className={`flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-3 transition-all ${
                                condition === item.value
                                  ? item.color
                                  : "border-muted bg-background"
                              }`}
                            >
                              <input
                                type="radio"
                                name="condition"
                                value={item.value}
                                className="sr-only"
                                checked={condition === item.value}
                                onChange={(e) => setCondition(e.target.value)}
                                required
                              />
                              <span className="text-xl">{item.icon}</span>
                              <span className="text-sm font-medium">{item.value}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Inspector Notes */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="notes" className="text-base font-semibold">
                            Inspector Notes
                          </Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={startVoiceInput}
                            disabled={isListening}
                          >
                            <IconMicrophone className={`size-4 ${isListening ? "text-red-500 animate-pulse" : ""}`} />
                          </Button>
                        </div>
                        <Textarea
                          id="notes"
                          name="notes"
                          ref={notesRef}
                          rows={4}
                          placeholder="Describe any issues, corrosion, damage, etc."
                          className="text-base"
                        />
                      </div>

                      {/* Location Tagging */}
                      <div className="space-y-2">
                        <Label className="text-base font-semibold">Location</Label>
                        {location ? (
                          <div className="bg-muted flex items-center justify-between rounded-lg p-3">
                            <div className="flex items-center gap-2">
                              <IconMapPin className="text-green-500 size-5" />
                              <div className="text-sm">
                                <div className="font-medium">Location Captured</div>
                                <div className="text-muted-foreground text-xs">
                                  {location.lat.toFixed(6)}, {location.lon.toFixed(6)}
                                </div>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setLocation(null)}
                            >
                              <IconX className="size-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            className="h-12 w-full"
                            onClick={captureLocation}
                          >
                            <IconMapPin className="mr-2 size-5" />
                            Add GPS Location
                          </Button>
                        )}
                        {location && (
                          <>
                            <input type="hidden" name="latitude" value={location.lat} />
                            <input type="hidden" name="longitude" value={location.lon} />
                          </>
                        )}
                      </div>

                      {/* Submit Button */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          className="h-14 flex-1"
                          onClick={() => {
                            setActiveInspection(null)
                            setPhotos([])
                            setCondition("")
                            setLocation(null)
                          }}
                          disabled={isSubmitting}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="lg"
                          className="h-14 flex-2 text-base font-semibold"
                          disabled={isSubmitting || !condition}
                        >
                          {isSubmitting ? (
                            <>
                              <IconLoader className="mr-2 size-5 animate-spin" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <IconCheck className="mr-2 size-5" />
                              Submit Inspection
                            </>
                          )}
                        </Button>
                      </div>
                    </Form>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>

        {/* Completed Inspections Section */}
        <Card className="mt-4">
          <CardHeader
            className="cursor-pointer"
            onClick={() => setShowCompleted(!showCompleted)}
          >
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Completed Today</CardTitle>
                <CardDescription className="text-sm">
                  {data.completedInspections.length} inspection{data.completedInspections.length !== 1 ? "s" : ""}
                </CardDescription>
              </div>
              <IconChevronDown
                className={`text-muted-foreground size-5 transition-transform ${
                  showCompleted ? "rotate-180" : ""
                }`}
              />
            </div>
          </CardHeader>

          {showCompleted && (
            <CardContent className="space-y-2 pt-0">
              {data.completedInspections.map((inspection) => (
                <div
                  key={inspection.id}
                  className="bg-muted flex items-center justify-between rounded-lg p-3"
                >
                  <div className="flex items-center gap-3">
                    <IconCheck className="text-green-500 size-5" />
                    <div>
                      <div className="text-sm font-medium">{inspection.assetName}</div>
                      <div className="text-muted-foreground text-xs">
                        {new Date(inspection.completedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    View Report
                  </Button>
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}
