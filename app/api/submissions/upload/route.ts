import { type NextRequest, NextResponse } from "next/server"
import { createSubmission } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const name = formData.get("name") as string
    const patientId = formData.get("patientId") as string
    const email = formData.get("email") as string
    const note = formData.get("note") as string
    const userId = formData.get("userId") as string
    const image = formData.get("image") as File

    if (!name || !patientId || !email || !image) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // In production, you would:
    // 1. Save the image to a storage service (AWS S3, etc.)
    // 2. Save the submission to a database
    // 3. Generate a proper image URL

    const newSubmission = await createSubmission({
      patientId: userId,
      patientName: name,
      patientEmail: email,
      note,
      imagePath: `/placeholder.svg?height=300&width=400&query=dental image for ${name}`,
      status: "uploaded",
    })

    return NextResponse.json({
      message: "Upload successful",
      submission: newSubmission,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
