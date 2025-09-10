import { type NextRequest, NextResponse } from "next/server"

// Mock annotated images storage
const annotatedImagesStorage: { [key: string]: string } = {}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { imageData } = await request.json()

    // Store annotated image data
    // In production, save to file system or cloud storage
    annotatedImagesStorage[id] = imageData

    console.log(`Saved annotated image for submission ${id}`)

    return NextResponse.json({
      message: "Annotated image saved successfully",
      imageUrl: `/api/submissions/${id}/annotated-image`,
    })
  } catch (error) {
    console.error("Failed to save annotated image:", error)
    return NextResponse.json({ error: "Failed to save annotated image" }, { status: 500 })
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const imageData = annotatedImagesStorage[id]

    if (!imageData) {
      return NextResponse.json({ error: "Annotated image not found" }, { status: 404 })
    }

    // Return the image data
    const base64Data = imageData.replace(/^data:image\/png;base64,/, "")
    const buffer = Buffer.from(base64Data, "base64")

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Content-Length": buffer.length.toString(),
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch annotated image" }, { status: 500 })
  }
}
