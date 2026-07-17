import { useState, useEffect, createContext, useContext } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle } from './lib/firebase';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ChatView } from './components/ChatView';
import { ImageStudio } from './components/ImageStudio';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Sparkles, Zap } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<'dashboard' | 'chat' | 'image'>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-blue-500"
        >
          <Sparkles size={48} />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-bg text-white flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-10 max-w-md w-full"
        >
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,0.3)] border border-blue-500/50">
                <Zap size={32} />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-black tracking-tighter text-white uppercase thriller-glow">
                BITTU YADAV AI SYSTEMS
              </h1>
              <div className="flex items-center justify-center gap-2">
                <span className="h-px w-8 bg-amber-500/20" />
                <p className="text-amber-500/50 text-[10px] font-bold uppercase tracking-[0.3em]">Clandestine OS v7.0</p>
                <span className="h-px w-8 bg-amber-500/20" />
              </div>
            </div>
          </div>
          
          <div className="glass-card p-8 space-y-6 border-amber-500/10">
            <div className="space-y-2">
              <p className="text-sm text-amber-500/60 font-mono">CLASSIFIED ACCESS ONLY</p>
              <p className="text-[10px] text-gray-600 uppercase font-mono tracking-widest leading-relaxed">
                Biometric authorization required. All actions are logged and encrypted.
              </p>
            </div>
            
            <button
              onClick={signInWithGoogle}
              className="w-full flex items-center justify-center gap-3 bg-amber-600 text-black px-8 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-amber-500 transition-all active:scale-95 shadow-xl shadow-amber-600/20"
            >
              <LogIn size={18} />
              Decrypt Entry
            </button>
          </div>
          
          <p className="text-[9px] text-gray-700 uppercase tracking-[0.4em] font-black">
            High-Stakes Intelligence Network
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading }}>
      <div className="min-h-screen bg-[#050505] text-white font-sans">
        <Layout currentView={currentView} onViewChange={setCurrentView}>
          <AnimatePresence mode="wait">
            {currentView === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <Dashboard onNavigate={setCurrentView} />
              </motion.div>
            )}
            {currentView === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <ChatView />
              </motion.div>
            )}
            {currentView === 'image' && (
              <motion.div
                key="image"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <ImageStudio />
              </motion.div>
            )}
          </AnimatePresence>
        </Layout>
      </div>
    </AuthContext.Provider>
  );
}
