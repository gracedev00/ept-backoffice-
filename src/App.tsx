import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "sonner"
import { AuthProvider } from "@/context/AuthContext"
import AdminLayout from "@/layouts/MainLayout"
import Login from "@/pages/Login"
import Dashboard from "@/pages/Dashboard"
import Users from "@/pages/Users"
import Contents from "@/pages/Contents"
import Groups from "@/pages/Groups"
import Pastoral from "@/pages/Pastoral"
import Courses from "@/pages/Courses"
import Forum from "@/pages/Forum"
import Organigramme from "@/pages/Organigramme"
import Payments from "@/pages/Payments"
import Notifications from "@/pages/Notifications"
import Settings from "@/pages/Settings"
import TypeUsers from "@/pages/TypeUsers"
import ForgotPassword from "@/pages/ForgotPassword"
import ResetPassword from "@/pages/ResetPassword"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="users" element={<Users />} />
              <Route path="contents" element={<Contents />} />
              <Route path="groups" element={<Groups />} />
              <Route path="pastoral" element={<Pastoral />} />
              <Route path="courses" element={<Courses />} />
              <Route path="forum" element={<Forum />} />
              <Route path="organigramme" element={<Organigramme />} />
              <Route path="payments" element={<Payments />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="type-users" element={<TypeUsers />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
          <Toaster richColors />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
