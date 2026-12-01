'use client';

import React, { useState } from 'react';
import { Copy, Download, Sparkles } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import {
  BUYER_PERSONAS,
  BuyerPersona,
  CampaignObjective,
  ContentAsset,
  ContentFormat,
  ContentTone,
} from '@/types/domain';
import { CONTENT_FORMAT_LABELS } from '@/lib/content/generator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, Textarea } from '@/components/ui/input';

const TONES: ContentTone[] = [
  'Executive & Strategic',
  'Consultative & Data-Backed',
  'Technical & Architectural',
  'Direct & Action-Oriented',
];

const OBJECTIVES: CampaignObjective[] = [
  'Book Enterprise Demos',
  'Drive Webinar Registrations',
  'Generate Technical Evaluation',
  'Accelerate Pipeline Conversion',
  'Build Category Awareness',
];

export default function ContentStudioPage() {
  const { workspace, appendContentAssets } = useGrowthFlow();
  const [format, setFormat] = useState<ContentFormat>('linkedin_post');
  const [persona, setPersona] = useState<BuyerPersona>('Chief Sales Officer');
  const [tone, setTone] = useState<ContentTone>('Executive & Strategic');
  const [objective, setObjective] = useState<CampaignObjective>('Book Enterprise Demos');
  const [customContext, setCustomContext] = useState('');
  const [variationCount, setVariationCount] = useState(2);
  const [generating, setGenerating] = useState(false);
  const [promptUsed, setPromptUsed] = useState<string>('');
  const [outputs, setOutputs] = useState<ContentAsset[]>(workspace.contentAssets);

  const handleGenerate = async () => {
    setGenerating(true);
    const res = await fetch('/api/content/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        format,
        persona,
        tone,
        objective,
        variationCount,
        customContext,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        promptUsed: string;
        variations: ContentAsset[];
      };
      setPromptUsed(data.promptUsed);
      setOutputs((prev) => [...data.variations, ...prev]);
      appendContentAssets(data.variations);
    }
    setGenerating(false);
  };

  const handleUpdateOutput = (id: string, nextContent: string) => {
    setOutputs((prev) => prev.map((a) => (a.id === id ? { ...a, content: nextContent } : a)));
  };

  const handleDownloadAsset = (asset: ContentAsset) => {
    const blob = new Blob([`# ${asset.title}\n\n${asset.content}`], {
      type: 'text/markdown;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${asset.format}-${asset.persona.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="navy" className="mb-1">
          Module 8 • AI Marketing Content Studio
        </Badge>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
          Structured B2B SaaS Content &amp; Sales Collateral Studio
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Generate persona-tailored assets across 9 B2B formats with editable outputs, structured prompts, and copy/export tools.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Card className="xl:col-span-4 h-fit">
          <CardHeader>
            <CardTitle>Prompt Configuration</CardTitle>
            <CardDescription>
              {workspace.systemStatus.llmConfigured
                ? `Using Live LLM (${workspace.systemStatus.llmProvider.toUpperCase()})`
                : 'Using Structured Playbook Template Fallback'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Content Format</label>
              <Select
                value={format}
                onChange={(e) => setFormat(e.target.value as ContentFormat)}
              >
                {Object.entries(CONTENT_FORMAT_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Buyer Persona</label>
              <Select
                value={persona}
                onChange={(e) => setPersona(e.target.value as BuyerPersona)}
              >
                {BUYER_PERSONAS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Tone</label>
              <Select value={tone} onChange={(e) => setTone(e.target.value as ContentTone)}>
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Campaign Objective</label>
              <Select
                value={objective}
                onChange={(e) => setObjective(e.target.value as CampaignObjective)}
              >
                {OBJECTIVES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Variations</label>
              <Select
                value={String(variationCount)}
                onChange={(e) => setVariationCount(Number(e.target.value))}
              >
                <option value="1">1 Variation</option>
                <option value="2">2 Variations</option>
                <option value="3">3 Variations</option>
              </Select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Optional Campaign Context
              </label>
              <Textarea
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                placeholder="e.g. Focus on festive beverage launch or SAP DMS integration"
              />
            </div>

            <Button className="w-full" disabled={generating} onClick={() => void handleGenerate()}>
              <Sparkles className="h-3.5 w-3.5" />
              {generating ? 'Generating...' : 'Generate Content Variations'}
            </Button>
          </CardContent>
        </Card>

        <div className="xl:col-span-8 space-y-4">
          {promptUsed && (
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-xs text-slate-600 uppercase">
                  Structured Prompt Used
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap rounded-lg bg-slate-50 border border-slate-200 p-3 text-[11px] font-mono text-slate-700">
                  {promptUsed}
                </pre>
              </CardContent>
            </Card>
          )}

          {outputs.map((asset) => (
            <Card key={asset.id}>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div>
                  <CardTitle className="text-sm">{asset.title}</CardTitle>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <Badge variant="cobalt">{CONTENT_FORMAT_LABELS[asset.format]}</Badge>
                    <Badge variant="navy">{asset.persona}</Badge>
                    <Badge variant={asset.generationMode === 'llm' ? 'emerald' : 'amber'}>
                      {asset.generationMode === 'llm' ? 'LLM Generated' : 'Structured Template'}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void navigator.clipboard?.writeText(asset.content)}
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadAsset(asset)}
                  >
                    <Download className="h-3.5 w-3.5" /> Export .md
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  className="min-h-[160px] text-xs leading-relaxed"
                  value={asset.content}
                  onChange={(e) => handleUpdateOutput(asset.id, e.target.value)}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
