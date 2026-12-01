import crypto from 'crypto';
import {
  Campaign,
  ContentAsset,
  EmailLog,
  EmailTemplate,
  LandingVariant,
  Lead,
  LeadActivity,
  QualificationModel,
  WorkflowExecution,
  WorkspaceSnapshot,
} from '@/types/domain';
import { createSeedWorkspace, getSystemStatus } from '@/lib/data/seed';
import { getSupabaseServerClient } from '@/lib/supabase/client';
import {
  LeadCreateInput,
  LeadUpdateInput,
  assignDefaultOwner,
  findDuplicateLead,
  normalizeEmail,
} from '@/lib/validation/lead';
import { qualifyLeadWithAI, scoreLead } from '@/lib/qualification/engine';
import { triggerWorkflow } from '@/lib/automation/n8n';

// Module-level store for single-instance demo mode (client context also persists to localStorage)
const globalForStore = globalThis as unknown as {
  __growthflowStore?: WorkspaceSnapshot;
};

function getMemoryStore(): WorkspaceSnapshot {
  if (!globalForStore.__growthflowStore) {
    globalForStore.__growthflowStore = createSeedWorkspace();
  }
  globalForStore.__growthflowStore.systemStatus = getSystemStatus();
  return globalForStore.__growthflowStore;
}

function mapDbLeadToDomain(row: Record<string, unknown>, activities: LeadActivity[] = []): Lead {
  return {
    id: String(row.id),
    company: String(row.company),
    workEmail: String(row.work_email),
    name: String(row.name),
    designation: String(row.designation),
    country: String(row.country),
    industry: String(row.industry),
    companySize: row.company_size ? String(row.company_size) : '',
    acquisitionChannel: row.acquisition_channel as Lead['acquisitionChannel'],
    captureSource: row.capture_source as Lead['captureSource'],
    campaignId: String(row.campaign_id || 'cmp-linkedin-cso'),
    utmSource: String(row.utm_source || ''),
    utmMedium: String(row.utm_medium || ''),
    utmCampaign: String(row.utm_campaign || ''),
    consentStatus: row.consent_status as Lead['consentStatus'],
    crmStage: row.crm_stage as Lead['crmStage'],
    owner: String(row.owner || 'Unassigned'),
    dealValue: Number(row.deal_value || 0),
    followUpDate: row.follow_up_date ? String(row.follow_up_date) : '',
    notes: String(row.notes || ''),
    statedPainPoint: row.stated_pain_point ? String(row.stated_pain_point) : '',
    engagementActions: Number(row.engagement_actions || 1),
    buyingIntentSignal: (row.buying_intent_signal as Lead['buyingIntentSignal']) || 'Medium',
    fitScore: Number(row.fit_score || 0),
    isMql: Boolean(row.is_mql),
    qualificationReasoning: String(row.qualification_reasoning || ''),
    recommendedNextAction: String(row.recommended_next_action || ''),
    suggestedSalesApproach: String(row.suggested_sales_approach || ''),
    qualificationBreakdown: (row.qualification_breakdown as Lead['qualificationBreakdown']) || {
      industryFit: 0,
      enterpriseSuitability: 0,
      personaRelevance: 0,
      businessNeed: 0,
      engagementLevel: 0,
      buyingIntent: 0,
      dataCompleteness: 0,
    },
    qualificationMode: (row.qualification_mode as Lead['qualificationMode']) || 'deterministic',
    activities,
    isSimulated: Boolean(row.is_simulated ?? true),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function getWorkspaceSnapshot(): Promise<WorkspaceSnapshot> {
  const supabase = getSupabaseServerClient();
  const status = getSystemStatus();

  if (!supabase) {
    return getMemoryStore();
  }

  try {
    const [
      { data: campaignsData },
      { data: leadsData },
      { data: activitiesData },
      { data: modelData },
      { data: workflowsData },
      { data: templatesData },
      { data: emailLogsData },
      { data: variantsData },
      { data: assetsData },
    ] = await Promise.all([
      supabase.from('campaigns').select('*').order('created_at', { ascending: false }),
      supabase.from('leads').select('*').order('created_at', { ascending: false }),
      supabase.from('lead_activities').select('*').order('created_at', { ascending: false }),
      supabase.from('qualification_models').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('workflow_executions').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('email_templates').select('*'),
      supabase.from('email_logs').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('landing_variants').select('*'),
      supabase.from('content_assets').select('*').order('created_at', { ascending: false }).limit(50),
    ]);

    const seed = createSeedWorkspace();
    const activitiesByLead = new Map<string, LeadActivity[]>();
    (activitiesData || []).forEach((a: Record<string, unknown>) => {
      const lid = String(a.lead_id);
      const list = activitiesByLead.get(lid) || [];
      list.push({
        id: String(a.id),
        leadId: lid,
        activityType: a.activity_type as LeadActivity['activityType'],
        title: String(a.title),
        details: String(a.details || ''),
        actor: String(a.actor || 'System'),
        createdAt: String(a.created_at),
      });
      activitiesByLead.set(lid, list);
    });

    const leads: Lead[] =
      leadsData && leadsData.length > 0
        ? leadsData.map((r: Record<string, unknown>) =>
            mapDbLeadToDomain(r, activitiesByLead.get(String(r.id)) || [])
          )
        : seed.leads;

    const campaigns: Campaign[] =
      campaignsData && campaignsData.length > 0
        ? campaignsData.map((c: Record<string, unknown>) => ({
            id: String(c.id),
            name: String(c.name),
            channel: c.channel as Campaign['channel'],
            status: c.status as Campaign['status'],
            budget: Number(c.budget || 0),
            spent: Number(c.spent || 0),
            visitors: Number(c.visitors || 0),
            targetAudience: String(c.target_audience || ''),
            owner: String(c.owner || ''),
            startDate: String(c.start_date),
            endDate: String(c.end_date),
            objective: String(c.objective || ''),
            contentSchedule: Array.isArray(c.content_schedule)
              ? (c.content_schedule as Campaign['contentSchedule'])
              : [],
            isSimulated: Boolean(c.is_simulated ?? true),
            createdAt: String(c.created_at),
          }))
        : seed.campaigns;

    const qualificationModel: QualificationModel = modelData
      ? {
          id: String(modelData.id),
          name: String(modelData.name),
          mqlThreshold: Number(modelData.mql_threshold),
          sqlThreshold: Number(modelData.sql_threshold),
          weights: modelData.weights as QualificationModel['weights'],
          targetIndustries: modelData.target_industries as string[],
          targetPersonas: modelData.target_personas as string[],
          updatedAt: String(modelData.updated_at),
        }
      : seed.qualificationModel;

    return {
      leads,
      campaigns,
      qualificationModel,
      workflowExecutions:
        workflowsData && workflowsData.length > 0
          ? workflowsData.map((w: Record<string, unknown>) => ({
              id: String(w.id),
              workflowKey: w.workflow_key as WorkflowExecution['workflowKey'],
              workflowName: String(w.workflow_name),
              leadId: w.lead_id ? String(w.lead_id) : undefined,
              leadEmail: w.lead_email ? String(w.lead_email) : undefined,
              executionMode: w.execution_mode as WorkflowExecution['executionMode'],
              status: w.status as WorkflowExecution['status'],
              durationMs: Number(w.duration_ms || 0),
              payload: (w.payload as Record<string, unknown>) || {},
              response: (w.response as Record<string, unknown>) || {},
              createdAt: String(w.created_at),
            }))
          : seed.workflowExecutions,
      emailTemplates:
        templatesData && templatesData.length > 0
          ? templatesData.map((t: Record<string, unknown>) => ({
              id: String(t.id),
              name: String(t.name),
              category: t.category as EmailTemplate['category'],
              persona: t.persona as EmailTemplate['persona'],
              subject: String(t.subject),
              body: String(t.body),
              approved: Boolean(t.approved),
              updatedAt: String(t.updated_at),
            }))
          : seed.emailTemplates,
      emailLogs:
        emailLogsData && emailLogsData.length > 0
          ? emailLogsData.map((e: Record<string, unknown>) => ({
              id: String(e.id),
              templateId: String(e.template_id || ''),
              leadId: e.lead_id ? String(e.lead_id) : undefined,
              recipientEmail: String(e.recipient_email),
              subject: String(e.subject),
              deliveryMode: e.delivery_mode as EmailLog['deliveryMode'],
              status: e.status as EmailLog['status'],
              providerMessageId: e.provider_message_id ? String(e.provider_message_id) : undefined,
              errorMessage: e.error_message ? String(e.error_message) : undefined,
              createdAt: String(e.created_at),
            }))
          : seed.emailLogs,
      landingVariants:
        variantsData && variantsData.length > 0
          ? variantsData.map((v: Record<string, unknown>) => ({
              id: v.id as LandingVariant['id'],
              name: String(v.name),
              headline: String(v.headline),
              subheadline: String(v.subheadline),
              primaryCta: String(v.primary_cta),
              secondaryCta: String(v.secondary_cta),
              seoTitle: String(v.seo_title),
              seoDescription: String(v.seo_description),
              heroBadge: String(v.hero_badge),
              updatedAt: String(v.updated_at),
            }))
          : seed.landingVariants,
      contentAssets:
        assetsData && assetsData.length > 0
          ? assetsData.map((a: Record<string, unknown>) => ({
              id: String(a.id),
              format: a.format as ContentAsset['format'],
              persona: a.persona as ContentAsset['persona'],
              tone: a.tone as ContentAsset['tone'],
              objective: a.objective as ContentAsset['objective'],
              title: String(a.title),
              content: String(a.content),
              generationMode: a.generation_mode as ContentAsset['generationMode'],
              createdAt: String(a.created_at),
            }))
          : seed.contentAssets,
      systemStatus: status,
    };
  } catch {
    return getMemoryStore();
  }
}

export async function createLeadRecord(
  input: LeadCreateInput
): Promise<
  | { duplicate: true; existingLead: Lead }
  | { duplicate: false; lead: Lead; workflowExecutions: WorkflowExecution[] }
> {
  const snapshot = await getWorkspaceSnapshot();
  const existing = findDuplicateLead(snapshot.leads, input.workEmail);
  if (existing) {
    return { duplicate: true, existingLead: existing };
  }

  const now = new Date().toISOString();
  const leadId = crypto.randomUUID();

  const qualResult = await qualifyLeadWithAI(
    {
      company: input.company,
      workEmail: normalizeEmail(input.workEmail),
      name: input.name,
      designation: input.designation,
      country: input.country,
      industry: input.industry,
      companySize: input.companySize,
      captureSource: input.captureSource,
      consentStatus: input.consentStatus,
      statedPainPoint: input.statedPainPoint,
      engagementActions: input.engagementActions,
      buyingIntentSignal: input.buyingIntentSignal,
    },
    snapshot.qualificationModel
  );

  const assignedOwner =
    input.owner && input.owner !== 'Unassigned'
      ? input.owner
      : assignDefaultOwner(qualResult.fitScore, input.designation, input.country);

  const initialStage: Lead['crmStage'] =
    qualResult.fitScore >= snapshot.qualificationModel.sqlThreshold &&
    input.consentStatus === 'opted_in'
      ? 'Sales Qualified'
      : qualResult.isMql
        ? 'Marketing Qualified'
        : 'Enriched';

  const followUpDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const activities: LeadActivity[] = [
    {
      id: crypto.randomUUID(),
      leadId,
      activityType: 'captured',
      title: `Lead captured via ${input.captureSource.replace('_', ' ')}`,
      details: `Channel: ${input.acquisitionChannel} | Campaign: ${input.campaignId}`,
      actor: 'Lead Capture Engine',
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      leadId,
      activityType: 'qualified',
      title: `AI Qualification: ${qualResult.fitScore}/100 (${qualResult.eligibility})`,
      details: qualResult.reasoning,
      actor: qualResult.mode === 'llm' ? 'LLM Qualification Engine' : 'Deterministic Scoring Engine',
      createdAt: now,
    },
  ];

  const newLead: Lead = {
    id: leadId,
    company: input.company,
    workEmail: normalizeEmail(input.workEmail),
    name: input.name,
    designation: input.designation,
    country: input.country,
    industry: input.industry,
    companySize: input.companySize || '',
    acquisitionChannel: input.acquisitionChannel as Lead['acquisitionChannel'],
    captureSource: input.captureSource,
    campaignId: input.campaignId || 'cmp-linkedin-cso',
    utmSource: input.utmSource || '',
    utmMedium: input.utmMedium || '',
    utmCampaign: input.utmCampaign || '',
    consentStatus: input.consentStatus,
    crmStage: initialStage,
    owner: assignedOwner,
    dealValue: input.dealValue || (qualResult.isMql ? 55000 : 25000),
    followUpDate,
    notes: input.notes || '',
    statedPainPoint: input.statedPainPoint || '',
    engagementActions: input.engagementActions || 2,
    buyingIntentSignal: input.buyingIntentSignal || 'Medium',
    fitScore: qualResult.fitScore,
    isMql: qualResult.isMql,
    qualificationReasoning: qualResult.reasoning,
    recommendedNextAction: qualResult.recommendedNextAction,
    suggestedSalesApproach: qualResult.suggestedSalesApproach,
    qualificationBreakdown: qualResult.breakdown,
    qualificationMode: qualResult.mode,
    activities,
    isSimulated: false,
    createdAt: now,
    updatedAt: now,
  };

  // Dispatch Workflow A (capture) and Workflow B (qualification)
  const wfA = await triggerWorkflow('workflow_a', {
    leadId: newLead.id,
    workEmail: newLead.workEmail,
    company: newLead.company,
    captureSource: newLead.captureSource,
  });
  const wfB = await triggerWorkflow('workflow_b', {
    leadId: newLead.id,
    workEmail: newLead.workEmail,
    fitScore: newLead.fitScore,
    isMql: newLead.isMql,
  });
  const executions = [wfA, wfB];

  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.from('leads').insert({
      id: newLead.id,
      company: newLead.company,
      work_email: newLead.workEmail,
      name: newLead.name,
      designation: newLead.designation,
      country: newLead.country,
      industry: newLead.industry,
      company_size: newLead.companySize,
      acquisition_channel: newLead.acquisitionChannel,
      capture_source: newLead.captureSource,
      campaign_id: newLead.campaignId,
      utm_source: newLead.utmSource,
      utm_medium: newLead.utmMedium,
      utm_campaign: newLead.utmCampaign,
      consent_status: newLead.consentStatus,
      crm_stage: newLead.crmStage,
      owner: newLead.owner,
      deal_value: newLead.dealValue,
      follow_up_date: newLead.followUpDate,
      notes: newLead.notes,
      stated_pain_point: newLead.statedPainPoint,
      engagement_actions: newLead.engagementActions,
      buying_intent_signal: newLead.buyingIntentSignal,
      fit_score: newLead.fitScore,
      is_mql: newLead.isMql,
      qualification_reasoning: newLead.qualificationReasoning,
      recommended_next_action: newLead.recommendedNextAction,
      suggested_sales_approach: newLead.suggestedSalesApproach,
      qualification_breakdown: newLead.qualificationBreakdown,
      qualification_mode: newLead.qualificationMode,
      is_simulated: false,
    });
    await supabase.from('lead_activities').insert(
      activities.map((a) => ({
        id: a.id,
        lead_id: a.leadId,
        activity_type: a.activityType,
        title: a.title,
        details: a.details,
        actor: a.actor,
      }))
    );
    await supabase.from('workflow_executions').insert(
      executions.map((w) => ({
        id: w.id,
        workflow_key: w.workflowKey,
        workflow_name: w.workflowName,
        lead_id: w.leadId,
        lead_email: w.leadEmail,
        execution_mode: w.executionMode,
        status: w.status,
        duration_ms: w.durationMs,
        payload: w.payload,
        response: w.response,
      }))
    );
  } else {
    const store = getMemoryStore();
    store.leads.unshift(newLead);
    store.workflowExecutions.unshift(...executions);
  }

  return { duplicate: false, lead: newLead, workflowExecutions: executions };
}

export async function updateLeadRecord(
  id: string,
  patch: LeadUpdateInput
): Promise<{ lead: Lead | null; handoffExecution?: WorkflowExecution }> {
  const snapshot = await getWorkspaceSnapshot();
  const target = snapshot.leads.find((l) => l.id === id);
  if (!target) return { lead: null };

  const now = new Date().toISOString();
  const newActivities: LeadActivity[] = [];
  const actor = patch.actor || 'Growth Ops User';

  let nextStage = (patch.crmStage as Lead['crmStage']) || target.crmStage;
  let nextOwner = patch.owner || target.owner;

  if (patch.triggerHandoff) {
    if (nextStage === 'New Lead' || nextStage === 'Enriched' || nextStage === 'Marketing Qualified') {
      nextStage = 'Sales Qualified';
    }
    if (!nextOwner || nextOwner === 'Unassigned' || nextOwner.startsWith('Marketing')) {
      nextOwner = assignDefaultOwner(Math.max(target.fitScore, 80), target.designation, target.country);
    }
    newActivities.push({
      id: crypto.randomUUID(),
      leadId: id,
      activityType: 'handoff_completed',
      title: `Sales Handoff completed to ${nextOwner}`,
      details: `Lead promoted to ${nextStage} with full qualification brief.`,
      actor,
      createdAt: now,
    });
  } else if (patch.crmStage && patch.crmStage !== target.crmStage) {
    newActivities.push({
      id: crypto.randomUUID(),
      leadId: id,
      activityType: 'stage_changed',
      title: `Pipeline stage moved: ${target.crmStage} → ${patch.crmStage}`,
      details: `Owner: ${nextOwner}`,
      actor,
      createdAt: now,
    });
  }

  let nextNotes = patch.notes !== undefined ? patch.notes : target.notes;
  if (patch.appendNote) {
    nextNotes = nextNotes ? `${nextNotes}\n[${now.slice(0, 10)}] ${patch.appendNote}` : patch.appendNote;
    newActivities.push({
      id: crypto.randomUUID(),
      leadId: id,
      activityType: 'note_added',
      title: 'CRM note added',
      details: patch.appendNote,
      actor,
      createdAt: now,
    });
  }

  const updatedLead: Lead = {
    ...target,
    crmStage: nextStage,
    owner: nextOwner,
    dealValue: patch.dealValue !== undefined ? patch.dealValue : target.dealValue,
    followUpDate: patch.followUpDate !== undefined ? patch.followUpDate : target.followUpDate,
    notes: nextNotes,
    consentStatus: patch.consentStatus || target.consentStatus,
    activities: [...newActivities, ...target.activities],
    updatedAt: now,
  };

  let handoffExecution: WorkflowExecution | undefined;
  if (patch.triggerHandoff) {
    handoffExecution = await triggerWorkflow('workflow_d', {
      leadId: updatedLead.id,
      workEmail: updatedLead.workEmail,
      assignedOwner: updatedLead.owner,
      crmStage: updatedLead.crmStage,
    });
  }

  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase
      .from('leads')
      .update({
        crm_stage: updatedLead.crmStage,
        owner: updatedLead.owner,
        deal_value: updatedLead.dealValue,
        follow_up_date: updatedLead.followUpDate || null,
        notes: updatedLead.notes,
        consent_status: updatedLead.consentStatus,
        updated_at: now,
      })
      .eq('id', id);
    if (newActivities.length > 0) {
      await supabase.from('lead_activities').insert(
        newActivities.map((a) => ({
          id: a.id,
          lead_id: a.leadId,
          activity_type: a.activityType,
          title: a.title,
          details: a.details,
          actor: a.actor,
        }))
      );
    }
    if (handoffExecution) {
      await supabase.from('workflow_executions').insert({
        id: handoffExecution.id,
        workflow_key: handoffExecution.workflowKey,
        workflow_name: handoffExecution.workflowName,
        lead_id: handoffExecution.leadId,
        lead_email: handoffExecution.leadEmail,
        execution_mode: handoffExecution.executionMode,
        status: handoffExecution.status,
        duration_ms: handoffExecution.durationMs,
        payload: handoffExecution.payload,
        response: handoffExecution.response,
      });
    }
  } else {
    const store = getMemoryStore();
    store.leads = store.leads.map((l) => (l.id === id ? updatedLead : l));
    if (handoffExecution) {
      store.workflowExecutions.unshift(handoffExecution);
    }
  }

  return { lead: updatedLead, handoffExecution };
}

export async function deleteLeadRecord(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from('leads').delete().eq('id', id);
    return !error;
  }
  const store = getMemoryStore();
  const before = store.leads.length;
  store.leads = store.leads.filter((l) => l.id !== id);
  return store.leads.length < before;
}

export async function saveQualificationModel(
  model: QualificationModel
): Promise<QualificationModel> {
  const updated: QualificationModel = {
    ...model,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.from('qualification_models').upsert({
      id: updated.id,
      name: updated.name,
      mql_threshold: updated.mqlThreshold,
      sql_threshold: updated.sqlThreshold,
      weights: updated.weights,
      target_industries: updated.targetIndustries,
      target_personas: updated.targetPersonas,
      updated_at: updated.updatedAt,
    });
  } else {
    const store = getMemoryStore();
    store.qualificationModel = updated;
  }

  return updated;
}

export async function rescoreLeads(
  leadId?: string,
  customModel?: QualificationModel
): Promise<Lead[]> {
  const snapshot = await getWorkspaceSnapshot();
  const model = customModel || snapshot.qualificationModel;
  const targets = leadId ? snapshot.leads.filter((l) => l.id === leadId) : snapshot.leads;
  const now = new Date().toISOString();

  const rescored: Lead[] = [];
  for (const lead of targets) {
    const result = leadId
      ? await qualifyLeadWithAI(lead, model)
      : scoreLead(lead, model);
    const activity: LeadActivity = {
      id: crypto.randomUUID(),
      leadId: lead.id,
      activityType: 'qualified',
      title: `Re-scored ${result.fitScore}/100 (${result.eligibility})`,
      details: result.reasoning,
      actor: result.mode === 'llm' ? 'LLM Qualification Engine' : 'Deterministic Scoring Engine',
      createdAt: now,
    };
    const next: Lead = {
      ...lead,
      fitScore: result.fitScore,
      isMql: result.isMql,
      qualificationReasoning: result.reasoning,
      recommendedNextAction: result.recommendedNextAction,
      suggestedSalesApproach: result.suggestedSalesApproach,
      qualificationBreakdown: result.breakdown,
      qualificationMode: result.mode,
      activities: [activity, ...lead.activities],
      updatedAt: now,
    };
    rescored.push(next);
  }

  const supabase = getSupabaseServerClient();
  if (supabase) {
    for (const l of rescored) {
      await supabase
        .from('leads')
        .update({
          fit_score: l.fitScore,
          is_mql: l.isMql,
          qualification_reasoning: l.qualificationReasoning,
          recommended_next_action: l.recommendedNextAction,
          suggested_sales_approach: l.suggestedSalesApproach,
          qualification_breakdown: l.qualificationBreakdown,
          qualification_mode: l.qualificationMode,
          updated_at: now,
        })
        .eq('id', l.id);
    }
  } else {
    const store = getMemoryStore();
    const map = new Map(rescored.map((l) => [l.id, l]));
    store.leads = store.leads.map((l) => map.get(l.id) || l);
  }

  return rescored;
}

export async function createCampaignRecord(
  input: Omit<Campaign, 'id' | 'createdAt' | 'isSimulated'>
): Promise<Campaign> {
  const newCampaign: Campaign = {
    ...input,
    id: `cmp-${input.channel.toLowerCase()}-${Date.now().toString().slice(-4)}`,
    isSimulated: false,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.from('campaigns').insert({
      id: newCampaign.id,
      name: newCampaign.name,
      channel: newCampaign.channel,
      status: newCampaign.status,
      budget: newCampaign.budget,
      spent: newCampaign.spent,
      visitors: newCampaign.visitors,
      target_audience: newCampaign.targetAudience,
      owner: newCampaign.owner,
      start_date: newCampaign.startDate,
      end_date: newCampaign.endDate,
      objective: newCampaign.objective,
      content_schedule: newCampaign.contentSchedule,
      is_simulated: false,
    });
  } else {
    getMemoryStore().campaigns.unshift(newCampaign);
  }
  return newCampaign;
}

export async function updateCampaignRecord(
  id: string,
  patch: Partial<Campaign>
): Promise<Campaign | null> {
  const snapshot = await getWorkspaceSnapshot();
  const existing = snapshot.campaigns.find((c) => c.id === id);
  if (!existing) return null;
  const updated: Campaign = { ...existing, ...patch };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase
      .from('campaigns')
      .update({
        name: updated.name,
        channel: updated.channel,
        status: updated.status,
        budget: updated.budget,
        spent: updated.spent,
        visitors: updated.visitors,
        target_audience: updated.targetAudience,
        owner: updated.owner,
        start_date: updated.startDate,
        end_date: updated.endDate,
        objective: updated.objective,
        content_schedule: updated.contentSchedule,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);
  } else {
    const store = getMemoryStore();
    store.campaigns = store.campaigns.map((c) => (c.id === id ? updated : c));
  }
  return updated;
}

export async function deleteCampaignRecord(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from('campaigns').delete().eq('id', id);
    return !error;
  }
  const store = getMemoryStore();
  const before = store.campaigns.length;
  store.campaigns = store.campaigns.filter((c) => c.id !== id);
  return store.campaigns.length < before;
}

export async function saveWorkflowExecution(exec: WorkflowExecution): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.from('workflow_executions').insert({
      id: exec.id,
      workflow_key: exec.workflowKey,
      workflow_name: exec.workflowName,
      lead_id: exec.leadId || null,
      lead_email: exec.leadEmail || null,
      execution_mode: exec.executionMode,
      status: exec.status,
      duration_ms: exec.durationMs,
      payload: exec.payload,
      response: exec.response,
    });
  } else {
    getMemoryStore().workflowExecutions.unshift(exec);
  }
}

export async function saveEmailLog(log: EmailLog): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.from('email_logs').insert({
      id: log.id,
      template_id: log.templateId,
      lead_id: log.leadId || null,
      recipient_email: log.recipientEmail,
      subject: log.subject,
      delivery_mode: log.deliveryMode,
      status: log.status,
      provider_message_id: log.providerMessageId || null,
      error_message: log.errorMessage || null,
    });
  } else {
    getMemoryStore().emailLogs.unshift(log);
  }
}

export async function saveLandingVariant(variant: LandingVariant): Promise<LandingVariant> {
  const updated: LandingVariant = {
    ...variant,
    updatedAt: new Date().toISOString(),
  };
  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.from('landing_variants').upsert({
      id: updated.id,
      name: updated.name,
      headline: updated.headline,
      subheadline: updated.subheadline,
      primary_cta: updated.primaryCta,
      secondary_cta: updated.secondaryCta,
      seo_title: updated.seoTitle,
      seo_description: updated.seoDescription,
      hero_badge: updated.heroBadge,
      updated_at: updated.updatedAt,
    });
  } else {
    const store = getMemoryStore();
    store.landingVariants = store.landingVariants.map((v) =>
      v.id === updated.id ? updated : v
    );
  }
  return updated;
}

export async function saveContentAssets(assets: ContentAsset[]): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.from('content_assets').insert(
      assets.map((a) => ({
        id: a.id,
        format: a.format,
        persona: a.persona,
        tone: a.tone,
        objective: a.objective,
        title: a.title,
        content: a.content,
        generation_mode: a.generationMode,
      }))
    );
  } else {
    getMemoryStore().contentAssets.unshift(...assets);
  }
}
