import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { useFetcher } from "react-router"
import {
  IconUpload,
  IconFileSpreadsheet,
  IconCheck,
  IconAlertTriangle,
  IconX,
} from "@tabler/icons-react"

import { Button } from "~/components/ui/button"
import { Card, CardContent } from "~/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import { Progress } from "~/components/ui/progress"
import { cn } from "~/lib/utils"

// TypeScript Interfaces
interface UploadResult {
  fileName: string
  fileSize: number
  anomaliesFound: number
  criticalAlerts: number
  uploadedAt: Date
}

interface UploadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUploadComplete?: (result: UploadResult) => void
}

type ModalState = "default" | "processing" | "success"

export function UploadModal({ open, onOpenChange, onUploadComplete }: UploadModalProps) {
  const fetcher = useFetcher()
  const [modalState, setModalState] = useState<ModalState>("default")
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [processingMessage, setProcessingMessage] = useState("Parsing anomalies...")

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      handleFileUpload(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive, open: openFilePicker } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "text/csv": [".csv"],
      "application/pdf": [".pdf"],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: false,
    noClick: true,
    noKeyboard: true,
  })

  const handleFileUpload = (file: File) => {
    setModalState("processing")
    setUploadProgress(0)

    // Simulate upload and processing
    const messages = [
      "Parsing 15,247 anomalies...",
      "Calculating risk scores...",
      "Generating predictions...",
      "Finalizing analysis...",
    ]

    let messageIndex = 0
    let progress = 0

    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length
      setProcessingMessage(messages[messageIndex])
    }, 1500)

    const progressInterval = setInterval(() => {
      progress += Math.random() * 15
      if (progress >= 100) {
        progress = 100
        clearInterval(progressInterval)
        clearInterval(messageInterval)

        // Complete processing
        const result: UploadResult = {
          fileName: file.name,
          fileSize: file.size,
          anomaliesFound: 15247,
          criticalAlerts: 2,
          uploadedAt: new Date(),
        }

        setTimeout(() => {
          setUploadResult(result)
          setModalState("success")
          onUploadComplete?.(result)
        }, 500)
      }
      setUploadProgress(Math.min(progress, 100))
    }, 200)
  }

  const handleUploadAnother = () => {
    setModalState("default")
    setUploadResult(null)
    setUploadProgress(0)
    setProcessingMessage("Parsing anomalies...")
  }

  const handleViewDashboard = () => {
    onOpenChange(false)
    // Reset state after modal closes
    setTimeout(() => {
      setModalState("default")
      setUploadResult(null)
      setUploadProgress(0)
    }, 300)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        {modalState === "default" && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <IconUpload className="size-5" />
                Upload Inspection Reports
              </DialogTitle>
              <DialogDescription>
                Upload your .xlsx, .csv, or .pdf ILI/OSI reports to begin analysis.
              </DialogDescription>
            </DialogHeader>

            <div className="py-8">
              <div
                {...getRootProps()}
                className={cn(
                  "border-muted-foreground/25 hover:border-primary hover:bg-muted/50 relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors",
                  isDragActive && "border-primary bg-primary/5"
                )}
              >
                <input {...getInputProps()} />

                <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                  <div
                    className={cn(
                      "flex size-20 items-center justify-center rounded-full transition-colors",
                      isDragActive
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <IconUpload className="size-10" />
                  </div>

                  <div className="space-y-2">
                    <p className="text-lg font-medium">
                      {isDragActive
                        ? "Drop your file here"
                        : "Drag & drop your ILI/OSI reports here"}
                    </p>
                    <p className="text-muted-foreground text-sm">or</p>
                  </div>

                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      openFilePicker()
                    }}
                  >
                    Browse Files
                  </Button>
                </div>
              </div>

              <p className="text-muted-foreground mt-4 text-center text-sm">
                Supported formats: <span className="font-medium">.xlsx, .csv, .pdf</span> • Max
                size: <span className="font-medium">100MB</span>
              </p>
            </div>
          </>
        )}

        {modalState === "processing" && (
          <>
            <DialogHeader>
              <DialogTitle>Processing Report...</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-8">
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-lg">
                  <IconFileSpreadsheet className="size-6" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="font-medium">
                    {uploadResult?.fileName || "ILI_Report_Q4_2025.xlsx"}
                  </p>
                  <p className="text-muted-foreground text-sm">{processingMessage}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Progress value={uploadProgress} className="h-2" />
                <p className="text-muted-foreground text-center text-xs">
                  {uploadProgress.toFixed(0)}% complete
                </p>
              </div>

              <div className="bg-muted/50 space-y-1 rounded-lg p-4 text-sm">
                <div className="flex items-start gap-2">
                  <div className="text-primary mt-0.5">
                    {uploadProgress > 25 ? <IconCheck className="size-4" /> : "○"}
                  </div>
                  <span
                    className={cn(
                      uploadProgress > 25 ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    Parsing 15,247 anomalies
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="text-primary mt-0.5">
                    {uploadProgress > 50 ? <IconCheck className="size-4" /> : "○"}
                  </div>
                  <span
                    className={cn(
                      uploadProgress > 50 ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    Calculating risk scores
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="text-primary mt-0.5">
                    {uploadProgress > 75 ? <IconCheck className="size-4" /> : "○"}
                  </div>
                  <span
                    className={cn(
                      uploadProgress > 75 ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    Generating predictions
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {modalState === "success" && uploadResult && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <IconCheck className="text-green-500 size-6" />
                Upload Complete
              </DialogTitle>
              <DialogDescription>
                Your report has been successfully processed.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-6">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="bg-green-100 dark:bg-green-950 flex size-16 items-center justify-center rounded-full">
                  <IconCheck className="text-green-600 dark:text-green-400 size-8" />
                </div>
              </div>

              <Card className="bg-muted/50">
                <CardContent className="space-y-3 p-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">File Name:</span>
                    <span className="font-medium">{uploadResult.fileName}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">File Size:</span>
                    <span className="font-medium">{formatFileSize(uploadResult.fileSize)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Anomalies Found:</span>
                    <span className="text-green-600 dark:text-green-400 font-semibold">
                      {uploadResult.anomaliesFound.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">New Critical Alerts:</span>
                    <div className="flex items-center gap-2">
                      <IconAlertTriangle className="text-red-500 size-4" />
                      <span className="text-red-600 dark:text-red-400 font-semibold">
                        {uploadResult.criticalAlerts}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Uploaded:</span>
                    <span className="font-medium">
                      {uploadResult.uploadedAt.toLocaleString()}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {uploadResult.criticalAlerts > 0 && (
                <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30">
                  <CardContent className="flex items-start gap-3 p-4">
                    <IconAlertTriangle className="text-red-600 dark:text-red-400 size-5 shrink-0" />
                    <div className="space-y-1">
                      <p className="text-red-900 dark:text-red-100 text-sm font-medium">
                        Critical Alerts Detected
                      </p>
                      <p className="text-red-700 dark:text-red-300 text-xs">
                        {uploadResult.criticalAlerts} assets require immediate attention. Review
                        the Alerts page for details.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleUploadAnother}>
                Upload Another
              </Button>
              <Button onClick={handleViewDashboard}>View Dashboard</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
