import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { hasProjects } from '@/common/api/projects'
import { ErrorFallback } from '@/common/components/feedback/ErrorFallback'
import { PageLoader } from '@/common/components/feedback/PageLoader'
import { PageLayout } from '@/common/components/layout/PageLayout'
import { ProtectedRoute } from './ProtectedRoute'

const publicRoutes: RouteObject[] = [
  {
    index: true,
    lazy: () => import('@/features/home/components/HomePage').then((m) => ({ Component: m.HomePage })),
  },
  {
    path: 'login',
    lazy: () => import('@/features/auth/components/SignInPage').then((m) => ({ Component: m.SignInPage })),
  },
]

const protectedRoutes: RouteObject[] = [
  {
    path: 'documents',
    lazy: () => import('@/features/documents/components/DocumentsPage').then((m) => ({ Component: m.DocumentsPage })),
  },
  {
    path: 'search',
    lazy: () =>
      import('@/features/conversations/components/AllDocumentsPage').then((m) => ({ Component: m.AllDocumentsPage })),
  },
  {
    path: 'documents/:documentId',
    lazy: () => import('@/features/conversations/components/DocumentPage').then((m) => ({ Component: m.DocumentPage })),
  },
  {
    path: 'how-it-works',
    lazy: () => import('@/features/home/components/guide/GuidePage').then((m) => ({ Component: m.GuidePage })),
  },
  {
    path: 'settings',
    lazy: () => import('@/features/settings/components/SettingsPage').then((m) => ({ Component: m.SettingsPage })),
    children: [
      { index: true, element: <Navigate to="/settings/account" replace /> },
      {
        path: 'account',
        lazy: () =>
          import('@/features/settings/components/AccountSettings').then((m) => ({ Component: m.AccountSettings })),
      },
      {
        path: 'notifications',
        lazy: () =>
          import('@/features/settings/components/NotificationSettings').then((m) => ({
            Component: m.NotificationSettings,
          })),
      },
    ],
  },
  ...(hasProjects
    ? [
        {
          path: 'projects/:projectId',
          lazy: () =>
            import('@/features/conversations/components/ProjectPage').then((m) => ({ Component: m.ProjectPage })),
        },
      ]
    : []),
]

export const router = createBrowserRouter([
  {
    path: '/',
    Component: PageLayout,
    HydrateFallback: PageLoader,
    errorElement: <ErrorFallback error={null} resetErrorBoundary={() => window.location.reload()} />,
    children: [
      ...publicRoutes,
      { Component: ProtectedRoute, children: protectedRoutes },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
