import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Philosophy from './components/Philosophy';
import Protocol from './components/Protocol';
import Team from './components/Team';
import CTA from './components/CTA';
import Footer from './components/Footer';

function App() {
  return (
    <div className="relative min-h-screen w-full bg-[#0B0B0C] text-white">
      <Navbar />

      <main className="relative">
        <Hero />
        <Features />
        <Philosophy />
        <Protocol />
        <Team />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}

export default App;
