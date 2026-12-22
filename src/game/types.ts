export type GamePhase =
  | 'title'
  | 'playing'
  | 'feedback-correct'
  | 'feedback-wrong'
  | 'npc-dialogue'
  | 'victory'
  | 'explore';

export type ZoneId = 'overview' | 'house' | 'npc-minh' | 'kitchen' | 'courtyard' | 'garden-barn';

export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export interface QuizOption {
  letter: OptionLetter;
  text: string;
  isCorrect: boolean;
  /** Short scientific explanation shown when this wrong option is chosen (or praise when right) */
  feedbackTitle: string;
  feedbackDetail: string;
  /** Negative delta for wrong answers (e.g. -18) or positive delta for correct (e.g. +10) */
  healthDelta: number;
  /** Student 3D animation posture triggered upon selecting this option */
  actionKind:
    | 'put-on-coat'
    | 'shiver-hard'
    | 'sneeze-headache'
    | 'vent-window-warm'
    | 'smoke-cough'
    | 'gear-up-frost'
    | 'slip-cold'
    | 'protect-farm'
    | 'frozen-garden-fail';
}

export interface QuizQuestion {
  id: number;
  zoneId: ZoneId;
  zoneLabel: string;
  scenarioHint: string;
  prompt: string;
  options: [QuizOption, QuizOption, QuizOption, QuizOption];
  goodEndingBadge: string;
  badEndingBadge: string;
}

export interface EnvironmentState {
  /** Student wears thick puffer jacket, wool scarf, and beanie */
  hasWarmCoat: boolean;
  /** Student wears mask, gloves, and non-slip boots (Q3) */
  hasOutdoorGear: boolean;
  /** Main house shutters closed slightly to block northeast wind (Q1) */
  houseShuttersClosed: boolean;
  /** Kitchen side ventilation window cracked open safely (Q2) */
  kitchenVentOpen: boolean;
  /** Kitchen heavy dark smoke hazard active (Q2 wrong answer) */
  kitchenSmokeHazard: boolean;
  /** Barn blue windproof tarp + extra dry straw bedding active (Q4) */
  barnTarpActive: boolean;
  /** Garden straw/nylon mulch protecting cabbage beds active (Q4) */
  gardenMulchActive: boolean;
  /** Garden frozen ice sheen failure state (Q4 wrong watering) */
  gardenIceDamage: boolean;
  /** Lighting warms slightly as player solves situations */
  warmthLevel: number;
  /** Current student visual emotion/pose */
  studentPose:
    | 'shiver-mild'
    | 'shiver-hard'
    | 'sneeze-headache'
    | 'smoke-cough'
    | 'happy-wave'
    | 'jump-coat-cheer'
    | 'jump-fan-warm'
    | 'jump-gear-ta-da'
    | 'jump-farm-clap'
    | 'walk'
    | 'slip-cold';
  /** NPC Minh visual posture beside the thermometer */
  npcPose: 'npc-shiver-rub' | 'npc-clap-happy' | 'npc-scratch-head' | 'npc-nod-encourage';
  /** Current active question index (0..3) */
  activeQuestionIndex: number;
}

export type EssayGradeStatus = 'can_goi_y' | 'dat' | 'chua_du' | 'sai';

export interface EssayGradeResult {
  passed: boolean;
  trang_thai: EssayGradeStatus;
  correctPoints: string[];
  wrongPoints: string[];
  missingPoints: string[];
  summary: string;
  source: 'gemini' | 'fallback';
  matchedNorth?: boolean;
  matchedSouth?: boolean;
}

export interface GameStateSnapshot {
  phase: GamePhase;
  currentQuestionIndex: number;
  health: number;
  outdoorTempC: number;
  selectedOptionLetter: OptionLetter | null;
  completedQuestions: number[];
  wrongAttempts: number;
  /** Tracked per-question so retry clears the current wrong highlight */
  lockedWrongLetters: OptionLetter[];
  activeZone: ZoneId;
  freeOrbit: boolean;
  /** Per-question shuffled order of underlying option letters */
  optionOrders: Record<number, OptionLetter[]>;
  /** Knowledge bonus earned from correctly answering NPC Minh */
  knowledgeScore: number;
  npcAttempts: number;
  /** Number of times student asked for help / triggered can_goi_y */
  npcHintCount: number;
  npcPassed: boolean;
  npcCompleted: boolean;
  npcResult: EssayGradeResult | null;
  env: EnvironmentState;
}
