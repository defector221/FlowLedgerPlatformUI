import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { commerceOpsApi } from '@/services/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { Badge, Button, Card, CardContent, LoadingBlock, PageHeader, Select } from '@/components/ui'

export function MerchantDetailPage() {
  const { organizationId = '' } = useParams()
  const queryClient = useQueryClient()
  const [merchantType, setMerchantType] = useState<'FLOWLEDGER' | 'PARTNER'>('FLOWLEDGER')
  const query = useQuery({
    queryKey: ['commerce', 'merchant', organizationId],
    queryFn: () => commerceOpsApi.getMerchant(organizationId),
    enabled: Boolean(organizationId),
  })

  const activate = useMutation({
    mutationFn: () => commerceOpsApi.activate(organizationId),
    onSuccess: () => {
      toast.success('Merchant activated')
      void queryClient.invalidateQueries({ queryKey: ['commerce'] })
    },
    onError: (e) => toast.error(getApiErrorMessage(e, 'Activate failed')),
  })

  const suspend = useMutation({
    mutationFn: () => commerceOpsApi.suspend(organizationId),
    onSuccess: () => {
      toast.success('Merchant suspended')
      void queryClient.invalidateQueries({ queryKey: ['commerce'] })
    },
    onError: (e) => toast.error(getApiErrorMessage(e, 'Suspend failed')),
  })

  const onboard = useMutation({
    mutationFn: () => commerceOpsApi.onboard(organizationId, { merchantType }),
    onSuccess: () => {
      toast.success('Merchant onboarded')
      void queryClient.invalidateQueries({ queryKey: ['commerce'] })
    },
    onError: (e) => toast.error(getApiErrorMessage(e, 'Onboard failed')),
  })

  const data = query.data

  return (
    <div className="space-y-6">
      <PageHeader
        title={data?.organizationName ?? 'Merchant'}
        description={organizationId}
        actions={
          <Link
            to="/commerce/merchants"
            className="inline-flex h-10 items-center rounded-lg border border-zinc-700 bg-zinc-900/60 px-4 text-sm font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            Back
          </Link>
        }
      />
      {query.isLoading ? <LoadingBlock /> : null}
      {data ? (
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="flex flex-wrap gap-2">
              <Badge tone="info">{data.onboardingState}</Badge>
              {data.integration ? <Badge tone="neutral">{data.integration.merchantType}</Badge> : null}
            </div>
            <p className="text-sm text-zinc-400">
              Commerce-enabled stores: {data.commerceEnabledStores} · Published: {data.publishedStores}
            </p>
            {!data.integration ? (
              <div className="max-w-xs space-y-2">
                <p className="text-sm font-medium text-zinc-300">Merchant type</p>
                <Select
                  value={merchantType}
                  onChange={(e) => setMerchantType(e.target.value as 'FLOWLEDGER' | 'PARTNER')}
                >
                  <option value="FLOWLEDGER">FlowLedger (ERP-owned catalog)</option>
                  <option value="PARTNER">Partner (connector-owned catalog)</option>
                </Select>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {!data.integration ? (
                <Button onClick={() => onboard.mutate()} disabled={onboard.isPending}>
                  Onboard merchant
                </Button>
              ) : null}
              <Button onClick={() => activate.mutate()} disabled={activate.isPending}>
                Activate LIVE
              </Button>
              <Button variant="outline" onClick={() => suspend.mutate()} disabled={suspend.isPending}>
                Suspend
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
