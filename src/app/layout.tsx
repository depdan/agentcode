import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ProjectInDong — Multi-Agent AI Software Studio',
  description: 'Project -> Analis (PRD & BPMN) -> UI/UX -> Programmer -> QA',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-zinc-900 antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
