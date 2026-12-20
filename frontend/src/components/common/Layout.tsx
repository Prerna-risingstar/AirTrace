import React from 'react';
import { Navbar } from './Navbar';
import { Sidebar, MobileNav } from './Sidebar';
import { useAuth } from '../../context/AuthContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col">
      <Navbar />
      {isAuthenticated && <MobileNav />}
      <div className="flex-1 flex">
        {isAuthenticated && <Sidebar />}
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};
