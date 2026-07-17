import { motion } from 'motion/react';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Sparkles, 
  ArrowRight,
  Zap,
  Code,
  Globe,
  Music
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DashboardProps {
  onNavigate: (view: any) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const cards = [
    {
      id: 'chat',
      title: 'CHAT PRIME',
      description: 'Advanced reasoning and context-aware conversation.',
      icon: MessageSquare,
      color: 'blue',
      badge: 'PRO'
    },
    {
      id: 'image',
      title: 'IMAGE STUDIO',
      description: '8K hyper-realistic text-to-image generation.',
      icon: ImageIcon,
      color: 'purple',
      badge: '8K READY'
    },
    {
      id: 'code',
      title: 'CODE STUDIO',
      description: 'Production-ready software factory and debugging.',
      icon: Code,
      color: 'green',
      comingSoon: true
    },
    {
      id: 'research',
      title: 'DEEP RESEARCH',
      description: 'Multi-source analysis and source verification.',
      icon: Globe,
      color: 'orange',
      comingSoon: true
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Global Command Center */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl blur opacity-10 group-focus-within:opacity-40 transition-opacity"></div>
        <div className="relative bg-brand-card border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <Zap size={24} />
          </div>
          <input 
            type="text" 
            className="bg-transparent border-none outline-none flex-1 text-lg text-white placeholder-gray-700 font-mono uppercase tracking-widest" 
            placeholder="SYSTEM_CMD_OVERRIDE: INITIALIZE MISSION..."
          />
          <div className="hidden md:flex items-center gap-3">
            <span className="text-[10px] text-amber-500/50 font-black tracking-widest uppercase">Encryption Active</span>
            <button className="bg-amber-600 hover:bg-amber-500 px-6 py-2 rounded-xl text-black font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl shadow-amber-600/20">EXECUTE</button>
          </div>
        </div>
      </div>

      {/* Modular Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => !card.comingSoon && onNavigate(card.id)}
            className={cn(
              "glass-card p-5 group flex flex-col gap-4 cursor-pointer hover:border-amber-500/30 border-white/5",
              card.comingSoon && "opacity-40 grayscale-[0.5] cursor-not-allowed"
            )}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-gray-500 tracking-[0.2em] uppercase">{card.title}</h3>
              {card.badge && <span className="text-[9px] text-amber-500 font-black uppercase tracking-tighter bg-amber-500/10 px-1.5 rounded">{card.badge}</span>}
              {card.comingSoon && <span className="text-[9px] text-gray-700 font-black uppercase tracking-tighter">OFFLINE</span>}
            </div>

            <div className="h-32 bg-black/60 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <card.icon size={40} className="text-gray-800 group-hover:text-amber-500/40 transition-colors" />
              
              {/* Decorative data lines for Thriller feel */}
              <div className="absolute top-2 right-2 font-mono text-[8px] text-amber-500/20">SEC_PROTO_881</div>
              <div className="absolute bottom-2 left-2 flex gap-1">
                {[1, 2, 3, 4, 5, 6].map(j => (
                  <div key={j} className="w-0.5 h-4 bg-amber-500/10 rounded-full group-hover:bg-amber-500/30 transition-colors" />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] text-gray-600 leading-tight font-medium uppercase tracking-wider">
                {card.description}
              </p>
              {!card.comingSoon && (
                <div className="pt-2 flex items-center justify-between border-t border-white/5">
                  <span className="text-[9px] text-amber-500 font-black tracking-[0.2em] group-hover:text-amber-400">ACCESS_TERMINAL</span>
                  <ArrowRight size={12} className="text-amber-500 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Analytics/Status Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 space-y-4 border-white/5">
          <h3 className="text-[11px] font-black text-gray-600 tracking-widest uppercase">Transmission Load</h3>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-[9px] font-mono font-bold">
                <span className="text-gray-500 uppercase">Neural Pathways</span>
                <span className="text-amber-500">82%</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="w-[82%] h-full bg-amber-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
              </div>
            </div>
            <div className="flex justify-between text-[9px] font-mono font-bold">
              <span className="text-gray-500 uppercase">SATLINK_01</span>
              <span className="text-emerald-500">SECURE</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-5 flex flex-col justify-center items-center text-center gap-3 bg-amber-500/5 border-amber-500/20">
          <div className="p-3 bg-amber-500/10 rounded-full text-amber-500 animate-pulse">
            <Sparkles size={24} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-widest text-amber-500">MISSION_CONTROL</h4>
            <p className="text-[9px] text-gray-600 uppercase font-black tracking-widest">Global Agent Deployment</p>
          </div>
          <button className="text-[9px] font-black text-amber-500 border border-amber-500/30 px-6 py-2 rounded-xl hover:bg-amber-500/20 transition-all uppercase tracking-[0.2em]">INITIALIZE</button>
        </div>

        <div className="glass-card p-5 space-y-4 border-white/5">
          <h3 className="text-[11px] font-black text-gray-600 tracking-widest uppercase">Intercept Logs</h3>
          <div className="font-mono text-[9px] text-gray-600 space-y-1.5">
            <div className="flex gap-2">
              <span className="text-amber-500/30">08:26</span>
              <span className="truncate">Signal ping from Unknown Hub</span>
            </div>
            <div className="flex gap-2">
              <span className="text-amber-500/30">08:31</span>
              <span className="truncate">Keyframe extraction complete</span>
            </div>
            <div className="flex gap-2 text-amber-500/80">
              <span className="text-amber-500/30">08:38</span>
              <span className="truncate">BY AI SYSTEMS_OS INITIALIZED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
