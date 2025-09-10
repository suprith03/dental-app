import { type NextRequest, NextResponse } from "next/server"
import { getUserByEmail, createUser } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role } = await request.json()

    console.log("[v0] Registration attempt:", { name, email, role })

    const existingUser = await getUserByEmail(email)
    if (existingUser) {
      console.log("[v0] User already exists:", email)
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    const newUser = await createUser({
      email,
      password, 
      name,
      role,
    })

    console.log("[v0] User created successfully:", newUser.id)

    return NextResponse.json({
      message: "Registration successful",
      user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role },
    })
  } catch (error) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
