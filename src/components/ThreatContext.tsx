import React from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon, Fingerprint, Eye, Globe2 } from 'lucide-react';

const ThreatContext = () => {
  const threats = [
    {
      icon: AlertOctagon,
      color: "text-red-500",
      bg: "bg-red-500/10",
      border: "hover:border-red-500/30",
      title: "Disinformation Warfare",
      description: "State-sponsored campaigns using deepfakes to manipulate elections, financial markets, and public opinion with unprecedented speed."
    },
    {
      icon: Fingerprint,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      border: "hover:border-orange-500/30",
      title: "Identity Synthesis",
      description: "AI-generated biometric data being used to bypass KYC verification, create synthetic identities, and automate fraud at scale."
    },
    {
      icon: Eye,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
      border: "hover:border-yellow-500/30",
      title: "Visual Evidence Tampering",
      description: "Subtle pixel-level manipulation of news imagery and legal evidence that remains invisible to the naked human eye."
    },
    {
      icon: Globe2,
      color: "text-brand-400",
      bg: "bg-brand-500/10",
      border: "hover:border-brand-500/30",
      title: "Erosion of Digital Trust",
      description: "As synthetic content saturates the internet, the baseline ability to distinguish truth from fiction is collapsing."
    }
  ];

  return (
    <section className="py-24 bg-slate-950 relative border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center mb-16">
          <h2 className="text-brand-400 font-mono font-semibold tracking-widest text-xs uppercase mb-4">The Reality Gap</h2>
          <h3 className="text-3xl md:text-5xl font-display font-bold text-white mb-6 tracking-tight">
            Digital Truth is Under Siege
          </h3>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
            Generative AI has democratized deception. We are building the forensic infrastructure 
            necessary to restore trust in the visual internet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {threats.map((threat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`bg-slate-900/50 p-6 rounded-xl border border-slate-800 ${threat.border} transition-all duration-300 group hover:-translate-y-1`}
            >
              <div className={`w-12 h-12 ${threat.bg} rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <threat.icon className={`w-6 h-6 ${threat.color}`} />
              </div>
              <h4 className="text-white font-bold text-lg mb-3 font-display">{threat.title}</h4>
              <p className="text-slate-400 text-sm leading-relaxed">
                {threat.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default ThreatContext;
