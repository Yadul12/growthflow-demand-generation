'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Bot,
  Briefcase,
  Database,
  ExternalLink,
  FileSpreadsheet,
  GitBranch,
  Globe,
  Info,
  LayoutDashboard,
  Lock,
  Mail,
  Megaphone,
  Menu,
  RotateCcw,
  Sparkles,
  UserPlus,
  Workflow,
  X,
} from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient, isSupabaseBrowserConfigured } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Strategy & Acquisition',
    items: [
      { href: '/', label: 'Executive Dashboard', icon: LayoutDashboard },
      { href: '/gtm', label: 'Product Launch (GTM)', icon: Briefcase },
      { href: '/landing-builder', label: 'Landing Page Builder', icon: Globe },
      { href: '/campaigns', label: 'Campaign Management', icon: Megaphone },
    ],
  },
  {
    label: 'Lead Ops & AI Qualification',
    items: [
      { href: '/leads', label: 'Lead Capture Engine', icon: UserPlus },
      { href: '/qualification', label: 'AI Qualification', icon: Bot },
      { href: '/crm', label: 'CRM & Sales Handoff', icon: GitBranch },
    ],
  },
  {
    label: 'Automation & Studio',
    items: [
      { href: '/automations', label: 'n8n Automation Engine', icon: Workflow },
      { href: '/content-studio', label: 'AI Content Studio', icon: Sparkles },
      { href: '/email', label: 'Email Integration', icon: Mail },
    ],
  },
  {
    label: 'Measurement & Exports',
    items: [
      { href: '/analytics', label: 'Funnel Analytics', icon: BarChart3 },
      { href: '/reports', label: 'Exports & Reporting', icon: FileSpreadsheet },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { workspace, resetDemoData } = useGrowthFlow();
  const { systemStatus } = workspace;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [signedInUser, setSignedInUser] = useState<string | null>(null);

  // Public standalone landing page renders without the internal SaaS sidebar
  if (pathname?.startsWith('/landing') && !pathname.startsWith('/landing-builder')) {
    return <>{children}</>;
  }

  const handleSupabaseAuth = async (mode: 'signin' | 'signup') => {
    const client = getSupabaseBrowserClient();
    if (!client) {
      setAuthMessage(
        'Supabase Auth environment variables are not configured. Workspace is operating in full Demo Mode.'
      );
      return;
    }
    setAuthMessage(null);
    const res =
      mode === 'signin'
        ? await client.auth.signInWithPassword({ email: authEmail, password: authPassword })
        : await client.auth.signUp({ email: authEmail, password: authPassword });

    if (res.error) {
      setAuthMessage(res.error.message);
    } else {
      setSignedInUser(res.data.user?.email || authEmail);
      setAuthMessage(
        mode === 'signup'
          ? 'Account created. Check your inbox if email confirmation is enabled.'
          : 'Signed in via Supabase Auth.'
      );
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-100">
      <div className="border-b border-navy-700 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-600 font-bold text-white shadow">
            GF
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">GrowthFlow AI</div>
            <div className="text-[11px] text-slate-400">B2B Demand Gen Platform</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors',
                      active
                        ? 'bg-cobalt-600 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-navy-700 p-3 space-y-2">
        <Link
          href="/landing"
          target="_blank"
          className="flex items-center justify-between rounded-lg bg-navy-800 px-3 py-2 text-xs font-medium text-blue-200 hover:bg-navy-700 transition-colors"
        >
          <span>Live Campaign Landing Page</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="rounded-lg bg-navy-950/70 p-2.5 text-[11px] leading-relaxed text-slate-400">
          Independent portfolio prototype inspired by Salescode.ai. Demo metrics &amp; workflows are clearly labeled.
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 h-full shadow-xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation"
            className="flex-1 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Open menu"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-700 lg:hidden"
                onClick={() => setMobileOpen(true)}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant={systemStatus.supabaseConfigured ? 'emerald' : 'amber'}>
                  <Database className="h-3 w-3" />
                  {systemStatus.supabaseConfigured ? 'Supabase Live' : 'Demo Mode (Seeded + Local)'}
                </Badge>
                <Badge variant={systemStatus.llmConfigured ? 'emerald' : 'cobalt'}>
                  <Bot className="h-3 w-3" />
                  {systemStatus.llmConfigured
                    ? `LLM Active (${systemStatus.llmProvider.toUpperCase()})`
                    : 'Deterministic AI Fallback'}
                </Badge>
                <Badge variant={systemStatus.n8nConfigured ? 'emerald' : 'amber'}>
                  <Workflow className="h-3 w-3" />
                  {systemStatus.n8nConfigured ? 'n8n Webhook Live' : 'n8n Simulation Mode'}
                </Badge>
                <Badge variant={systemStatus.resendConfigured ? 'emerald' : 'default'}>
                  <Mail className="h-3 w-3" />
                  {systemStatus.resendConfigured ? 'Resend Live' : 'Email Preview / Test Mode'}
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAuthModalOpen(true)}
                title="Workspace Authentication"
              >
                <Lock className="h-3.5 w-3.5" />
                {signedInUser ? signedInUser : 'Auth Status'}
              </Button>
              {!systemStatus.supabaseConfigured && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void resetDemoData()}
                  title="Reset seeded demo state"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo
                </Button>
              )}
            </div>
          </div>

          {/* Portfolio Disclosure Strip */}
          <div className="flex items-center gap-2 border-t border-slate-100 bg-navy-900 px-4 py-1.5 text-[11px] text-slate-200 lg:px-6">
            <Info className="h-3.5 w-3.5 shrink-0 text-blue-400" />
            <span>
              <strong>Portfolio Campaign Prototype:</strong> Independent project inspired by Salescode.ai&apos;s Growth Marketing business (AI Sales Agent for FMCG/CPG). Seeded records &amp; simulated automations are clearly labeled and not claimed as achieved historical results.
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      {/* Supabase Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-navy-900">
                Supabase Authentication &amp; Mode
              </h2>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isSupabaseBrowserConfigured() ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600">
                  Supabase Auth is configured. Sign in or register to access persistent workspace records.
                </p>
                <Input
                  type="email"
                  placeholder="Work email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                />
                {authMessage && (
                  <p className="rounded-md bg-slate-100 p-2 text-xs text-slate-700">
                    {authMessage}
                  </p>
                )}
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => void handleSupabaseAuth('signin')}>
                    Sign In
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => void handleSupabaseAuth('signup')}
                  >
                    Sign Up
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
                  <strong>Demo Mode Active:</strong> <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> are not set. All 12 modules work end-to-end using seeded demo data + browser local persistence.
                </div>
                <p>
                  To enable live Supabase PostgreSQL &amp; Authentication, add your Supabase environment variables and run{' '}
                  <code>supabase/migrations/001_initial_schema.sql</code>.
                </p>
                <Button className="w-full" onClick={() => setAuthModalOpen(false)}>
                  Continue in Demo Mode
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
