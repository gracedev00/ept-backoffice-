import api from "./api"
import { mockUsers } from "@/data/mock"
import type { User } from "@/types"

interface LoginResponse {
  user: User
  token: string
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  try {
    const res = await api.post("/auth/login", { email, password })
    return res.data
  } catch {
    const mockUser = mockUsers.find(
      (u) => u.email === email && (u.role === "admin" || u.role === "moderator")
    )
    if (mockUser && password === "password123") {
      return { user: mockUser, token: "mock-jwt-token" }
    }
    throw new Error("Identifiants invalides")
  }
}

export async function logout(): Promise<void> {
  try {
    await api.post("/auth/logout")
  } catch {
    // noop
  }
}

export async function getMe(): Promise<User> {
  const res = await api.get("/auth/me")
  return res.data
}
