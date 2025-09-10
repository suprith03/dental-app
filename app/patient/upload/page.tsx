import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import UploadForm from "@/components/upload-form"

export default async function UploadPage() {
  const session = await getSession()

  if (!session) {
    redirect("/auth/login")
  }

  if (session.role !== "patient") {
    redirect("/admin/dashboard")
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Upload Dental Images</h1>
            <p className="text-muted-foreground">
              Please provide your dental images and information for professional review.
            </p>
          </div>
          <UploadForm userId={session.id} />
        </div>
      </div>
    </div>
  )
}
