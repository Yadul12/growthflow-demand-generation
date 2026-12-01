import crypto from 'crypto';
import { Resend } from 'resend';
import { EmailLog, EmailTemplate, Lead } from '@/types/domain';

export function renderEmailTemplate(
  template: Pick<EmailTemplate, 'subject' | 'body'>,
  lead: Pick<Lead, 'name' | 'company' | 'designation' | 'industry'>
): { subject: string; body: string } {
  const replaceVars = (input: string) =>
    input
      .replace(/\{\{name\}\}/g, lead.name || 'there')
      .replace(/\{\{company\}\}/g, lead.company || 'your organization')
      .replace(/\{\{designation\}\}/g, lead.designation || 'Commercial Leader')
      .replace(/\{\{industry\}\}/g, lead.industry || 'FMCG/CPG');

  return {
    subject: replaceVars(template.subject),
    body: replaceVars(template.body),
  };
}

export interface SendEmailInput {
  template: EmailTemplate;
  lead: Lead;
  deliveryMode: 'preview' | 'test' | 'live_resend';
  overrideSubject?: string;
  overrideBody?: string;
}

/**
 * Single-recipient email abstraction with Resend integration.
 * Enforces opt-in consent and never performs automatic bulk sends.
 */
export async function sendOrPreviewEmail(input: SendEmailInput): Promise<EmailLog> {
  const rendered = renderEmailTemplate(
    {
      subject: input.overrideSubject || input.template.subject,
      body: input.overrideBody || input.template.body,
    },
    input.lead
  );

  // Strict opt-in enforcement for any actual or test send (preview is read-only)
  if (input.deliveryMode !== 'preview' && input.lead.consentStatus !== 'opted_in') {
    return {
      id: crypto.randomUUID(),
      templateId: input.template.id,
      leadId: input.lead.id,
      recipientEmail: input.lead.workEmail,
      subject: rendered.subject,
      deliveryMode: input.deliveryMode,
      status: 'blocked_no_consent',
      errorMessage: `Blocked: lead consent status is "${input.lead.consentStatus}". Opt-in consent is mandatory.`,
      createdAt: new Date().toISOString(),
    };
  }

  if (input.deliveryMode === 'preview') {
    return {
      id: crypto.randomUUID(),
      templateId: input.template.id,
      leadId: input.lead.id,
      recipientEmail: input.lead.workEmail,
      subject: rendered.subject,
      deliveryMode: 'preview',
      status: 'previewed',
      createdAt: new Date().toISOString(),
    };
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (input.deliveryMode === 'live_resend' && resendKey) {
    try {
      const resend = new Resend(resendKey);
      const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
      const response = await resend.emails.send({
        from: fromEmail,
        to: [input.lead.workEmail],
        subject: rendered.subject,
        text: rendered.body,
      });

      if (response.error) {
        return {
          id: crypto.randomUUID(),
          templateId: input.template.id,
          leadId: input.lead.id,
          recipientEmail: input.lead.workEmail,
          subject: rendered.subject,
          deliveryMode: 'live_resend',
          status: 'failed',
          errorMessage: response.error.message,
          createdAt: new Date().toISOString(),
        };
      }

      return {
        id: crypto.randomUUID(),
        templateId: input.template.id,
        leadId: input.lead.id,
        recipientEmail: input.lead.workEmail,
        subject: rendered.subject,
        deliveryMode: 'live_resend',
        status: 'sent_confirmed',
        providerMessageId: response.data?.id,
        createdAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        id: crypto.randomUUID(),
        templateId: input.template.id,
        leadId: input.lead.id,
        recipientEmail: input.lead.workEmail,
        subject: rendered.subject,
        deliveryMode: 'live_resend',
        status: 'failed',
        errorMessage: err instanceof Error ? err.message : 'Resend API request failed',
        createdAt: new Date().toISOString(),
      };
    }
  }

  // Test mode (or live_resend requested without RESEND_API_KEY configured)
  return {
    id: crypto.randomUUID(),
    templateId: input.template.id,
    leadId: input.lead.id,
    recipientEmail: input.lead.workEmail,
    subject: rendered.subject,
    deliveryMode: 'test',
    status: 'test_logged',
    errorMessage:
      input.deliveryMode === 'live_resend' && !resendKey
        ? 'RESEND_API_KEY is not configured; logged in Test Mode instead of sending live.'
        : undefined,
    createdAt: new Date().toISOString(),
  };
}
