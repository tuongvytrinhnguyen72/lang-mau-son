/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MauSonScene } from './components/MauSonScene';
import { TitleOverlay } from './components/TitleOverlay';
import { QuizHUD } from './components/QuizHUD';
import { FeedbackBanner } from './components/FeedbackBanner';
import { VictoryModal } from './components/VictoryModal';
import { ExploreDock } from './components/ExploreDock';
import { NpcDialoguePanel } from './components/NpcDialoguePanel';
import { WinterAudioEngine } from './game/audio';
import { QUIZ_QUESTIONS } from './game/questions';
import { gradeEssayFallback } from './game/npcEssay';
import {
  advanceAfterCorrect,
  applyNpcGradeResult,
  continueFromNpcToQ2,
  createInitialGameState,
  enterExploreMode,
  getDisplayedOptions,
  retryCurrentQuestion,
  retryNpcDialogue,
  setZoneView,
  startGame,
  submitAnswer,
} from './game/rules';
import type { EssayGradeResult, GameStateSnapshot, OptionLetter, ZoneId } from './game/types';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [gameState, setGameState] = useState<GameStateSnapshot>(() =>
    createInitialGameState(shouldAutostart())
  );
  const [muted, setMuted] = useState(false);
  const [cameraRequestNonce, setCameraRequestNonce] = useState(0);
  const [sparkNonce, setSparkNonce] = useState(0);
  const [npcDraft, setNpcDraft] = useState('');
  const [npcLoading, setNpcLoading] = useState(false);
  const audioRef = useRef<WinterAudioEngine | null>(null);

  useEffect(() => {
    const engine = new WinterAudioEngine();
    audioRef.current = engine;
    return () => {
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  // Mirror state machine onto document.body.dataset.state for testability
  useEffect(() => {
    if (gameState.phase === 'title') {
      document.body.dataset.state = 'title';
    } else if (gameState.phase === 'victory') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [gameState.phase]);

  const handleStart = useCallback(() => {
    audioRef.current?.init();
    setNpcDraft('');
    setNpcLoading(false);
    setGameState((prev) => startGame(prev));
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handleToggleMute = useCallback(() => {
    if (!audioRef.current) return;
    const nextMuted = audioRef.current.toggleMute();
    setMuted(nextMuted);
  }, []);

  // Keyboard shortcuts: Enter/Space on title, M to toggle audio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
        return;
      }
      if (gameState.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState.phase, handleStart, handleToggleMute]);

  const handleSelectOption = useCallback((letter: OptionLetter) => {
    audioRef.current?.init();
    setGameState((prev) => {
      const next = submitAnswer(prev, letter);
      if (next.phase === 'feedback-correct') {
        audioRef.current?.playCorrect();
        setSparkNonce((n) => n + 1);
      } else if (next.phase === 'feedback-wrong') {
        audioRef.current?.playWrong();
      }
      return next;
    });
  }, []);

  const handleRetry = useCallback(() => {
    setGameState((prev) => retryCurrentQuestion(prev));
  }, []);

  const handleContinue = useCallback(() => {
    setGameState((prev) => {
      const next = advanceAfterCorrect(prev);
      if (next.phase === 'victory') {
        audioRef.current?.playVictory();
      }
      setCameraRequestNonce((n) => n + 1);
      return next;
    });
  }, []);

  const handleSubmitNpcEssay = useCallback(async (answer: string) => {
    audioRef.current?.init();
    setNpcLoading(true);
    let graded: EssayGradeResult;
    try {
      const resp = await fetch('/api/grade-explanation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer }),
      });
      if (resp.ok) {
        graded = (await resp.json()) as EssayGradeResult;
      } else {
        graded = gradeEssayFallback(answer);
      }
    } catch {
      graded = gradeEssayFallback(answer);
    } finally {
      setNpcLoading(false);
    }

    if (graded.passed) {
      audioRef.current?.playCorrect();
      setSparkNonce((n) => n + 1);
    } else if (graded.trang_thai === 'can_goi_y' || graded.wrongPoints.length === 0) {
      audioRef.current?.playHint();
    } else {
      audioRef.current?.playWrong();
    }
    setGameState((prev) => applyNpcGradeResult(prev, graded));
  }, []);

  const handleRetryNpc = useCallback(() => {
    setGameState((prev) => retryNpcDialogue(prev));
  }, []);

  const handleContinueFromNpc = useCallback(() => {
    setGameState((prev) => {
      const next = continueFromNpcToQ2(prev);
      setCameraRequestNonce((n) => n + 1);
      return next;
    });
  }, []);

  const handleExplore = useCallback(() => {
    setGameState((prev) => enterExploreMode(prev));
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handleSelectZone = useCallback((zoneId: ZoneId) => {
    setGameState((prev) => setZoneView(prev, zoneId, false));
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handleToggleOrbit = useCallback(() => {
    setGameState((prev) => {
      const nextFree = !prev.freeOrbit;
      const targetZone = nextFree
        ? 'overview'
        : QUIZ_QUESTIONS[prev.currentQuestionIndex].zoneId;
      setCameraRequestNonce((n) => n + 1);
      return { ...prev, freeOrbit: nextFree, activeZone: targetZone };
    });
  }, []);

  const handleResetCamera = useCallback(() => {
    const qZone = QUIZ_QUESTIONS[gameState.currentQuestionIndex].zoneId;
    setGameState((prev) => ({ ...prev, freeOrbit: false, activeZone: qZone }));
    setCameraRequestNonce((n) => n + 1);
  }, [gameState.currentQuestionIndex]);

  const handleUserOrbitStart = useCallback(() => {
    setGameState((prev) => (prev.freeOrbit ? prev : { ...prev, freeOrbit: true }));
  }, []);

  const handleToggleProp = useCallback((prop: 'coat' | 'vent' | 'tarp' | 'mulch') => {
    setGameState((prev) => {
      const nextEnv = { ...prev.env };
      if (prop === 'coat') {
        nextEnv.hasWarmCoat = !nextEnv.hasWarmCoat;
        nextEnv.hasOutdoorGear = nextEnv.hasWarmCoat;
        nextEnv.studentPose = nextEnv.hasWarmCoat ? 'happy-wave' : 'shiver-mild';
      } else if (prop === 'vent') {
        nextEnv.kitchenVentOpen = !nextEnv.kitchenVentOpen;
      } else if (prop === 'tarp') {
        nextEnv.barnTarpActive = !nextEnv.barnTarpActive;
      } else if (prop === 'mulch') {
        nextEnv.gardenMulchActive = !nextEnv.gardenMulchActive;
      }
      return { ...prev, env: nextEnv };
    });
  }, []);

  const currentQuestion = QUIZ_QUESTIONS[gameState.currentQuestionIndex];
  const currentOptionOrder = gameState.optionOrders[gameState.currentQuestionIndex];
  const selectedDisplayLetter = gameState.selectedOptionLetter
    ? getDisplayedOptions(currentQuestion, currentOptionOrder).find(
        (item) => item.option.letter === gameState.selectedOptionLetter
      )?.displayLetter
    : undefined;
  const showFrostOverlay = gameState.phase === 'feedback-wrong';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#b8c7d4]">
      {/* Isolated WebGL 3D Canvas — mounts once and never unmounts across UI updates */}
      <MauSonScene
        phase={gameState.phase}
        activeZone={gameState.activeZone}
        freeOrbit={gameState.freeOrbit}
        cameraRequestNonce={cameraRequestNonce}
        sparkNonce={sparkNonce}
        env={gameState.env}
        onUserOrbitStart={handleUserOrbitStart}
      />

      {/* Cold blue-violet frost vignette shown on wrong answers (Bad Ending) */}
      <div
        className="fixed inset-0 z-10 frost-vignette"
        style={{ opacity: showFrostOverlay ? 1 : 0 }}
        aria-hidden="true"
      >
        <div className="w-full h-full frost-crystals" />
      </div>

      {/* Phase-specific Semantic DOM Overlays */}
      {gameState.phase === 'title' && <TitleOverlay onStart={handleStart} />}

      {(gameState.phase === 'playing' ||
        gameState.phase === 'feedback-correct' ||
        gameState.phase === 'feedback-wrong' ||
        gameState.phase === 'npc-dialogue') && (
        <QuizHUD
          question={currentQuestion}
          questionNumber={gameState.currentQuestionIndex + 1}
          totalQuestions={QUIZ_QUESTIONS.length}
          health={gameState.health}
          outdoorTempC={gameState.outdoorTempC}
          knowledgeScore={gameState.knowledgeScore}
          selectedLetter={gameState.selectedOptionLetter}
          lockedWrongLetters={gameState.lockedWrongLetters}
          optionOrder={currentOptionOrder}
          phase={gameState.phase}
          muted={muted}
          freeOrbit={gameState.freeOrbit}
          onSelectOption={handleSelectOption}
          onToggleMute={handleToggleMute}
          onToggleOrbit={handleToggleOrbit}
          onResetCamera={handleResetCamera}
        />
      )}

      {gameState.phase === 'npc-dialogue' && (
        <NpcDialoguePanel
          attempts={gameState.npcAttempts}
          hintCount={gameState.npcHintCount}
          loading={npcLoading}
          result={gameState.npcResult}
          draft={npcDraft}
          onDraftChange={setNpcDraft}
          onSubmit={handleSubmitNpcEssay}
          onRetry={handleRetryNpc}
          onContinue={handleContinueFromNpc}
        />
      )}

      {(gameState.phase === 'feedback-correct' || gameState.phase === 'feedback-wrong') &&
        gameState.selectedOptionLetter && (
          <FeedbackBanner
            question={currentQuestion}
            selectedLetter={gameState.selectedOptionLetter}
            displayLetter={selectedDisplayLetter}
            isCorrect={gameState.phase === 'feedback-correct'}
            isLastQuestion={gameState.currentQuestionIndex === QUIZ_QUESTIONS.length - 1}
            onRetry={handleRetry}
            onContinue={handleContinue}
          />
        )}

      {gameState.phase === 'victory' && (
        <VictoryModal
          health={gameState.health}
          wrongAttempts={gameState.wrongAttempts}
          completedCount={gameState.completedQuestions.length}
          knowledgeScore={gameState.knowledgeScore}
          onReplay={handleStart}
          onExplore={handleExplore}
        />
      )}

      {gameState.phase === 'explore' && (
        <ExploreDock
          activeZone={gameState.activeZone}
          env={gameState.env}
          muted={muted}
          onSelectZone={handleSelectZone}
          onToggleProp={handleToggleProp}
          onToggleMute={handleToggleMute}
          onReplay={handleStart}
        />
      )}
    </div>
  );
}
