import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { commerceOpsApi } from '@/services/api'
import { Badge, LoadingBlock, PageHeader, TableShell, Td, Th } from '@/components/ui'

export function MerchantsPage() {
  const query = useQuery({
    queryKey: ['commerce', 'merchants'],
    queryFn: () => commerceOpsApi.listMerchants({ page: 0, size: 50 }),
  })

  return (
    <div className="space-y-6">
      <PageHeader title="Commerce Merchants" description="Cross-tenant merchant onboarding and status" />
      {query.isLoading ? <LoadingBlock /> : null}
      <TableShell>
        <table className="w-full text-sm">
          <thead>
            <tr>
              <Th>Organization</Th>
              <Th>Type</Th>
              <Th>State</Th>
              <Th>Health</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {(query.data?.content ?? []).map((row) => (
              <tr key={row.organizationId} className="border-t border-slate-100">
                <Td>{row.organizationName}</Td>
                <Td>{row.merchantType ?? '—'}</Td>
                <Td>
                  <Badge tone="info">{row.state}</Badge>
                </Td>
                <Td>{row.healthStatus}</Td>
                <Td className="text-right">
                  <Link className="text-primary-600 hover:underline" to={`/commerce/merchants/${row.organizationId}`}>
                    View
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>
    </div>
  )
}
