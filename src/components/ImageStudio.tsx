import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Download, 
  Share2, 
  Trash2, 
  Maximize2,
  RefreshCw,
  Palette,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, Timestamp, deleteDoc, doc } from 'firebase/firestore';
import { GeneratedImage } from '../types';

export function ImageStudio() {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);

  // Load user images
  useEffect(() => {
    if (!auth.currentUser) return;
    
    const q = query(
      collection(db, 'generated_images'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      setImages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GeneratedImage)));
    });
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading || !auth.currentUser) return;

    setLoading(true);
    try {
      const response = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, aspectRatio }),
      });

      if (!response.ok) throw new Error('Generation failed');
      const data = await response.json();

      // Save to Firestore
      await addDoc(collection(db, 'generated_images'), {
        userId: auth.currentUser.uid,
        prompt,
        imageUrl: data.imageUrl,
        aspectRatio,
        createdAt: Timestamp.now(),
      });

      setPrompt('');
    } catch (error) {
      console.error('Image gen error:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async (id: string) => {
    await deleteDoc(doc(db, 'generated_images', id));
    if (selectedImage?.id === id) setSelectedImage(null);
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Top Section: Generator */}
      <div className="relative p-8 rounded-2xl bg-brand-card border border-amber-500/20 overflow-hidden relative shadow-2xl">
        <div className="scanline" />
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <ImageIcon size={180} className="text-amber-500" />
        </div>
        
        <div className="relative z-10 space-y-6 max-w-3xl">
          <div className="space-y-1">
            <h2 className="text-2xl font-black uppercase tracking-[0.2em] text-white thriller-glow">Image Studio</h2>
            <p className="text-[10px] text-amber-500/50 uppercase tracking-[0.3em] font-black">Visual Intercept Engine v7.0 • 8K Satellite Link Enabled</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="ENTRY_CMD: DESCRIBE TARGET VISUAL..."
                className="w-full h-28 bg-black/60 border border-white/5 rounded-xl p-4 text-xs font-black uppercase tracking-widest outline-none focus:border-amber-500/40 transition-all resize-none text-amber-500/80 placeholder:text-gray-900"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 bg-black/60 p-1 rounded-xl border border-white/5">
                {['1:1', '4:3', '16:9', '9:16'].map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black tracking-[0.2em] transition-all ${
                      aspectRatio === ratio ? 'bg-amber-600 text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'text-gray-700 hover:text-amber-500'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>

              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || loading}
                className="flex items-center gap-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.3em] text-black transition-all shadow-xl shadow-amber-600/20 active:scale-95"
              >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                {loading ? 'PROCESSING...' : 'EXECUTE GEN'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Gallery */}
      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">
            Intercepted Assets
            <span className="ml-2 text-amber-500 font-mono">[{images.length}]</span>
          </h3>
          <button className="text-[9px] font-black text-gray-800 hover:text-amber-500 uppercase tracking-widest flex items-center gap-2 transition-all">
            <RefreshCw size={12} />
            SYNC_GALLERY
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 pb-12">
          <AnimatePresence>
            {images.map((image) => (
              <motion.div
                key={image.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative aspect-square rounded-xl overflow-hidden border border-white/5 cursor-pointer bg-brand-card shadow-lg"
                onClick={() => setSelectedImage(image)}
              >
                <img 
                  src={image.imageUrl} 
                  alt={image.prompt} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end gap-2">
                  <p className="text-[9px] line-clamp-2 text-amber-500/60 font-mono uppercase leading-tight font-black">
                    {image.prompt}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button className="flex-1 p-1.5 bg-amber-600/10 hover:bg-amber-600/30 rounded-lg text-amber-500 transition-all flex items-center justify-center">
                      <Download size={12} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteImage(image.id); }}
                      className="p-1.5 bg-red-500/10 hover:bg-red-500/30 rounded-lg text-red-500 transition-all flex items-center justify-center"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <div className="absolute top-2 left-2 p-1 bg-black/50 backdrop-blur-md rounded text-[7px] font-black text-amber-500/50 uppercase tracking-widest border border-white/5">
                  ID_{image.id.slice(0,4)}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050505]/95 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-5xl w-full aspect-square rounded-[3rem] overflow-hidden border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <img src={selectedImage.imageUrl} alt="" className="w-full h-full object-contain bg-black" />
              <div className="absolute top-6 right-6 flex gap-3">
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="w-12 h-12 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md flex items-center justify-center text-white transition-all"
                >
                  <Maximize2 size={20} />
                </button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black to-transparent">
                <p className="text-lg text-white font-medium max-w-2xl">
                  {selectedImage.prompt}
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  Generated with BV AI PRIME Studio • {selectedImage.aspectRatio}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
