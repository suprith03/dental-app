import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import PatientDashboard from "@/components/patient-dashboard"

export default async function PatientDashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect("/auth/login")
  }

  if (session.role !== "patient") {
    redirect("/admin/dashboard")
  }

  return <PatientDashboard user={session} />
}
