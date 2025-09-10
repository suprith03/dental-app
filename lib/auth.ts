import { cookies } from "next/headers"

export async function getSession() {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get("session")

    if (!session) {
      return null
    }

    return JSON.parse(session.value)
  } catch (error) {
    return null
  }
}

export async function requireAuth(requiredRole?: string) {
  const session = await getSession()

  if (!session) {
    throw new Error("Authentication required")
  }

  if (requiredRole && session.role !== requiredRole) {
    throw new Error("Insufficient permissions")
  }

  return session
}
