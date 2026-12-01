'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink, Monitor, Save, Smartphone, Tablet } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { LandingVariant } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';

export default function LandingBuilderPage() {
  const { workspace, saveLandingVariant } = useGrowthFlow();
  const [selectedId, setSelectedId] = useState<'variant_a' | 'variant_b'>('variant_a');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [savedNotice, setSavedNotice] = useState(false);

  const activeVariant =
    workspace.landingVariants.find((v) => v.id === selectedId) || workspace.landingVariants[0];

  const [draft, setDraft] = useState<LandingVariant>(activeVariant);

  const handleSelectVariant = (id: 'variant_a' | 'variant_b') => {
    setSelectedId(id);
    const found = workspace.landingVariants.find((v) => v.id === id);
    if (found) setDraft(found);
    setSavedNotice(false);
  };

  const handleSave = async () => {
    await saveLandingVariant(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const variantLeads = workspace.leads.filter(
    (l) =>
      l.captureSource === 'landing_page' &&
      (selectedId === 'variant_b'
        ? l.utmCampaign.includes('variant_b') || l.notes.includes('Variant B')
        : !l.utmCampaign.includes('variant_b'))
  );

  const previewWidth =
    viewport === 'desktop' ? 'w-full' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-[390px]';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 3 • Landing Page Builder &amp; A/B Experimentation
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Enterprise Landing Page Studio
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Customize headlines, CTAs, and SEO metadata across two live landing page variants with responsive preview mode.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/landing?variant=${selectedId}`} target="_blank">
            <Button variant="navy" size="sm">
              Open Live {selectedId === 'variant_a' ? 'Variant A' : 'Variant B'} <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Variant Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {workspace.landingVariants.map((v) => {
          const active = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => handleSelectVariant(v.id)}
              className={`text-left rounded-xl border p-4 transition-all ${
                active
                  ? 'border-cobalt-600 bg-blue-50/60 shadow-sm'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-navy-900">{v.name}</span>
                <Badge variant={active ? 'cobalt' : 'default'}>
                  {active ? 'Editing' : 'Select'}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2">{v.headline}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Editor Controls */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Copy, CTA &amp; SEO Controls</CardTitle>
            <CardDescription>
              Changes update the live <code>/landing?variant={selectedId}</code> route immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Hero Badge</label>
              <Input
                value={draft.heroBadge}
                onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Hero Headline</label>
              <Textarea
                value={draft.headline}
                onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Subheadline</label>
              <Textarea
                value={draft.subheadline}
                onChange={(e) => setDraft({ ...draft, subheadline: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Primary CTA</label>
                <Input
                  value={draft.primaryCta}
                  onChange={(e) => setDraft({ ...draft, primaryCta: e.target.value })}
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Secondary CTA</label>
                <Input
                  value={draft.secondaryCta}
                  onChange={(e) => setDraft({ ...draft, secondaryCta: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">SEO Title</label>
              <Input
                value={draft.seoTitle}
                onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">SEO Meta Description</label>
              <Textarea
                value={draft.seoDescription}
                onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-[11px] text-slate-500">
                Attributed landing captures: <strong>{variantLeads.length}</strong>
              </div>
              <Button onClick={() => void handleSave()}>
                <Save className="h-3.5 w-3.5" />
                {savedNotice ? 'Saved!' : 'Save Variant'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Responsive Preview */}
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Responsive Preview Mode</CardTitle>
              <CardDescription>Test layout across Desktop, Tablet, and Mobile viewports</CardDescription>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-1">
              <Button
                variant={viewport === 'desktop' ? 'navy' : 'ghost'}
                size="sm"
                onClick={() => setViewport('desktop')}
              >
                <Monitor className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant={viewport === 'tablet' ? 'navy' : 'ghost'}
                size="sm"
                onClick={() => setViewport('tablet')}
              >
                <Tablet className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant={viewport === 'mobile' ? 'navy' : 'ghost'}
                size="sm"
                onClick={() => setViewport('mobile')}
              >
                <Smartphone className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl bg-slate-100 p-4 flex justify-center overflow-x-auto">
              <div
                className={`${previewWidth} rounded-xl border border-slate-300 bg-navy-900 text-white shadow-lg overflow-hidden transition-all`}
              >
                <div className="border-b border-navy-700 px-4 py-2 flex items-center justify-between text-[11px] text-slate-300">
                  <span>/landing?variant={selectedId}</span>
                  <button
                    type="button"
                    onClick={() =>
                      void navigator.clipboard?.writeText(
                        `${window.location.origin}/landing?variant=${selectedId}`
                      )
                    }
                    className="inline-flex items-center gap-1 text-blue-300 hover:text-white"
                  >
                    <Copy className="h-3 w-3" /> Copy URL
                  </button>
                </div>
                <div className="p-6 sm:p-8 space-y-4">
                  <Badge variant="cobalt">{draft.heroBadge}</Badge>
                  <h2 className="text-xl sm:text-2xl font-bold leading-snug">{draft.headline}</h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {draft.subheadline}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <span className="rounded-lg bg-cobalt-600 px-4 py-2 text-xs font-semibold">
                      {draft.primaryCta}
                    </span>
                    <span className="rounded-lg border border-slate-600 px-4 py-2 text-xs font-semibold text-slate-200">
                      {draft.secondaryCta}
                    </span>
                  </div>
                  <div className="mt-6 rounded-lg bg-navy-950/70 border border-slate-800 p-3 text-[11px] text-slate-400">
                    SEO Snippet: <strong className="text-slate-200">{draft.seoTitle}</strong> —{' '}
                    {draft.seoDescription}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
