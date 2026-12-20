import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Cpu, Sparkles, Trophy, Box } from 'lucide-react';
import RubiksCube3D from './RubiksCube3D';

export default function Hero() {
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
        },
      );
      gsap.fromTo(
        '.hero-stage',
        { opacity: 0, scale: 0.95 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.95,
          delay: 0.15,
          ease: 'power2.out',
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const capabilities = [
    { icon: Box, label: 'Real-Time 3D' },
    { icon: Cpu, label: 'WASM & NxN Solver' },
    { icon: Sparkles, label: 'AI Cube Coach' },
    { icon: Trophy, label: 'Global Leaderboards' },
  ];

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#0B0B0C] pt-24 pb-16 lg:flex lg:items-center lg:pt-20 lg:pb-12"
    >
      {/* Subtle monochrome dot grid + soft white radial spotlight */}
      <div className="bg-studio-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_35%,transparent_100%)]" />
      <div className="pointer-events-none absolute top-1/4 right-[8%] h-[420px] w-[420px] rounded-full bg-white/[0.045] blur-[120px]" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column */}
        <div className="lg:col-span-6 xl:col-span-7">
          <div className="hero-reveal opacity-0 mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-white status-pulse" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-300">
              WebGL 3D Engine · 2×2 &amp; 3×3
            </span>
          </div>

          <h1 className="hero-reveal opacity-0 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
            Precision{' '}
            <span className="bg-gradient-to-b from-white to-neutral-500 bg-clip-text text-transparent">
              3D Cube Studio
            </span>{' '}
            &amp; Solver.
          </h1>

          <p className="hero-reveal opacity-0 mt-6 max-w-xl text-base leading-relaxed text-neutral-400 sm:text-lg">
            Manipulate a responsive 3D cube with drag-to-turn physics, verify every state on a synchronized 2D net, follow guided layer-by-layer solves, and get context-aware hints from the AI coach.
          </p>

          <div className="hero-reveal opacity-0 mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/simulator')}
              className="kubiq-btn-primary px-6 py-3.5 text-sm"
            >
              <span>Launch 3D Studio</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => navigate('/step-by-step')}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#141416] px-5 py-3.5 text-sm font-semibold text-neutral-200 transition-all hover:border-white/30 hover:bg-[#1C1C1F] hover:text-white"
            >
              <Compass size={16} className="text-neutral-300" />
              Step-by-Step Guide
            </button>

            <button
              type="button"
              onClick={() => navigate('/learn')}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-3.5 text-sm font-semibold text-neutral-400 transition-colors hover:text-white"
            >
              <BookOpen size={15} />
              Learn Notation
            </button>
          </div>

          <div className="hero-reveal opacity-0 mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/[0.08] pt-6">
            {capabilities.map((cap) => {
              const CapIcon = cap.icon;
              return (
                <div key={cap.label} className="flex items-center gap-2 text-xs font-medium text-neutral-400">
                  <CapIcon size={14} className="text-neutral-300" />
                  <span>{cap.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Matte Carbon Framed 3D Stage */}
        <div className="hero-stage opacity-0 lg:col-span-6 xl:col-span-5">
          <div className="relative mx-auto aspect-square w-full max-w-[490px] overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#111113] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.95)]">
            {/* Soft neutral studio spotlight behind the cube */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_40%,transparent_72%)]" />

            {/* Top HUD strip */}
            <div className="pointer-events-none absolute inset-x-5 top-5 z-10 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0B0C]/80 px-3 py-1 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-white status-pulse" />
                <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-200">
                  Live WebGL
                </span>
              </div>
              <span className="rounded-full border border-white/10 bg-[#0B0B0C]/80 px-2.5 py-1 font-mono text-[10px] text-neutral-400 backdrop-blur-md">
                Drag to orbit
              </span>
            </div>

            {/* 3D Cube Canvas with neutral studio lighting */}
            <Canvas camera={{ position: [0, 0, 6.2], fov: 44 }} className="h-full w-full">
              <ambientLight intensity={0.75} color="#FFFFFF" />
              <directionalLight position={[6, 8, 6]} intensity={1.15} color="#FFFFFF" />
              <pointLight position={[-6, 4, -4]} color="#E4E4E7" intensity={1.2} distance={24} />
              <pointLight position={[6, -5, -4]} color="#A1A1AA" intensity={0.9} distance={24} />
              <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
              <RubiksCube3D />
            </Canvas>

            {/* Bottom strip */}
            <div className="pointer-events-none absolute inset-x-5 bottom-5 z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-neutral-500">
              <span>U · F · R · D · L · B</span>
              <span className="text-neutral-300">Interactive</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
