import { useCallback, useEffect, useMemo, useRef, useState, startTransition } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

import { useTheme } from '../context/ThemeContext';
import PageNavbar from '../components/PageNavbar';
import { CubeState } from '../cube/CubeState';
import { getKeyMap, generateScramble } from './simulator/simulatorConstants';
import { useSimulatorQueue } from './simulator/useSimulatorQueue';
import { useCubeControls } from './simulator/useCubeControls';
import { getThemeClasses } from './simulator/simulatorTheme';
import {
  InteractiveCube,
  ResponsiveSceneCamera,
  SimulatorCanvasBoundary,
} from './simulator/InteractiveCube';

import GuidePanel from './step-by-step/GuidePanel';
import { STEPS } from './step-by-step/stepsData';

const CUBE_SIZE = 3;

export default function StepByStepPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const t = getThemeClasses(isDark);

  const [currentIndex, setCurrentIndex] = useState(0);
  const current = STEPS[currentIndex];
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < STEPS.length - 1;

  const goNext = useCallback(() => {
    if (canNext) startTransition(() => setCurrentIndex((i) => i + 1));
  }, [canNext]);

  const goPrev = useCallback(() => {
    if (canPrev) startTransition(() => setCurrentIndex((i) => i - 1));
  }, [canPrev]);

  useEffect(() => {
    if (currentIndex < STEPS.length - 1) {
      const next = STEPS[currentIndex + 1];
      if (next.gif) {
        const img = new Image();
        img.src = next.gif;
      }
    }
  }, [currentIndex]);

  const cubeStateObjRef = useRef(new CubeState(CUBE_SIZE));
  const [displayState, setDisplayState] = useState(() => cubeStateObjRef.current.getState());
  const solveStackRef = useRef([]);
  const [layoutResetKey] = useState(0);

  const keyMap = useMemo(() => getKeyMap(CUBE_SIZE), []);

  const queue = useSimulatorQueue({
    cubeStateObjRef,
    canAnimateMoves: true,
    solveStackRef,
    setDisplayState,
  });

  const dispatchManualMove = useCallback(
    (move) => {
      queue.enqueueMoves([move]);
    },
    [queue],
  );

  const controls = useCubeControls({
    cubeSize: CUBE_SIZE,
    dispatchManualMove,
    manualInputLocked: queue.queueActive,
  });

  const handleApplyAlgorithm = useCallback(
    (moves) => {
      queue.enqueueMoves(moves);
    },
    [queue],
  );

  const [isScrambled, setIsScrambled] = useState(false);
  const handleScramble = useCallback(() => {
    if (isScrambled || queue.queueActive) return;
    const scrambleMoves = generateScramble(CUBE_SIZE);
    queue.enqueueMoves(scrambleMoves);
    setIsScrambled(true);
  }, [isScrambled, queue]);

  useEffect(() => {
    const handleKey = (e) => {
      if (controls.selectedSticker) return;
      if (e.key.length === 1 && keyMap[e.key]) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, controls.selectedSticker, keyMap]);

  const [viewportWidth, setViewportWidth] = useState(
    typeof window === 'undefined' ? 1440 : window.innerWidth,
  );
  const isMobile = viewportWidth < 768;

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const cameraProfile = useMemo(
    () =>
      isMobile
        ? { position: [5.8, 4.8, 7.1], fov: 54, minDistance: 5.5, maxDistance: 22 }
        : { position: [4, 3.5, 5], fov: 45, minDistance: 4, maxDistance: 20 },
    [isMobile],
  );

  return (
    <div
      className={`min-h-screen h-screen flex flex-col overflow-hidden transition-colors duration-300 ${t.pageBg}`}
      style={{
        '--sim-panel': isDark ? '#111113' : '#FFFFFF',
        '--sim-border': isDark ? 'rgba(255,255,255,0.08)' : '#E5E5E7',
        '--sim-text': isDark ? '#FFFFFF' : '#0B0B0C',
      }}
    >
      <PageNavbar />

      <div className={`flex flex-1 min-h-0 ${isMobile ? 'flex-col' : 'flex-row'}`}>
        <div
          className={`${
            isMobile
              ? 'flex-1 min-h-[220px] order-2 border-t'
              : 'flex-[0.84] min-w-[350px] max-w-[540px] order-1 border-r'
          } ${
            isDark ? 'border-white/[0.08] bg-[#111113]' : 'border-neutral-200 bg-white'
          }`}
        >
          <GuidePanel
            currentStep={current}
            currentIndex={currentIndex}
            totalSlides={STEPS.length}
            canPrev={canPrev}
            canNext={canNext}
            onPrev={goPrev}
            onNext={goNext}
            onApplyAlgorithm={handleApplyAlgorithm}
            onScramble={handleScramble}
            isScrambled={isScrambled}
            queueActive={queue.queueActive}
            isDark={isDark}
            onNavigateSimulator={() => navigate('/simulator')}
          />
        </div>

        <div className={`relative ${isMobile ? 'min-h-[260px] flex-1 order-1' : 'flex-1 min-w-0 order-2'}`}>
          <div
            className={`pointer-events-none absolute inset-0 z-10 ${
              isDark
                ? 'bg-[radial-gradient(circle_at_50%_50%,transparent_52%,rgba(11,11,12,0.55)_100%)]'
                : 'bg-[radial-gradient(circle_at_50%_50%,transparent_58%,rgba(0,0,0,0.06)_100%)]'
            }`}
          />

          <SimulatorCanvasBoundary
            onError={(err) => console.error('Canvas error:', err)}
            fallback={
              <div className="flex h-full items-center justify-center font-mono text-sm text-neutral-400">
                WebGL unavailable
              </div>
            }
          >
            <Canvas
              camera={{ position: cameraProfile.position, fov: cameraProfile.fov }}
              shadows
              className="h-full w-full"
            >
              <ResponsiveSceneCamera
                position={cameraProfile.position}
                fov={cameraProfile.fov}
              />
              <color attach="background" args={[t.canvasBg]} />
              <ambientLight intensity={isDark ? 0.75 : 0.9} color="#FFFFFF" />
              <directionalLight position={[5, 8, 5]} intensity={isDark ? 1.15 : 0.85} color="#FFFFFF" castShadow />
              <pointLight position={[-6, -4, -5]} color="#E4E4E7" intensity={0.95} distance={24} />
              <pointLight position={[6, 5, -5]} color="#A1A1AA" intensity={0.75} distance={24} />

              <InteractiveCube
                key={`3-${layoutResetKey}`}
                activeMove={queue.activeMove}
                activeMoveId={queue.activeMoveId}
                turnDurationSeconds={queue.activeMoveDurationSeconds}
                cubeState={displayState}
                onMoveComplete={queue.handleMoveAnimationComplete}
                onStickerPointerDown={controls.handleStickerPointerDown}
                selectedSticker={controls.selectedSticker}
              />
              <OrbitControls
                enablePan={false}
                enableRotate
                minDistance={cameraProfile.minDistance}
                maxDistance={cameraProfile.maxDistance}
                autoRotate={false}
                dampingFactor={0.08}
                enableDamping
                maxPolarAngle={Math.PI * 0.95}
                mouseButtons={{
                  LEFT: THREE.MOUSE.PAN,
                  MIDDLE: THREE.MOUSE.DOLLY,
                  RIGHT: THREE.MOUSE.ROTATE,
                }}
              />
            </Canvas>
          </SimulatorCanvasBoundary>

          {queue.queueActive && (
            <div
              className={`absolute top-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border px-4 py-2 backdrop-blur-md shadow-xl ${
                isDark
                  ? 'border-white/20 bg-[#111113]/90 text-white'
                  : 'border-neutral-300 bg-white/95 text-[#0B0B0C]'
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full status-pulse ${
                  isDark ? 'bg-white' : 'bg-[#0B0B0C]'
                }`}
              />
              <span className="font-mono text-xs font-bold uppercase tracking-widest">
                {queue.activeMove ? `Turning ${queue.activeMove}` : `${queue.queuedMoveCount} Queued`}
              </span>
            </div>
          )}

          <div
            className={`pointer-events-none absolute bottom-3 left-1/2 z-20 max-w-[calc(100%-2rem)] -translate-x-1/2 whitespace-nowrap rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-md ${
              isDark
                ? 'border-white/10 bg-[#0B0B0C]/80 text-neutral-400'
                : 'border-neutral-300 bg-white/85 text-neutral-600'
            }`}
          >
            {isMobile ? 'Drag stickers · Pinch to zoom' : 'Drag stickers · Right-drag to orbit · Scroll to zoom'}
          </div>
        </div>
      </div>
    </div>
  );
}
