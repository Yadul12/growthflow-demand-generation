'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { CampaignChannel } from '@/types/domain';

const AGENT_SCENARIOS = [
  {
    id: 'rep-brief',
    label: 'Pre-Call Rep Brief',
    userPrompt: 'Prepare my visit brief for Shree Ganesh Kirana Store (Beat #14).',
    agentResponse: [
      'Outlet Profile: Tier-A General Trade • Last order 9 days ago ($240)',
      'Priority Assortment Gap: 500ml Zero-Sugar Cola 12-pack (high neighborhood velocity, 0 stock here)',
      'Active Trade Scheme: Order 4 cases of Beverages + 2 cases of Snacks for 4% slab discount',
      'Suggested Action: Pitch 2 cases of Zero-Sugar Cola alongside regular weekly staples.',
    ],
  },
  {
    id: 'retailer-order',
    label: 'Retailer Replenishment',
    userPrompt: 'Send 5 boxes Lemon Biscuits and 3 crates Mango Drink 200ml by tomorrow morning.',
    agentResponse: [
      'Parsed Order SKU #1: Classic Lemon Biscuits 24-pack × 5 boxes',
      'Parsed Order SKU #2: Mango Drink 200ml Tetra 24-pack × 3 crates',
      'Scheme Check: Eligible for "Morning Replenishment Combo" (+2 free display packs)',
      'ERP/DMS Guardrail: Credit limit verified • Ready to dispatch to Distributor #D-204 upon confirmation.',
    ],
  },
  {
    id: 'supervisor-alert',
    label: 'Supervisor Exception Alert',
    userPrompt: 'Show top territory coverage risks in West Zone this week.',
    agentResponse: [
      'Exception 1: 18 active outlets in Pune South have zero billing for 14+ days',
      'Exception 2: New Personal Care SKU adoption is 19% behind West Zone target in Beat #07',
      'Recommended Supervisor Action: Trigger guided SKU nudges on tomorrow’s morning route sync.',
    ],
  },
];

const FAQS = [
  {
    q: 'Does this replace our existing SAP, Oracle, or Distributor Management System (DMS)?',
    a: 'No. The AI Sales Agent is designed as a non-disruptive orchestration overlay that reads SKU catalogs, outlet history, and scheme rules via APIs/webhooks while syncing structured orders back to your core ERP/DMS.',
  },
  {
    q: 'How do you prevent AI hallucinations on pricing, discounts, or credit limits?',
    a: 'All pricing, trade scheme slabs, and credit limits remain strictly deterministic and governed by your backend ERP/DMS rules. The AI layer handles natural-language understanding and prioritized recommendations within those guardrails.',
  },
  {
    q: 'How quickly can an FMCG commercial team run a scoped pilot?',
    a: 'In a typical illustrative pilot design, teams scope 1–2 regions (e.g., 25–50 reps) over 6 weeks to measure lines per bill, productive call rate, and order accuracy before broader rollout.',
  },
  {
    q: 'Is this the official Salescode.ai website?',
    a: 'No. As disclosed across this page, GrowthFlow AI is an independent B2B demand generation portfolio prototype inspired by Salescode.ai’s Growth Marketing domain.',
  },
];

function LandingPageContent() {
  const searchParams = useSearchParams();
  const { workspace, captureLead } = useGrowthFlow();

  const variantParam = searchParams.get('variant') === 'variant_b' ? 'variant_b' : 'variant_a';
  const utmSource = searchParams.get('utm_source') || 'direct_landing';
  const utmMedium = searchParams.get('utm_medium') || 'web';
  const utmCampaign = searchParams.get('utm_campaign') || `fmcg_ai_${variantParam}`;
  const campaignId = searchParams.get('campaign_id') || 'cmp-search-sfa';
  const channelParam = (searchParams.get('channel') as CampaignChannel) || 'Search';

  const variant =
    workspace.landingVariants.find((v) => v.id === variantParam) || workspace.landingVariants[0];

  const [activeScenarioId, setActiveScenarioId] = useState(AGENT_SCENARIOS[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Demo Request Form State
  const [name, setName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('VP Sales');
  const [country, setCountry] = useState('India');
  const [industry, setIndustry] = useState('FMCG');
  const [companySize, setCompanySize] = useState('350 reps / 25,000 outlets');
  const [painPoint, setPainPoint] = useState('');
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formResult, setFormResult] = useState<{
    ok: boolean;
    message: string;
    score?: number;
  } | null>(null);

  useEffect(() => {
    if (variant?.seoTitle) {
      document.title = variant.seoTitle;
    }
  }, [variant]);

  const activeScenario =
    AGENT_SCENARIOS.find((s) => s.id === activeScenarioId) || AGENT_SCENARIOS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormResult(null);

    const res = await captureLead({
      name,
      workEmail,
      company,
      designation,
      country,
      industry,
      companySize,
      acquisitionChannel: channelParam,
      captureSource: 'landing_page',
      campaignId,
      utmSource,
      utmMedium,
      utmCampaign,
      consentStatus: consent ? 'opted_in' : 'pending',
      statedPainPoint: painPoint || 'General trade execution & SKU assortment',
      buyingIntentSignal: 'High',
      engagementActions: 3,
      dealValue: 65000,
      owner: 'Unassigned',
      notes: `Captured from Landing Page (${variant.id})`,
    });

    setSubmitting(false);
    if (res.ok && res.lead) {
      setFormResult({
        ok: true,
        message: `Demo request received! Lead scored ${res.lead.fitScore}/100 (${res.lead.crmStage}) and synced into GrowthFlow CRM.`,
        score: res.lead.fitScore,
      });
      setName('');
      setWorkEmail('');
      setCompany('');
      setPainPoint('');
    } else {
      setFormResult({
        ok: false,
        message: res.error || 'Please check your form details.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt-600 font-bold text-sm">
              GF
            </div>
            <div>
              <div className="text-sm font-bold">AI Sales Agent for FMCG/CPG</div>
              <div className="text-[11px] text-slate-400">
                Independent Portfolio Campaign Prototype • Inspired by Salescode.ai
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/landing?variant=${variantParam === 'variant_a' ? 'variant_b' : 'variant_a'}`}
              className="hidden sm:inline-flex text-xs text-blue-300 hover:text-white underline"
            >
              Switch to {variantParam === 'variant_a' ? 'Variant B' : 'Variant A'}
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm" className="border-slate-600 bg-navy-800 text-white hover:bg-navy-700">
                Open GrowthFlow Workspace
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900 text-white py-16 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="cobalt" className="bg-blue-500/20 text-blue-200 border-blue-400/30">
              <Sparkles className="h-3.5 w-3.5" /> {variant.heroBadge}
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {variant.headline}
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {variant.subheadline}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href="#demo-request">
                <Button size="lg" className="bg-cobalt-600 hover:bg-cobalt-500 text-white">
                  {variant.primaryCta} <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <a href="#agent-demo">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-500 bg-transparent text-white hover:bg-white/10"
                >
                  {variant.secondaryCta}
                </Button>
              </a>
            </div>
            <p className="text-xs text-slate-400 pt-2">
              Discreet Disclosure: Independent portfolio project demonstrating B2B SaaS demand generation. Not the official Salescode.ai website.
            </p>
          </div>

          {/* Hero Visual Card */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-700 bg-navy-950/80 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Bot className="h-4 w-4 text-emerald-400" />
                FMCG AI Commercial Copilot
              </div>
              <Badge variant="emerald">Illustrative Preview</Badge>
            </div>
            <div className="space-y-3 text-xs">
              <div className="rounded-lg bg-navy-800/80 p-3 text-slate-200">
                <div className="text-[10px] uppercase tracking-wider text-blue-300 mb-1">
                  Store Check-In • General Trade Beat #14
                </div>
                Recommended Basket: Add <strong>2 cases Zero-Sugar Cola 500ml</strong> +{' '}
                <strong>3 packs Family Biscuit Combo</strong> to unlock 4% trade slab.
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-slate-800 bg-navy-900 p-3">
                  <div className="text-slate-400">ERP/DMS Sync</div>
                  <div className="mt-1 font-semibold text-emerald-400">Deterministic Guarded</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-navy-900 p-3">
                  <div className="text-slate-400">Target Audience</div>
                  <div className="mt-1 font-semibold text-white">CSO • VP Sales • CIO</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Overview & Business Challenges */}
      <section className="py-16 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="max-w-3xl">
            <Badge variant="navy">Product Overview &amp; Industry Challenges</Badge>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-navy-900">
              Built for High-Frequency General Trade &amp; Distributor Networks
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Field sales reps visit 35–50 outlets a day while juggling hundreds of SKUs and shifting monthly trade schemes. Without real-time guidance, high-margin launches stall.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Zero-Billing & Assortment Gaps',
                desc: 'Reps default to familiar fast-movers, leaving new SKUs under-distributed across kirana and convenience outlets.',
              },
              {
                title: 'Unstructured Distributor Orders',
                desc: 'Manual WhatsApp and phone orders require hours of back-office SKU code and scheme reconciliation.',
              },
              {
                title: 'Slow Territory Rep Onboarding',
                desc: 'High field turnover forces new reps to learn outlet buying history and promo rules through trial and error.',
              },
            ].map((c) => (
              <div key={c.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-navy-900">{c.title}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Capabilities */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="max-w-3xl">
            <Badge variant="cobalt">Core Capabilities</Badge>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-navy-900">
              Four Capabilities Working Together Without Replacing Your ERP
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Layers,
                title: 'Outlet-Level Guided Selling',
                desc: 'Surfaces concise must-sell SKU nudges and basket gaps before every store visit.',
              },
              {
                icon: MessageSquare,
                title: 'Conversational Order Capture',
                desc: 'Turns natural-language rep or retailer requests into structured, scheme-checked orders.',
              },
              {
                icon: TrendingUp,
                title: 'Supervisor Exception Radar',
                desc: 'Highlights stalled outlets, promo leakage, and distributor stockout risks daily.',
              },
              {
                icon: ShieldCheck,
                title: 'Deterministic ERP Guardrails',
                desc: 'Pricing, tax, and credit limits stay locked to your SAP, Oracle, or DMS source of truth.',
              },
            ].map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="rounded-xl border border-slate-200 p-5 hover:border-cobalt-500/50 transition-colors">
                  <div className="inline-flex rounded-lg bg-blue-50 p-2.5 text-cobalt-600 mb-3">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-navy-900">{cap.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive AI Sales Agent Interaction Demo */}
      <section id="agent-demo" className="py-16 px-4 sm:px-6 bg-navy-900 text-white">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="emerald">Interactive Prototype Interaction</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold">
              See the AI Sales Agent in Action
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Select a scenario below to preview how the agent assists reps, retailers, and supervisors.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {AGENT_SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveScenarioId(s.id)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold border transition-colors ${
                  activeScenarioId === s.id
                    ? 'bg-cobalt-600 border-cobalt-500 text-white'
                    : 'bg-navy-800 border-navy-700 text-slate-300 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-700 bg-navy-950 p-6 space-y-4">
            <div className="rounded-xl bg-navy-800 p-4 text-sm">
              <div className="text-[11px] text-blue-300 font-semibold uppercase mb-1">
                Field Rep / Retailer Message
              </div>
              {activeScenario.userPrompt}
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 space-y-2">
              <div className="text-[11px] text-emerald-300 font-semibold uppercase">
                AI Sales Agent Response (Illustrative Scenario)
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
                {activeScenario.agentResponse.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Use Cases */}
      <section className="py-16 px-4 sm:px-6 bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <Badge variant="amber">Illustrative Benefits (Hypotheses to Validate in Pilot)</Badge>
            <h2 className="text-2xl font-bold text-navy-900">
              Expected Value Hypotheses for FMCG/CPG Teams
            </h2>
            <p className="text-xs text-slate-600">
              Note: The hypotheses below represent pilot evaluation goals rather than guaranteed outcomes.
            </p>
            <div className="space-y-3">
              {[
                'Higher new-SKU numeric distribution via pre-call outlet prompts',
                'Cleaner distributor order intake with fewer SKU code and scheme disputes',
                'Faster onboarding for new territory reps using automated store context',
                'Full auditability for IT teams via deterministic ERP/DMS guardrails',
              ].map((b) => (
                <div key={b} className="flex items-start gap-2.5 rounded-lg bg-white border border-slate-200 p-3.5 text-xs font-medium text-navy-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Badge variant="cobalt">Priority Use Cases</Badge>
            <h2 className="text-2xl font-bold text-navy-900">
              Where Commercial Teams Start First
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'New Product Launches', text: 'Track & nudge priority SKU placement across Tier-A/B outlets.' },
                { title: 'Between-Visit Reorders', text: 'Capture mid-week retailer replenishment orders automatically.' },
                { title: 'Trade Promo Compliance', text: 'Surface exact slab discounts eligible for each store basket.' },
                { title: 'Cold-Chain & Dairy Cutoffs', text: 'Speed up early-morning distributor dispatch confirmation.' },
              ].map((u) => (
                <div key={u.title} className="rounded-xl bg-white border border-slate-200 p-4">
                  <h4 className="text-sm font-bold text-navy-900">{u.title}</h4>
                  <p className="mt-1 text-xs text-slate-600">{u.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="text-center">
            <Badge variant="navy">FAQs</Badge>
            <h2 className="mt-2 text-2xl font-bold text-navy-900">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div key={faq.q} className="rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between p-4 text-left text-sm font-semibold text-navy-900"
                >
                  <span>{faq.q}</span>
                  {openFaq === idx ? (
                    <ChevronUp className="h-4 w-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  )}
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-600 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Request Form */}
      <section id="demo-request" className="py-16 px-4 sm:px-6 bg-navy-900 text-white">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-700 bg-white p-6 sm:p-8 text-slate-900 shadow-2xl">
          <div className="mb-6">
            <Badge variant="cobalt">Live Lead Capture • Connected to GrowthFlow CRM</Badge>
            <h2 className="mt-2 text-2xl font-bold text-navy-900">{variant.primaryCta}</h2>
            <p className="mt-1 text-xs text-slate-600">
              Submitting this form validates work email, checks duplicates, runs AI qualification, and adds your lead directly into the GrowthFlow CRM pipeline. (Use a demo domain like <code>@company.example</code> for testing.)
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Anjali Rao" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email *</label>
                <Input required type="email" value={workEmail} onChange={(e) => setWorkEmail(e.target.value)} placeholder="anjali.rao@fmcgcorp.example" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company *</label>
                <Input required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Horizon Consumer Products" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Designation *</label>
                <Select value={designation} onChange={(e) => setDesignation(e.target.value)}>
                  <option value="Chief Sales Officer">Chief Sales Officer</option>
                  <option value="VP Sales">VP Sales</option>
                  <option value="Head of Distribution">Head of Distribution</option>
                  <option value="Commercial Director">Commercial Director</option>
                  <option value="CIO / CTO">CIO / CTO</option>
                  <option value="Regional Sales Manager">Regional Sales Manager</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Industry *</label>
                <Select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                  <option value="FMCG">FMCG</option>
                  <option value="CPG">CPG</option>
                  <option value="Food & Beverage">Food &amp; Beverage</option>
                  <option value="Personal Care & Home Care">Personal Care &amp; Home Care</option>
                  <option value="Dairy & Cold Chain">Dairy &amp; Cold Chain</option>
                  <option value="Consumer Health & OTC">Consumer Health &amp; OTC</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Country *</label>
                <Input required value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Field Force / Outlet Scale</label>
              <Input value={companySize} onChange={(e) => setCompanySize(e.target.value)} placeholder="e.g. 400 reps / 30,000 outlets" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Commercial Priority</label>
              <Textarea value={painPoint} onChange={(e) => setPainPoint(e.target.value)} placeholder="e.g. Improving general trade SKU assortment and distributor replenishment" />
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                I opt in to receive demo walkthrough follow-up communication in this GrowthFlow AI prototype.
              </span>
            </label>

            {formResult && (
              <div
                className={`rounded-lg p-3 text-xs font-medium ${
                  formResult.ok
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {formResult.message}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Submitting & Qualifying...' : variant.primaryCta}
            </Button>
          </form>
        </div>
      </section>

      {/* Footer Disclosure */}
      <footer className="bg-navy-950 text-slate-400 py-8 px-4 sm:px-6 text-center text-xs">
        <div className="mx-auto max-w-5xl space-y-2">
          <div className="font-semibold text-slate-200">
            GrowthFlow AI – End-to-End B2B Demand Generation &amp; Marketing Automation Platform
          </div>
          <p>
            Discreet Disclosure: This landing page is an independent portfolio campaign prototype inspired by Salescode.ai&apos;s Growth Marketing business. It is not the official Salescode.ai website and does not represent achieved commercial claims.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function PublicLandingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-navy-900 p-10 text-white">Loading campaign landing page...</div>}>
      <LandingPageContent />
    </Suspense>
  );
}
