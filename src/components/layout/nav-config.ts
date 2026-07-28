import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  ClipboardList,
  Code2,
  Flag,
  HeartPulse,
  LayoutDashboard,
  LifeBuoy,
  Monitor,
  Settings,
  ShoppingBag,
  Sparkles,
  TerminalSquare,
  Wallet,
  Wrench,
} from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  live?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, live: true },
  { label: 'Organizations', to: '/organizations', icon: Building2, live: true },
  { label: 'Subscriptions', to: '/subscriptions', icon: Wallet, live: true },
  { label: 'Demo Center', to: '/demo', icon: Sparkles, live: true },
  { label: 'Operations', to: '/operations', icon: Wrench },
  { label: 'Jobs', to: '/jobs', icon: TerminalSquare },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Developer Center', to: '/developer', icon: Code2 },
  { label: 'Platform Settings', to: '/settings', icon: Settings },
  { label: 'Audit Logs', to: '/audit', icon: ClipboardList, live: true },
  { label: 'Commerce', to: '/commerce/merchants', icon: ShoppingBag, live: true },
  { label: 'Integration Health', to: '/commerce/integrations', icon: Activity, live: true },
  { label: 'Monitoring', to: '/monitoring', icon: Monitor },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Feature Flags', to: '/feature-flags', icon: Flag },
  { label: 'API Explorer', to: '/api-explorer', icon: Activity },
  { label: 'System Health', to: '/health', icon: HeartPulse, live: true },
  { label: 'Support Center', to: '/support', icon: LifeBuoy },
]
