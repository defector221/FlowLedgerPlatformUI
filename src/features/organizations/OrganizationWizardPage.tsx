import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { organizationsApi, subscriptionsApi } from '@/services/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { Button, Card, CardContent, Input, Label, PageHeader, Select } from '@/components/ui'

export function OrganizationWizardPage() {
  const navigate = useNavigate()
  const plansQuery = useQuery({
    queryKey: ['plans'],
    queryFn: subscriptionsApi.plans,
  })

  const [name, setName] = useState('')
  const [country, setCountry] = useState('IN')
  const [currency, setCurrency] = useState('INR')
  const [planCode, setPlanCode] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminFirstName, setAdminFirstName] = useState('')
  const [adminLastName, setAdminLastName] = useState('')
  const [seedDemo, setSeedDemo] = useState(false)

  const createMutation = useMutation({
    mutationFn: organizationsApi.create,
    onSuccess: (org) => {
      toast.success(`Created ${org.name}`)
      navigate('/organizations')
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Failed to create organization')),
  })

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    createMutation.mutate({
      name: name.trim(),
      country: country.trim() || undefined,
      currency: currency.trim() || undefined,
      planCode: planCode || undefined,
      adminEmail: adminEmail.trim() || undefined,
      adminFirstName: adminFirstName.trim() || undefined,
      adminLastName: adminLastName.trim() || undefined,
      seedDemo,
    })
  }

  const plans = plansQuery.data ?? []

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Organization wizard"
        description="Create a tenant with a plan and optional admin contact."
        actions={
          <Link to="/organizations" className="text-sm text-zinc-400 hover:text-zinc-200">
            Back to list
          </Link>
        }
      />

      <Card>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="name">Organization name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="country">Country</Label>
                <Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="currency">Currency</Label>
                <Input id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="plan">Plan</Label>
              <Select id="plan" value={planCode} onChange={(e) => setPlanCode(e.target.value)}>
                <option value="">Select a plan (optional)</option>
                {plans.map((plan) => (
                  <option key={plan.code} value={plan.code}>
                    {plan.name} ({plan.code})
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="adminFirstName">Admin first name</Label>
                <Input
                  id="adminFirstName"
                  value={adminFirstName}
                  onChange={(e) => setAdminFirstName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adminLastName">Admin last name</Label>
                <Input id="adminLastName" value={adminLastName} onChange={(e) => setAdminLastName(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adminEmail">Admin email</Label>
              <Input
                id="adminEmail"
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                className="size-4 rounded border-zinc-600 bg-zinc-950"
                checked={seedDemo}
                onChange={(e) => setSeedDemo(e.target.checked)}
              />
              Seed demo data after create
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => navigate('/organizations')}>
                Cancel
              </Button>
              <Button type="submit" loading={createMutation.isPending}>
                Create organization
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
