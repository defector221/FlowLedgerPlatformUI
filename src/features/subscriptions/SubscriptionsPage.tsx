import { useQuery } from '@tanstack/react-query'
import { subscriptionsApi } from '@/services/api'
import {
  Badge,
  Card,
  CardContent,
  LoadingBlock,
  PageHeader,
  TableShell,
  Td,
  Th,
} from '@/components/ui'
import { formatCurrency, formatDate } from '@/lib/utils'

export function SubscriptionsPage() {
  const subscriptionsQuery = useQuery({
    queryKey: ['subscriptions'],
    queryFn: subscriptionsApi.list,
  })
  const plansQuery = useQuery({
    queryKey: ['plans'],
    queryFn: subscriptionsApi.plans,
  })

  const subscriptions = subscriptionsQuery.data ?? []
  const plans = plansQuery.data ?? []
  const loading = subscriptionsQuery.isLoading || plansQuery.isLoading

  return (
    <div>
      <PageHeader title="Subscriptions" description="Tenant billing plans and active subscriptions." />

      {loading ? <LoadingBlock /> : null}

      {!loading ? (
        <div className="space-y-8">
          <section>
            <h2 className="font-display mb-3 text-base font-semibold text-zinc-100">Plans</h2>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {plans.length === 0 ? (
                <Card>
                  <CardContent className="p-5 text-sm text-zinc-500">No plans returned.</CardContent>
                </Card>
              ) : (
                plans.map((plan) => (
                  <Card key={plan.code}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-zinc-100">{plan.name}</p>
                          <p className="text-xs text-zinc-500">{plan.code}</p>
                        </div>
                        <Badge tone={plan.active === false ? 'neutral' : 'info'}>
                          {plan.active === false ? 'Inactive' : 'Active'}
                        </Badge>
                      </div>
                      {plan.description ? <p className="mt-3 text-sm text-zinc-400">{plan.description}</p> : null}
                      <p className="mt-4 text-sm text-zinc-300">
                        {formatCurrency(Number(plan.priceMonthly ?? 0))}
                        <span className="text-zinc-500"> / mo</span>
                      </p>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>

          <section>
            <h2 className="font-display mb-3 text-base font-semibold text-zinc-100">Subscriptions</h2>
            <TableShell>
              <thead>
                <tr>
                  <Th>Organization</Th>
                  <Th>Plan</Th>
                  <Th>Status</Th>
                  <Th>Cycle</Th>
                  <Th>Period end</Th>
                  <Th>MRR</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 bg-zinc-950/40">
                {subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                      No subscriptions found.
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((row) => (
                    <tr key={row.id} className="hover:bg-zinc-900/60">
                      <Td>{row.organizationName || row.organizationId || '—'}</Td>
                      <Td>{row.planName || row.planCode || '—'}</Td>
                      <Td>
                        <Badge tone="info">{row.status || '—'}</Badge>
                      </Td>
                      <Td>{row.billingCycle || '—'}</Td>
                      <Td>{formatDate(row.currentPeriodEnd)}</Td>
                      <Td>{formatCurrency(Number(row.mrr ?? 0))}</Td>
                    </tr>
                  ))
                )}
              </tbody>
            </TableShell>
          </section>
        </div>
      ) : null}
    </div>
  )
}
