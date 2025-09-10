import { type NextRequest, NextResponse } from "next/server"

// Mock annotations storage
const annotationsStorage: { [key: string]: any[] } = {}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { annotations } = await request.json()

    // Store annotations
    annotationsStorage[id] = annotations

    // Update submission status to 'annotated'
    // In production, update the database
    console.log(`Saved ${annotations.length} annotations for submission ${id}`)

    return NextResponse.json({
      message: "Annotations saved successfully",
      count: annotations.length,
    })
  } catch (error) {
    console.error("Failed to save annotations:", error)
    return NextResponse.json({ error: "Failed to save annotations" }, { status: 500 })
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const annotations = annotationsStorage[id] || []

    return NextResponse.json({ annotations })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch annotations" }, { status: 500 })
  }
}
