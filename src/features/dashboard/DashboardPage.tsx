import { useQuery } from '@tanstack/react-query'
import { Building2, HeartPulse, PauseCircle, Wallet } from 'lucide-react'
import { dashboardApi } from '@/services/api'
import { Badge, Card, CardContent, LoadingBlock, PageHeader } from '@/components/ui'
import { formatCurrency, formatNumber } from '@/lib/utils'

function KpiCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string
  value: string
  icon: typeof Building2
  hint?: string
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-5">
        <div className="rounded-lg bg-sky-500/10 p-2.5 text-sky-400">
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">{label}</p>
          <p className="mt-1 font-display text-2xl font-semibold text-zinc-50">{value}</p>
          {hint ? <p className="mt-1 text-xs text-zinc-500">{hint}</p> : null}
        </div>
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  const query = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: dashboardApi.summary,
  })

  const data = query.data

  return (
    <div>
      <PageHeader title="Dashboard" description="Cross-tenant KPIs and platform health at a glance." />
      {query.isLoading ? <LoadingBlock /> : null}
      {query.isError ? (
        <Card>
          <CardContent className="p-6 text-sm text-rose-400">Unable to load dashboard summary.</CardContent>
        </Card>
      ) : null}
      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Organizations"
              value={formatNumber(Number(data.totalOrganizations ?? data.tenantCount ?? 0))}
              icon={Building2}
              hint={`${formatNumber(Number(data.activeOrganizations ?? 0))} active`}
            />
            <KpiCard
              label="Suspended"
              value={formatNumber(Number(data.suspendedOrganizations ?? 0))}
              icon={PauseCircle}
            />
            <KpiCard
              label="Subscriptions"
              value={formatNumber(Number(data.totalSubscriptions ?? data.paidOrganizations ?? 0))}
              icon={Wallet}
            />
            <KpiCard
              label="Estimated MRR"
              value={formatCurrency(Number(data.mrr ?? 0))}
              icon={Wallet}
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card>
              <CardContent className="p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-zinc-100">System health</h2>
                  <Badge
                    tone={String(data.healthStatus ?? data.health ?? '').toUpperCase() === 'UP' ? 'success' : 'warning'}
                  >
                    {String(data.healthStatus ?? data.health ?? 'UNKNOWN')}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-400">
                  <HeartPulse className="size-4 text-sky-400" />
                  Aggregated from actuator and dependency checks.
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <h2 className="font-display mb-4 text-base font-semibold text-zinc-100">Orgs by status</h2>
                <div className="space-y-2">
                  {Object.entries(data.orgsByStatus ?? {}).length === 0 ? (
                    <p className="text-sm text-zinc-500">No status breakdown available.</p>
                  ) : (
                    Object.entries(data.orgsByStatus ?? {}).map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between text-sm">
                        <span className="text-zinc-400">{status}</span>
                        <span className="font-medium text-zinc-100">{formatNumber(Number(count))}</span>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  )
}
