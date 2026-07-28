import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { organizationsApi } from '@/services/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import {
  Badge,
  Button,
  Card,
  CardContent,
  LoadingBlock,
  PageHeader,
  TableShell,
  Td,
  Th,
} from '@/components/ui'
import type { OrgLifecycleStatus } from '@/types/api'

function statusTone(status?: string) {
  const s = (status || '').toUpperCase()
  if (s === 'ACTIVE') return 'success' as const
  if (s === 'SUSPENDED') return 'warning' as const
  if (s === 'ARCHIVED') return 'neutral' as const
  return 'info' as const
}

function Field({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-zinc-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-zinc-100">{value == null || value === '' ? '—' : value}</dd>
    </div>
  )
}

export function OrganizationDetailPage() {
  const { id = '' } = useParams()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['organizations', id],
    queryFn: () => organizationsApi.get(id),
    enabled: !!id,
  })

  const statusMutation = useMutation({
    mutationFn: (status: OrgLifecycleStatus) => organizationsApi.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Organization status updated')
      void queryClient.invalidateQueries({ queryKey: ['organizations', id] })
      void queryClient.invalidateQueries({ queryKey: ['organizations'] })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Failed to update status')),
  })

  const purgeMutation = useMutation({
    mutationFn: (confirmName: string) => organizationsApi.purge(id, confirmName),
    onSuccess: (result) => {
      toast.success(`Deleted ${result.name}`)
      window.location.href = '/organizations'
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Failed to delete organization')),
  })

  const org = query.data
  const status = (org?.lifecycleStatus || org?.status || 'ACTIVE') as OrgLifecycleStatus
  const suspended = status.toUpperCase() === 'SUSPENDED'
  const counts = org?.counts

  const requestPurge = () => {
    if (!org) return
    const typed = window.prompt(
      `Permanently delete "${org.name}" and all its DB data?\n\nType the exact organization name to confirm:`,
    )
    if (typed == null) return
    if (typed.trim() !== org.name) {
      toast.error('Name did not match — delete cancelled')
      return
    }
    purgeMutation.mutate(typed.trim())
  }

  return (
    <div>
      <PageHeader
        title={org?.name || 'Organization'}
        description={org ? `Tenant detail · ${org.id}` : 'Loading organization…'}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/organizations"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/60 px-4 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
            >
              <ArrowLeft className="size-4" />
              Back
            </Link>
            {org ? (
              <>
                <Button
                  variant={suspended ? 'default' : 'outline'}
                  loading={statusMutation.isPending}
                  onClick={() => statusMutation.mutate(suspended ? 'ACTIVE' : 'SUSPENDED')}
                >
                  {suspended ? 'Resume' : 'Suspend'}
                </Button>
                <Button variant="destructive" loading={purgeMutation.isPending} onClick={requestPurge}>
                  Delete
                </Button>
              </>
            ) : null}
          </div>
        }
      />

      {query.isLoading ? <LoadingBlock /> : null}
      {query.isError ? (
        <Card>
          <CardContent className="p-5 text-sm text-rose-400">
            {getApiErrorMessage(query.error, 'Failed to load organization')}
          </CardContent>
        </Card>
      ) : null}

      {org ? (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={statusTone(status)}>{status}</Badge>
                {org.planName || org.planCode ? (
                  <Badge tone="info">{org.planName || org.planCode}</Badge>
                ) : null}
                {org.editionCode ? <Badge tone="neutral">{String(org.editionCode)}</Badge> : null}
              </div>
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Primary admin email" value={org.primaryAdminEmail || org.email} />
                <Field label="Primary contact" value={org.primaryContactName} />
                <Field label="Contact phone" value={org.primaryContactPhone || org.phone} />
                <Field label="Organization email" value={org.email} />
                <Field label="Phone" value={org.phone} />
                <Field label="Website" value={org.website} />
                <Field label="Legal name" value={org.legalName} />
                <Field label="GSTIN" value={org.gstin} />
                <Field label="PAN" value={org.pan} />
                <Field label="Country / currency" value={[org.country, org.currency].filter(Boolean).join(' · ')} />
                <Field label="City / state" value={[org.city, org.state].filter(Boolean).join(', ')} />
                <Field label="Financial year start" value={org.financialYearStart} />
                <Field label="Created" value={formatDate(org.createdAt)} />
                <Field label="Onboarding" value={org.onboardingCompleted ? 'Completed' : 'Pending'} />
                <Field label="Subscription" value={org.subscriptionStatus || '—'} />
              </dl>
              {(org.billingAddress || org.shippingAddress) && (
                <dl className="grid gap-4 sm:grid-cols-2">
                  <Field label="Billing address" value={org.billingAddress} />
                  <Field label="Shipping address" value={org.shippingAddress} />
                </dl>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ['Users', counts?.users],
              ['Branches', counts?.branches],
              ['Warehouses', counts?.warehouses],
              ['Stores', counts?.stores],
              ['Products', counts?.products],
              ['Customers', counts?.customers],
            ].map(([label, value]) => (
              <Card key={String(label)}>
                <CardContent className="p-4">
                  <p className="text-xs text-zinc-500">{label}</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-zinc-100">
                    {value == null ? '—' : Number(value).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="p-5">
              <p className="mb-3 text-sm font-medium text-zinc-200">Users & roles</p>
              <TableShell>
                <thead>
                  <tr>
                    <Th>Name</Th>
                    <Th>Email</Th>
                    <Th>Phone</Th>
                    <Th>Roles</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 bg-zinc-950/40">
                  {(org.users ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                        No users found for this organization.
                      </td>
                    </tr>
                  ) : (
                    (org.users ?? []).map((user) => (
                      <tr key={user.id} className="hover:bg-zinc-900/60">
                        <Td>
                          <div className="font-medium text-zinc-100">{user.fullName || '—'}</div>
                          {user.admin ? <Badge tone="info">Admin</Badge> : null}
                        </Td>
                        <Td>{user.email}</Td>
                        <Td>{user.phone || '—'}</Td>
                        <Td>
                          <div className="flex flex-wrap gap-1">
                            {(user.roles ?? []).length === 0
                              ? '—'
                              : (user.roles ?? []).map((role) => (
                                  <Badge key={role} tone="neutral">
                                    {role}
                                  </Badge>
                                ))}
                          </div>
                        </Td>
                        <Td>
                          <Badge tone={user.active === false ? 'warning' : 'success'}>
                            {user.status || (user.active === false ? 'INACTIVE' : 'ACTIVE')}
                          </Badge>
                        </Td>
                      </tr>
                    ))
                  )}
                </tbody>
              </TableShell>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
