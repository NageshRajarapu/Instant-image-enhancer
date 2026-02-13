
import React, { useState, useCallback, useRef } from 'react';
import { EnhancedImage } from './types';
import EnhancementCard from './components/EnhancementCard';
import { enhanceImage } from './services/geminiService';
import { fileToBase64, downloadImage } from './utils/imageUtils';

const App: React.FC = () => {
  const [images, setImages] = useState<EnhancedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const newImages: EnhancedImage[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      originalUrl: URL.createObjectURL(file),
      status: 'pending',
      progress: 0
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const processImage = async (id: string) => {
    const targetImage = images.find(img => img.id === id);
    if (!targetImage) return;

    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, status: 'processing', error: undefined } : img
    ));

    try {
      const base64 = await fileToBase64(targetImage.file);
      const enhancedUrl = await enhanceImage(base64, targetImage.file.type);
      
      setImages(prev => prev.map(img => 
        img.id === id ? { ...img, status: 'completed', enhancedUrl } : img
      ));
    } catch (error: any) {
      setImages(prev => prev.map(img => 
        img.id === id ? { ...img, status: 'error', error: error.message || 'AI failed to enhance image' } : img
      ));
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.originalUrl);
      return prev.filter(i => i.id !== id);
    });
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const downloadAll = () => {
    images.forEach(img => {
      if (img.enhancedUrl) {
        downloadImage(img.enhancedUrl, `enhanced-${img.file.name}`);
      }
    });
  };

  const enhanceAll = () => {
    images.forEach(img => {
      if (img.status === 'pending' || img.status === 'error') {
        processImage(img.id);
      }
    });
  };

  const completedCount = images.filter(img => img.status === 'completed').length;
  const pendingCount = images.filter(img => img.status === 'pending' || img.status === 'error').length;

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
              <i className="fa-solid fa-wand-magic-sparkles text-white text-2xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 leading-tight">
                STUDIO ENHANCER
              </h1>
              <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest">
                AI Hair Restoration • Background Remaster
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {images.length > 0 && (
              <>
                <button 
                  onClick={enhanceAll}
                  disabled={pendingCount === 0}
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-full text-xs font-black uppercase tracking-wider hover:bg-blue-700 transition-all disabled:opacity-30 shadow-lg shadow-blue-100"
                >
                  Enhance All ({pendingCount})
                </button>
                <button 
                  onClick={downloadAll}
                  disabled={completedCount === 0}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-full text-xs font-black uppercase tracking-wider hover:bg-slate-50 transition-all disabled:opacity-30"
                >
                  Download ({completedCount})
                </button>
              </>
            )}
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2.5 bg-slate-900 text-white rounded-full text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
            >
              Add Photos
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Empty State */}
        {images.length === 0 ? (
          <div 
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`mt-10 relative flex flex-col items-center justify-center p-20 border-4 border-dashed rounded-[40px] transition-all duration-500 ${
              isDragging ? 'border-blue-500 bg-blue-50 scale-[1.02]' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="w-24 h-24 rounded-[30px] bg-slate-50 flex items-center justify-center mb-8 shadow-inner">
              <i className="fa-solid fa-camera-retro text-slate-300 text-4xl"></i>
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Pro Studio Results. Instantly.</h2>
            <p className="text-slate-500 text-center max-w-lg mb-10 text-lg leading-relaxed">
              Upload portraits or product shots. Our AI intelligently restores hair, polishes appearances, and remasters backgrounds for a high-end studio finish.
            </p>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-10 py-5 bg-blue-600 text-white rounded-[24px] font-black text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 flex items-center gap-4 hover:scale-105 active:scale-95"
            >
              <i className="fa-solid fa-cloud-arrow-up"></i>
              SELECT PHOTOS
            </button>
            <div className="mt-16 flex flex-wrap justify-center gap-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
               <div className="flex items-center gap-3"><i className="fa-solid fa-user-graduate text-blue-500"></i> Hair Restoration</div>
               <div className="flex items-center gap-3"><i className="fa-solid fa-sun text-blue-500"></i> Studio Lighting</div>
               <div className="flex items-center gap-3"><i className="fa-solid fa-image text-blue-500"></i> Original BG</div>
            </div>
            <input 
              ref={fileInputRef}
              type="file" 
              multiple 
              accept="image/*" 
              className="hidden" 
              onChange={onFileSelect} 
            />
          </div>
        ) : (
          <div className="space-y-10">
            {/* Status Panel */}
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="flex gap-10">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Selected Images</p>
                  <p className="text-4xl font-black text-slate-900">{images.length}</p>
                </div>
                <div className="w-px h-12 bg-slate-100"></div>
                <div className="space-y-1">
                  <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest">Enhanced</p>
                  <p className="text-4xl font-black text-blue-600">{completedCount}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                 <div className="text-right hidden sm:block">
                   <p className="text-sm font-bold text-slate-800">Ready for processing</p>
                   <p className="text-[11px] text-slate-400 font-medium">Click each image to apply AI Studio Logic</p>
                 </div>
                 {pendingCount > 0 && (
                   <button 
                    onClick={enhanceAll}
                    className="h-14 px-8 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all shadow-lg"
                   >
                     Process All
                   </button>
                 )}
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pb-20">
              {images.map(image => (
                <EnhancementCard 
                  key={image.id} 
                  image={image} 
                  onRemove={removeImage}
                  onEnhance={processImage}
                />
              ))}
              
              {/* Ghost Card to Add More */}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="border-4 border-dashed border-slate-200 rounded-[32px] min-h-[350px] flex flex-col items-center justify-center gap-4 hover:border-blue-400 hover:bg-blue-50/50 transition-all group"
              >
                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-plus text-slate-300 group-hover:text-blue-500 text-2xl"></i>
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-blue-600">Add More Content</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer Features */}
      <footer className="bg-white border-t border-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="group">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-6 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <i className="fa-solid fa-user-check text-2xl"></i>
              </div>
              <h4 className="text-lg font-black text-slate-900 mb-3 tracking-tight uppercase">Smart Hair Restoration</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                Our AI doesn't just "fix" photos. It analyzes facial structure to intelligently restore natural-looking hair and perfectly groomed hairlines for bald or thinning subjects.
              </p>
            </div>
            <div className="group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <i className="fa-solid fa-couch text-2xl"></i>
              </div>
              <h4 className="text-lg font-black text-slate-900 mb-3 tracking-tight uppercase">Studio Remastering</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                Keep your original location. We remaster the background textures and lighting to look like it was shot in a multi-million dollar studio, preserving 100% authenticity.
              </p>
            </div>
            <div className="group">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-all">
                <i className="fa-solid fa-bolt text-2xl"></i>
              </div>
              <h4 className="text-lg font-black text-slate-900 mb-3 tracking-tight uppercase">Marketing Quality</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                Every enhancement is e-commerce and social-ready. Sharp textures, high-resolution clarity, and perfect color balance ensure your visuals stand out.
              </p>
            </div>
          </div>
          <div className="mt-20 pt-8 border-t border-slate-50 text-center">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">PREMIUM AI STUDIO LOGIC ENGINE v2.5</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
