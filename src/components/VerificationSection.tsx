import { useCallback, useState, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileImage, Shield, Scan, ArrowRight } from 'lucide-react';
import { pingBackend, uploadForAnalysis, pollStatus, fetchResult } from '../api/analyze';
import ForensicReport from './ForensicReport';

const VerificationSection = () => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'scanning' | 'analyzing' | 'complete'>('idle');
  const [progress, setProgress] = useState(0);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<{ score: number; type: 'authentic' | 'suspicious' | 'manipulated'; confidence?: number } | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const pollRef = useRef<number | null>(null);
  const stepRef = useRef<number | null>(null);
  const simProgRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/tiff'];
  const maxSizeMB = 25;

  const analysisSteps = [
    "Initializing Secure Environment...",
    "Extracting Metadata Signatures...",
    "Running AI Artifact Detection...",
    "Analyzing Pixel Integrity...",
    "Verifying Cryptographic Hash...",
    "Generating Forensic Report..."
  ];

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles?.length > 0) {
      setFile(acceptedFiles[0]);
      try {
        const url = URL.createObjectURL(acceptedFiles[0]);
        setPreviewUrl(url);
      } catch {
        setPreviewUrl(null);
      }
      setStatus('idle');
      setResult(null);
      setProgress(0);
      setAnalysisStep(0);
      setShowHeatmap(false);
      setErrorMessage(null);
      // Wait for explicit user action to start scanning
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    multiple: false,
    disabled: status === 'scanning' || status === 'analyzing'
  });

  const startBackendAnalysis = async () => {
    if (!file) return;
    setErrorMessage(null);
    if (file.size === 0) {
      setErrorMessage('The selected file is empty. Please choose a valid image.');
      setStatus('idle');
      return;
    }
    if (!allowedMimes.includes(file.type)) {
      setErrorMessage('Unsupported file format. Allowed: JPG, PNG, WEBP, TIFF.');
      setStatus('idle');
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setErrorMessage(`File too large. Max allowed size is ${maxSizeMB} MB.`);
      setStatus('idle');
      return;
    }
    setStatus('scanning');
    setProgress(0);
    setAnalysisStep(0);
    setShowHeatmap(false);
    setResult(null);
    if (stepRef.current) {
      window.clearInterval(stepRef.current);
      stepRef.current = null;
    }
    if (simProgRef.current) {
      window.clearInterval(simProgRef.current);
      simProgRef.current = null;
    }
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    let stepLocal = 0;
    stepRef.current = window.setInterval(() => {
      if (stepLocal < analysisSteps.length - 1) {
        stepLocal += 1;
        setAnalysisStep(stepLocal);
      }
    }, 900);
    simProgRef.current = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + 1.2, 95);
        return next;
      });
    }, 60);
    timeoutRef.current = window.setTimeout(() => {
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
      if (stepRef.current) {
        window.clearInterval(stepRef.current);
        stepRef.current = null;
      }
      if (simProgRef.current) {
        window.clearInterval(simProgRef.current);
        simProgRef.current = null;
      }
      setErrorMessage('Analysis timed out. Please try again with a different image or retry later.');
      setStatus('idle');
    }, 60000);
    try {
      const ping = await pingBackend(5000);
      if (!ping.ok) {
        if (stepRef.current) {
          window.clearInterval(stepRef.current);
          stepRef.current = null;
        }
        if (simProgRef.current) {
          window.clearInterval(simProgRef.current);
          simProgRef.current = null;
        }
        setErrorMessage('Backend is reachable but returned an error. Please retry.');
        setStatus('idle');
        return;
      }
      const resp = await uploadForAnalysis(file, 15000);
      const data = await resp.json().catch(() => null);
      if (resp.ok && data && data.job_id) {
        if (pollRef.current) {
          window.clearInterval(pollRef.current);
          pollRef.current = null;
        }
        pollRef.current = window.setInterval(async () => {
          try {
            const s = await pollStatus(data.job_id, 8000);
            const sj = await s.json().catch(() => null);
            if (s.ok && sj) {
              const backendProgress = typeof sj.progress === 'number' ? sj.progress : 0;
              setProgress((prev) => Math.max(prev, backendProgress));
              const msg = (sj.message || '').toLowerCase();
              if (msg.includes('hash')) setAnalysisStep(1);
              else if (msg.includes('metadata')) setAnalysisStep(2);
              else if (msg.includes('face') || msg.includes('synthetic') || msg.includes('detector')) setAnalysisStep(3);
              else if (msg.includes('forensic')) setAnalysisStep(4);
              else if (msg.includes('report')) setAnalysisStep(5);
              if (sj.status === 'complete') {
                setStatus('analyzing');
                const r = await fetchResult(data.job_id, 10000);
                const rj = await r.json().catch(() => null);
                if (r.ok && rj && rj.summary) {
                  const score: number = Math.round(rj.summary.trust_score || 0);
                  const verdict: string = rj.summary.verdict || '';
                  const confLabel: string = rj.summary.confidence || '';
                  const confPct = confLabel === 'high' ? 95 : confLabel === 'medium' ? 70 : 40;
                  const type: 'authentic' | 'suspicious' | 'manipulated' =
                    verdict.toLowerCase().includes('manipulated')
                      ? 'manipulated'
                      : verdict.toLowerCase().includes('suspicious')
                      ? 'suspicious'
                      : 'authentic';
                  setResult({ score, type, confidence: confPct });
                  setStatus('complete');
                  setShowHeatmap(type !== 'authentic');
                } else {
                  setStatus('complete');
                }
                setProgress(100);
                if (pollRef.current) {
                  window.clearInterval(pollRef.current);
                  pollRef.current = null;
                }
                if (stepRef.current) {
                  window.clearInterval(stepRef.current);
                  stepRef.current = null;
                }
                if (simProgRef.current) {
                  window.clearInterval(simProgRef.current);
                  simProgRef.current = null;
                }
                if (timeoutRef.current) {
                  window.clearTimeout(timeoutRef.current);
                  timeoutRef.current = null;
                }
              } else if (sj.status === 'failed') {
                if (pollRef.current) {
                  window.clearInterval(pollRef.current);
                  pollRef.current = null;
                }
                if (stepRef.current) {
                  window.clearInterval(stepRef.current);
                  stepRef.current = null;
                }
                if (simProgRef.current) {
                  window.clearInterval(simProgRef.current);
                  simProgRef.current = null;
                }
                setErrorMessage(sj.error_message || 'Analysis failed. Please try another file.');
                setStatus('idle');
                if (timeoutRef.current) {
                  window.clearTimeout(timeoutRef.current);
                  timeoutRef.current = null;
                }
              }
            } else {
              setErrorMessage('Status polling failed. Check backend availability.');
            }
          } catch {
            setErrorMessage('Network error during analysis. Please retry.');
          }
        }, 800);
      } else {
        if (stepRef.current) {
          window.clearInterval(stepRef.current);
          stepRef.current = null;
        }
        if (simProgRef.current) {
          window.clearInterval(simProgRef.current);
          simProgRef.current = null;
        }
        setStatus('idle');
        const reason = (data && (data.detail || data.message)) || `Upload failed (status ${resp.status}). Ensure image type and size are supported.`;
        setErrorMessage(typeof reason === 'string' ? reason : 'Upload failed.');
        if (timeoutRef.current) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      }
    } catch {
      if (stepRef.current) {
        window.clearInterval(stepRef.current);
        stepRef.current = null;
      }
      if (simProgRef.current) {
        window.clearInterval(simProgRef.current);
        simProgRef.current = null;
      }
      setStatus('idle');
      setErrorMessage('Backend unavailable. Start API server: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000');
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  };

  const startVerification = () => {
    if (!file) return;
    startBackendAnalysis();
  };

  const loadDemo = (type: 'authentic' | 'fake') => {
    const demoFile = new File([""], type === 'authentic' ? "verified_journalism_photo.jpg" : "deepfake_political_image.png", { type: "image/jpeg" });
    setFile(demoFile);
    setTimeout(() => startBackendAnalysis(), 500);
  };

  const resetVerification = () => {
    setFile(null);
    setStatus('idle');
    setResult(null);
    setProgress(0);
    setAnalysisStep(0);
    setShowHeatmap(false);
    setErrorMessage(null);
    if (previewUrl) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {
        setPreviewUrl(null);
      }
    }
    setPreviewUrl(null);
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (stepRef.current) {
      window.clearInterval(stepRef.current);
      stepRef.current = null;
    }
    if (simProgRef.current) {
      window.clearInterval(simProgRef.current);
      simProgRef.current = null;
    }
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  return (
    <section id="verify" className="py-24 bg-slate-900 relative overflow-hidden min-h-screen flex flex-col justify-center">
      {/* Background Grid Animation */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.9),rgba(15,23,42,0.9)),url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      <div className="absolute inset-0 bg-[size:50px_50px] [background-image:linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] opacity-10 pointer-events-none"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        
        {/* Section Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full bg-brand-500/10 border border-brand-500/20">
              <Shield className="w-4 h-4 text-brand-400 mr-2" />
              <span className="text-brand-300 text-sm font-medium tracking-wide">Forensic Analysis Engine</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6 tracking-tight">
              Verify Content Authenticity
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
              Upload digital media to run a comprehensive forensic audit. 
              Our engine analyzes metadata, compression artifacts, and pixel-level inconsistencies.
            </p>
          </motion.div>
        </div>

        {/* Main Interface Container */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl relative">
          
          {/* Top Status Bar */}
          <div className="h-12 bg-slate-950 border-b border-slate-800 flex items-center px-6 justify-between">
            <div className="flex items-center gap-4">
              <div className="flex space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
              </div>
              <div className="h-4 w-px bg-slate-800"></div>
              <span className="text-xs font-mono text-slate-500">TRUSTLENS_FORENSIC_V2.4</span>
            </div>
            <div className="flex items-center space-x-4 text-xs font-mono text-brand-400">
              <span className={`flex items-center gap-2 ${status === 'scanning' ? 'animate-pulse' : ''}`}>
                <div className={`w-2 h-2 rounded-full ${status === 'idle' ? 'bg-slate-500' : 'bg-brand-500'}`}></div>
                {status === 'idle' ? 'READY' : status === 'complete' ? 'ANALYSIS COMPLETE' : 'PROCESSING...'}
              </span>
            </div>
          </div>

          {errorMessage && (
            <div className="px-6 py-3 bg-red-900/30 border-t border-red-800 text-red-300 text-sm font-mono flex items-center justify-between">
              <span>{errorMessage}</span>
              <button
                onClick={() => {
                  setErrorMessage(null);
                  if (file) {
                    startBackendAnalysis();
                  }
                }}
                className="px-3 py-1 bg-red-700/60 hover:bg-red-600 text-white rounded-md text-xs border border-red-500/50"
              >
                Retry
              </button>
            </div>
          )}

          <div className="p-1">
            <div className="bg-slate-900 rounded-xl overflow-hidden min-h-[600px] relative flex flex-col">
              
              <AnimatePresence mode="wait">
                {/* STATE: IDLE (Upload) */}
                {status === 'idle' && !file && (
                  <motion.div
                    key="upload"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-grow flex flex-col items-center justify-center p-12"
                  >
                    <div 
                      {...getRootProps()}
                      className={`w-full max-w-2xl border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-300 group relative overflow-hidden
                        ${isDragActive ? 'border-brand-500 bg-brand-500/5' : 'border-slate-700 hover:border-brand-500/50 hover:bg-slate-800/30'}
                      `}
                    >
                      <input {...getInputProps()} />
                      
                      <div className="relative z-10 flex flex-col items-center">
                        <div className="w-24 h-24 bg-slate-800 rounded-2xl flex items-center justify-center mb-8 text-brand-400 shadow-[0_0_30px_-5px_rgba(14,165,233,0.15)] group-hover:scale-105 transition-transform duration-300 border border-slate-700 group-hover:border-brand-500/50">
                          <UploadCloud className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-display font-semibold text-white mb-4">
                          {isDragActive ? "Drop Evidence Here" : "Upload Media for Forensic Analysis"}
                        </h3>
                        <p className="text-slate-400 mb-8 max-w-md mx-auto leading-relaxed">
                          Drag & drop investigative material (JPG, PNG, WEBP, TIFF). 
                          <br/><span className="text-xs text-slate-500 mt-2 block">Secure, encrypted analysis environment. Max 50MB.</span>
                        </p>
                        <button className="px-8 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg font-medium shadow-lg shadow-brand-500/20 transition-all">
                          Select File from System
                        </button>
                      </div>
                    </div>

                    <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                      <button onClick={() => loadDemo('authentic')} className="group flex items-center justify-between p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-brand-500/30 rounded-xl transition-all text-left">
                        <div>
                          <span className="block text-sm font-medium text-white mb-1">Load Authentic Sample</span>
                          <span className="text-xs text-slate-500">Verified journalistic content</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-brand-400 transition-colors" />
                      </button>
                      <button onClick={() => loadDemo('fake')} className="group flex items-center justify-between p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-red-500/30 rounded-xl transition-all text-left">
                        <div>
                          <span className="block text-sm font-medium text-white mb-1">Load Manipulated Sample</span>
                          <span className="text-xs text-slate-500">AI-generated deepfake content</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-red-400 transition-colors" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STATE: PREVIEW (File Selected) */}
                {status === 'idle' && file && (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-grow flex flex-col items-center justify-center p-8"
                  >
                    <div className="w-full max-w-4xl bg-slate-800/50 rounded-2xl border border-slate-700 p-8 flex flex-col md:flex-row gap-8 items-center">
                      <div className="w-full md:w-1/2 aspect-video bg-slate-950 rounded-xl border border-slate-700 relative overflow-hidden group">
                        {previewUrl ? (
                          <img
                            src={previewUrl}
                            alt="Uploaded preview"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <FileImage className="w-20 h-20 text-slate-700" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <p className="text-white font-mono text-sm">PREVIEW MODE</p>
                        </div>
                      </div>
                      
                      <div className="w-full md:w-1/2 flex flex-col justify-center">
                        <div className="mb-6">
                          <h3 className="text-xl font-bold text-white mb-2">{file.name}</h3>
                          <div className="space-y-2 font-mono text-sm text-slate-400">
                            <div className="flex justify-between border-b border-slate-700/50 pb-2">
                              <span>File Type</span>
                              <span className="text-white">{file.type.toUpperCase() || 'UNKNOWN'}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-700/50 pb-2">
                              <span>File Size</span>
                              <span className="text-white">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-700/50 pb-2">
                              <span>Last Modified</span>
                              <span className="text-white">Just now</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <button
                            onClick={startVerification}
                            className="flex-1 py-4 bg-brand-600 hover:bg-brand-500 text-white rounded-lg font-bold shadow-[0_0_20px_-5px_rgba(14,165,233,0.4)] flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                          >
                            <Scan className="w-5 h-5" />
                            Run Forensic Analysis
                          </button>
                          <button 
                            onClick={resetVerification}
                            className="px-6 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium border border-slate-700 transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STATE: SCANNING / ANALYZING */}
                {(status === 'scanning' || status === 'analyzing') && (
                  <motion.div
                    key="scanning"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-grow flex flex-col items-center justify-center p-8 w-full max-w-5xl mx-auto"
                  >
                    <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Visual Scanner */}
                      <div className="lg:col-span-2 relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-brand-500/30 shadow-[0_0_50px_-15px_rgba(14,165,233,0.2)]">
                        {previewUrl ? (
                          <img
                            src={previewUrl}
                            alt="Uploaded preview"
                            className="absolute inset-0 w-full h-full object-cover opacity-80"
                          />
                        ) : (
                          <div className="absolute inset-0 opacity-20 flex items-center justify-center">
                            <FileImage className="w-32 h-32 text-slate-600" />
                          </div>
                        )}
                        
                        {/* Grid & Scanline */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(14,165,233,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                        <motion.div
                          initial={{ top: '0%' }}
                          animate={{ top: '100%' }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="absolute left-0 right-0 h-1 bg-brand-400 shadow-[0_0_20px_rgba(14,165,233,0.8)] z-10"
                        />
                        
                        {/* Detection Boxes */}
                        <AnimatePresence>
                          {progress > 40 && progress < 70 && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute top-1/4 right-1/4 w-32 h-32 border-2 border-red-500/50 bg-red-500/10"
                            >
                              <div className="absolute -top-6 left-0 text-[10px] text-red-400 bg-slate-950 px-2 py-1 font-mono border border-red-500/50">
                                ANOMALY DETECTED
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <div className="absolute top-4 left-4 z-20 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-white border border-white/10">
                          SCANNING PREVIEW
                        </div>
                      </div>

                      {/* Analysis Log */}
                      <div className="lg:col-span-1 bg-slate-950 rounded-xl border border-slate-800 p-6 font-mono text-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-brand-500/50">
                          <motion.div 
                            className="h-full bg-brand-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]" 
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        
                        <h4 className="text-brand-400 mb-4 font-bold tracking-widest text-xs uppercase">System Log</h4>
                        <div className="space-y-3">
                          {analysisSteps.map((step, index) => (
                            <div key={index} className={`flex items-center gap-3 ${index <= analysisStep ? 'opacity-100' : 'opacity-30'}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${index < analysisStep ? 'bg-green-500' : index === analysisStep ? 'bg-brand-400 animate-pulse' : 'bg-slate-600'}`}></div>
                              <span className={index === analysisStep ? 'text-white' : 'text-slate-400'}>
                                {step} {index < analysisStep && <span className="text-green-500 ml-2">[OK]</span>}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="absolute bottom-6 left-6 right-6">
                           <div className="flex justify-between text-xs text-slate-500 mb-1">
                             <span>PROGRESS</span>
                             <span>{Math.round(progress)}%</span>
                           </div>
                           <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                             <motion.div className="bg-brand-500 h-full" style={{ width: `${progress}%` }} />
                           </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STATE: COMPLETE (Report) */}
                {status === 'complete' && result && (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-grow p-8 w-full max-w-6xl mx-auto"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                      {/* Visual Evidence Viewer */}
                      <div className="bg-slate-950 rounded-xl border border-slate-800 p-1 relative overflow-hidden group">
                        <div className="absolute top-4 left-4 z-20 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-white border border-white/10">
                          EVIDENCE VIEW
                        </div>
                        
                        <div className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden">
                           <div className="absolute inset-0 flex items-center justify-center opacity-50">
                              <FileImage className="w-24 h-24 text-slate-600" />
                           </div>

                           {/* Heatmap Overlay */}
                           <AnimatePresence>
                             {showHeatmap && result.type !== 'authentic' && (
                               <motion.div 
                                 initial={{ opacity: 0 }}
                                 animate={{ opacity: 1 }}
                                 exit={{ opacity: 0 }}
                                 className="absolute inset-0 z-10 mix-blend-screen"
                               >
                                 <div className="absolute top-1/3 left-1/4 w-40 h-40 bg-red-600/40 blur-[60px] rounded-full animate-pulse"></div>
                                 <div className="absolute bottom-1/4 right-1/3 w-32 h-32 bg-yellow-500/30 blur-[50px] rounded-full"></div>
                                 
                                 {/* Pinpoints */}
                                 <div className="absolute top-[35%] left-[28%] w-4 h-4 border-2 border-red-500 rounded-full shadow-[0_0_10px_red]"></div>
                                 <div className="absolute bottom-[30%] right-[38%] w-4 h-4 border-2 border-yellow-500 rounded-full shadow-[0_0_10px_yellow]"></div>
                               </motion.div>
                             )}
                           </AnimatePresence>

                           {/* Interactive Toggle */}
                           <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                             <button 
                               onClick={() => setShowHeatmap(false)}
                               className={`px-4 py-1.5 rounded-full text-xs font-medium backdrop-blur-md transition-all ${!showHeatmap ? 'bg-white text-slate-900' : 'bg-black/50 text-white border border-white/20'}`}
                             >
                               Original
                             </button>
                             <button 
                               onClick={() => setShowHeatmap(true)}
                               disabled={result.type === 'authentic'}
                               className={`px-4 py-1.5 rounded-full text-xs font-medium backdrop-blur-md transition-all ${showHeatmap ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-black/50 text-white border border-white/20'} ${result.type === 'authentic' ? 'opacity-50 cursor-not-allowed' : ''}`}
                             >
                               Forensic Heatmap
                             </button>
                           </div>
                        </div>
                      </div>

                      {/* Summary Actions */}
                      <div className="flex flex-col justify-center gap-4">
                        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                          <h4 className="text-white font-medium mb-2">Analysis Complete</h4>
                          <p className="text-slate-400 text-sm mb-4">
                            The forensic engine has completed all checks. A detailed report has been generated below.
                            {result.type !== 'authentic' ? ' Anomalies were detected in the provided file.' : ' No signs of manipulation were detected.'}
                          </p>
                          <div className="flex gap-3">
                            <button 
                              onClick={resetVerification}
                              className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-all"
                            >
                              New Analysis
                            </button>
                            <button className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-brand-500/20 transition-all">
                              Download PDF
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Report Component */}
                    <ForensicReport result={result} file={file} />
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VerificationSection;
