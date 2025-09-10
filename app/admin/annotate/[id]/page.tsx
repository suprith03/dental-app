import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import AnnotationCanvas from "@/components/annotation-canvas"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AnnotatePage({ params }: PageProps) {
  const session = await getSession()
  const { id } = await params

  if (!session) {
    redirect("/auth/login")
  }

  if (session.role !== "admin") {
    redirect("/patient/dashboard")
  }

  return <AnnotationCanvas submissionId={Number.parseInt(id)} />
}
