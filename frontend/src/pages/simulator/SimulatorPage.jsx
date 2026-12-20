/**
 * SimulatorPage.jsx — Main 3D Cube Studio orchestrator (Monochrome Black/White/Grey)
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import {
  ChevronRight,
  Moon,
  Send,
  Sparkles,
  Sun,
  Trash2,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { saveSolveResult } from '../../lib/stats';
import { requestAiHelp } from '../../net/api';
import AuthModal from '../../components/AuthModal';
import BrandLogo from '../../components/BrandLogo';
import * as THREE from 'three';
import { CubeState } from '../../cube/CubeState';
import {
  FACE_ORDER,
  getKeyMap,
  getMoveGroups,
  getDefaultScrambleLength,
} from './simulatorConstants';
import { useCubeControls } from './useCubeControls';
import { useTimer } from './useTimer';
import { useSimulatorQueue } from './useSimulatorQueue';
import { useSimulatorActions } from './useSimulatorActions';
import {
  InteractiveCube,
  ResponsiveSceneCamera,
  SimulatorCanvasBoundary,
} from './InteractiveCube';
import SimulatorControls from './SimulatorControls';
import TutorialPanel from './TutorialPanel';
import SimulatorFaceMap from './SimulatorFaceMap';
import CanvasFallbackPanel from './CanvasFallbackPanel';
import { useTheme } from '../../context/ThemeContext';
import { getThemeClasses } from './simulatorTheme';

const NAV_ITEMS = [
  { label: 'Studio', href: '/simulator', active: true },
  { label: 'Learn', href: '/learn', active: false },
  { label: 'Guide', href: '/step-by-step', active: false },
  { label: 'Leaderboard', href: '/leaderboard', active: false },
];

const SimulatorPage = () => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { currentUser, refreshUserStats } = useAuth();
  const [authModal, setAuthModal] = useState(null);
  const t = getThemeClasses(isDark);

  const [cubeSize, setCubeSize] = useState(3);
  const cubeStateObjRef = useRef(new CubeState(3));
  const [displayState, setDisplayState] = useState(() => cubeStateObjRef.current.getState());
  const solveStackRef = useRef([]);

  const [canvasFailed, setCanvasFailed] = useState(false);
  const [canvasErrorMessage, setCanvasErrorMessage] = useState('');
  const [canvasErrorDetails, setCanvasErrorDetails] = useState('');
  const [canvasRetryKey, setCanvasRetryKey] = useState(0);
  const [tutorialDrawerOpen, setTutorialDrawerOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const [coachInput, setCoachInput] = useState('');
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState('');
  const [coachMessages, setCoachMessages] = useState([]);
  const [lastCoachResponse, setLastCoachResponse] = useState(null);
  const coachMessagesEndRef = useRef(null);
  const lastInteractionAtRef = useRef(Date.now());
  const [tutorialStepInfo, setTutorialStepInfo] = useState({ index: 0, title: '' });
  const [faceMapOpen, setFaceMapOpen] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 420;
  });

  const [viewportSize, setViewportSize] = useState(() => ({
    width: typeof window === 'undefined' ? 1440 : window.innerWidth,
    height: typeof window === 'undefined' ? 900 : window.innerHeight,
  }));

  const [layoutResetKey, setLayoutResetKey] = useState(0);
  const bumpLayout = useCallback(() => setLayoutResetKey((k) => k + 1), []);

  const moveGroups = useMemo(() => getMoveGroups(cubeSize), [cubeSize]);
  const keyMap = useMemo(() => getKeyMap(cubeSize), [cubeSize]);
  const scrambleLength = useMemo(() => getDefaultScrambleLength(cubeSize), [cubeSize]);

  const canAnimateMoves = !canvasFailed;

  const isSolved = FACE_ORDER.every((face) =>
    displayState[face].every((sticker) => sticker === displayState[face][0]),
  );

  const displaySolveStatus =
    cubeSize === 3 ? 'Solving 3×3 · WASM Engine' : `Solving ${cubeSize}×${cubeSize} · NxN Solver`;

  const timer = useTimer({ isSolved });

  const queue = useSimulatorQueue({
    cubeStateObjRef,
    canAnimateMoves,
    solveStackRef,
    setDisplayState,
  });

  const clearSelectedStickerRef = useRef(() => {});

  const actions = useSimulatorActions({
    cubeSize,
    setCubeSize,
    cubeStateObjRef,
    solveStackRef,
    setDisplayState,
    enqueueMoves: queue.enqueueMoves,
    clearPendingAnimation: queue.clearPendingAnimation,
    setMoveHistory: queue.setMoveHistory,
    setSolveDepth: queue.setSolveDepth,
    clearSelectedStickerRef,
    timer,
    queueActive: queue.queueActive,
    bumpLayout,
    scrambleLength,
    moveHistory: queue.moveHistory,
  });

  const controls = useCubeControls({
    cubeSize,
    dispatchManualMove: actions.dispatchManualMove,
    manualInputLocked: actions.interactionLocked,
  });

  clearSelectedStickerRef.current = controls.clearSelectedSticker;

  const isMobileViewport = viewportSize.width < 768;
  const isTabletViewport = viewportSize.width >= 768 && viewportSize.width < 1280;
  const isShortViewport = viewportSize.height < 760;
  const useCompactFaceMap = viewportSize.width < 420;
  const useTutorialDrawer = viewportSize.width < 1024;
  const tutorialLabel = `${cubeSize}×${cubeSize} Studio Guide`;

  const cameraProfile = useMemo(
    () =>
      isMobileViewport
        ? { position: [5.8, 4.8, 7.1], fov: 54, minDistance: 5.5, maxDistance: 22 }
        : isTabletViewport
          ? { position: [4.8, 4.0, 5.9], fov: 49, minDistance: 4.8, maxDistance: 20 }
          : { position: [4, 3.5, 5], fov: 45, minDistance: 4, maxDistance: 20 },
    [isMobileViewport, isTabletViewport],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => {
      setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!useTutorialDrawer) setTutorialDrawerOpen(false);
  }, [useTutorialDrawer]);

  useEffect(() => {
    if (!useCompactFaceMap) setFaceMapOpen(true);
  }, [useCompactFaceMap]);

  useEffect(() => {
    if (queue.moveHistory.length > 0) {
      lastInteractionAtRef.current = Date.now();
    }
  }, [queue.moveHistory.length]);

  const solveSavedRef = useRef(false);

  useEffect(() => {
    if (!isSolved || queue.queueActive) return;

    if (!solveSavedRef.current && currentUser && timer.timerRunning && timer.timerMs > 0) {
      solveSavedRef.current = true;
      const sizeLabel = cubeSize === 2 ? '2x2' : '3x3';
      saveSolveResult(currentUser.id, sizeLabel, timer.timerMs).then(() => {
        refreshUserStats();
      });
    }

    solveStackRef.current = [];
    queue.setSolveDepth(0);
  }, [isSolved, queue.queueActive, queue, currentUser, timer.timerRunning, timer.timerMs, cubeSize, refreshUserStats]);

  useEffect(() => {
    if (!isSolved) solveSavedRef.current = false;
  }, [isSolved]);

  const handleCanvasFailure = useCallback(
    (error, info) => {
      console.error('Simulator 3D canvas failed; switching to fallback mode.', error);
      setCanvasErrorMessage(error?.message || String(error) || 'Unknown renderer error');
      setCanvasErrorDetails(
        [error?.name, error?.stack, info?.componentStack].filter(Boolean).join('\n\n'),
      );

      setCanvasFailed((prev) => {
        if (prev) return prev;
        const pendingMoves = [];
        if (queue.activeMoveRef.current) pendingMoves.push(queue.activeMoveRef.current);
        if (queue.moveQueueRef.current.length > 0) {
          pendingMoves.push(...queue.moveQueueRef.current.map((m) => m.move));
        }
        queue.clearPendingAnimation();
        if (pendingMoves.length > 0) {
          queue.applyMovesInstantly(pendingMoves);
        }
        return true;
      });
    },
    [queue],
  );

  const handleCanvasRetry = useCallback(() => {
    setCanvasFailed(false);
    setCanvasErrorMessage('');
    setCanvasErrorDetails('');
    setCanvasRetryKey((prev) => prev + 1);
  }, []);

  const handleApplyAlgorithm = useCallback(
    (moves) => {
      lastInteractionAtRef.current = Date.now();
      queue.enqueueMoves(moves);
    },
    [queue],
  );

  const markInteraction = useCallback(() => {
    lastInteractionAtRef.current = Date.now();
  }, []);

  const buildCoachContext = useCallback(
    () => ({
      cubeState: { ...displayState },
      moveHistory: [...queue.moveHistory],
      scramble: [...actions.scrambleSeq],
      tutorialStepIndex: tutorialStepInfo.index,
      tutorialStepTitle: tutorialStepInfo.title,
      timerMs: timer.timerMs,
      idleMs: Math.max(0, Date.now() - lastInteractionAtRef.current),
      solveDepth: queue.solveDepth,
      queueActive: queue.queueActive,
      isSolved,
    }),
    [
      actions.scrambleSeq,
      displayState,
      isSolved,
      queue.moveHistory,
      queue.queueActive,
      queue.solveDepth,
      timer.timerMs,
      tutorialStepInfo.index,
      tutorialStepInfo.title,
    ],
  );

  const submitCoachRequest = useCallback(
    async (mode, rawMessage = '') => {
      if (coachLoading) return;
      markInteraction();

      if (mode === 'explain' && !lastCoachResponse) {
        setCoachError('Ask for a hint or guide first, then tap Why.');
        setCoachOpen(true);
        return;
      }

      const trimmedMessage = rawMessage.trim();
      setCoachOpen(true);
      setCoachLoading(true);
      setCoachError('');

      if (trimmedMessage) {
        setCoachMessages((prev) => [
          ...prev,
          {
            id: `user_${Date.now()}`,
            role: 'user',
            content: trimmedMessage,
            moves: [],
            nextActions: [],
            disclaimer: '',
          },
        ]);
      }

      try {
        const response = await requestAiHelp({
          mode,
          context: buildCoachContext(),
          ...(trimmedMessage ? { message: trimmedMessage } : {}),
          ...(mode === 'explain' && lastCoachResponse
            ? { previousCoachResponse: lastCoachResponse }
            : {}),
        });

        const assistantMessage = {
          id: response.coachMessage?.id ?? `coach_${Date.now()}`,
          role: 'assistant',
          mode: response.mode,
          content: response.coachMessage?.content ?? 'Coach response was empty.',
          moves: Array.isArray(response.coachMessage?.moves) ? response.coachMessage.moves : [],
          nextActions: Array.isArray(response.coachMessage?.nextActions)
            ? response.coachMessage.nextActions
            : [],
          disclaimer:
            typeof response.coachMessage?.disclaimer === 'string'
              ? response.coachMessage.disclaimer
              : '',
        };

        setCoachMessages((prev) => [...prev, assistantMessage]);
        setLastCoachResponse({
          id: assistantMessage.id,
          mode: response.mode,
          content: assistantMessage.content,
        });
      } catch (error) {
        setCoachError(error instanceof Error ? error.message : 'Unable to reach AI coach.');
      } finally {
        setCoachLoading(false);
      }
    },
    [buildCoachContext, coachLoading, lastCoachResponse, markInteraction],
  );

  const handleCoachSend = useCallback(() => {
    const trimmedMessage = coachInput.trim();
    if (!trimmedMessage) return;
    setCoachInput('');
    void submitCoachRequest(
      trimmedMessage.toLowerCase().includes('why') ? 'explain' : 'guide',
      trimmedMessage,
    );
  }, [coachInput, submitCoachRequest]);

  const handleClearCoach = useCallback(() => {
    markInteraction();
    setCoachMessages([]);
    setCoachError('');
    setCoachInput('');
    setLastCoachResponse(null);
  }, [markInteraction]);

  const handleApplyCoachMoves = useCallback(
    (moves) => {
      if (!Array.isArray(moves) || moves.length === 0) return;
      markInteraction();
      if (actions.interactionLocked) {
        setCoachError('Finish the current cube action before applying coach moves.');
        return;
      }
      actions.cancelTimedSolve();
      queue.enqueueMoves(moves);
    },
    [actions, markInteraction, queue],
  );

  const handleMoveSelect = useCallback(
    (move) => {
      markInteraction();
      actions.dispatchManualMove(move);
    },
    [actions, markInteraction],
  );

  const handleResetAction = useCallback(() => {
    markInteraction();
    actions.handleReset();
  }, [actions, markInteraction]);

  const handleScrambleAction = useCallback(
    (options) => {
      markInteraction();
      void actions.handleScramble(options);
    },
    [actions, markInteraction],
  );

  const handleSolveAction = useCallback(() => {
    markInteraction();
    void actions.handleSolve();
  }, [actions, markInteraction]);

  const handleSizeChangeAction = useCallback(
    (size) => {
      markInteraction();
      actions.handleSizeChange(size);
    },
    [actions, markInteraction],
  );

  const handleTimerAction = useCallback(() => {
    markInteraction();
    actions.handleTimerAction();
  }, [actions, markInteraction]);

  const handleTimerResetAction = useCallback(() => {
    markInteraction();
    actions.cancelTimedSolve();
  }, [actions, markInteraction]);

  useEffect(() => {
    if (!coachOpen) return;
    coachMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [coachError, coachLoading, coachMessages, coachOpen]);

  return (
    <div
      className={`min-h-screen h-screen flex flex-col overflow-hidden transition-colors duration-300 ${
        isDark ? 'dark bg-[#0B0B0C] text-white' : 'bg-[#F5F5F7] text-[#0B0B0C]'
      }`}
      style={{
        '--sim-panel': isDark ? '#111113' : '#FFFFFF',
        '--sim-card': isDark ? '#17171A' : '#F0F0F2',
        '--sim-border': isDark ? 'rgba(255,255,255,0.08)' : '#E5E5E7',
        '--sim-text': isDark ? '#FFFFFF' : '#0B0B0C',
        '--sim-text-muted': isDark ? 'rgba(163,163,163,0.9)' : 'rgba(82,82,82,0.85)',
        '--sim-kbd': isDark ? '#17171A' : '#F5F5F7',
        '--sim-btn-border': isDark ? 'rgba(255,255,255,0.12)' : '#D4D4D8',
        '--sim-face-border': isDark ? 'rgba(255,255,255,0.08)' : '#E5E5E7',
      }}
    >
      {/* Datara-inspired monochrome studio header */}
      <header
        className={`sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between border-b px-4 sm:px-6 ${t.headerBorder} ${t.headerBg}`}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className="shrink-0 transition-opacity hover:opacity-85"
          aria-label="Back to KUBIQ Home"
        >
          <BrandLogo size="sm" isDark={isDark} subtitle="STUDIO" />
        </button>

        {/* Centered floating pill nav */}
        <nav
          className={`hidden md:flex items-center gap-1 rounded-full border p-1 ${
            isDark
              ? 'border-white/[0.08] bg-[#161618]'
              : 'border-neutral-200 bg-neutral-100'
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => navigate(item.href)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                item.active
                  ? isDark
                    ? 'bg-white text-[#0B0B0C]'
                    : 'bg-[#0B0B0C] text-white'
                  : isDark
                    ? 'text-neutral-400 hover:text-white'
                    : 'text-neutral-600 hover:text-[#0B0B0C]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right circular utility controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isDark
                ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200'
                : 'bg-[#0B0B0C] text-white hover:bg-neutral-800'
            }`}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className={`flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors ${
                isDark
                  ? 'border-white/10 bg-[#1B1B1F] text-white hover:border-white/25'
                  : 'border-neutral-200 bg-neutral-100 text-[#0B0B0C] hover:border-neutral-300'
              }`}
              title="Profile"
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                  isDark ? 'bg-white text-[#0B0B0C]' : 'bg-[#0B0B0C] text-white'
                }`}
              >
                {currentUser.username.charAt(0).toUpperCase()}
              </span>
              <span className="hidden max-w-[100px] truncate sm:inline">
                {currentUser.username}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModal('login')}
              className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                isDark
                  ? 'border-white/10 bg-[#1B1B1F] text-white hover:border-white/25'
                  : 'border-neutral-200 bg-neutral-100 text-[#0B0B0C] hover:border-neutral-300'
              }`}
              title="Log in"
            >
              <UserCircle size={14} />
              <span className="hidden sm:inline">Log In</span>
            </button>
          )}
        </div>
      </header>

      {authModal && <AuthModal initialMode={authModal} onClose={() => setAuthModal(null)} />}

      <div className="flex flex-1 min-h-0 flex-col overflow-hidden lg:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col md:flex-row">
          <SimulatorControls
            activeMove={queue.activeMove}
            cubeSize={cubeSize}
            interactionLocked={actions.interactionLocked}
            isDark={isDark}
            isTimedSolveSession={actions.isTimedSolveSession}
            keyMap={keyMap}
            manualInputLocked={actions.interactionLocked}
            moveHistory={queue.moveHistory}
            moveGroups={moveGroups}
            onMoveSelect={handleMoveSelect}
            onReset={handleResetAction}
            onScramble={handleScrambleAction}
            onSolve={handleSolveAction}
            onSizeChange={handleSizeChangeAction}
            onTimerAction={handleTimerAction}
            onTimerReset={handleTimerResetAction}
            scrambleSeq={actions.scrambleSeq}
            scrambleMoveCount={actions.scrambleMoveCount}
            solveDepth={queue.solveDepth}
            timerMs={timer.timerMs}
            timerPrimed={actions.timerPrimed}
            timerRunning={timer.timerRunning}
          />

          <main className={`relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${t.pageBg}`}>
            {/* Mobile / Tablet Inspector Drawer Trigger */}
            <div className={`border-b ${t.border} px-4 py-2.5 lg:hidden`}>
              <button
                type="button"
                onClick={() => setTutorialDrawerOpen((open) => !open)}
                aria-expanded={tutorialDrawerOpen}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                  isDark
                    ? 'border-white/[0.08] bg-[#111113] hover:border-white/25'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <div>
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                    Inspector
                  </p>
                  <p className={`font-heading text-xs font-bold ${t.textPrimary}`}>{tutorialLabel}</p>
                </div>
                <ChevronRight
                  size={15}
                  className={`shrink-0 ${t.textSecondary} transition-transform ${
                    tutorialDrawerOpen ? 'rotate-90' : ''
                  }`}
                />
              </button>
            </div>

            {/* 3D Viewport Stage */}
            <div
              className={`relative flex-1 ${
                isMobileViewport
                  ? 'min-h-[260px] sm:min-h-[300px]'
                  : isShortViewport
                    ? 'min-h-[300px] lg:min-h-[320px]'
                    : 'min-h-[300px] lg:min-h-[360px]'
              }`}
            >
              {/* Neutral radial vignette (pointer-events-none so dragging never breaks) */}
              <div
                className={`pointer-events-none absolute inset-0 z-10 ${
                  isDark
                    ? 'bg-[radial-gradient(circle_at_50%_50%,transparent_52%,rgba(11,11,12,0.55)_100%)]'
                    : 'bg-[radial-gradient(circle_at_50%_50%,transparent_58%,rgba(0,0,0,0.06)_100%)]'
                }`}
              />

              {canAnimateMoves ? (
                <SimulatorCanvasBoundary
                  onError={handleCanvasFailure}
                  fallback={
                    <CanvasFallbackPanel
                      canvasErrorDetails={canvasErrorDetails}
                      canvasErrorMessage={canvasErrorMessage}
                      onRetry={handleCanvasRetry}
                    />
                  }
                >
                  <Canvas
                    key={canvasRetryKey}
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
                      key={`${cubeSize}-${layoutResetKey}`}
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
              ) : (
                <CanvasFallbackPanel
                  canvasErrorDetails={canvasErrorDetails}
                  canvasErrorMessage={canvasErrorMessage}
                  onRetry={handleCanvasRetry}
                />
              )}

              {/* Active Queue Status Pill */}
              {queue.queueActive && (
                <div
                  className={`absolute top-4 right-4 z-20 flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md shadow-lg ${
                    isDark
                      ? 'border-white/15 bg-[#111113]/90 text-white'
                      : 'border-neutral-300 bg-white/95 text-[#0B0B0C]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full status-pulse ${
                      isDark ? 'bg-white' : 'bg-[#0B0B0C]'
                    }`}
                  />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest">
                    {queue.activeMove ? `Turning ${queue.activeMove}` : `${queue.queuedMoveCount} Queued`}
                  </span>
                </div>
              )}

              {/* Remote Solver Status Pill */}
              {actions.isSolvingRemote && (
                <div
                  className={`absolute top-4 left-4 z-20 flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md shadow-lg ${
                    isDark
                      ? 'border-white/15 bg-[#111113]/90 text-white'
                      : 'border-neutral-300 bg-white/95 text-[#0B0B0C]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full status-pulse ${
                      isDark ? 'bg-white' : 'bg-[#0B0B0C]'
                    }`}
                  />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest">
                    {displaySolveStatus}
                  </span>
                </div>
              )}

              {/* Error Toast */}
              {actions.actionError && (
                <div className="absolute top-4 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-start gap-2.5 rounded-2xl border border-white/20 bg-[#111113]/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-white" />
                  <p className="flex-1 font-mono text-[11px] leading-relaxed text-neutral-100">
                    {actions.actionError}
                  </p>
                  <button
                    type="button"
                    onClick={actions.clearActionError}
                    className="ml-1 shrink-0 text-neutral-400 transition-colors hover:text-white"
                    aria-label="Dismiss error"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Solved Badge */}
              {isSolved && !queue.queueActive && queue.moveHistory.length > 0 && (
                <div
                  className={`pointer-events-none absolute top-4 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 backdrop-blur-md ${
                    isDark
                      ? 'border-white bg-white text-[#0B0B0C]'
                      : 'border-[#0B0B0C] bg-[#0B0B0C] text-white'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isDark ? 'bg-[#0B0B0C]' : 'bg-white'
                    }`}
                  />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest">
                    Cube Solved
                  </span>
                </div>
              )}

              {/* Responsive Interaction Hint Pill (left-aligned on mobile to clear AI Coach button) */}
              <div
                className={`pointer-events-none absolute bottom-3 z-20 max-w-[calc(100%-8.5rem)] whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-md sm:bottom-4 sm:left-1/2 sm:max-w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:px-3.5 ${
                  useCompactFaceMap ? 'left-3' : 'left-1/2 -translate-x-1/2 sm:translate-x-[-50%]'
                } ${
                  isDark
                    ? 'border-white/10 bg-[#0B0B0C]/80 text-neutral-400'
                    : 'border-neutral-300 bg-white/85 text-neutral-600'
                }`}
              >
                {canAnimateMoves
                  ? isMobileViewport
                    ? 'Drag · Pinch zoom'
                    : 'Left-drag stickers · Right-drag to orbit · Scroll to zoom'
                  : 'Fallback mode · Use controls'}
              </div>
            </div>

            {/* 2D Face Map Dock */}
            {useCompactFaceMap ? (
              <div className={`border-t ${t.border}`}>
                <button
                  type="button"
                  onClick={() => setFaceMapOpen((open) => !open)}
                  aria-expanded={faceMapOpen}
                  className={`flex w-full items-center justify-between gap-3 ${t.panelBg} px-4 py-3 text-left transition-colors`}
                >
                  <div>
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                      State
                    </p>
                    <p className={`font-heading text-xs font-bold ${t.textPrimary}`}>2D Cube Net</p>
                  </div>
                  <ChevronRight
                    size={15}
                    className={`shrink-0 ${t.textSecondary} transition-transform ${
                      faceMapOpen ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {faceMapOpen && (
                  <SimulatorFaceMap displayState={displayState} isDark={isDark} compact />
                )}
              </div>
            ) : (
              <SimulatorFaceMap displayState={displayState} isDark={isDark} />
            )}
          </main>
        </div>

        <TutorialPanel
          cubeSize={cubeSize}
          isDark={isDark}
          onApplyAlgorithm={handleApplyAlgorithm}
          onTutorialStepChange={setTutorialStepInfo}
          queueActive={
            queue.queueActive || actions.isTimedSolveSession || actions.timerPrimed || timer.timerRunning
          }
          isDrawer={useTutorialDrawer}
          drawerOpen={tutorialDrawerOpen}
          onClose={() => setTutorialDrawerOpen(false)}
        />
      </div>

      {/* Floating Monochrome AI Cube Coach Trigger (positioned cleanly above compact mobile bar) */}
      <button
        type="button"
        onClick={() => setCoachOpen((prev) => !prev)}
        className={`fixed right-4 z-[70] inline-flex items-center gap-2 rounded-full border px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider shadow-[0_12px_32px_-8px_rgba(0,0,0,0.75)] transition-all hover:-translate-y-0.5 active:scale-95 ${
          useCompactFaceMap ? 'bottom-16' : 'bottom-5 sm:right-5'
        } ${
          isDark
            ? 'border-white bg-white text-[#0B0B0C] hover:bg-neutral-200'
            : 'border-[#0B0B0C] bg-[#0B0B0C] text-white hover:bg-neutral-800'
        }`}
        aria-label="Open AI Cube Coach"
      >
        <Sparkles size={14} />
        AI Coach
      </button>

      {/* Monochrome AI Cube Coach Drawer */}
      {coachOpen && (
        <div
          className={`fixed right-4 z-[80] flex max-h-[72vh] w-[min(94vw,420px)] flex-col overflow-hidden rounded-3xl border shadow-2xl backdrop-blur-2xl sm:right-5 ${
            useCompactFaceMap ? 'bottom-28' : 'bottom-20'
          } ${
            isDark
              ? 'border-white/12 bg-[#111113]/98'
              : 'border-neutral-200 bg-white/98'
          }`}
        >
          <div className={`flex items-center justify-between border-b px-4 py-3.5 ${t.border}`}>
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  isDark ? 'bg-white text-[#0B0B0C]' : 'bg-[#0B0B0C] text-white'
                }`}
              >
                <Sparkles size={14} />
              </div>
              <div>
                <p className={`font-heading text-sm font-bold leading-tight ${t.textPrimary}`}>
                  AI Cube Coach
                </p>
                <p className={`font-mono text-[10px] ${t.textSecondary}`}>
                  {isSolved ? 'Cube solved' : `${cubeSize}×${cubeSize} · ${queue.moveHistory.length} moves`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearCoach}
                disabled={coachMessages.length === 0 && !coachError && !coachInput.trim()}
                title="Clear conversation"
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${t.border} ${t.textSecondary} hover:border-white/30 hover:text-white`}
              >
                <Trash2 size={12} />
              </button>
              <button
                type="button"
                onClick={() => setCoachOpen(false)}
                aria-label="Close AI Cube Coach"
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${t.border} ${t.textSecondary} hover:border-white/30 hover:text-white`}
              >
                <X size={13} />
              </button>
            </div>
          </div>

          <div className="min-h-36 flex-1 space-y-2.5 overflow-y-auto p-4">
            {coachMessages.length === 0 && !coachLoading && (
              <div
                className={`rounded-2xl border p-4 ${
                  isDark
                    ? 'border-white/[0.08] bg-[#17171A]'
                    : 'border-neutral-200 bg-[#F5F5F7]'
                }`}
              >
                <p className={`mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${t.textPrimary}`}>
                  Context-Aware Assistant
                </p>
                <p className={`text-xs leading-relaxed ${t.textSecondary}`}>
                  Ask for a hint, guide, solve sequence, or explanation using your live cube state and move history.
                </p>
              </div>
            )}

            {coachMessages.map((message) => (
              <div
                key={message.id}
                className={`rounded-2xl border p-3.5 ${
                  message.role === 'user'
                    ? isDark
                      ? 'ml-6 border-white/25 bg-[#1E1E22]'
                      : 'ml-6 border-neutral-300 bg-neutral-100'
                    : isDark
                      ? 'mr-2 border-white/[0.08] bg-[#17171A]'
                      : 'mr-2 border-neutral-200 bg-[#F5F5F7]'
                }`}
              >
                <p className={`mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${t.textSecondary}`}>
                  {message.role === 'user' ? 'You' : `Coach${message.mode ? ` · ${message.mode}` : ''}`}
                </p>
                <p className={`text-sm leading-relaxed ${t.textPrimary}`}>{message.content}</p>
                {message.moves.length > 0 && (
                  <div className="mt-2.5 space-y-2">
                    <p
                      className={`break-all rounded-xl border px-2.5 py-1.5 font-mono text-xs font-semibold ${
                        isDark
                          ? 'border-white/10 bg-[#0B0B0C] text-white'
                          : 'border-neutral-200 bg-white text-[#0B0B0C]'
                      }`}
                    >
                      {message.moves.join(' ')}
                    </p>
                    {message.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => handleApplyCoachMoves(message.moves)}
                        disabled={actions.interactionLocked}
                        className={`rounded-full px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                          actions.interactionLocked
                            ? 'cursor-not-allowed opacity-40 border border-white/10'
                            : isDark
                              ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200'
                              : 'bg-[#0B0B0C] text-white hover:bg-neutral-800'
                        }`}
                      >
                        Apply Moves
                      </button>
                    )}
                  </div>
                )}
                {message.nextActions.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {message.nextActions.map((item, index) => (
                      <li key={`${message.id}-next-${index}`} className={`text-xs ${t.textSecondary}`}>
                        {index + 1}. {item}
                      </li>
                    ))}
                  </ul>
                )}
                {message.disclaimer && (
                  <p className={`mt-2 font-mono text-[10px] ${t.textMuted}`}>{message.disclaimer}</p>
                )}
              </div>
            ))}

            {coachLoading && (
              <div className={`rounded-2xl border p-3.5 ${t.border} ${t.cardBg}`}>
                <p className={`mb-1 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${t.textPrimary}`}>
                  <span
                    className={`h-1.5 w-1.5 rounded-full status-pulse ${
                      isDark ? 'bg-white' : 'bg-[#0B0B0C]'
                    }`}
                  />
                  Analyzing Cube State
                </p>
                <p className={`text-xs ${t.textSecondary}`}>Generating context-aware coaching guidance...</p>
              </div>
            )}

            {coachError && (
              <div className={`rounded-2xl border p-3 ${isDark ? 'border-white/25 bg-[#1B1B1F]' : 'border-neutral-300 bg-neutral-100'}`}>
                <p className={`mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${t.textPrimary}`}>
                  Coach Notice
                </p>
                <p className={`text-xs ${t.textSecondary}`}>{coachError}</p>
              </div>
            )}
            <div ref={coachMessagesEndRef} />
          </div>

          <div className={`border-t p-3 ${t.border}`}>
            <div className="mb-2 grid grid-cols-4 gap-1.5">
              {['hint', 'guide', 'solve', 'explain'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={coachLoading}
                  onClick={() => void submitCoachRequest(mode)}
                  className={`rounded-full border py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors disabled:opacity-45 ${
                    mode === 'hint'
                      ? isDark
                        ? 'border-white bg-white text-[#0B0B0C] hover:bg-neutral-200'
                        : 'border-[#0B0B0C] bg-[#0B0B0C] text-white hover:bg-neutral-800'
                      : `${t.border} ${t.textPrimary} hover:border-white/35`
                  }`}
                >
                  {mode === 'explain' ? 'Why' : mode}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                value={coachInput}
                onChange={(event) => setCoachInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleCoachSend();
                  }
                }}
                placeholder="Ask a question..."
                className={`min-w-0 flex-1 rounded-full border px-4 py-2 text-sm outline-none transition-all ${t.border} ${t.cardBg} ${t.textPrimary} focus:border-white/45`}
              />
              <button
                type="button"
                disabled={coachLoading || coachInput.trim().length === 0}
                onClick={handleCoachSend}
                aria-label="Send message"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all disabled:opacity-35 ${
                  isDark
                    ? 'bg-white text-[#0B0B0C] hover:bg-neutral-200'
                    : 'bg-[#0B0B0C] text-white hover:bg-neutral-800'
                }`}
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulatorPage;
