"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      console.log("[v0] Attempting login for:", email)
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      console.log("[v0] Login response status:", response.status)
      const data = await response.json()
      console.log("[v0] Login response data:", data)

      if (response.ok) {
        console.log("[v0] Login successful, redirecting...")
        setTimeout(() => {
          if (data.user.role === "admin") {
            router.push("/admin/dashboard")
          } else {
            router.push("/patient/dashboard")
          }
        }, 100)
      } else {
        console.log("[v0] Login failed:", data.error)
        setError(data.error || "Login failed")
      }
    } catch (err) {
      console.error("[v0] Login network error:", err)
      setError(`Network error: ${err.message}. Please check the console for details.`)
    } finally {
      setLoading(false)
    }
  }

  const loginAsAdmin = () => {
    setEmail("admin@dental.com")
    setPassword("admin123")
  }

  const loginAsPatient = () => {
    setEmail("patient@example.com")
    setPassword("patient123")
  }

  const autoLogin = async (testEmail: string, testPassword: string) => {
    setEmail(testEmail)
    setPassword(testPassword)
    setError("")

    // Trigger login automatically
    setTimeout(async () => {
      const event = { preventDefault: () => {} } as React.FormEvent
      await handleSubmit(event)
    }, 100)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary">Dental Care Portal</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-muted rounded-lg">
            <h3 className="font-semibold text-sm mb-2">Test Credentials:</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span>Admin: admin@dental.com / admin123</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => autoLogin("admin@dental.com", "admin123")}
                  disabled={loading}
                >
                  {loading ? "..." : "Login"}
                </Button>
              </div>
              <div className="flex justify-between items-center">
                <span>Patient: patient@example.com / patient123</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => autoLogin("patient@example.com", "patient123")}
                  disabled={loading}
                >
                  {loading ? "..." : "Login"}
                </Button>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              {"Don't have an account? "}
              <Link href="/auth/register" className="text-accent hover:underline">
                Register here
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
