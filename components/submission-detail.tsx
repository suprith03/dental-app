"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Edit, User, Mail, Calendar, Hash, FileText, Download } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import ReportGenerator from "./report-generator"

interface Submission {
  id: number
  patientId: string
  name: string
  email: string
  note: string
  imageUrl: string
  status: "uploaded" | "annotated" | "reported"
  uploadDate: string
  reportUrl?: string
}

interface SubmissionDetailProps {
  submissionId: number
}

export default function SubmissionDetail({ submissionId }: SubmissionDetailProps) {
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [loading, setLoading] = useState(true)
  const [adminNotes, setAdminNotes] = useState("")
  const [savingNotes, setSavingNotes] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchSubmission()
  }, [submissionId])

  const fetchSubmission = async () => {
    try {
      const response = await fetch("/api/submissions")
      if (response.ok) {
        const data = await response.json()
        const found = data.submissions.find((s: Submission) => s.id === submissionId)
        if (found) {
          setSubmission(found)
        } else {
          router.push("/admin/dashboard")
        }
      }
    } catch (error) {
      console.error("Failed to fetch submission:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveNotes = async () => {
    setSavingNotes(true)
    try {
      // In production, save notes to database
      console.log("Saving admin notes:", adminNotes)
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Failed to save notes:", error)
    } finally {
      setSavingNotes(false)
    }
  }

  const handleAnnotate = () => {
    router.push(`/admin/annotate/${submissionId}`)
  }

  const handleGenerateReport = async () => {
    try {
      const response = await fetch(`/api/reports/generate/${submissionId}`, {
        method: "POST",
      })
      if (response.ok) {
        // Refresh submission data
        fetchSubmission()
      }
    } catch (error) {
      console.error("Failed to generate report:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "uploaded":
        return "bg-blue-100 text-blue-800"
      case "annotated":
        return "bg-yellow-100 text-yellow-800"
      case "reported":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "uploaded":
        return "Pending Review"
      case "annotated":
        return "Annotated"
      case "reported":
        return "Report Generated"
      default:
        return status
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading submission...</p>
      </div>
    )
  }

  if (!submission) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Submission not found</p>
          <Link href="/admin/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-primary">Submission Review</h1>
              <p className="text-muted-foreground">Patient: {submission.name}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient Information */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Patient Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge className={getStatusColor(submission.status)}>{getStatusText(submission.status)}</Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Name:</span>
                    <span>{submission.name}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Patient ID:</span>
                    <span>{submission.patientId}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Email:</span>
                    <span>{submission.email}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Uploaded:</span>
                    <span>{new Date(submission.uploadDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {submission.note && (
                  <div>
                    <Label className="text-sm font-medium">Patient Notes:</Label>
                    <p className="text-sm text-muted-foreground mt-1 p-3 bg-muted rounded">{submission.note}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Admin Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Admin Notes</CardTitle>
                <CardDescription>Add your observations and recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Textarea
                    placeholder="Enter your notes and observations..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={6}
                  />
                </div>
                <Button onClick={handleSaveNotes} disabled={savingNotes} className="w-full">
                  {savingNotes ? "Saving..." : "Save Notes"}
                </Button>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={handleAnnotate}
                  className="w-full flex items-center gap-2"
                  variant={submission.status === "uploaded" ? "default" : "outline"}
                >
                  <Edit className="h-4 w-4" />
                  {submission.status === "uploaded" ? "Start Annotation" : "Edit Annotation"}
                </Button>

                <Button
                  onClick={handleGenerateReport}
                  className="w-full flex items-center gap-2"
                  variant={submission.status === "annotated" ? "default" : "outline"}
                  disabled={submission.status === "uploaded"}
                >
                  <FileText className="h-4 w-4" />
                  Generate Report
                </Button>

                {submission.reportUrl && (
                  <Button asChild variant="outline" className="w-full flex items-center gap-2 bg-transparent">
                    <a href={submission.reportUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4" />
                      Download Report
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* PDF Report Generation */}
            <ReportGenerator
              submissionId={submissionId}
              currentStatus={submission.status}
              onReportGenerated={fetchSubmission}
            />
          </div>

          {/* Image Display */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Dental Images</CardTitle>
                <CardDescription>Original patient submission</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg p-4">
                  <img
                    src={submission.imageUrl || "/placeholder.svg"}
                    alt={`Dental images for ${submission.name}`}
                    className="w-full h-auto max-h-96 object-contain mx-auto rounded"
                  />
                </div>

                <div className="mt-4 flex justify-center">
                  <Button variant="outline" asChild>
                    <a
                      href={submission.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download Original
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
