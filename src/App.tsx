import React from 'react';
import Layout from './components/Layout';
import Hero from './components/Hero';
import ThreatContext from './components/ThreatContext';
import DemoSection from './components/DemoSection';
import VerificationSection from './components/VerificationSection';
import ExtensionTeaser from './components/ExtensionTeaser';
import HistorySection from './components/HistorySection';
import AboutSection from './components/AboutSection';

function App() {
  return (
    <Layout>
      <Hero />
      <ThreatContext />
      <DemoSection />
      <VerificationSection />
      <ExtensionTeaser />
      <AboutSection />
      <HistorySection />
    </Layout>
  );
}

export default App;
