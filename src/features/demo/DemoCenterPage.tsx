import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { demoApi } from '@/services/api'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  LoadingBlock,
  PageHeader,
  Select,
} from '@/components/ui'
import { formatNumber } from '@/lib/utils'
import type { DemoSeedJob, DemoSeedMode, DemoSeedRequest } from '@/types/api'

function isActiveStatus(status?: string) {
  return status === 'QUEUED' || status === 'RUNNING'
}

function statusTone(status?: string): 'neutral' | 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'COMPLETED':
      return 'success'
    case 'FAILED':
      return 'danger'
    case 'SKIPPED':
      return 'warning'
    case 'RUNNING':
    case 'QUEUED':
      return 'info'
    default:
      return 'neutral'
  }
}

export function DemoCenterPage() {
  const queryClient = useQueryClient()
  const scenariosQuery = useQuery({
    queryKey: ['demo', 'scenarios'],
    queryFn: demoApi.scenarios,
  })
  const optionsQuery = useQuery({
    queryKey: ['demo', 'options'],
    queryFn: demoApi.options,
  })
  const [scenario, setScenario] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [mode, setMode] = useState<DemoSeedMode>('SKIP')
  const [activeJobId, setActiveJobId] = useState<string | null>(null)
  const toastedJobRef = useRef<string | null>(null)

  const allowReset = optionsQuery.data?.allowReset === true
  const scenarios = scenariosQuery.data ?? []
  const selectedScenario = scenarios.find((s) => s.command === scenario)

  useEffect(() => {
    if (!selectedScenario) return
    setOrganizationName((prev) => {
      if (prev.trim()) return prev
      return selectedScenario.organizationName || ''
    })
  }, [selectedScenario])

  const jobsQuery = useQuery({
    queryKey: ['demo', 'jobs'],
    queryFn: demoApi.jobs,
    refetchInterval: (query) => {
      const rows = query.state.data ?? []
      return rows.some((j) => isActiveStatus(j.status)) || activeJobId ? 2000 : false
    },
  })

  const jobQuery = useQuery({
    queryKey: ['demo', 'job', activeJobId],
    queryFn: () => demoApi.job(activeJobId!),
    enabled: !!activeJobId,
    refetchInterval: (query) => (isActiveStatus(query.state.data?.status) ? 2000 : false),
  })

  const activeJob: DemoSeedJob | undefined =
    jobQuery.data ?? jobsQuery.data?.find((j) => j.id === activeJobId)

  useEffect(() => {
    if (!activeJob || isActiveStatus(activeJob.status)) return
    if (toastedJobRef.current === activeJob.id) return
    toastedJobRef.current = activeJob.id
    void queryClient.invalidateQueries({ queryKey: ['demo', 'jobs'] })
    if (activeJob.status === 'FAILED') {
      toast.error(activeJob.error || activeJob.message || 'Demo seed failed')
      return
    }
    if (activeJob.status === 'SKIPPED') {
      toast.message(activeJob.message || 'Organization already exists — skipped')
      return
    }
    const name = activeJob.result?.organizationName || activeJob.organizationName || activeJob.scenario
    toast.success(activeJob.message || `Seeded ${name}`)
  }, [activeJob, queryClient])

  const seedMutation = useMutation({
    mutationFn: demoApi.seed,
    onSuccess: (job) => {
      toastedJobRef.current = null
      setActiveJobId(job.id)
      void queryClient.invalidateQueries({ queryKey: ['demo', 'jobs'] })
      toast.message(`Seed job queued for ${job.organizationName || job.scenario}`)
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Demo seed failed')),
  })

  const jobs = jobsQuery.data ?? []
  const seeding = seedMutation.isPending || isActiveStatus(activeJob?.status)
  const resetBlocked = mode === 'RESET' && !allowReset

  const runSeed = (command: string, orgNameOverride?: string) => {
    if (resetBlocked) {
      toast.error('Reset is disabled. Set flowledger.demo.allow-reset=true, or use a new organization name with Skip.')
      return
    }
    const name = (orgNameOverride ?? organizationName).trim()
    const payload: DemoSeedRequest = {
      scenario: command,
      mode,
      organizationName: name || undefined,
    }
    seedMutation.mutate(payload)
  }

  return (
    <div>
      <PageHeader
        title="Demo Center"
        description={`Browse scenarios and seed demo tenants for sales or QA. Seeds run in the background with live progress.${
          optionsQuery.data?.planCode ? ` New orgs use the ${optionsQuery.data.planCode === 'BUSINESS' ? 'Pro' : optionsQuery.data.planCode} plan.` : ''
        }`}
      />

      <Card className="mb-6">
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1 space-y-1.5">
              <Label htmlFor="scenario">Scenario</Label>
              <Select
                id="scenario"
                value={scenario}
                onChange={(e) => {
                  const next = e.target.value
                  setScenario(next)
                  const match = scenarios.find((s) => s.command === next)
                  setOrganizationName(match?.organizationName || '')
                }}
                disabled={scenariosQuery.isLoading || seeding}
              >
                <option value="">Select a scenario</option>
                {scenarios.map((item) => (
                  <option key={item.command} value={item.command}>
                    {item.organizationName || item.command}
                  </option>
                ))}
              </Select>
            </div>
            <div className="min-w-[220px] flex-1 space-y-1.5">
              <Label htmlFor="orgName">Organization name</Label>
              <Input
                id="orgName"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder={selectedScenario?.organizationName || 'Default scenario name'}
                disabled={seeding}
              />
            </div>
            <div className="min-w-[160px] space-y-1.5">
              <Label htmlFor="mode">If org exists</Label>
              <Select
                id="mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as DemoSeedMode)}
                disabled={seeding}
              >
                <option value="SKIP">Skip</option>
                <option value="RESET">Reset (fresh copy)</option>
              </Select>
            </div>
            <Button
              loading={seedMutation.isPending}
              disabled={!scenario || seeding || resetBlocked}
              onClick={() => runSeed(scenario)}
            >
              Seed demo
            </Button>
          </div>
          {mode === 'SKIP' ? (
            <p className="text-xs text-zinc-500">
              Skip leaves an existing org untouched. Use a new organization name to seed another tenant.
            </p>
          ) : allowReset ? (
            <p className="text-xs text-amber-400/90">
              Reset seeds a fresh sibling org named “… · reset &lt;timestamp&gt;” when the name already exists
              (destructive wipe is not implemented).
            </p>
          ) : (
            <p className="text-xs text-rose-400/90">
              Reset is disabled on the API. Enable <code className="text-zinc-300">flowledger.demo.allow-reset=true</code>{' '}
              or pick Skip with a new organization name.
            </p>
          )}
        </CardContent>
      </Card>

      {activeJob ? (
        <Card className="mb-6">
          <CardContent className="space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-zinc-100">
                  {activeJob.organizationName || activeJob.scenario}
                </p>
                <p className="text-xs text-zinc-500">
                  Job {activeJob.id.slice(0, 8)}… · auto-refreshing while active
                </p>
              </div>
              <Badge tone={statusTone(activeJob.status)}>{activeJob.status}</Badge>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, activeJob.percent ?? 0))}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-400">
              <span>{activeJob.message || activeJob.stage || 'Waiting…'}</span>
              <span className="tabular-nums text-zinc-300">{activeJob.percent ?? 0}%</span>
            </div>
            {activeJob.stageIndex != null && activeJob.totalStages != null ? (
              <p className="text-xs text-zinc-500">
                Stage {activeJob.stageIndex}/{activeJob.totalStages}
                {activeJob.stage ? ` · ${activeJob.stage}` : ''}
              </p>
            ) : null}
            {activeJob.result?.organizationId ? (
              <p className="text-xs text-zinc-500">
                Org {String(activeJob.result.organizationId)} · admin {String(activeJob.result.adminEmail ?? '')}
              </p>
            ) : null}
            {activeJob.status === 'COMPLETED' && activeJob.result?.counts ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-zinc-800 pt-3 text-xs text-zinc-500 sm:grid-cols-4">
                {[
                  ['Tax categories', activeJob.result.counts.taxCategories],
                  ['Tax rules', activeJob.result.counts.taxRules],
                  ['HSN/SAC', activeJob.result.counts.hsnSacCodes],
                  ['Product tax maps', activeJob.result.counts.productsWithTaxMapping],
                  ['Intra-state', activeJob.result.counts.intraStateInvoices],
                  ['Inter-state', activeJob.result.counts.interStateInvoices],
                ].map(([label, value]) => (
                  <div key={String(label)}>
                    <dt>{label}</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums text-zinc-200">
                      {formatNumber(Number(value ?? 0))}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {jobs.length > 0 ? (
        <Card className="mb-6">
          <CardContent className="p-5">
            <p className="mb-3 text-sm font-medium text-zinc-200">Recent seed jobs</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-zinc-500">
                  <tr className="border-b border-zinc-800">
                    <th className="py-2 pr-3 font-medium">Scenario</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 font-medium">Progress</th>
                    <th className="py-2 font-medium">Message</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.slice(0, 8).map((job) => (
                    <tr
                      key={job.id}
                      className="cursor-pointer border-b border-zinc-900/80 hover:bg-zinc-900/50"
                      onClick={() => setActiveJobId(job.id)}
                    >
                      <td className="py-2.5 pr-3 text-zinc-200">
                        {job.organizationName || job.scenario}
                      </td>
                      <td className="py-2.5 pr-3">
                        <Badge tone={statusTone(job.status)}>{job.status}</Badge>
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums text-zinc-400">{job.percent ?? 0}%</td>
                      <td className="max-w-[280px] truncate py-2.5 text-zinc-500">
                        {job.message || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {scenariosQuery.isLoading ? <LoadingBlock /> : null}

      {!scenariosQuery.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {scenarios.length === 0 ? (
            <Card>
              <CardContent className="p-5 text-sm text-zinc-500">No demo scenarios available.</CardContent>
            </Card>
          ) : (
            scenarios.map((item) => (
              <Card key={item.command}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-zinc-100">{item.organizationName || item.command}</p>
                      <p className="text-xs text-zinc-500">{item.command}</p>
                    </div>
                    <Badge tone="info">~{formatNumber(Number(item.estimatedMinutes ?? 0))}m</Badge>
                  </div>
                  {item.description ? <p className="mt-3 text-sm text-zinc-400">{item.description}</p> : null}
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-zinc-500">
                    <div>
                      <dt>Branches</dt>
                      <dd className="mt-1 font-semibold text-zinc-200">{formatNumber(Number(item.branchCount ?? 0))}</dd>
                    </div>
                    <div>
                      <dt>Stores</dt>
                      <dd className="mt-1 font-semibold text-zinc-200">{formatNumber(Number(item.storeCount ?? 0))}</dd>
                    </div>
                    <div>
                      <dt>Products</dt>
                      <dd className="mt-1 font-semibold text-zinc-200">{formatNumber(Number(item.productCount ?? 0))}</dd>
                    </div>
                  </dl>
                  <Button
                    className="mt-4 w-full"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const name =
                        scenario === item.command && organizationName.trim()
                          ? organizationName.trim()
                          : item.organizationName || ''
                      setScenario(item.command)
                      setOrganizationName(name)
                      runSeed(item.command, name)
                    }}
                    disabled={seeding || resetBlocked}
                    loading={seedMutation.isPending && seedMutation.variables?.scenario === item.command}
                  >
                    Seed this scenario
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : null}
    </div>
  )
}
