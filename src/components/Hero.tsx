import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, PlayCircle, ArrowRight, ScanLine, Binary, Fingerprint } from 'lucide-react';

const Hero = () => {
  return (
    <div className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32 min-h-[90vh] flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
          
          {/* Left Content */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-mono text-brand-300 mb-8 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
                </span>
                TRUSTLENS INTELLIGENCE PLATFORM
              </div>
              
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold text-white tracking-tight mb-8 leading-[1.05]">
                Verify the <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-brand-200 to-brand-500">Unseen Truth</span>
              </h1>
              
              <p className="mt-4 text-xl text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
                The enterprise standard for forensic media authentication. 
                We detect the invisible mathematical artifacts left by generative AI 
                and manipulation software.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row justify-center lg:justify-start gap-5">
                <button 
                  onClick={() => document.getElementById('verify')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-brand-600 hover:bg-brand-500 text-white rounded-lg font-bold text-lg shadow-[0_0_30px_-5px_rgba(14,165,233,0.5)] transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                  <ShieldCheck className="w-5 h-5 relative z-10" />
                  <span className="relative z-10">Verify Content</span>
                  <ArrowRight className="w-4 h-4 opacity-50 group-hover:translate-x-1 transition-transform relative z-10" />
                </button>
                <button 
                  onClick={() => document.getElementById('demo-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-slate-800/50 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-600 rounded-lg font-semibold text-lg transition-all flex items-center justify-center gap-3 backdrop-blur-md"
                >
                  <PlayCircle className="w-5 h-5 text-slate-400" />
                  Interactive Demo
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right Visual - Abstract Forensic Scanner */}
          <div className="flex-1 w-full max-w-lg lg:max-w-none relative perspective-1000">
            <motion.div
              initial={{ opacity: 0, rotateX: 10, rotateY: -10 }}
              animate={{ opacity: 1, rotateX: 0, rotateY: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative aspect-square bg-slate-950/80 backdrop-blur-xl rounded-2xl border border-slate-800 overflow-hidden shadow-2xl ring-1 ring-white/5"
            >
              {/* Internal Grid */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
              
              {/* Scanning Element */}
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="relative w-64 h-64">
                    {/* Rotating Rings */}
                    <div className="absolute inset-0 rounded-full border border-slate-700 animate-[spin_10s_linear_infinite]"></div>
                    <div className="absolute inset-4 rounded-full border border-slate-600 border-dashed animate-[spin_15s_linear_infinite_reverse]"></div>
                    <div className="absolute inset-8 rounded-full border border-brand-900/50 animate-[pulse_3s_ease-in-out_infinite]"></div>
                    
                    {/* Central Core */}
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="w-32 h-32 bg-brand-500/10 rounded-full blur-2xl animate-pulse"></div>
                       <Fingerprint className="w-16 h-16 text-brand-400 relative z-10 opacity-80" />
                    </div>

                    {/* Scanning Beam */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-500/10 to-transparent w-full h-1/3 animate-scan blur-md"></div>
                 </div>
              </div>

              {/* Data Overlays */}
              <div className="absolute top-6 left-6 font-mono text-xs text-brand-500/50 flex flex-col gap-1">
                 <div className="flex items-center gap-2"><Binary className="w-3 h-3" /> ANALYZING BITSTREAM</div>
                 <div>SECTOR 7G... OK</div>
                 <div>HASH VERIFICATION... ACTIVE</div>
              </div>

              <div className="absolute bottom-6 right-6 text-right">
                 <div className="text-4xl font-display font-bold text-white">99.8%</div>
                 <div className="text-xs font-mono text-slate-500 uppercase tracking-widest">Confidence Score</div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Hero;
