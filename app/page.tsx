import { redirect } from "next/navigation"
import { cookies } from "next/headers"

export default async function HomePage() {
  const cookieStore = await cookies()
  const session = cookieStore.get("session")

  if (session) {
    const userData = JSON.parse(session.value)
    if (userData.role === "admin") {
      redirect("/admin/dashboard")
    } else {
      redirect("/patient/dashboard")
    }
  }

  redirect("/auth/login")
}
