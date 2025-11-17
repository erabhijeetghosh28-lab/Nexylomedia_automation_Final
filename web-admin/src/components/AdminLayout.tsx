import { ReactNode } from 'react';
import { Topbar } from './Topbar';
import { LeftNav } from './LeftNav';

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-neutralBg">
      <Topbar />
      <div className="flex">
        <LeftNav />
        <main className="flex-1 p-6">
          <div className="max-w-[1200px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

