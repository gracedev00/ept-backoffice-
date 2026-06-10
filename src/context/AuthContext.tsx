import { createContext, useContext, useState, useEffect, createElement, type ReactNode } from "react"
import type { User } from "@/types"

interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isAdmin: boolean
  isModerator: boolean
  login: (user: User, token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const storedToken = localStorage.getItem("ept_token")
    const storedUser = localStorage.getItem("ept_user")
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser) as User)
      } catch {
        localStorage.removeItem("ept_token")
        localStorage.removeItem("ept_user")
      }
    }
  }, [])

  const login = (user: User, token: string) => {
    setUser(user)
    setToken(token)
    localStorage.setItem("ept_token", token)
    localStorage.setItem("ept_user", JSON.stringify(user))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem("ept_token")
    localStorage.removeItem("ept_user")
    window.location.href = "/login"
  }

  const isAuthenticated = user !== null && token !== null
  const isAdmin = user?.role === "admin"
  const isModerator = user?.role === "admin" || user?.role === "moderator"

  return createElement(AuthContext.Provider, {
    value: { user, token, isAuthenticated, isAdmin, isModerator, login, logout },
    children,
  })
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
