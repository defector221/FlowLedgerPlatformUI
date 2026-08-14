import { api } from '@/lib/api-client'
import { unwrapApi, unwrapList, unwrapPageResponse } from '@/lib/api-response'
import type {
  AuditLogRow,
  CreateOrganizationRequest,
  DashboardSummary,
  DemoOptions,
  DemoScenario,
  DemoSeedJob,
  DemoSeedRequest,
  LoginResponse,
  OrganizationDetail,
  OrganizationRow,
  OrgLifecycleStatus,
  PlanRow,
  PlatformUser,
  SubscriptionRow,
  SystemHealth,
  CommerceMerchantRow,
  CommerceMerchantDetail,
  CommerceIntegrationHealthRow,
} from '@/types/api'

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then((r) => unwrapApi<LoginResponse>(r)),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }).then((r) => unwrapApi<LoginResponse>(r)),
  me: () => api.get('/auth/me').then((r) => unwrapApi<PlatformUser>(r)),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  iamStatus: () => api.get('/auth/iam/status').then((r) => unwrapApi<{ enabled: boolean; productCode: string }>(r)),
  iamLoginUrl: () =>
    api.get('/auth/iam/login-url', { withCredentials: true }).then((r) => unwrapApi<{ loginUrl: string }>(r)),
  iamClaim: (code: string) =>
    api
      .post('/auth/iam/claim', { code }, { withCredentials: true })
      .then((r) => unwrapApi<LoginResponse & { authMode?: string }>(r)),
  iamRefresh: () =>
    api
      .post('/auth/iam/refresh', {}, { withCredentials: true })
      .then((r) => unwrapApi<LoginResponse & { authMode?: string }>(r)),
  iamLogoutUrl: () =>
    api.get('/auth/iam/logout-url', { withCredentials: true }).then((r) => unwrapApi<{ logoutUrl: string }>(r)),
}

export const dashboardApi = {
  summary: () => api.get('/dashboard/summary').then((r) => unwrapApi<DashboardSummary>(r)),
}

export const organizationsApi = {
  list: (params?: { page?: number; size?: number; q?: string }) =>
    api.get('/organizations', { params }).then((r) => unwrapPageResponse<OrganizationRow>(r)),
  get: (id: string) => api.get(`/organizations/${id}`).then((r) => unwrapApi<OrganizationDetail>(r)),
  create: (payload: CreateOrganizationRequest) =>
    api.post('/organizations', payload).then((r) => unwrapApi<OrganizationRow>(r)),
  updateStatus: (id: string, status: OrgLifecycleStatus) =>
    api.patch(`/organizations/${id}/status`, { status }).then((r) => unwrapApi<OrganizationRow>(r)),
  purge: (id: string, confirmName: string) =>
    api.delete(`/organizations/${id}`, { data: { confirmName } }).then((r) =>
      unwrapApi<{ id: string; name: string; deleted: boolean }>(r),
    ),
}

export const subscriptionsApi = {
  list: () => api.get('/subscriptions').then((r) => unwrapList<SubscriptionRow>(r)),
  plans: () => api.get('/plans').then((r) => unwrapList<PlanRow>(r)),
}

export const demoApi = {
  scenarios: () => api.get('/demo/scenarios').then((r) => unwrapList<DemoScenario>(r)),
  options: () => api.get('/demo/options').then((r) => unwrapApi<DemoOptions>(r)),
  seed: (payload: DemoSeedRequest) =>
    api.post('/demo/seed', payload).then((r) => unwrapApi<DemoSeedJob>(r)),
  jobs: () => api.get('/demo/jobs').then((r) => unwrapList<DemoSeedJob>(r)),
  job: (id: string) => api.get(`/demo/jobs/${id}`).then((r) => unwrapApi<DemoSeedJob>(r)),
}

export const auditApi = {
  list: (params?: { page?: number; size?: number }) =>
    api.get('/audit', { params }).then((r) => unwrapPageResponse<AuditLogRow>(r)),
}

export const healthApi = {
  get: () => api.get('/health').then((r) => unwrapApi<SystemHealth>(r)),
}

export const commerceOpsApi = {
  listMerchants: (params?: { page?: number; size?: number }) =>
    api.get('/commerce/merchants', { params }).then((r) => unwrapPageResponse<CommerceMerchantRow>(r)),
  getMerchant: (organizationId: string) =>
    api.get(`/commerce/merchants/${organizationId}`).then((r) => unwrapApi<CommerceMerchantDetail>(r)),
  onboard: (organizationId: string, payload: { merchantType: string; connectorType?: string }) =>
    api.post(`/commerce/merchants/${organizationId}/onboard`, payload).then((r) => unwrapApi<unknown>(r)),
  activate: (organizationId: string) =>
    api.put(`/commerce/merchants/${organizationId}/activate`).then((r) => unwrapApi<unknown>(r)),
  suspend: (organizationId: string) =>
    api.put(`/commerce/merchants/${organizationId}/suspend`).then((r) => unwrapApi<unknown>(r)),
  integrationHealth: () =>
    api.get('/commerce/integrations/health').then((r) => unwrapApi<CommerceIntegrationHealthRow[]>(r)),
}
