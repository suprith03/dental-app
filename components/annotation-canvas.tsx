"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Save, Undo, Redo, Square, Circle, ArrowRight, Pencil, Palette, Download } from "lucide-react"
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
}

interface Annotation {
  id: string
  type: "rectangle" | "circle" | "arrow" | "freehand"
  color: string
  points: number[]
  label?: string
}

interface AnnotationCanvasProps {
  submissionId: number
}

const ANNOTATION_COLORS = [
  { name: "Red - Critical", value: "#dc2626", description: "Urgent issues" },
  { name: "Orange - Warning", value: "#f59e0b", description: "Attention needed" },
  { name: "Blue - Information", value: "#2563eb", description: "General notes" },
  { name: "Green - Healthy", value: "#16a34a", description: "Good condition" },
  { name: "Purple - Follow-up", value: "#9333ea", description: "Requires monitoring" },
]

export default function AnnotationCanvas({ submissionId }: AnnotationCanvasProps) {
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [currentTool, setCurrentTool] = useState<"rectangle" | "circle" | "arrow" | "freehand">("rectangle")
  const [currentColor, setCurrentColor] = useState("#dc2626")
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentAnnotation, setCurrentAnnotation] = useState<Annotation | null>(null)
  const [history, setHistory] = useState<Annotation[][]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const router = useRouter()

  useEffect(() => {
    fetchSubmission()
  }, [submissionId])

  useEffect(() => {
    if (submission && canvasRef.current && imageRef.current) {
      loadImage()
    }
  }, [submission])

  useEffect(() => {
    redrawCanvas()
  }, [annotations])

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

  const loadImage = () => {
    if (!imageRef.current || !canvasRef.current || !submission) return

    const img = imageRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    img.onload = () => {
      // Set canvas size to match image
      const maxWidth = 800
      const maxHeight = 600
      let { width, height } = img

      if (width > maxWidth) {
        height = (height * maxWidth) / width
        width = maxWidth
      }
      if (height > maxHeight) {
        width = (width * maxHeight) / height
        height = maxHeight
      }

      canvas.width = width
      canvas.height = height

      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height)
      }
    }

    img.src = submission.imageUrl
  }

  const redrawCanvas = () => {
    if (!canvasRef.current || !imageRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Redraw image
    ctx.drawImage(imageRef.current, 0, 0, canvas.width, canvas.height)

    // Draw all annotations
    annotations.forEach((annotation) => {
      drawAnnotation(ctx, annotation)
    })
  }

  const drawAnnotation = (ctx: CanvasRenderingContext2D, annotation: Annotation) => {
    ctx.strokeStyle = annotation.color
    ctx.fillStyle = annotation.color + "20" // Semi-transparent fill
    ctx.lineWidth = 3
    ctx.lineCap = "round"
    ctx.lineJoin = "round"

    switch (annotation.type) {
      case "rectangle":
        if (annotation.points.length >= 4) {
          const [x1, y1, x2, y2] = annotation.points
          ctx.strokeRect(x1, y1, x2 - x1, y2 - y1)
          ctx.fillRect(x1, y1, x2 - x1, y2 - y1)
        }
        break

      case "circle":
        if (annotation.points.length >= 4) {
          const [x1, y1, x2, y2] = annotation.points
          const radius = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
          ctx.beginPath()
          ctx.arc(x1, y1, radius, 0, 2 * Math.PI)
          ctx.stroke()
          ctx.fill()
        }
        break

      case "arrow":
        if (annotation.points.length >= 4) {
          const [x1, y1, x2, y2] = annotation.points
          drawArrow(ctx, x1, y1, x2, y2)
        }
        break

      case "freehand":
        if (annotation.points.length >= 2) {
          ctx.beginPath()
          ctx.moveTo(annotation.points[0], annotation.points[1])
          for (let i = 2; i < annotation.points.length; i += 2) {
            ctx.lineTo(annotation.points[i], annotation.points[i + 1])
          }
          ctx.stroke()
        }
        break
    }
  }

  const drawArrow = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
    const headLength = 20
    const angle = Math.atan2(y2 - y1, x2 - x1)

    // Draw line
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()

    // Draw arrowhead
    ctx.beginPath()
    ctx.moveTo(x2, y2)
    ctx.lineTo(x2 - headLength * Math.cos(angle - Math.PI / 6), y2 - headLength * Math.sin(angle - Math.PI / 6))
    ctx.moveTo(x2, y2)
    ctx.lineTo(x2 - headLength * Math.cos(angle + Math.PI / 6), y2 - headLength * Math.sin(angle + Math.PI / 6))
    ctx.stroke()
  }

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e)
    setIsDrawing(true)

    const newAnnotation: Annotation = {
      id: Date.now().toString(),
      type: currentTool,
      color: currentColor,
      points: [pos.x, pos.y],
    }

    setCurrentAnnotation(newAnnotation)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentAnnotation) return

    const pos = getMousePos(e)

    if (currentTool === "freehand") {
      setCurrentAnnotation({
        ...currentAnnotation,
        points: [...currentAnnotation.points, pos.x, pos.y],
      })
    } else {
      setCurrentAnnotation({
        ...currentAnnotation,
        points: [currentAnnotation.points[0], currentAnnotation.points[1], pos.x, pos.y],
      })
    }
  }

  const handleMouseUp = () => {
    if (!isDrawing || !currentAnnotation) return

    setIsDrawing(false)

    // Add to annotations and history
    const newAnnotations = [...annotations, currentAnnotation]
    setAnnotations(newAnnotations)

    // Update history
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(newAnnotations)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)

    setCurrentAnnotation(null)
  }

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1)
      setAnnotations(history[historyIndex - 1])
    }
  }

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1)
      setAnnotations(history[historyIndex + 1])
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Save annotations to backend
      const response = await fetch(`/api/submissions/${submissionId}/annotate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ annotations }),
      })

      if (response.ok) {
        // Generate annotated image
        const canvas = canvasRef.current
        if (canvas) {
          const annotatedImageData = canvas.toDataURL("image/png")

          await fetch(`/api/submissions/${submissionId}/annotated-image`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageData: annotatedImageData }),
          })
        }

        router.push(`/admin/submissions/${submissionId}`)
      }
    } catch (error) {
      console.error("Failed to save annotations:", error)
    } finally {
      setSaving(false)
    }
  }

  const downloadAnnotatedImage = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement("a")
    link.download = `annotated-${submission?.name || "image"}.png`
    link.href = canvas.toDataURL()
    link.click()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading annotation interface...</p>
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/admin/submissions/${submissionId}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-primary">Image Annotation</h1>
                <p className="text-muted-foreground">Patient: {submission.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={downloadAnnotatedImage}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Annotations"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Tools Panel */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Annotation Tools</CardTitle>
                <CardDescription>Select tools and colors for marking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Drawing Tools */}
                <div>
                  <h4 className="font-medium mb-2">Drawing Tools</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={currentTool === "rectangle" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentTool("rectangle")}
                      className="flex items-center gap-2"
                    >
                      <Square className="h-4 w-4" />
                      Rectangle
                    </Button>
                    <Button
                      variant={currentTool === "circle" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentTool("circle")}
                      className="flex items-center gap-2"
                    >
                      <Circle className="h-4 w-4" />
                      Circle
                    </Button>
                    <Button
                      variant={currentTool === "arrow" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentTool("arrow")}
                      className="flex items-center gap-2"
                    >
                      <ArrowRight className="h-4 w-4" />
                      Arrow
                    </Button>
                    <Button
                      variant={currentTool === "freehand" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentTool("freehand")}
                      className="flex items-center gap-2"
                    >
                      <Pencil className="h-4 w-4" />
                      Freehand
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Color Selection */}
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Palette className="h-4 w-4" />
                    Annotation Colors
                  </h4>
                  <div className="space-y-2">
                    {ANNOTATION_COLORS.map((color) => (
                      <Button
                        key={color.value}
                        variant={currentColor === color.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentColor(color.value)}
                        className="w-full justify-start text-left"
                      >
                        <div className="w-4 h-4 rounded mr-2" style={{ backgroundColor: color.value }} />
                        <div>
                          <div className="font-medium">{color.name}</div>
                          <div className="text-xs text-muted-foreground">{color.description}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* History Controls */}
                <div>
                  <h4 className="font-medium mb-2">History</h4>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleUndo}
                      disabled={historyIndex <= 0}
                      className="flex-1 bg-transparent"
                    >
                      <Undo className="h-4 w-4 mr-1" />
                      Undo
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRedo}
                      disabled={historyIndex >= history.length - 1}
                      className="flex-1"
                    >
                      <Redo className="h-4 w-4 mr-1" />
                      Redo
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Annotation Legend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Annotation Guide</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-600 rounded"></div>
                    <span>Critical issues requiring immediate attention</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded"></div>
                    <span>Areas needing attention or monitoring</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-600 rounded"></div>
                    <span>General observations and notes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-600 rounded"></div>
                    <span>Healthy areas in good condition</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-purple-600 rounded"></div>
                    <span>Areas requiring follow-up visits</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Canvas Area */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Dental Image Annotation</CardTitle>
                <CardDescription>Click and drag to annotate areas of interest on the dental image</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg p-4 flex justify-center">
                  <div className="relative">
                    <canvas
                      ref={canvasRef}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUp}
                      className="border border-border rounded cursor-crosshair max-w-full"
                      style={{ maxHeight: "600px" }}
                    />
                    <img
                      ref={imageRef}
                      src={submission.imageUrl || "/placeholder.svg"}
                      alt="Dental image"
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                  <span>Annotations: {annotations.length}</span>
                  <span>Current tool: {currentTool}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
