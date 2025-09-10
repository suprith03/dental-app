import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import SubmissionDetail from "@/components/submission-detail"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function SubmissionDetailPage({ params }: PageProps) {
  const session = await getSession()
  const { id } = await params

  if (!session) {
    redirect("/auth/login")
  }

  if (session.role !== "admin") {
    redirect("/patient/dashboard")
  }

  return <SubmissionDetail submissionId={Number.parseInt(id)} />
}
