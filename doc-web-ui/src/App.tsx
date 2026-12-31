import { RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth/context/AuthContext'
import { router } from './app/routes'

export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
