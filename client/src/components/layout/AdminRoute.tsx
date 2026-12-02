import { Navigate, Outlet } from 'react-router-dom'
import { useApp } from '@/context/app-context'

// Only admins may open the nested routes; everyone else goes back to the dashboard.
function AdminRoute() {
  const { currentUser } = useApp()
  return currentUser?.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}

export default AdminRoute
