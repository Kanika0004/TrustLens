import React from 'react';
import { motion } from 'framer-motion';

const ForensicBackground = () => {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden bg-slate-925 pointer-events-none">
      {/* 1. Base Gradient Layer - Deep Navy/Black foundation */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-925 to-black" />

      {/* 2. Structured Grid Layer - Precision feel */}
      <div className="absolute inset-0 bg-forensic-grid opacity-30" />
      
      {/* 3. Ambient Light Layer - Subtle atmospheric depth */}
      <motion.div 
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-brand-900/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none"
      />
      <motion.div 
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-indigo-900/10 rounded-full blur-[100px] mix-blend-screen pointer-events-none"
      />

      {/* 4. Motion Layer - Subtle drift */}
      <div className="absolute inset-0 animate-drift opacity-20">
        <div className="absolute top-[20%] right-[10%] w-96 h-96 bg-brand-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-[30%] left-[5%] w-72 h-72 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* 5. Texture Layer - Film grain for realism */}
      <div className="absolute inset-0 bg-noise opacity-[0.03] mix-blend-overlay animate-grain" />
      
      {/* 6. Vignette - Focus attention to center */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
    </div>
  );
};

export default ForensicBackground;
