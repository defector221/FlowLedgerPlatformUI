export type ApiResponse<T> = {
  data: T
  message?: string
  success?: boolean
}

export type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type PlatformUser = {
  id: string
  email: string
  firstName: string
  lastName?: string | null
  roles: string[]
  permissions: string[]
}

export type LoginResponse = {
  accessToken: string
  refreshToken: string
  user: PlatformUser
}

export type DashboardSummary = {
  totalOrganizations?: number
  activeOrganizations?: number
  suspendedOrganizations?: number
  totalSubscriptions?: number
  mrr?: number
  healthStatus?: string
  plansByCount?: Record<string, number>
  orgsByStatus?: Record<string, number>
  [key: string]: unknown
}

export type OrgLifecycleStatus = 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED' | string

export type OrganizationRow = {
  id: string
  name: string
  slug?: string
  country?: string
  currency?: string
  lifecycleStatus?: OrgLifecycleStatus
  status?: OrgLifecycleStatus
  planCode?: string
  planName?: string
  createdAt?: string
  email?: string
  [key: string]: unknown
}

export type OrganizationMember = {
  id: string
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  phone?: string | null
  active?: boolean
  status?: string
  roles?: string[]
  admin?: boolean
}

export type OrganizationDetail = OrganizationRow & {
  legalName?: string | null
  gstin?: string | null
  pan?: string | null
  phone?: string | null
  website?: string | null
  billingAddress?: string | null
  shippingAddress?: string | null
  city?: string | null
  state?: string | null
  financialYearStart?: string | null
  editionCode?: string | null
  onboardingCompleted?: boolean
  primaryAdminEmail?: string | null
  primaryContactName?: string | null
  primaryContactPhone?: string | null
  users?: OrganizationMember[]
  adminUsers?: OrganizationMember[]
  counts?: {
    users?: number
    branches?: number
    warehouses?: number
    stores?: number
    products?: number
    customers?: number
    suppliers?: number
  }
}

export type CreateOrganizationRequest = {
  name: string
  country?: string
  currency?: string
  planCode?: string
  adminEmail?: string
  adminFirstName?: string
  adminLastName?: string
  seedDemo?: boolean
  demoScenario?: string
}

export type SubscriptionRow = {
  id: string
  organizationId?: string
  organizationName?: string
  planCode?: string
  planName?: string
  status?: string
  billingCycle?: string
  currentPeriodEnd?: string
  mrr?: number
  [key: string]: unknown
}

export type PlanRow = {
  id?: string
  code: string
  name: string
  description?: string
  priceMonthly?: number
  priceYearly?: number
  active?: boolean
  [key: string]: unknown
}

export type DemoScenario = {
  command: string
  organizationName?: string
  description?: string
  branchCount?: number
  storeCount?: number
  productCount?: number
  estimatedMinutes?: number
  [key: string]: unknown
}

export type DemoSeedMode = 'SKIP' | 'RESET'

export type DemoOptions = {
  enabled: boolean
  allowReset: boolean
  defaultScenario?: string
  planCode?: string
}

export type DemoSeedRequest = {
  scenario?: string
  organizationName?: string
  mode?: DemoSeedMode | string
  overrides?: Record<string, number>
}

export type DemoSeedResult = {
  organizationId?: string
  organizationName?: string
  scenario?: string
  status?: string
  message?: string
  adminEmail?: string
  counts?: {
    taxCategories?: number
    taxRules?: number
    hsnSacCodes?: number
    productsWithTaxMapping?: number
    intraStateInvoices?: number
    interStateInvoices?: number
    [key: string]: number | undefined
  }
  [key: string]: unknown
}

export type DemoSeedJob = {
  id: string
  scenario: string
  organizationName?: string
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED' | string
  stage?: string
  label?: string
  current?: number
  total?: number
  percent?: number
  stageIndex?: number
  totalStages?: number
  message?: string
  error?: string | null
  createdAt?: string
  startedAt?: string | null
  finishedAt?: string | null
  result?: DemoSeedResult
  [key: string]: unknown
}

export type AuditLogRow = {
  id: string
  actorUserId?: string
  actorEmail?: string
  actorRole?: string
  action: string
  organizationId?: string
  targetType?: string
  targetId?: string
  status?: string
  durationMs?: number
  correlationId?: string
  createdAt?: string
  [key: string]: unknown
}

export type HealthComponent = {
  name: string
  status: string
  details?: string
}

export type SystemHealth = {
  status: string
  components?: HealthComponent[]
  checkedAt?: string
  [key: string]: unknown
}

export type CommerceMerchantRow = {
  organizationId: string
  organizationName: string
  state: string
  merchantType?: string
  healthStatus?: string
  lastSyncAt?: string | null
}

export type CommerceMerchantDetail = {
  organizationId: string
  organizationName: string
  onboardingState: string
  integration?: {
    merchantType: string
    connectorType: string
    healthStatus: string
  }
  commerceEnabledStores: number
  publishedStores: number
}

export type CommerceIntegrationHealthRow = {
  organizationId: string
  organizationName: string
  merchantType: string
  connectorType: string
  healthStatus: string
  lastSyncAt?: string | null
  lastHealthCheckAt?: string | null
}
