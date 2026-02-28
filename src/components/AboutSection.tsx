import React from 'react';
import { Fingerprint, Lock, Search, Database } from 'lucide-react';

const AboutSection = () => {
  const features = [
    {
      icon: Fingerprint,
      title: 'Digital Fingerprinting',
      description: 'Our proprietary algorithm creates a unique cryptographic hash of every pixel, ensuring even the slightest modification is detected.'
    },
    {
      icon: Search,
      title: 'Metadata Forensics',
      description: 'We analyze hidden EXIF data, compression artifacts, and editing history to reconstruct the file\'s journey.'
    },
    {
      icon: Database,
      title: 'Blockchain Ledger',
      description: 'Every verification result is hashed and stored on an immutable ledger, providing a permanent proof of authenticity.'
    },
    {
      icon: Lock,
      title: 'Privacy First',
      description: 'Your content is analyzed in secure, ephemeral containers. We never store your original files after verification is complete.'
    }
  ];

  return (
    <section id="about" className="py-24 bg-slate-900 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-slate-800/20 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-brand-400 font-semibold tracking-wide uppercase text-sm mb-3">How It Works</h2>
            <h3 className="text-3xl md:text-4xl font-display font-bold text-white mb-6 leading-tight">
              Advanced Forensics for the <br />
              <span className="text-gradient">Post-Truth Era</span>
            </h3>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              TrustLens combines deep learning models with traditional forensic analysis to identify synthetic media and manipulated content. 
              We don't just look at the image; we look at the mathematical traces left behind by cameras and software.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-brand-900/30 text-brand-400 border border-brand-500/20">
                    <span className="font-bold">1</span>
                  </div>
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-white">Upload</h4>
                  <p className="mt-1 text-sm text-slate-500">Securely transmit file for analysis</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-brand-900/30 text-brand-400 border border-brand-500/20">
                    <span className="font-bold">2</span>
                  </div>
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-white">Scan</h4>
                  <p className="mt-1 text-sm text-slate-500">AI detection & metadata check</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-brand-900/30 text-brand-400 border border-brand-500/20">
                    <span className="font-bold">3</span>
                  </div>
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-white">Verify</h4>
                  <p className="mt-1 text-sm text-slate-500">Cross-reference trust database</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-brand-900/30 text-brand-400 border border-brand-500/20">
                    <span className="font-bold">4</span>
                  </div>
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-white">Report</h4>
                  <p className="mt-1 text-sm text-slate-500">Detailed authenticity certificate</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 hover:border-brand-500/30 hover:bg-slate-800 transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 border border-slate-700 group-hover:border-brand-500/30">
                  <feature.icon className="w-6 h-6 text-brand-400" />
                </div>
                <h4 className="text-lg font-semibold text-white mb-2">{feature.title}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
