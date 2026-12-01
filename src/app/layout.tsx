import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { GrowthFlowProvider } from '@/context/GrowthFlowContext';
import { AppShell } from '@/components/layout/AppShell';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'GrowthFlow AI – B2B Demand Generation & Marketing Automation Platform',
  description:
    'Independent portfolio project inspired by Salescode.ai demonstrating end-to-end B2B SaaS demand generation, AI lead qualification, CRM handoff, and n8n workflow automation for an FMCG/CPG AI Sales Agent.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        <GrowthFlowProvider>
          <AppShell>{children}</AppShell>
        </GrowthFlowProvider>
      </body>
    </html>
  );
}
