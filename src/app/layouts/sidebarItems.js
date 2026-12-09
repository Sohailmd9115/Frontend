import {
  LayoutDashboard,
  Building2,
  ShieldCheck,
  UserCog,
  Users,
  Repeat,
  Layers,
  Receipt,
  Coins,
  PhoneCall,
  Video,
  BarChart3,
  ScrollText,
  CreditCard,
  Gauge,
  ClipboardCheck,
  Briefcase,
  UserPlus,
  FileUp,
  Bot,
  Shield,
  CalendarCheck,
} from 'lucide-react';

// One menu per role. Add a page later by pointing its route at the same `to` path.
export const SIDEBAR_BY_ROLE = {
  MASTER_ADMIN: {
    title: 'MASTER ADMIN',
    items: [
      { label: 'Overview Dashboard', to: '/master/dashboard', Icon: LayoutDashboard },
      { label: 'Company Management', to: '/master/companies', Icon: Building2 },
      { label: 'Super Admin Management', to: '/master/super-admins', Icon: ShieldCheck },
      { label: 'Subscription Management', to: '/master/subscriptions', Icon: Repeat },
      { label: 'Plan Management', to: '/master/plans', Icon: Layers },
      { label: 'Payment Management', to: '/master/payments', Icon: Receipt },
      { label: 'Credit Management', to: '/master/credits', Icon: Coins },
      { label: 'AI Calling Overview', to: '/master/ai-calls', Icon: PhoneCall },
      { label: 'Demo Bookings', to: '/master/demo-bookings', Icon: CalendarCheck },
      { label: 'Analytics & Reports', to: '/master/reports', Icon: BarChart3 },
      { label: 'Security & Audit Logs', to: '/master/audit-logs', Icon: ScrollText },
    ],
  },

  SUPER_ADMIN: {
    title: 'SUPER ADMIN',
    items: [
      { label: 'Dashboard', to: '/super-admin/dashboard', Icon: LayoutDashboard },
      { label: 'Admin / Recruiter Management', to: '/super-admin/admins', Icon: UserCog },
      { label: 'Job Management', to: '/super-admin/jobs', Icon: Briefcase },
      { label: 'Candidate Results', to: '/super-admin/candidates', Icon: ClipboardCheck },
      { label: 'Billing & Plans', to: '/super-admin/billing', Icon: CreditCard },
      { label: 'Company Usage & Payments', to: '/super-admin/usage', Icon: Gauge },
      { label: 'Audit Logs', to: '/super-admin/audit-logs', Icon: ScrollText },
    ],
  },

  ADMIN: {
    title: 'ADMIN',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', Icon: LayoutDashboard },
      { label: 'Job Management', to: '/admin/jobs', Icon: Briefcase },
      { label: 'Single Candidate Interview', to: '/admin/interviews/new', Icon: UserPlus },
      { label: 'Bulk Candidate Interviews', to: '/admin/interviews/bulk', Icon: FileUp },
      { label: 'Live Results', to: '/admin/results', Icon: ClipboardCheck },
      { label: 'AI Calling Agent', to: '/admin/ai-calling', Icon: Bot },
      { label: 'Live Video Monitoring', to: '/admin/live-interviews', Icon: Video },
      { label: 'Security', to: '/admin/security', Icon: Shield },
    ],
  },
};