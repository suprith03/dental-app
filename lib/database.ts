// Simple in-memory database simulation for the dental app
export interface User {
  id: string
  email: string
  password: string
  name: string
  role: "patient" | "admin"
  createdAt: string
}

export interface Submission {
  id: string
  patientId: string
  patientName: string
  patientEmail: string
  note: string
  imagePath: string
  status: "uploaded" | "annotated" | "reported"
  annotations?: any[]
  annotatedImagePath?: string
  reportPath?: string
  adminNotes?: string
  createdAt: string
  updatedAt: string
}

// In-memory storage
const users: User[] = [
  {
    id: "1",
    email: "admin@dental.com",
    password: "admin123",
    name: "Dr. Smith",
    role: "admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    email: "patient@example.com",
    password: "patient123",
    name: "John Doe",
    role: "patient",
    createdAt: new Date().toISOString(),
  },
]

const submissions: Submission[] = [
  {
    id: "1",
    patientId: "2",
    patientName: "John Doe",
    patientEmail: "patient@example.com",
    note: "Routine checkup - experiencing some sensitivity",
    imagePath: "/dental-x-ray.jpg",
    status: "uploaded",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

// User operations
export async function getUsers(): Promise<User[]> {
  console.log("[v0] Getting users, count:", users.length)
  return [...users]
}

export async function getUserByEmail(email: string): Promise<User | null> {
  console.log("[v0] Getting user by email:", email)
  const user = users.find((user) => user.email === email) || null
  console.log("[v0] User found:", user ? "Yes" : "No")
  return user
}

export async function getUserById(id: string): Promise<User | null> {
  return users.find((user) => user.id === id) || null
}

export async function createUser(userData: Omit<User, "id" | "createdAt">): Promise<User> {
  const newUser: User = {
    ...userData,
    id: (users.length + 1).toString(),
    createdAt: new Date().toISOString(),
  }
  users.push(newUser)
  console.log("[v0] Created new user:", newUser.email)
  return newUser
}

// Submission operations
export async function getSubmissions(): Promise<Submission[]> {
  return [...submissions]
}

export async function getSubmissionById(id: string): Promise<Submission | null> {
  return submissions.find((sub) => sub.id === id) || null
}

export async function getSubmissionsByPatientId(patientId: string): Promise<Submission[]> {
  return submissions.filter((sub) => sub.patientId === patientId)
}

export async function createSubmission(
  submissionData: Omit<Submission, "id" | "createdAt" | "updatedAt">,
): Promise<Submission> {
  const newSubmission: Submission = {
    ...submissionData,
    id: (submissions.length + 1).toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  submissions.push(newSubmission)
  return newSubmission
}

export async function updateSubmission(id: string, updates: Partial<Submission>): Promise<Submission | null> {
  const index = submissions.findIndex((sub) => sub.id === id)

  if (index === -1) return null

  submissions[index] = {
    ...submissions[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }

  return submissions[index]
}
