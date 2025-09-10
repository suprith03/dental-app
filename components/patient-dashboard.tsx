"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Upload, FileText, Download, LogOut } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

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

interface PatientDashboardProps {
  user: {
    id: number
    name: string
    email: string
    role: string
  }
}

export default function PatientDashboard({ user }: PatientDashboardProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchSubmissions()
  }, [])

  const fetchSubmissions = async () => {
    try {
      const response = await fetch("/api/submissions")
      if (response.ok) {
        const data = await response.json()
        setSubmissions(data.submissions.filter((s: Submission) => s.email === user.email))
      }
    } catch (error) {
      console.error("Failed to fetch submissions:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      router.push("/auth/login")
    } catch (error) {
      console.error("Logout failed:", error)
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
        return "Under Review"
      case "annotated":
        return "Annotated"
      case "reported":
        return "Report Ready"
      default:
        return status
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary">Patient Portal</h1>
              <p className="text-muted-foreground">Welcome back, {user.name}</p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2 bg-transparent">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>Upload new dental images or view your submissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Link href="/patient/upload">
                  <Button className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Upload New Images
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Submissions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Your Submissions
              </CardTitle>
              <CardDescription>Track the status of your dental image submissions</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Loading submissions...</p>
                </div>
              ) : submissions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No submissions yet</p>
                  <Link href="/patient/upload">
                    <Button>Upload Your First Images</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <div key={submission.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-card-foreground">{submission.name}</h3>
                          <p className="text-sm text-muted-foreground">Patient ID: {submission.patientId}</p>
                          <p className="text-sm text-muted-foreground">
                            Uploaded: {new Date(submission.uploadDate).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className={getStatusColor(submission.status)}>{getStatusText(submission.status)}</Badge>
                      </div>

                      {submission.note && <p className="text-sm text-muted-foreground mb-3">Note: {submission.note}</p>}

                      <div className="flex items-center gap-2">
                        {submission.imageUrl && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={submission.imageUrl} target="_blank" rel="noopener noreferrer">
                              View Image
                            </a>
                          </Button>
                        )}

                        {submission.reportUrl && (
                          <Button size="sm" className="flex items-center gap-2" asChild>
                            <a href={submission.reportUrl} target="_blank" rel="noopener noreferrer">
                              <Download className="h-4 w-4" />
                              Download Report
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
