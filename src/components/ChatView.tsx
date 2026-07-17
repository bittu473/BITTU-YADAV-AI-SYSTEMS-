import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Plus, 
  Trash2, 
  MoreVertical, 
  Paperclip,
  Smile,
  Bot,
  User,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, Timestamp, deleteDoc, doc } from 'firebase/firestore';
import { ChatMessage, ChatSession } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load sessions
  useEffect(() => {
    if (!auth.currentUser) return;
    
    const q = query(
      collection(db, 'chats'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('updatedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatSession));
      setSessions(docs);
      if (docs.length > 0 && !activeSession) {
        setActiveSession(docs[0].id);
      }
    });
  }, []);

  // Load messages
  useEffect(() => {
    if (!activeSession) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, `chats/${activeSession}/messages`),
      orderBy('createdAt', 'asc')
    );

    return onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)));
    });
  }, [activeSession]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const createNewSession = async () => {
    if (!auth.currentUser) return;
    const newSession = {
      userId: auth.currentUser.uid,
      title: 'New Conversation',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'chats'), newSession);
    setActiveSession(docRef.id);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading || !auth.currentUser) return;

    let sessionId = activeSession;
    if (!sessionId) {
      const newSession = {
        userId: auth.currentUser.uid,
        title: input.slice(0, 30) + '...',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      const docRef = await addDoc(collection(db, 'chats'), newSession);
      sessionId = docRef.id;
      setActiveSession(sessionId);
    }

    const userMessage = input;
    setInput('');
    setLoading(true);

    try {
      // 1. Save user message to Firestore
      await addDoc(collection(db, `chats/${sessionId}/messages`), {
        chatId: sessionId,
        role: 'user',
        content: userMessage,
        createdAt: Timestamp.now(),
      });

      // 2. Call Gemini API via backend
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage,
          history: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] }))
        }),
      });

      if (!response.ok) throw new Error('API Error');
      const data = await response.json();

      // 3. Save assistant message to Firestore
      await addDoc(collection(db, `chats/${sessionId}/messages`), {
        chatId: sessionId,
        role: 'assistant',
        content: data.text,
        createdAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteSession = async (id: string) => {
    await deleteDoc(doc(db, 'chats', id));
    if (activeSession === id) setActiveSession(null);
  };

  return (
    <div className="h-full flex gap-4">
      {/* Sessions Sidebar */}
      <div className="w-64 flex flex-col gap-4">
        <button
          onClick={createNewSession}
          className="flex items-center justify-center gap-2 w-full p-3 rounded-xl bg-amber-600 text-black hover:bg-amber-500 transition-all font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-amber-600/20"
        >
          <Plus size={16} />
          Intercept New
        </button>

        <div className="flex-1 overflow-auto space-y-1 custom-scrollbar">
          {sessions.map((session) => (
            <div
              key={session.id}
              onClick={() => setActiveSession(session.id)}
              className={cn(
                "group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border border-transparent",
                activeSession === session.id ? 'bg-amber-500/10 border-amber-500/20' : 'hover:bg-white/5'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <MessageSquare size={14} className={activeSession === session.id ? 'text-amber-500' : 'text-gray-700'} />
                <span className={cn("truncate text-[10px] font-black uppercase tracking-widest", activeSession === session.id ? "text-amber-500" : "text-gray-600 group-hover:text-gray-400")}>
                  {session.title}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSession(session.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 rounded text-red-500 transition-all"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-brand-card rounded-2xl border border-brand-border overflow-hidden relative shadow-2xl">
        <div className="scanline" />
        <div ref={scrollRef} className="flex-1 overflow-auto p-6 space-y-6 custom-scrollbar bg-black/40">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-8">
              <div className="w-16 h-16 rounded-2xl bg-amber-600/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-2xl shadow-amber-500/10 animate-pulse">
                <Bot size={32} />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-black uppercase tracking-[0.3em] text-white">Neural Interface Live</h3>
                <p className="text-[10px] text-gray-600 uppercase tracking-[0.2em] font-black max-w-xs mx-auto leading-relaxed">
                  Terminal 01 initialized. Signal secured. Intercepting data streams...
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                {['Crack source code', 'Analyze intel', 'Decrypt file', 'Mission brief'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-amber-500/30 transition-all text-[9px] font-black uppercase tracking-[0.2em] text-gray-600 hover:text-amber-500"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex gap-4 ${msg.role === 'assistant' ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                  msg.role === 'assistant' ? 'bg-amber-600/10 border-amber-500/30 text-amber-500' : 'bg-white/5 border-white/10 text-gray-600'
                }`}>
                  {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
                </div>
                <div className={`max-w-[85%] rounded-2xl p-4 text-[13px] leading-relaxed font-medium ${
                  msg.role === 'assistant' ? 'bg-white/5 border border-white/5 text-gray-300' : 'bg-amber-600 border border-amber-500 text-black font-black'
                }`}>
                  <div className="prose prose-invert max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-amber-600/10 border border-amber-500/30 text-amber-500 flex items-center justify-center animate-pulse">
                <Bot size={16} />
              </div>
              <div className="rounded-2xl p-4 bg-white/5 border border-white/5 flex items-center gap-3">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.1, 1, 0.1], scale: [0.8, 1.2, 0.8] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                      className="w-1 h-1 bg-amber-500 rounded-full shadow-[0_0_5px_rgba(245,158,11,0.8)]"
                    />
                  ))}
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">Decrypting Stream...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-brand-border bg-brand-sidebar/80 relative z-10">
          <form 
            onSubmit={handleSend}
            className="flex items-center gap-2 p-1.5 rounded-xl bg-black/60 border border-white/5 focus-within:border-amber-500/40 transition-all"
          >
            <button type="button" className="p-2 hover:bg-white/5 rounded-lg text-gray-700 transition-all">
              <Paperclip size={18} />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="ENTRY_CMD: COMMAND BV PRIME..."
              className="flex-1 bg-transparent border-none outline-none px-2 py-3 text-xs font-black uppercase tracking-widest text-white placeholder:text-gray-800"
            />
            <button 
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-black rounded-lg transition-all shadow-lg shadow-amber-600/20"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="mt-3 flex items-center justify-center gap-6">
            <div className="flex items-center gap-2 text-[9px] text-gray-700 uppercase tracking-widest font-black">
              <Sparkles size={10} className="text-amber-500/40" />
              CORE: BV_PRIME_07
            </div>
            <div className="w-px h-2 bg-white/10" />
            <div className="text-[9px] text-gray-700 uppercase tracking-widest font-black">
              LINK: AES-256 BIT
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
