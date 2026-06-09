import type { ReactNode } from 'react';

type AppShellProps = {
  sidebar: ReactNode;
  viewer: ReactNode;
};

export function AppShell({ sidebar, viewer }: AppShellProps) {
  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">VNC Hub</p>
          <h1>noVNC Service Dashboard</h1>
        </div>
        <p className="header-note">Configure, switch, and view remote desktop services in one place.</p>
      </header>
      <section className="workspace">
        {sidebar}
        {viewer}
      </section>
    </main>
  );
}
