import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/features/auth/auth'
import { LoginPage } from '@/features/auth/LoginPage'
import { IamCompletePage } from '@/features/auth/IamCompletePage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { OrganizationsPage } from '@/features/organizations/OrganizationsPage'
import { OrganizationWizardPage } from '@/features/organizations/OrganizationWizardPage'
import { OrganizationDetailPage } from '@/features/organizations/OrganizationDetailPage'
import { SubscriptionsPage } from '@/features/subscriptions/SubscriptionsPage'
import { DemoCenterPage } from '@/features/demo/DemoCenterPage'
import { AuditLogsPage } from '@/features/audit/AuditLogsPage'
import { SystemHealthPage } from '@/features/health/SystemHealthPage'
import { MerchantsPage } from '@/features/commerce/MerchantsPage'
import { MerchantDetailPage } from '@/features/commerce/MerchantDetailPage'
import { IntegrationHealthPage } from '@/features/commerce/IntegrationHealthPage'
import { StubPage } from '@/features/stub/StubPage'

function stub(title: string) {
  return <StubPage title={title} />
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/auth/iam/complete',
    element: <IamCompletePage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'organizations', element: <OrganizationsPage /> },
      { path: 'organizations/new', element: <OrganizationWizardPage /> },
      { path: 'organizations/:id', element: <OrganizationDetailPage /> },
      { path: 'subscriptions', element: <SubscriptionsPage /> },
      { path: 'demo', element: <DemoCenterPage /> },
      { path: 'operations', element: stub('Operations') },
      { path: 'jobs', element: stub('Jobs') },
      { path: 'analytics', element: stub('Analytics') },
      { path: 'developer', element: stub('Developer Center') },
      { path: 'settings', element: stub('Platform Settings') },
      { path: 'audit', element: <AuditLogsPage /> },
      { path: 'monitoring', element: stub('Monitoring') },
      { path: 'notifications', element: stub('Notifications') },
      { path: 'feature-flags', element: stub('Feature Flags') },
      { path: 'api-explorer', element: stub('API Explorer') },
      { path: 'health', element: <SystemHealthPage /> },
      { path: 'commerce/merchants', element: <MerchantsPage /> },
      { path: 'commerce/merchants/:organizationId', element: <MerchantDetailPage /> },
      { path: 'commerce/integrations', element: <IntegrationHealthPage /> },
      { path: 'support', element: stub('Support Center') },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
