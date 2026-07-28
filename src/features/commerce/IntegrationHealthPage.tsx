import { useQuery } from '@tanstack/react-query'
import { commerceOpsApi } from '@/services/api'
import { LoadingBlock, PageHeader, TableShell, Td, Th } from '@/components/ui'

export function IntegrationHealthPage() {
  const query = useQuery({
    queryKey: ['commerce', 'integration-health'],
    queryFn: () => commerceOpsApi.integrationHealth(),
    refetchInterval: 30_000,
  })

  return (
    <div className="space-y-6">
      <PageHeader title="Integration Health" description="Partner connector health across tenants" />
      {query.isLoading ? <LoadingBlock /> : null}
      <TableShell>
        <table className="w-full text-sm">
          <thead>
            <tr>
              <Th>Organization</Th>
              <Th>Type</Th>
              <Th>Connector</Th>
              <Th>Health</Th>
              <Th>Last sync</Th>
            </tr>
          </thead>
          <tbody>
            {(query.data ?? []).map((row) => (
              <tr key={row.organizationId} className="border-t border-slate-100">
                <Td>{row.organizationName}</Td>
                <Td>{row.merchantType}</Td>
                <Td>{row.connectorType}</Td>
                <Td>{row.healthStatus}</Td>
                <Td>{row.lastSyncAt ?? '—'}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>
    </div>
  )
}
