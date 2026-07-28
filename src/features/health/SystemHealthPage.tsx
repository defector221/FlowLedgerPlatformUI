import { useQuery } from '@tanstack/react-query'
import { healthApi } from '@/services/api'
import { Badge, Card, CardContent, LoadingBlock, PageHeader } from '@/components/ui'
import { formatDate } from '@/lib/utils'

function toneFor(status?: string) {
  const s = (status || '').toUpperCase()
  if (s === 'UP' || s === 'HEALTHY' || s === 'OK') return 'success' as const
  if (s === 'DOWN' || s === 'UNHEALTHY' || s === 'OUT_OF_SERVICE') return 'danger' as const
  return 'warning' as const
}

export function SystemHealthPage() {
  const query = useQuery({
    queryKey: ['health'],
    queryFn: healthApi.get,
    refetchInterval: 30_000,
  })

  const data = query.data
  const components = data?.components ?? []

  return (
    <div>
      <PageHeader title="System Health" description="Live dependency and actuator health checks." />

      {query.isLoading ? <LoadingBlock /> : null}

      {data ? (
        <>
          <Card className="mb-6">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">Overall status</p>
                <p className="mt-1 font-display text-2xl font-semibold text-zinc-50">{data.status}</p>
                {data.checkedAt ? (
                  <p className="mt-1 text-xs text-zinc-500">Checked {formatDate(String(data.checkedAt))}</p>
                ) : null}
              </div>
              <Badge tone={toneFor(data.status)} className="text-xs">
                {data.status}
              </Badge>
            </CardContent>
          </Card>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {components.length === 0 ? (
              <Card>
                <CardContent className="p-5 text-sm text-zinc-500">No component details returned.</CardContent>
              </Card>
            ) : (
              components.map((component) => (
                <Card key={component.name}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-zinc-100">{component.name}</p>
                      <Badge tone={toneFor(component.status)}>{component.status}</Badge>
                    </div>
                    {component.details ? <p className="mt-3 text-sm text-zinc-400">{component.details}</p> : null}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </>
      ) : null}

      {query.isError ? (
        <Card>
          <CardContent className="p-6 text-sm text-rose-400">Unable to load system health.</CardContent>
        </Card>
      ) : null}
    </div>
  )
}
