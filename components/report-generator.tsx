"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FileText, Download, CheckCircle, AlertCircle } from "lucide-react"

interface ReportGeneratorProps {
  submissionId: number
  currentStatus: string
  onReportGenerated?: () => void
}

export default function ReportGenerator({ submissionId, currentStatus, onReportGenerated }: ReportGeneratorProps) {
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleGenerateReport = async () => {
    setGenerating(true)
    setError("")
    setSuccess(false)

    try {
      const response = await fetch(`/api/reports/generate/${submissionId}`, {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(true)
        onReportGenerated?.()
      } else {
        setError(data.error || "Failed to generate report")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setGenerating(false)
    }
  }

  const canGenerateReport = currentStatus === "annotated"
  const reportExists = currentStatus === "reported"

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          PDF Report Generation
        </CardTitle>
        <CardDescription>Generate a comprehensive dental assessment report</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>Report generated successfully! You can now download it.</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          {!canGenerateReport && !reportExists && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Please complete the image annotation before generating a report.</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleGenerateReport}
              disabled={!canGenerateReport || generating}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              {generating ? "Generating..." : reportExists ? "Regenerate Report" : "Generate Report"}
            </Button>

            {reportExists && (
              <Button variant="outline" asChild className="flex items-center gap-2 bg-transparent">
                <a href={`/api/reports/${submissionId}/download`} target="_blank" rel="noopener noreferrer">
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
              </Button>
            )}
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          <h4 className="font-medium mb-2">Report will include:</h4>
          <ul className="space-y-1 list-disc list-inside">
            <li>Patient information and details</li>
            <li>Original and annotated dental images</li>
            <li>Clinical findings based on annotations</li>
            <li>Treatment recommendations</li>
            <li>Professional assessment summary</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
