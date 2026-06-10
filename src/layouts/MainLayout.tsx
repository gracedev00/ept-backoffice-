import { Outlet, Navigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import Sidebar from "./Sidebar"
import Header from "./Header"

export default function MainLayout() {
  const { isAuthenticated, isAdmin, isModerator } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin && !isModerator) {
    return <Navigate to="/unauthorized" replace />
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
