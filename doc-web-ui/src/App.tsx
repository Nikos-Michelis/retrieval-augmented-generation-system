import { RouterProvider } from 'react-router'
import { APP_NAME } from '@/common/utils/appName'
import { AuthProvider } from '@/features/auth/context/AuthContext'
import { router } from './app/routes'

export function App() {
  return (
    <AuthProvider>
      <title>{APP_NAME}</title>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
