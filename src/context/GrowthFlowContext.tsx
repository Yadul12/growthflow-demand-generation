'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  Campaign,
  ContentAsset,
  EmailLog,
  LandingVariant,
  Lead,
  QualificationModel,
  WorkflowExecution,
  WorkspaceSnapshot,
} from '@/types/domain';
import { createSeedWorkspace } from '@/lib/data/seed';
import { LeadCreateInput, LeadUpdateInput } from '@/lib/validation/lead';

const LOCAL_STORAGE_KEY = 'growthflow_demo_state_v1';

interface GrowthFlowContextValue {
  workspace: WorkspaceSnapshot;
  loading: boolean;
  isDemoPersistence: boolean;
  refreshWorkspace: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  captureLead: (
    input: LeadCreateInput
  ) => Promise<{ ok: boolean; error?: string; lead?: Lead; duplicate?: boolean }>;
  updateLead: (id: string, patch: LeadUpdateInput) => Promise<{ ok: boolean; error?: string }>;
  deleteLead: (id: string) => Promise<void>;
  importLeadsCsv: (csvText: string) => Promise<{
    importedCount: number;
    duplicateCount: number;
    errorCount: number;
    errors: { rowNumber: number; message: string }[];
  }>;
  updateQualificationModel: (model: QualificationModel) => Promise<void>;
  rescoreAllOrOne: (leadId?: string) => Promise<void>;
  createCampaign: (
    input: Omit<Campaign, 'id' | 'createdAt' | 'isSimulated' | 'contentSchedule'>
  ) => Promise<void>;
  updateCampaign: (id: string, patch: Partial<Campaign>) => Promise<void>;
  deleteCampaign: (id: string) => Promise<void>;
  triggerN8nWorkflow: (
    workflowKey: WorkflowExecution['workflowKey'],
    leadId?: string,
    payload?: Record<string, unknown>
  ) => Promise<WorkflowExecution | null>;
  saveLandingVariant: (variant: LandingVariant) => Promise<void>;
  appendContentAssets: (assets: ContentAsset[]) => void;
  appendEmailLog: (log: EmailLog) => void;
}

const GrowthFlowContext = createContext<GrowthFlowContextValue | null>(null);

export function GrowthFlowProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<WorkspaceSnapshot>(() => createSeedWorkspace());
  const [loading, setLoading] = useState(true);

  const persistDemoLocal = useCallback((next: WorkspaceSnapshot) => {
    if (!next.systemStatus.supabaseConfigured && typeof window !== 'undefined') {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
    }
  }, []);

  const refreshWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bootstrap', { cache: 'no-store' });
      if (res.ok) {
        const serverSnap = (await res.json()) as WorkspaceSnapshot;
        if (!serverSnap.systemStatus.supabaseConfigured && typeof window !== 'undefined') {
          const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (cached) {
            try {
              const parsed = JSON.parse(cached) as WorkspaceSnapshot;
              setWorkspace({ ...parsed, systemStatus: serverSnap.systemStatus });
              setLoading(false);
              return;
            } catch {
              // fall back to server seed
            }
          }
        }
        setWorkspace(serverSnap);
      }
    } catch {
      // keep initial seed
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const resetDemoData = useCallback(async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
    const fresh = createSeedWorkspace();
    setWorkspace((prev) => ({ ...fresh, systemStatus: prev.systemStatus }));
  }, []);

  const captureLead: GrowthFlowContextValue['captureLead'] = useCallback(
    async (input) => {
      // Client-side duplicate check for serverless demo continuity
      const existingLocal = workspace.leads.find(
        (l) => l.workEmail.toLowerCase() === input.workEmail.trim().toLowerCase()
      );
      if (existingLocal && !workspace.systemStatus.supabaseConfigured) {
        return {
          ok: false,
          duplicate: true,
          error: `Duplicate work email detected: ${input.workEmail} already exists in CRM.`,
        };
      }

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      const data = (await res.json()) as {
        lead?: Lead;
        workflowExecutions?: WorkflowExecution[];
        error?: string;
        duplicate?: boolean;
      };

      if (!res.ok || !data.lead) {
        return {
          ok: false,
          duplicate: Boolean(data.duplicate),
          error: data.error || 'Failed to capture lead',
        };
      }

      setWorkspace((prev) => {
        const next: WorkspaceSnapshot = {
          ...prev,
          leads: [data.lead!, ...prev.leads.filter((l) => l.id !== data.lead!.id)],
          workflowExecutions: [
            ...(data.workflowExecutions || []),
            ...prev.workflowExecutions,
          ],
        };
        persistDemoLocal(next);
        return next;
      });

      return { ok: true, lead: data.lead };
    },
    [workspace.leads, workspace.systemStatus.supabaseConfigured, persistDemoLocal]
  );

  const updateLead: GrowthFlowContextValue['updateLead'] = useCallback(
    async (id, patch) => {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as {
        lead?: Lead;
        handoffExecution?: WorkflowExecution;
        error?: string;
      };

      if (res.ok && data.lead) {
        setWorkspace((prev) => {
          const next: WorkspaceSnapshot = {
            ...prev,
            leads: prev.leads.map((l) => (l.id === id ? data.lead! : l)),
            workflowExecutions: data.handoffExecution
              ? [data.handoffExecution, ...prev.workflowExecutions]
              : prev.workflowExecutions,
          };
          persistDemoLocal(next);
          return next;
        });
        return { ok: true };
      }

      // Serverless demo instance fallback when lead exists only in localStorage
      if (res.status === 404 && !workspace.systemStatus.supabaseConfigured) {
        setWorkspace((prev) => {
          const now = new Date().toISOString();
          const nextLeads = prev.leads.map((l) => {
            if (l.id !== id) return l;
            const nextStage = (patch.crmStage as Lead['crmStage']) || l.crmStage;
            const nextOwner = patch.owner || l.owner;
            return {
              ...l,
              crmStage: patch.triggerHandoff ? ('Sales Qualified' as const) : nextStage,
              owner: nextOwner,
              dealValue: patch.dealValue ?? l.dealValue,
              followUpDate: patch.followUpDate ?? l.followUpDate,
              notes: patch.appendNote
                ? `${l.notes}\n[${now.slice(0, 10)}] ${patch.appendNote}`.trim()
                : patch.notes ?? l.notes,
              consentStatus: patch.consentStatus ?? l.consentStatus,
              updatedAt: now,
            };
          });
          const next = { ...prev, leads: nextLeads };
          persistDemoLocal(next);
          return next;
        });
        return { ok: true };
      }

      return { ok: false, error: data.error || 'Failed to update lead' };
    },
    [persistDemoLocal, workspace.systemStatus.supabaseConfigured]
  );

  const deleteLead = useCallback(
    async (id: string) => {
      await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      setWorkspace((prev) => {
        const next = { ...prev, leads: prev.leads.filter((l) => l.id !== id) };
        persistDemoLocal(next);
        return next;
      });
    },
    [persistDemoLocal]
  );

  const importLeadsCsv: GrowthFlowContextValue['importLeadsCsv'] = useCallback(
    async (csvText: string) => {
      const res = await fetch('/api/leads/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText }),
      });
      const data = (await res.json()) as {
        importedCount: number;
        duplicateCount: number;
        errorCount: number;
        imported: Lead[];
        errors: { rowNumber: number; message: string }[];
        workflowExecutions?: WorkflowExecution[];
      };

      if (res.ok && Array.isArray(data.imported)) {
        setWorkspace((prev) => {
          const existingEmails = new Set(prev.leads.map((l) => l.workEmail.toLowerCase()));
          const uniqueNew = data.imported.filter(
            (l) => !existingEmails.has(l.workEmail.toLowerCase())
          );
          const next: WorkspaceSnapshot = {
            ...prev,
            leads: [...uniqueNew, ...prev.leads],
            workflowExecutions: [
              ...(data.workflowExecutions || []),
              ...prev.workflowExecutions,
            ],
          };
          persistDemoLocal(next);
          return next;
        });
      }

      return {
        importedCount: data.importedCount || 0,
        duplicateCount: data.duplicateCount || 0,
        errorCount: data.errorCount || 0,
        errors: data.errors || [],
      };
    },
    [persistDemoLocal]
  );

  const updateQualificationModel = useCallback(
    async (model: QualificationModel) => {
      await fetch('/api/qualification/model', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(model),
      });
      setWorkspace((prev) => {
        const next = { ...prev, qualificationModel: model };
        persistDemoLocal(next);
        return next;
      });
    },
    [persistDemoLocal]
  );

  const rescoreAllOrOne = useCallback(
    async (leadId?: string) => {
      const res = await fetch('/api/qualification/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, model: workspace.qualificationModel }),
      });
      if (res.ok) {
        const data = (await res.json()) as { leads: Lead[] };
        const updatedMap = new Map(data.leads.map((l) => [l.id, l]));
        setWorkspace((prev) => {
          const next = {
            ...prev,
            leads: prev.leads.map((l) => updatedMap.get(l.id) || l),
          };
          persistDemoLocal(next);
          return next;
        });
      }
    },
    [workspace.qualificationModel, persistDemoLocal]
  );

  const createCampaign = useCallback(
    async (input: Omit<Campaign, 'id' | 'createdAt' | 'isSimulated' | 'contentSchedule'>) => {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const data = (await res.json()) as { campaign: Campaign };
        setWorkspace((prev) => {
          const next = { ...prev, campaigns: [data.campaign, ...prev.campaigns] };
          persistDemoLocal(next);
          return next;
        });
      }
    },
    [persistDemoLocal]
  );

  const updateCampaign = useCallback(
    async (id: string, patch: Partial<Campaign>) => {
      await fetch(`/api/campaigns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      setWorkspace((prev) => {
        const next = {
          ...prev,
          campaigns: prev.campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        };
        persistDemoLocal(next);
        return next;
      });
    },
    [persistDemoLocal]
  );

  const deleteCampaign = useCallback(
    async (id: string) => {
      await fetch(`/api/campaigns/${id}`, { method: 'DELETE' });
      setWorkspace((prev) => {
        const next = { ...prev, campaigns: prev.campaigns.filter((c) => c.id !== id) };
        persistDemoLocal(next);
        return next;
      });
    },
    [persistDemoLocal]
  );

  const triggerN8nWorkflow = useCallback(
    async (
      workflowKey: WorkflowExecution['workflowKey'],
      leadId?: string,
      payload?: Record<string, unknown>
    ) => {
      const res = await fetch('/api/automations/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflowKey, leadId, payload }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { execution: WorkflowExecution };
      setWorkspace((prev) => {
        const next = {
          ...prev,
          workflowExecutions: [data.execution, ...prev.workflowExecutions],
        };
        persistDemoLocal(next);
        return next;
      });
      return data.execution;
    },
    [persistDemoLocal]
  );

  const saveLandingVariant = useCallback(
    async (variant: LandingVariant) => {
      const res = await fetch('/api/landing/variants', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(variant),
      });
      const updated = res.ok
        ? ((await res.json()) as { variant: LandingVariant }).variant
        : variant;
      setWorkspace((prev) => {
        const next = {
          ...prev,
          landingVariants: prev.landingVariants.map((v) =>
            v.id === updated.id ? updated : v
          ),
        };
        persistDemoLocal(next);
        return next;
      });
    },
    [persistDemoLocal]
  );

  const appendContentAssets = useCallback(
    (assets: ContentAsset[]) => {
      setWorkspace((prev) => {
        const next = { ...prev, contentAssets: [...assets, ...prev.contentAssets] };
        persistDemoLocal(next);
        return next;
      });
    },
    [persistDemoLocal]
  );

  const appendEmailLog = useCallback(
    (log: EmailLog) => {
      setWorkspace((prev) => {
        const next = { ...prev, emailLogs: [log, ...prev.emailLogs] };
        persistDemoLocal(next);
        return next;
      });
    },
    [persistDemoLocal]
  );

  return (
    <GrowthFlowContext.Provider
      value={{
        workspace,
        loading,
        isDemoPersistence: !workspace.systemStatus.supabaseConfigured,
        refreshWorkspace,
        resetDemoData,
        captureLead,
        updateLead,
        deleteLead,
        importLeadsCsv,
        updateQualificationModel,
        rescoreAllOrOne,
        createCampaign,
        updateCampaign,
        deleteCampaign,
        triggerN8nWorkflow,
        saveLandingVariant,
        appendContentAssets,
        appendEmailLog,
      }}
    >
      {children}
    </GrowthFlowContext.Provider>
  );
}

export function useGrowthFlow() {
  const ctx = useContext(GrowthFlowContext);
  if (!ctx) {
    throw new Error('useGrowthFlow must be used inside GrowthFlowProvider');
  }
  return ctx;
}
