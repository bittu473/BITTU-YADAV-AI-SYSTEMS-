import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Image as ImageIcon, 
  Settings, 
  LogOut,
  Sparkles,
  Zap
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onViewChange: (view: any) => void;
}

export function Layout({ children, currentView, onViewChange }: LayoutProps) {
  const navItems = [
    { id: 'dashboard', label: 'Ecosystem', icon: LayoutDashboard },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    { id: 'image', label: 'Image Studio', icon: ImageIcon },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-brand-bg">
      {/* Sidebar: Main Ecosystem Navigation */}
      <aside className="w-20 border-r border-brand-border flex flex-col items-center py-6 gap-8 bg-brand-sidebar relative overflow-hidden">
        <div className="scanline" />
        <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.4)] relative z-10">
          <Zap size={20} className="text-black" />
        </div>
        
        <nav className="flex flex-col gap-6 relative z-10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "p-3 rounded-xl transition-all group relative",
                  isActive 
                    ? "bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                    : "text-gray-600 hover:text-amber-500 hover:bg-white/5"
                )}
                title={item.label}
              >
                <Icon size={24} className="transition-transform group-hover:scale-110" />
              </button>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4 mb-2 px-4 relative z-10">
          <button
            onClick={() => auth.signOut()}
            className="p-3 rounded-xl text-gray-600 hover:text-red-500 hover:bg-red-500/10 transition-all group"
            title="Terminate Session"
          >
            <LogOut size={24} />
          </button>
          <div className="w-10 h-10 rounded-full border-2 border-amber-500 p-0.5 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
            <div className="w-full h-full bg-gray-700 rounded-full overflow-hidden">
              <img src={auth.currentUser?.photoURL || `https://ui-avatars.com/api/?name=${auth.currentUser?.displayName}`} alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <div className="scanline" />
        {/* Top Header Bar */}
        <header className="h-16 border-b border-brand-border flex items-center justify-between px-8 bg-brand-sidebar relative z-10">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-black tracking-tight text-white thriller-glow">BITTU YADAV AI SYSTEMS</h1>
            <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase rounded border border-amber-500/20">AGENT V7.0</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm bg-black/40 px-4 py-1.5 rounded-xl border border-white/5">
              <span className="text-gray-600 font-mono text-[10px] uppercase tracking-wider font-bold">Signal:</span>
              <span className="text-amber-500 font-bold font-mono tracking-tighter">ENCRYPTED</span>
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-gray-600 hover:text-amber-500 transition-colors">
                <Settings size={20} />
              </button>
              <div className="w-px h-6 bg-white/10 self-center mx-2" />
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-amber-500" />
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">OPERATIVE</span>
              </div>
            </div>
          </div>
        </header>
        
        {/* Unified View */}
        <main className="flex-1 overflow-hidden flex flex-col relative z-10">
          <div className="flex-1 overflow-auto p-6 custom-scrollbar bg-black/40">
            {children}
          </div>
          
          {/* System Status Footer */}
          <footer className="h-10 border-t border-brand-border bg-brand-sidebar px-8 flex items-center justify-between text-[10px] font-mono text-gray-600 uppercase tracking-widest">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(245,158,11,1)]"></div>
                <span className="text-amber-500/50">NETWORK: SECURE</span>
              </div>
              <span className="hidden sm:block">UPTIME: 99.99%</span>
              <span className="hidden md:block">OPS: 1.2M/S</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden sm:block">SYST_SEC_V7</span>
              <span className="text-amber-500 font-black">BY AI SYSTEMS 2026</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
