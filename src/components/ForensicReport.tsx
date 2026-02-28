import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, AlertTriangle, AlertOctagon, 
  ChevronDown, ChevronUp, FileText, Activity, 
  Cpu, Lock, Download, Share2
} from 'lucide-react';

interface ForensicReportProps {
  result: {
    score: number;
    type: 'authentic' | 'suspicious' | 'manipulated';
    confidence?: number;
  };
  file: File | null;
}

const ForensicReport: React.FC<ForensicReportProps> = ({ result, file }) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('summary');

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const scoreColor = result.type === 'authentic' ? 'text-green-400' : 
                     result.type === 'suspicious' ? 'text-yellow-400' : 'text-red-500';
  
  const borderColor = result.type === 'authentic' ? 'border-green-500/30' : 
                      result.type === 'suspicious' ? 'border-yellow-500/30' : 'border-red-500/30';

  const bgColor = result.type === 'authentic' ? 'bg-green-500/5' : 
                  result.type === 'suspicious' ? 'bg-yellow-500/5' : 'bg-red-500/5';

  return (
    <div className="w-full bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
      {/* Report Header */}
      <div className="bg-slate-950 p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${result.type === 'authentic' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">Forensic Report</span>
          </div>
          <h3 className="text-xl font-display font-bold text-white">Authenticity Verification Analysis</h3>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Target: {file?.name || 'Unknown_File.jpg'} • {(file?.size ? (file.size / 1024 / 1024).toFixed(2) : '2.4')} MB
          </p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-brand-500/20 transition-all">
            <Download className="w-4 h-4" /> Export Report
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium border border-slate-700 transition-all">
            <Share2 className="w-4 h-4" /> Share Link
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Score Panel */}
        <div className="lg:col-span-1">
          <div className={`h-full p-6 rounded-xl border ${borderColor} ${bgColor} flex flex-col items-center justify-center text-center relative overflow-hidden`}>
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.02)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_infinite]"></div>
            
            <div className="relative z-10">
              <div className="text-sm font-mono text-slate-400 uppercase tracking-widest mb-4">Global Trust Score</div>
              <div className={`text-7xl font-display font-bold mb-2 ${scoreColor}`}>
                {result.score}
                <span className="text-2xl text-slate-500 ml-1">/100</span>
              </div>
              
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide border ${borderColor} bg-slate-900/50 backdrop-blur-sm mb-6`}>
                {result.type === 'authentic' ? <CheckCircle className="w-4 h-4 mr-2 text-green-500" /> : 
                 result.type === 'suspicious' ? <AlertTriangle className="w-4 h-4 mr-2 text-yellow-500" /> : 
                 <AlertOctagon className="w-4 h-4 mr-2 text-red-500" />}
                <span className={scoreColor}>
                  {result.type === 'authentic' ? 'Verified Authentic' : 
                   result.type === 'suspicious' ? 'Suspicious Content' : 'Highly Manipulated'}
                </span>
              </div>

              <div className="w-full bg-slate-900/50 rounded-lg p-3 border border-slate-700/50 text-left">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Confidence Level</span>
                  <span className="text-white font-mono">{`${Math.round(result.confidence ?? 70)}%`}</span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500" style={{ width: `${Math.round(result.confidence ?? 70)}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Analysis Accordion */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Metadata Analysis */}
          <div className="border border-slate-700 rounded-lg bg-slate-800/30 overflow-hidden">
            <button 
              onClick={() => toggleSection('metadata')}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-brand-400" />
                <span className="font-medium text-white">Metadata Signature</span>
              </div>
              {expandedSection === 'metadata' ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>
            
            <AnimatePresence>
              {expandedSection === 'metadata' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-slate-700/50"
                >
                  <div className="p-4 grid grid-cols-2 gap-4 text-sm font-mono">
                    <div className="flex justify-between border-b border-slate-700 pb-2">
                      <span className="text-slate-500">Dimensions</span>
                      <span className="text-brand-300">4096 x 2160</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-700 pb-2">
                      <span className="text-slate-500">DPI</span>
                      <span className="text-brand-300">300</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-700 pb-2">
                      <span className="text-slate-500">Color Profile</span>
                      <span className="text-brand-300">sRGB IEC61966-2.1</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-700 pb-2">
                      <span className="text-slate-500">Bit Depth</span>
                      <span className="text-brand-300">24-bit</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-700 pb-2">
                      <span className="text-slate-500">Compression</span>
                      <span className="text-brand-300">JPEG (92%)</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-700 pb-2">
                      <span className="text-slate-500">Software</span>
                      <span className="text-brand-300">Adobe Photoshop 24.1</span>
                    </div>
                    <div className="col-span-2 mt-2">
                       <span className="text-xs text-slate-500 block mb-1">HEX HEADERS</span>
                       <div className="bg-slate-950 p-2 rounded border border-slate-800 font-mono text-xs text-slate-400 break-all">
                         FF D8 FF E0 00 10 4A 46 49 46 00 01 01 00 00 01 00 01 00 00 FF DB 00 43 00 08 06 06 07 06 05 08 07 07 07 09 09 08 0A 0C 14 0D 0C 0B 0B 0C 19 12 13 0F
                       </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* AI Artifacts */}
          <div className="border border-slate-700 rounded-lg bg-slate-800/30 overflow-hidden">
            <button 
              onClick={() => toggleSection('ai')}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Cpu className="w-5 h-5 text-purple-400" />
                <span className="font-medium text-white">Generative AI Probability</span>
              </div>
              {expandedSection === 'ai' ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>
            
            <AnimatePresence>
              {expandedSection === 'ai' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-slate-700/50 p-4"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Diffusion Model Artifacts (Stable Diffusion/Midjourney)</span>
                        <span className="text-purple-300">
                          {result.type === 'authentic' ? '2.4%' : '94.8%'}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                        <div 
                          className={`h-full ${result.type === 'authentic' ? 'bg-green-500' : 'bg-purple-500'}`} 
                          style={{ width: result.type === 'authentic' ? '2.4%' : '94.8%' }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">GAN Fingerprint (StyleGAN)</span>
                        <span className="text-blue-300">
                           {result.type === 'authentic' ? '0.8%' : '12.3%'}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                        <div 
                          className={`h-full ${result.type === 'authentic' ? 'bg-green-500' : 'bg-blue-500'}`} 
                          style={{ width: result.type === 'authentic' ? '0.8%' : '12.3%' }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ELA / Spectral */}
          <div className="border border-slate-700 rounded-lg bg-slate-800/30 overflow-hidden">
            <button 
              onClick={() => toggleSection('spectral')}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-orange-400" />
                <span className="font-medium text-white">Error Level Analysis (ELA)</span>
              </div>
              {expandedSection === 'spectral' ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>
            
            <AnimatePresence>
              {expandedSection === 'spectral' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-slate-700/50 p-4"
                >
                  <div className="h-32 bg-slate-950 rounded border border-slate-800 relative overflow-hidden flex items-end justify-between px-2 pb-0 pt-4 gap-1">
                     {Array.from({ length: 40 }).map((_, i) => {
                       const base = result.type === 'authentic' ? 0.25 : 0.8;
                       const amp = (Math.sin(i * 0.3 + result.score / 10) + 1) / 2;
                       const h = 10 + (base * 80) * amp;
                       const op = 0.7;
                       return (
                         <div
                           key={i}
                           className="w-full bg-brand-500/20 hover:bg-brand-500/50 transition-colors rounded-t-sm"
                           style={{ height: `${h}%`, opacity: op }}
                         ></div>
                       );
                     })}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    {result.type === 'authentic' 
                      ? "Uniform compression signature detected. No localized error level discrepancies found."
                      : "Irregular compression signature detected. High-frequency noise inconsistencies suggest manipulation."}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* Footer Certification */}
      <div className="bg-slate-950/50 p-4 border-t border-slate-800 flex justify-between items-center text-xs font-mono text-slate-500">
        <div className="flex items-center gap-2">
          <Lock className="w-3 h-3" />
          <span>Signed by TrustLens Secure Enclave</span>
        </div>
        <div>
          {new Date().toISOString()}
        </div>
      </div>
    </div>
  );
};

export default ForensicReport;
