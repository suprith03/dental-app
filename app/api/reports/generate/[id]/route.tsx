import { type NextRequest, NextResponse } from "next/server"

const submissions = [
  {
    id: 1,
    patientId: "P001",
    name: "John Doe",
    email: "patient@dental.com",
    note: "Experiencing some sensitivity in upper molars",
    imageUrl: "/placeholder.svg?key=apjpt",
    status: "reported",
    uploadDate: "2024-01-15T10:30:00Z",
    reportUrl: "/api/reports/1/download",
  },
]

interface Annotation {
  id: string
  type: "rectangle" | "circle" | "arrow" | "freehand"
  color: string
  points: number[]
  label?: string
}

// Mock annotations storage
const annotationsStorage: { [key: string]: Annotation[] } = {}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const submissionId = Number.parseInt(id)

    const submission = submissions.find((s) => s.id === submissionId)
    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    const annotations = annotationsStorage[id] || []

    const reportData = await generatePDFReport(submission, annotations)

    const submissionIndex = submissions.findIndex((s) => s.id === submissionId)
    if (submissionIndex !== -1) {
      submissions[submissionIndex] = {
        ...submissions[submissionIndex],
        status: "reported" as const,
        reportUrl: `/api/reports/${id}/download`,
      }
    }

    return NextResponse.json({
      message: "Report generated successfully",
      reportUrl: `/api/reports/${id}/download`,
      submission: submissions[submissionIndex],
    })
  } catch (error) {
    console.error("Failed to generate report:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}

async function generatePDFReport(submission: any, annotations: Annotation[]) {

  const reportHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Oral Health Screening Report - ${submission.name}</title>
      <style>
        body {
          font-family: 'Arial', sans-serif;
          margin: 0;
          padding: 20px;
          background-color: #f8fafc;
        }
        .report-container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          padding: 30px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: bold;
        }
        .header p {
          margin: 5px 0 0 0;
          font-size: 16px;
          opacity: 0.9;
        }
        .patient-info {
          padding: 20px;
          background: #f8fafc;
          border-bottom: 1px solid #e5e7eb;
        }
        .info-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .info-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .info-label {
          font-weight: 600;
          color: #374151;
        }
        .content {
          padding: 30px;
        }
        .section {
          margin-bottom: 30px;
        }
        .section-title {
          font-size: 18px;
          font-weight: bold;
          color: #1f2937;
          margin-bottom: 15px;
          padding-bottom: 8px;
          border-bottom: 2px solid #6366f1;
        }
        .images-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin: 20px 0;
        }
        .image-container {
          text-align: center;
        }
        .image-container img {
          max-width: 100%;
          height: 200px;
          object-fit: contain;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: #f9fafb;
        }
        .image-label {
          font-weight: 600;
          margin-top: 10px;
          color: #374151;
        }
        .findings {
          background: #f8fafc;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #6366f1;
        }
        .finding-item {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
          padding: 8px;
          background: white;
          border-radius: 6px;
        }
        .color-indicator {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .recommendations {
          background: #ecfdf5;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #10b981;
        }
        .recommendation-item {
          margin-bottom: 8px;
          padding-left: 20px;
          position: relative;
        }
        .recommendation-item:before {
          content: "•";
          color: #10b981;
          font-weight: bold;
          position: absolute;
          left: 0;
        }
        .footer {
          background: #1f2937;
          color: white;
          padding: 20px;
          text-align: center;
          font-size: 14px;
        }
        .date-generated {
          margin-top: 20px;
          text-align: right;
          color: #6b7280;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="report-container">
        <div class="header">
          <h1>Oral Health Screening Report</h1>
          <p>Professional Dental Assessment</p>
        </div>
        
        <div class="patient-info">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Name:</span>
              <span>${submission.name}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Patient ID:</span>
              <span>${submission.patientId}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Date:</span>
              <span>${new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div class="content">
          <div class="section">
            <h2 class="section-title">Screening Report</h2>
            
            <div class="images-grid">
              <div class="image-container">
                <img src="${submission.imageUrl}" alt="Original dental image" />
                <div class="image-label">Original Image</div>
              </div>
              <div class="image-container">
                <img src="/api/submissions/${submission.id}/annotated-image" alt="Annotated dental image" />
                <div class="image-label">Annotated Image</div>
              </div>
            </div>
          </div>

          ${
            submission.note
              ? `
          <div class="section">
            <h2 class="section-title">Patient Notes</h2>
            <div class="findings">
              <p>${submission.note}</p>
            </div>
          </div>
          `
              : ""
          }

          <div class="section">
            <h2 class="section-title">Clinical Findings</h2>
            <div class="findings">
              ${generateFindings(annotations)}
            </div>
          </div>

          <div class="section">
            <h2 class="section-title">Treatment Recommendations</h2>
            <div class="recommendations">
              ${generateRecommendations(annotations)}
            </div>
          </div>

          <div class="date-generated">
            Report generated on: ${new Date().toLocaleString()}
          </div>
        </div>

        <div class="footer">
          <p>This report was generated by the Dental Care Portal system.</p>
          <p>For questions about this report, please contact your dental care provider.</p>
        </div>
      </div>
    </body>
    </html>
  `

  return reportHTML
}

function generateFindings(annotations: Annotation[]) {
  if (annotations.length === 0) {
    return '<div class="finding-item"><span>No specific findings marked during annotation.</span></div>'
  }

  const colorMeanings: { [key: string]: string } = {
    "#dc2626": "Critical - Requires immediate attention",
    "#f59e0b": "Warning - Needs monitoring or treatment",
    "#2563eb": "Information - General observation",
    "#16a34a": "Healthy - Good condition noted",
    "#9333ea": "Follow-up - Requires future monitoring",
  }

  const findings = annotations
    .map((annotation) => {
      const meaning = colorMeanings[annotation.color] || "Marked area of interest"
      return `
      <div class="finding-item">
        <div class="color-indicator" style="background-color: ${annotation.color}"></div>
        <span>${annotation.type.charAt(0).toUpperCase() + annotation.type.slice(1)} annotation: ${meaning}</span>
      </div>
    `
    })
    .join("")

  return findings
}

function generateRecommendations(annotations: Annotation[]) {
  const recommendations = []

  const colorCounts = annotations.reduce(
    (acc, annotation) => {
      acc[annotation.color] = (acc[annotation.color] || 0) + 1
      return acc
    },
    {} as { [key: string]: number },
  )

  if (colorCounts["#dc2626"]) {
    recommendations.push("Schedule immediate consultation for critical areas identified")
    recommendations.push("Consider urgent treatment planning for marked regions")
  }

  if (colorCounts["#f59e0b"]) {
    recommendations.push("Monitor warning areas closely during next visit")
    recommendations.push("Consider preventive treatment for areas of concern")
  }

  if (colorCounts["#9333ea"]) {
    recommendations.push("Schedule follow-up appointment in 3-6 months")
    recommendations.push("Continue regular monitoring of marked areas")
  }

  if (colorCounts["#16a34a"]) {
    recommendations.push("Maintain current oral hygiene routine for healthy areas")
  }

  if (recommendations.length === 0) {
    recommendations.push("Continue regular dental checkups and maintain good oral hygiene")
    recommendations.push("Schedule routine follow-up as recommended by your dental provider")
  }

  return recommendations.map((rec) => `<div class="recommendation-item">${rec}</div>`).join("")
}
