import React from 'react'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLogin from './pages/admin/AdminLogin'
import ForgotPassword from './pages/admin/ForgotPassword'
import VerifyOTP from './pages/admin/VerifyOTP'
import ResetPassword from './pages/admin/ResetPassword'
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import Employees from './pages/admin/Employees'
import Attendance from './pages/admin/Attendance'
import Leaves from './pages/admin/Leaves'
import Tasks from './pages/admin/Tasks'
import Payroll from './pages/admin/Payroll'
import Announcements from './pages/admin/Announcements'

const App = () => {
  return (
   <BrowserRouter>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={10}
        toastOptions={{
          duration: 3000,
          style: {
            background: "#ffffff",
            color: "#0f172a",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "14px 18px",
            fontSize: "14px",
            fontWeight: "500",
            boxShadow: "0 10px 35px rgba(15, 23, 42, 0.10)",
          },
          success: {
            iconTheme: {
              primary: "#16a34a",
              secondary: "#ffffff",
            },
          },
          error: {
            iconTheme: {
              primary: "#dc2626",
              secondary: "#ffffff",
            },
          },
        }}
      />
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/admin/login" replace />}
        />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/admin/verify-otp"
          element={<VerifyOTP />}
        />

        <Route
          path="/admin/reset-password"
          element={<ResetPassword />}
        />
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<Navigate to="dashboard" replace />}
            />

            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="employees"
              element={<Employees />}
            />

            <Route
              path="attendance"
              element={<Attendance />}
            />

            <Route
              path="leaves"
              element={<Leaves />}
            />

            <Route
              path="tasks"
              element={<Tasks />}
            />

            <Route
              path="payroll"
              element={<Payroll />}
            />

            <Route
              path="announcements"
              element={<Announcements />}
            />
          </Route>
        </Route>

        {/* Invalid Routes */}
        <Route
          path="*"
          element={<Navigate to="/admin/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
