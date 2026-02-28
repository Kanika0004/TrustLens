import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, CheckCircle, AlertTriangle, AlertOctagon, Eye, Search, Lock } from 'lucide-react';

const DemoSection = () => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = (event: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    
    const rect = event.currentTarget.getBoundingClientRect();
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const position = ((clientX - rect.left) / rect.width) * 100;
    
    setSliderPosition(Math.min(Math.max(position, 0), 100));
  };

  return (
    <section id="demo-section" className="py-24 bg-slate-950 border-t border-slate-800 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-forensic-grid opacity-10 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* HOW WE DETECT (Split Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <div className="order-2 lg:order-1">
            <h2 className="text-brand-400 font-mono font-semibold tracking-widest text-sm mb-3 uppercase">Detection Technology</h2>
            <h3 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
              See What the Human Eye <br />
              <span className="text-gradient">Misses</span>
            </h3>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              TrustLens combines deep learning with traditional forensic analysis to expose the invisible artifacts left behind by generative AI and editing software.
            </p>

            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0 mt-1 border border-slate-700">
                  <Search className="w-5 h-5 text-brand-400" />
                </div>
                <div>
                  <h4 className="text-white font-medium text-lg">Micro-Texture Analysis</h4>
                  <p className="text-slate-500 text-sm">AI generators struggle with consistent noise patterns. We detect the smoothness characteristic of diffusion models.</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0 mt-1 border border-slate-700">
                  <Lock className="w-5 h-5 text-brand-400" />
                </div>
                <div>
                  <h4 className="text-white font-medium text-lg">Cryptographic Signatures</h4>
                  <p className="text-slate-500 text-sm">We verify C2PA content credentials and cross-reference camera sensor fingerprints.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="order-1 lg:order-2">
            {/* Interactive Slider */}
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-purple-600 rounded-2xl opacity-20 blur-lg"></div>
              <div 
                className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden cursor-ew-resize select-none border border-slate-700 shadow-2xl bg-slate-900"
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
                onMouseMove={handleDrag}
                onTouchStart={() => setIsDragging(true)}
                onTouchEnd={() => setIsDragging(false)}
                onTouchMove={handleDrag}
              >
                {/* Image 1: Authentic (Left Side) */}
                <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">
                   <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80')] bg-cover bg-center">
                      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs font-mono text-white border border-white/10">
                        ORIGINAL IMAGE
                      </div>
                   </div>
                </div>

                {/* Image 2: Manipulated (Right Side - Revealed by slider) */}
                <div 
                  className="absolute inset-0 bg-slate-900 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                >
                   <div className="absolute inset-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80')] bg-cover bg-center">
                      {/* Forensic Overlay Effect */}
                      <div className="absolute inset-0 bg-slate-900/80 mix-blend-hard-light"></div>
                      <div className="absolute inset-0 opacity-60 bg-[radial-gradient(circle_at_50%_50%,rgba(255,0,0,0.5),transparent_70%)]"></div>
                      
                      {/* Heatmap Highlights */}
                      <div className="absolute top-1/4 right-1/3 w-32 h-32 bg-red-500 blur-[40px] rounded-full mix-blend-screen animate-pulse"></div>
                      <div className="absolute bottom-1/3 left-1/4 w-24 h-24 bg-yellow-500 blur-[30px] rounded-full mix-blend-screen"></div>
                      
                      <div className="absolute top-4 right-4 bg-red-500/90 backdrop-blur px-3 py-1 rounded-full text-xs font-mono text-white border border-red-400/50 shadow-lg shadow-red-500/20">
                        FORENSIC ANALYSIS VIEW
                      </div>
                   </div>
                </div>

                {/* Slider Handle */}
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-20 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                  style={{ left: `${sliderPosition}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-brand-900 ring-4 ring-black/20">
                    <ArrowLeftRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex justify-between text-xs font-mono text-slate-500">
                <span>&lt; DRAG TO REVEAL &gt;</span>
                <span>SAMPLE ID: TL-DEMO-04</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DemoSection;
