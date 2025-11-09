import { useState } from "react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import {
  IconFileCheck,
  IconLoader,
  IconFileText,
  IconDownload,
  IconX,
} from "@tabler/icons-react"

import { Button } from "~/components/ui/button"
import { Card, CardContent } from "~/components/ui/card"
import { Checkbox } from "~/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Separator } from "~/components/ui/separator"

// TypeScript Interfaces
interface ReportSection {
  id: string
  label: string
  checked: boolean
  description?: string
}

interface ReportConfig {
  title: string
  recipient: "Internal Management" | "Regulatory Body" | "Field Team"
  sections: ReportSection[]
}

interface ReportGeneratorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type ModalState = "configure" | "generating" | "complete"

export function ReportGeneratorModal({ open, onOpenChange }: ReportGeneratorModalProps) {
  const [modalState, setModalState] = useState<ModalState>("configure")
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    title: "Quarterly Integrity Report - Q4 2025",
    recipient: "Internal Management",
    sections: [
      {
        id: "executive",
        label: "Executive Summary & ROI",
        checked: true,
        description: "High-level overview with financial impact",
      },
      {
        id: "high-risk",
        label: "High-Risk Asset Details (12 assets)",
        checked: true,
        description: "Detailed profiles of critical assets",
      },
      {
        id: "heatmap",
        label: "Full Risk Assessment Heatmap",
        checked: true,
        description: "Visual risk distribution across facility",
      },
      {
        id: "corrosion",
        label: "Corrosion Trend Analysis",
        checked: true,
        description: "Historical and predictive corrosion data",
      },
      {
        id: "schedule",
        label: "Recommended Inspection Schedule",
        checked: true,
        description: "AI-optimized inspection calendar",
      },
      {
        id: "anomaly",
        label: "Full Anomaly Data (15,247 items)",
        checked: false,
        description: "Complete anomaly dataset (may increase file size)",
      },
    ],
  })

  const handleSectionToggle = (sectionId: string) => {
    setReportConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId ? { ...section, checked: !section.checked } : section
      ),
    }))
  }

  const handleSelectAll = (checked: boolean) => {
    setReportConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((section) => ({ ...section, checked })),
    }))
  }

  const allSelected = reportConfig.sections.every((s) => s.checked)
  const someSelected = reportConfig.sections.some((s) => s.checked)

  const generatePDF = () => {
    const doc = new jsPDF()
    const selectedSections = reportConfig.sections.filter((s) => s.checked)
    
    // Title Page
    doc.setFontSize(24)
    doc.setTextColor(30, 58, 138) // blue-900
    doc.text(reportConfig.title, 105, 40, { align: "center" })
    
    doc.setFontSize(12)
    doc.setTextColor(100, 116, 139) // slate-500
    doc.text("API 580/581 Compliance Report", 105, 50, { align: "center" })
    
    doc.setFontSize(10)
    doc.setTextColor(0, 0, 0)
    doc.text(`Prepared for: ${reportConfig.recipient}`, 20, 70)
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 80)
    doc.text(`Pages: ~${estimatedPages}`, 20, 90)
    
    // Table of Contents
    doc.setFontSize(16)
    doc.text("Table of Contents", 20, 110)
    doc.setFontSize(10)
    
    let yPos = 120
    selectedSections.forEach((section, index) => {
      doc.text(`${index + 1}. ${section.label}`, 25, yPos)
      yPos += 7
    })
    
    // Add new page for each section
    selectedSections.forEach((section, index) => {
      doc.addPage()
      
      // Section Header
      doc.setFontSize(18)
      doc.setTextColor(30, 58, 138)
      doc.text(`${index + 1}. ${section.label}`, 20, 20)
      
      doc.setFontSize(10)
      doc.setTextColor(100, 116, 139)
      if (section.description) {
        doc.text(section.description, 20, 30)
      }
      
      // Section Content (mock data)
      doc.setFontSize(10)
      doc.setTextColor(0, 0, 0)
      
      if (section.id === "executive") {
        doc.text("Total Annual Savings: $485,000", 20, 45)
        doc.text("ROI: 342%", 20, 55)
        doc.text("Deferred Inspections: 127", 20, 65)
        doc.text("Operational Efficiency Gain: 31%", 20, 75)
      } else if (section.id === "high-risk") {
        autoTable(doc, {
          startY: 40,
          head: [["Asset ID", "Risk Level", "Next Inspection", "Priority"]],
          body: [
            ["PIPE-001", "Critical", "2025-11-15", "Urgent"],
            ["TANK-042", "High", "2025-11-20", "High"],
            ["VALVE-127", "High", "2025-12-01", "High"],
            ["PIPE-089", "Medium", "2025-12-15", "Medium"],
            ["TANK-023", "Medium", "2026-01-05", "Medium"],
          ],
        })
      } else if (section.id === "corrosion") {
        doc.text("Average Corrosion Rate: 0.12 mm/year", 20, 45)
        doc.text("Predicted Failure Risk (5yr): 8.3%", 20, 55)
        doc.text("Assets Requiring Attention: 23", 20, 65)
      } else {
        doc.text(`${section.label} content would be generated here.`, 20, 45)
        doc.text("This section includes detailed analysis and recommendations.", 20, 55)
      }
    })
    
    // Footer on all pages
    const pageCount = doc.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(150, 150, 150)
      doc.text(
        `Page ${i} of ${pageCount}`,
        105,
        doc.internal.pageSize.height - 10,
        { align: "center" }
      )
    }
    
    return doc
  }

  const handleGenerate = () => {
    setModalState("generating")

    // Generate PDF with slight delay for UX
    setTimeout(() => {
      try {
        generatePDF()
        setModalState("complete")
      } catch (error) {
        console.error("PDF generation failed:", error)
        alert("Failed to generate PDF. Please try again.")
        setModalState("configure")
      }
    }, 2000)
  }

  const handleDownload = () => {
    try {
      const doc = generatePDF()
      const filename = reportConfig.title.replace(/\s+/g, "_") + ".pdf"
      doc.save(filename)
      
      // Reset and close after successful download
      handleClose()
    } catch (error) {
      console.error("PDF download failed:", error)
      alert("Failed to download PDF. Please try again.")
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    // Reset state after modal closes
    setTimeout(() => {
      setModalState("configure")
    }, 300)
  }

  const selectedCount = reportConfig.sections.filter((s) => s.checked).length
  const estimatedPages = selectedCount * 2

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        {modalState === "configure" && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <IconFileText className="size-5" />
                Generate Comprehensive Integrity Report
              </DialogTitle>
              <DialogDescription>
                Select the sections to include in your API 580/581 compliant PDF report.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-6 py-4 md:grid-cols-2">
              {/* LEFT COLUMN - Report Configuration */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">Report Sections</Label>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="select-all"
                        checked={allSelected}
                        onCheckedChange={handleSelectAll}
                      />
                      <Label
                        htmlFor="select-all"
                        className="text-sm font-normal cursor-pointer"
                      >
                        Select All
                      </Label>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    {reportConfig.sections.map((section) => (
                      <div key={section.id} className="flex items-start gap-3">
                        <Checkbox
                          id={section.id}
                          checked={section.checked}
                          onCheckedChange={() => handleSectionToggle(section.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <Label
                            htmlFor={section.id}
                            className="cursor-pointer font-medium leading-tight"
                          >
                            {section.label}
                          </Label>
                          {section.description && (
                            <p className="text-muted-foreground mt-0.5 text-xs">
                              {section.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="report-title">Report Title</Label>
                    <Input
                      id="report-title"
                      value={reportConfig.title}
                      onChange={(e) =>
                        setReportConfig((prev) => ({ ...prev, title: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recipient">Recipient</Label>
                    <Select
                      value={reportConfig.recipient}
                      onValueChange={(value) =>
                        setReportConfig((prev) => ({
                          ...prev,
                          recipient: value as ReportConfig["recipient"],
                        }))
                      }
                    >
                      <SelectTrigger id="recipient">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Internal Management">Internal Management</SelectItem>
                        <SelectItem value="Regulatory Body">Regulatory Body</SelectItem>
                        <SelectItem value="Field Team">Field Team</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="bg-muted rounded-lg p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Sections selected:</span>
                    <span className="font-medium">{selectedCount} of {reportConfig.sections.length}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-muted-foreground">Estimated pages:</span>
                    <span className="font-medium">~{estimatedPages}</span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN - Live Preview */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">Report Preview</Label>
                
                <Card className="overflow-hidden border-2">
                  <div className="bg-linear-to-br from-blue-50 to-slate-100 dark:from-blue-950 dark:to-slate-900 p-8">
                    <div className="space-y-6">
                      {/* Mock Logo */}
                      <div className="flex justify-center">
                        <div className="bg-primary/10 flex size-16 items-center justify-center rounded-full">
                          <IconFileText className="text-primary size-8" />
                        </div>
                      </div>

                      {/* Title */}
                      <div className="space-y-2 text-center">
                        <h3 className="text-xl font-bold">{reportConfig.title}</h3>
                        <p className="text-muted-foreground text-sm">
                          API 580/581 Compliance Report
                        </p>
                      </div>

                      <Separator />

                      {/* Details */}
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Prepared for:</span>
                          <span className="font-medium">{reportConfig.recipient}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Date:</span>
                          <span className="font-medium">
                            {new Date().toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Pages:</span>
                          <span className="font-medium">~{estimatedPages}</span>
                        </div>
                      </div>

                      <Separator />

                      {/* Contents Preview */}
                      <div className="space-y-2">
                        <p className="text-sm font-medium">This report includes:</p>
                        <ul className="text-muted-foreground space-y-1 text-xs">
                          {reportConfig.sections
                            .filter((s) => s.checked)
                            .slice(0, 4)
                            .map((section) => (
                              <li key={section.id} className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span>{section.label}</span>
                              </li>
                            ))}
                          {selectedCount > 4 && (
                            <li className="text-muted-foreground/60 text-xs">
                              ... and {selectedCount - 4} more sections
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <CardContent className="bg-muted/50 p-4">
                    <p className="text-muted-foreground text-center text-xs">
                      Preview of cover page • Full report will be generated as PDF
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handleGenerate} disabled={selectedCount === 0}>
                <IconFileCheck className="mr-2 size-4" />
                Generate Report
              </Button>
            </DialogFooter>
          </>
        )}

        {modalState === "generating" && (
          <>
            <DialogHeader>
              <DialogTitle>Generating Report...</DialogTitle>
            </DialogHeader>

            <div className="flex flex-col items-center justify-center space-y-6 py-12">
              <div className="relative">
                <IconLoader className="text-primary size-16 animate-spin" />
              </div>

              <div className="space-y-2 text-center">
                <p className="text-lg font-medium">Generating PDF... this may take a moment.</p>
                <p className="text-muted-foreground text-sm">
                  Compiling 12 high-risk profiles and 5-year projections...
                </p>
              </div>

              <div className="w-full max-w-md space-y-2">
                <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
                  <div className="bg-primary h-full w-2/3 animate-pulse rounded-full" />
                </div>
                <p className="text-muted-foreground text-center text-xs">
                  Processing {selectedCount} sections
                </p>
              </div>
            </div>
          </>
        )}

        {modalState === "complete" && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <IconFileCheck className="text-green-500 size-6" />
                Report Ready
              </DialogTitle>
              <DialogDescription>
                {reportConfig.title.replace(/\s+/g, "_")}.pdf is ready for download.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-8">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="bg-green-100 dark:bg-green-950 flex size-20 items-center justify-center rounded-full">
                  <IconFileCheck className="text-green-600 dark:text-green-400 size-10" />
                </div>

                <div className="space-y-2 text-center">
                  <p className="text-lg font-medium">Your report has been generated successfully!</p>
                  <p className="text-muted-foreground text-sm">
                    File size: ~{(estimatedPages * 0.3).toFixed(1)} MB • {estimatedPages} pages
                  </p>
                </div>
              </div>

              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Report Title:</span>
                      <span className="font-medium">{reportConfig.title}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Recipient:</span>
                      <span className="font-medium">{reportConfig.recipient}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Sections:</span>
                      <span className="font-medium">{selectedCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Generated:</span>
                      <span className="font-medium">
                        {new Date().toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Close
              </Button>
              <Button onClick={handleDownload}>
                <IconDownload className="mr-2 size-4" />
                Download Report
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
